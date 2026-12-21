import { readFileSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const text = (path) => readFileSync(path, 'utf8')
const mime = {
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
}
function embed(path) {
  if (/^(https?:|data:)/.test(path)) return path
  const type = mime[extname(path).toLowerCase()]
  if (!type) throw new Error('不支持的文件类型 ' + path)
  return 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
}
globalThis.window = {}
await import('./site-data.js')
const resources = Object.fromEntries(
  [
    ...window.profile.projects.flatMap((item) => [item.image, item.cover, item.toy].filter(Boolean)),
    ...['portrait', 'mail', ...window.profile.projects.map((item) => item.model).filter(Boolean)].map(
      (id) => 'assets/models/' + id + '.glb',
    ),
    'assets/avatar.png',
    'assets/toys/portrait.webp',
    'assets/toys/mail.webp',
    ...['github', 'tiktok', 'xiaohongshu', 'bunny'].map((name) => 'assets/icons/' + name + '.svg'),
  ].map((path) => [path, embed(path)]),
)
const css = text('style.css').replace(/url\((assets\/[^)]+)\)/g, (_, path) => 'url(' + embed(path) + ')')
const script = (content) => '<script>' + content.replace(/<\/script/gi, '<\\/script') + '</script>'
const html = text('index.html')
  .replace(/  <link rel="preload".*\n/g, '')
  .replace(/  <script defer.*\n/g, '')
  .replace('assets/icons/bunny.svg', embed('assets/icons/bunny.svg'))
  .replace(/<link rel="stylesheet" href="style\.css(?:\?[^"]*)?">/, () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      script('window.offlineAssets=' + JSON.stringify(resources)) +
      script(text('site-data.js')) +
      script(text('main.js')) +
      '\n<!--\n' +
      text('assets/fonts/DMSans-LICENSE.txt') +
      '\n-->\n</body>',
  )
writeFileSync('静静兔AILab.html', html)
