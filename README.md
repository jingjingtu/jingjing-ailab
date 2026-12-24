# 静静兔 AILab 个人网站

[访问个人网站](https://jingjingtu.github.io/jingjing-ailab/) · [3D 展台](https://jingjingtu.github.io/jingjing-ailab/studio.html) · [手绘版 v1.0.0](https://github.com/jingjingtu/jingjing-ailab/tree/v1.0.0)

运行 `node export.mjs` 后双击生成的 **静静兔AILab.html** 可以离线浏览。

## 漫画首页

首页展示产品取舍、精选项目、产品笔记和公众号文章。点击判断案例可以查看依据和回测结果，也可以切换至下一则。首页内容在 `index.html`，样式和动效在 `home.css`，案例详情和交互在 `home.js`。

## 3D 展台

首屏和缩略图固定使用兔耳红耳机原图。其余六个物件支持鼠标或单指拖动旋转，松开后短暂滑行，点「复位」恢复正面。在模型外上下滑动可以正常滚动页面。使用缩略图或两侧箭头切换项目。键盘焦点在模型上时，方向键旋转，Home 或 R 复位。焦点离开模型后，左右键切换项目。点击头像进入「关于我」。点击项目主图或「查看项目」打开详情，信封打开联系面板。按 Esc 或点击面板外部关闭。页面支持原生滚动及系统的减少动态效果设置。

## 更新 3D 展台

编辑 site-data.js 后刷新本地预览。独立离线版需重新导出。

- name、studio、displayName、roles、bio 控制昵称、署名、英文名、角色和简介。
- github、xiaohongshu、douyin 使用公开个人主页地址。抖音应保留公开地址，避免使用 /user/self。email 可选。
- 在 projects 里复制一组对象并修改字段即可新增项目。title 是全名，logo 是缩略图短名，backdrop 是可选的大字标题，type 的第一部分是首屏标签。year 是年份，description 是介绍，url 和 source 分别对应体验地址与源码。
- image 放项目预览图，cover 放横向概念封面，model 对应 assets/models 内同名 GLB 文件（省略扩展名），toy 放缩略图和兼容预览，color 配置缩略图与卡片色。缺少 toy 时会回退至 cover 或 image。首屏默认选中原图，项目顺序跟随数组。使用相对于 index.html 的资源路径。
- 原始漫画头像保存在 assets/avatar.png。展示图位于 assets/toys。社交图标来自 Simple Icons，DM Sans 的许可在 assets/fonts。

## 三维模型

六个可独立使用的 GLB 文件在 assets/models。建模源文件在 modeling，查看器在 src/Viewer.tsx。安装依赖后运行 npm run models 可重新生成全部模型，或运行 npm run models -- fridge 只生成冰箱。物件模型变更后也请同步更新 assets/toys 的展示图，保留默认头像 portrait.webp，并重新导出离线版。

## 预览和导出

仅改文字、图片或 CSS 时，在项目目录运行以下命令即可重新导出单文件版。需要 Node.js。

```sh
node export.mjs
```

React 和 TypeScript 源码位于 src/main.tsx。修改后运行以下命令，生成 main.js 和单文件版。首次安装依赖用 npm ci。

```sh
npm ci
npm run build
```

请用独立离线版，或在目录里启动以下服务，访问 [本机预览](http://127.0.0.1:4173/)。

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

直接双击 studio.html 或设备不支持 WebGL 2 时会使用静态预览图。开发时也可以运行 npm run dev 在 4174 端口预览，完成后用 npm run build 恢复生产包。静态托管只需要 index.html、home.css、home.js、studio.html、style.css、site-data.js、main.js 和 assets 目录。

首页用 `principle` 介绍产品判断，`decisions` 里的每项包含项目名、问题、判断依据及原文链接。项目可用 `question` 提出实际取舍，在 `description` 中说明最终选择和原因。
