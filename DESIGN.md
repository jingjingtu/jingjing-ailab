# 静静兔的个人站

## 1. Visual Theme & Atmosphere
奶油色手绘作品集。右侧用淡方格纸、杏色底和完整的漫画头像组成贴纸，红心保留原色。下方是水面上的弧形项目展览，最后回到个人介绍。
[Sea Ring 存档](https://uidiscovery.com/motionsites/sea-ring) 提供拖动环的参考，[Vante](https://motionsites.ai/design/vante-ribbon-hero) 提供透视带参考，[Shopify Editions](https://recent.design/i/kj4b7fu-shopify-editions) 提供图文比例与章节节奏参考。
## 2. Color Palette & Roles
```css
:root {
  --bg:#fffaf1; --ink:#24201e; --rgb:36,32,30; --muted:#686057;
  --line:rgba(var(--rgb),.22); --accent:#e53a2e; --panel:#fffdf8;
}
```
水面使用淡暖灰，星星使用浅金色。文字不加渐变或阴影。
## 3. Typography Rules
本地 [Newsreader](https://fonts.google.com/specimen/Newsreader) 可变衬线排名字与章节，Georgia 备用。中文用苹方、思源黑体、微软雅黑。标签用系统等宽体。
|层级|字号|字距|
|---|---|---|
|姓名|约 13vw|−.07em|
|章节|48–96px|−.05em|
|正文|15–20px|.02em|
|英文标记|11–13px|.12em|
中文段落行高 1.8。不用圆幼体。
## 4. Component Stylings
导航当前项用小红点。社交项为图标、平台名与斜箭头，未配置时隐藏。联系与详情使用原生对话框。项目封面直接展示截图，文字随焦点联动。
```css
.pill,.circle {border:1px solid var(--line);border-radius:999px;min-height:44px}
:is(.pill,.circle):hover {color:var(--bg);background:var(--ink)}
:focus-visible {outline:2px solid var(--accent);outline-offset:5px}
```
## 5. Layout Principles
页边距约 5vw，首屏正文内收至约 9vw。间距按 4、8、16、24、32、48、64、96px。首屏全高，标题与人像左右平衡。横向画廊允许两侧裁切。
## 6. Depth & Elevation
头像使用轻微投影，画廊保留项目透视与海面倒影。正文无卡片底。
## 7. Animation & Interaction
保留自然滚动，首屏文字淡入。鼠标经过头像时，只有周围的星星和线条轻轻移动。头像完整显示，五官保持静止。画廊滚入时展开，横拖、方向键与按钮切换，约 .65s。交互见 style.css 和 main.js。
```css
@keyframes reveal {from {opacity:0;transform:translateY(16px)}}
@media(prefers-reduced-motion:no-preference){.intro{animation:reveal .8s ease-out}}
```
## 8. Do's and Don'ts
保留原图比例、红心、正常滚动、键盘焦点和读屏标签。避免虚构履历、冒用账号、强制加载等待、密集卡片、全屏模糊、背景音乐自播。
## 9. Responsive Behavior
窄屏头像在上方，文案居中，导航精简，画廊中心项目扩大。小屏隐藏卷曲箭头，弱动效模式停用装饰位移。
