const cases = [
    [
      '每天有工单，就需要定时任务吗？',
      '每天有多少单，和每天几点处理，是两件事。',
      'Agent 评审台',
      '“客服每天收到几百张工单”说的是业务量。如果新工单一来就要处理，定时执行反而会让人等。',
      '我把评审规则改成先问由谁触发。只有像“每天早上 8 点处理积压工单”这样明确指定了时间，才把定时调度列为必选。',
      '用参与调试的 48 条合成需求回测，32 条无需强制定时的样本里，误判为必选的从 24 条降到 0 条。这个结果仅限于这组样本。',
      'https://github.com/jingjingtu/agent-review-desk/tree/main/evals',
      '查看评测记录',
    ],
    [
      '一张截图，能证明用户经常点错吗？',
      '按钮相似只是线索，误触频率得看使用记录。',
      'AI 产品实践手册',
      '在给界面评审助手写验收标准时，我把“看见了什么”和“由此推测什么”分开。',
      '两个按钮的颜色、大小相近，可以从截图上指出来。说用户经常误触，还需要行为数据或用户反馈。没有这些证据，就把它写成一个有待验证的猜想。',
      '',
      'https://github.com/jingjingtu/ai-product-playbook#我怎么把设计判断写进-prd',
      '阅读完整案例',
    ],
    [
      '扫完小票，要不要顺手填上保质期？',
      '小票能读出购买日期，到期日得看包装。',
      '鲜有数',
      '小票能帮人省去逐项录入食材的麻烦，却很少会写每一盒牛奶的到期日。',
      '我把识别出的食材放进一张可编辑的清单。没有明确到期日的那几项会标记为“待核对”，用户可以看过包装再确认。',
      '',
      'https://jingjingtu.github.io/fresh-fridge-3d/',
      '体验鲜有数',
    ],
  ],
  dialog = document.querySelector('dialog'),
  q = (s) => dialog.querySelector(s)
const about = [
  '关于我',
  '',
  '静静兔 · AI 产品经理',
  '入行十年，我还保留着做体验设计时的习惯，跟着用户把任务走一遍，看看他们在哪一步停下来。',
  '现在做 Agent 和 AI 评测，我会再试一次。如果系统判断错了，用户能不能及时发现，接着把事情做完？',
  '',
  'https://github.com/jingjingtu',
  '访问我的 GitHub',
]
function show(info, contact = false) {
  const [title, , tag, a, b, c, url, label] = info
  q('small').textContent = tag
  q('h2').textContent = title
  q('.body').replaceChildren()
  for (const text of [a, b, c].filter(Boolean)) {
    const el = document.createElement('p')
    el.textContent = text
    q('.body').append(el)
  }
  if (info === cases[0]) {
    const graph = document.createElement('div')
    graph.className = 'meter'
    graph.innerHTML =
      '<b>误判为必选的需求</b><div class="metric">调整前<i></i><span>24 / 32</span></div><div class="metric">调整后<i></i><span>0 / 32</span></div>'
    q('.body').append(graph)
  }
  if (cases.includes(info)) {
    const next = document.createElement('button')
    next.className = 'nextCase'
    next.innerHTML = '下一则 <svg><use href="#arrow"/></svg>'
    next.onclick = () => {
      show(cases[(cases.indexOf(info) + 1) % cases.length])
      q('.nextCase').focus({ preventScroll: true })
    }
    q('.body').append(next)
  }
  if (url) {
    const el = document.createElement('a')
    el.href = url
    el.rel = 'noopener'
    el.target = '_blank'
    el.className = 'jump'
    el.innerHTML = label + ' <svg><use href="#ne"/></svg>'
    q('.body').append(el)
  }
  q('#contacts').hidden = !contact
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
document
  .querySelectorAll('[data-case]')
  .forEach((el) => (el.onclick = () => show(cases[Number(el.dataset.case)])))
document
  .querySelectorAll('[data-open]')
  .forEach(
    (el) =>
      (el.onclick = () =>
        el.dataset.open === 'about'
          ? show(about)
          : show(['联系我', '', '静静兔', '欢迎找我聊聊产品、体验设计和你正在做的项目。'], true)),
  )
q('.close').onclick = () => dialog.close()
dialog.onclick = (e) => {
  if (e.target === dialog) {
    let r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  }
}
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (items) =>
      items.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          target.classList.add('justIn')
          io.unobserve(target)
        }
      }),
    { threshold: 0.3 },
  )
  document.querySelectorAll('.writing a,.wx').forEach((e) => io.observe(e))
}
if (location.hash === '#about') show(about)
if (location.hash === '#work' || location.hash === '#gallery')
  document.querySelector('#projects').scrollIntoView()
