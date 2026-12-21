// 改这里即可更新主页。没有链接时留空，填上完整 https 地址后自动启用。
window.profile = {
  name: '静静兔',
  studio: '静静兔AILab',
  displayName: 'Jingjing',
  roles: ['AI 产品经理', '交互设计师'],
  bio: '我喜欢从日常生活里找产品灵感。冰箱里忘了吃的菜，变成了「鲜有数」。学 AI 时遇到的抽象概念，变成了「一则」里的小故事。',
  github: 'https://github.com/jingjingtu',
  xiaohongshu: 'https://www.xiaohongshu.com/user/profile/5a2f4e544eacab266541e219',
  douyin: 'https://www.douyin.com/user/MS4wLjABAAAAKDZwoLqj-v9rdU1U-NyzV5kBXTeiQWGo--y9o-PZ1Og',
  email: '',
  // 复制一个项目对象，换掉文字、图片和链接，就能加新项目。第一个项目默认居中。
  projects: [
    {
      title: '鲜有数',
      type: '生活工具 · 3D 交互',
      year: '2026',
      image: 'assets/projects/fresh-fridge-3d.jpg',
      description:
        '打开一台复古冰箱，看看家里还有什么。用照片、语音或一张小票录入食材，再按剩余保鲜时间决定先吃什么。',
      url: 'https://jingjingtu.github.io/fresh-fridge-3d/',
      source: 'https://github.com/jingjingtu/fresh-fridge-3d',
    },
    {
      title: '一则 OneFable',
      type: 'AI 科普 · 阅读体验',
      year: '2026',
      image: 'assets/projects/ai-fables.jpg',
      description:
        '每天用一则寓言讲清一个 AI 概念。先读故事、猜答案，再看故事里的角色和情节分别对应什么技术原理。',
      url: 'https://jingjingtu.github.io/ai-fables/',
      source: 'https://github.com/jingjingtu/ai-fables',
    },
    {
      title: 'EvalLens',
      type: 'AI 评测 · 产品原型',
      year: '2026',
      image: 'assets/projects/evallens.jpg',
      description:
        '如果要发布一款 AI 办公助手，怎样判断它是否准备好了？用模拟数据体验从需求拆解、评测集设计到答卷复核与上线评审的全过程。',
      url: 'https://jingjingtu.github.io/evallens/',
      source: 'https://github.com/jingjingtu/evallens',
    },
    {
      title: 'Qifu Drawer Form',
      type: 'Figma · 设计工具',
      year: '2026',
      image: 'assets/projects/qifu.jpg',
      description:
        '从字段清单、截图或线框出发，调用设计系统里的组件，在 Figma 中生成可编辑的抽屉表单。也可以同时生成多个平台的版本，方便对比。',
      source: 'https://github.com/jingjingtu/qifu-drawer-form',
    },
    {
      title: 'STILL 商品影像工作室',
      type: '生成式 AI · 影像工具',
      year: '2026',
      image: 'assets/projects/still.jpg',
      description:
        '上传一张商品照片，用对话描述想要的画面。基于 Dify Chatflow 的工作室把图片压缩、生成进度和成片下载放进同一个对话界面。',
      source: 'https://github.com/jingjingtu/still-product-studio',
    },
  ],
}
