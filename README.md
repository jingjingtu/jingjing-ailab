# 静静兔AILab 个人网站

[访问个人网站](https://jingjingtu.github.io/jingjing-ailab/) · [手绘版 v1.0.0](https://github.com/jingjingtu/jingjing-ailab/tree/v1.0.0)

运行 `node export.mjs` 后，双击生成的 **静静兔AILab.html** 可以打开离线版，图片、字体、样式和交互都在里面。访问社交平台或外部项目需要联网。

## 更新内容

用文本编辑器打开 `site-data.js`。修改后保存，刷新本地预览即可看到变化。

- `name` 是问候语里的昵称，`displayName` 是大标题和手写签名，`studio` 是个人品牌名。
- `roles` 与 `bio` 控制职业与简介。可选的 `email` 只在填好后显示。
- `github`、`xiaohongshu`、`douyin` 使用公开个人主页地址。不要使用抖音的 `/user/self`。
- `projects` 是手工维护的精选列表。新增时复制其中一组大括号，改好字段，保留组与组之间的逗号。第一组默认居中。`url` 是演示地址，`source` 是源码地址，缺少的字段可省略。所有仓库可从「全部 GitHub 项目」查看。
- 项目封面放在 `assets/projects/`，建议 3∶2 的横图。首屏直接展示透明头像 `assets/avatar.png`，周围的手绘装饰用 CSS 控制。

## 在本机预览源文件

在这个文件夹里打开终端，运行下方命令，再访问 [本机预览](http://127.0.0.1:4173/)。

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

也可以直接双击 index.html 预览，需保留旁边的脚本、样式和 assets 文件夹。

## 重新导出离线版

改动源文件后运行以下命令，需要安装 Node.js，无需安装第三方依赖。它会更新同名的单文件版。

```sh
node export.mjs
```

静态托管仅需 index.html、style.css、site-data.js、main.js、water.js 与 assets 文件夹。请勿将整个工作目录直接上传。本站没有表单后台、访客统计或外部字体请求。

## 素材

头像来自本人提供的透明 PNG。项目预览来自 [jingjingtu 的公开项目](https://github.com/jingjingtu)。社交标志来自 Simple Icons。Newsreader 与 Caveat 的许可文件保存在 assets/fonts 下。
