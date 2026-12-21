// Run with node export.mjs to create an offline copy, without a bundler.
import { readFileSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))

const text = (path) => readFileSync(path, 'utf8')
const mime = {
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
const profile = window.profile
const resources = Object.fromEntries(
  [
    ...profile.projects.map((item) => item.image),
    'assets/icons/github.svg',
    'assets/icons/tiktok.svg',
    'assets/icons/xiaohongshu.svg',
  ].map((path) => [path, embed(path)]),
)
const css = text('style.css').replace(/url\((assets\/[^)]+)\)/g, (_, path) => 'url(' + embed(path) + ')')
const scripts = ['site-data.js', 'main.js', 'water.js'].map((path) => {
  let source = text(path)
  if (path === 'main.js')
    source = source.replace('image.src = url', 'image.src = offlineAssets[url] || url')
  return source
})
const licenses = ['Newsreader', 'Caveat']
  .map((name) => text('assets/fonts/' + name + '-LICENSE.txt'))
  .join('\n')
const html = text('index.html')
  .replace(/  <link rel="preload".*\n/g, '')
  .replace(/  <script defer.*\n/g, '')
  .replace(/(href|src)="(assets\/[^"]+)"/g, (_, attr, path) => attr + '="' + embed(path) + '"')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<script>const offlineAssets=' +
      JSON.stringify(resources) +
      '</script>\n' +
      scripts
        .map((code) => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>')
        .join('\n') +
      '\n<!--\n' +
      licenses +
      '\n-->\n</body>',
  )
writeFileSync('静静兔AILab.html', html)
