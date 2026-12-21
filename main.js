;(() => {
  const $ = (selector) => document.querySelector(selector)
  const $$ = (selector) => [...document.querySelectorAll(selector)]
  const data = window.profile
  const element = (tag, text, className) => {
    const el = document.createElement(tag)
    if (text) el.textContent = text
    if (className) el.className = className
    return el
  }
  function link(url, title, className) {
    const a = element('a', title, className)
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.append($('.contact svg').cloneNode(true))
    return a
  }
  const picture = (url, alt = '') => {
    const image = new Image()
    image.src = url
    image.alt = alt
    image.draggable = false
    return image
  }
  document.title = data.studio + ' · ' + data.displayName
  $$('[data-display]').forEach((el) => (el.textContent = data.displayName))
  $$('[data-name]').forEach((el) => (el.textContent = data.name))
  data.roles.forEach((role) => $('.roles').append(element('span', role)))
  $('[data-studio]').textContent = data.studio
  $('.bio').textContent = data.bio
  $('#year').textContent = new Date().getFullYear()
  $('.all-projects').href = data.github + '?tab=repositories'

  const networks = [
    ['github', 'GitHub', 'github'],
    ['xiaohongshu', '小红书', 'xiaohongshu'],
    ['douyin', '抖音', 'tiktok'],
  ]
  function addSocials(parent, contact = false) {
    for (const [key, title, icon] of networks) {
      if (!data[key]) continue
      const a = link(data[key], title, 'social ' + key)
      a.prepend(picture('assets/icons/' + icon + '.svg'))
      if (contact)
        a.querySelector('svg').before(
          element('small', key === 'github' ? '@' + data.github.split('/').pop() : data.studio),
        )
      parent.append(a)
    }
    if (contact && data.email) parent.append(link('mailto:' + data.email, data.email, 'social'))
  }
  $$('.socials').forEach((el) => addSocials(el))

  const dialog = $('dialog')
  const content = $('.dialog-content')
  function showDialog(title, description, cover) {
    const h2 = element('h2', title)
    h2.id = 'dialog-title'
    content.replaceChildren(h2, element('p', description))
    if (cover) content.prepend(picture(cover, title))
    dialog.showModal()
    dialog.scrollTop = 0
  }
  $('.contact').onclick = () => {
    showDialog('联系我', '想聊聊 AI、设计或合作？欢迎在小红书或抖音私信我。')
    const socials = element('div', '', 'socials')
    addSocials(socials, true)
    content.append(socials)
  }
  $('.close').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }

  const nav = $$('nav a')
  const header = $('header')
  const work = $('#work'),
    about = $('#about')
  function scrollNav() {
    header.classList.toggle('scrolled', scrollY > 40)
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
    const section =
      atEnd || about.getBoundingClientRect().top < innerHeight * 0.45
        ? 2
        : work.getBoundingClientRect().top < innerHeight * 0.45
          ? 1
          : 0
    nav.forEach((a, i) =>
      i === section ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'),
    )
  }
  addEventListener('scroll', scrollNav, { passive: true })
  addEventListener('resize', scrollNav)
  scrollNav()
  const reveal = new IntersectionObserver((entries) => {
    for (const item of entries)
      if (item.isIntersecting) {
        item.target.classList.remove('entering')
        reveal.unobserve(item.target)
      }
  })
  $$('.section-in, .about-detail, .gallery').forEach((el) => {
    el.classList.add('entering')
    reveal.observe(el)
  })

  const projects = data.projects
  const count = projects.length
  const gallery = $('.gallery')
  const deck = $('.deck')
  let current = 0,
    drag = null,
    moved = false
  const pages = []
  function openProject() {
    const item = projects[current]
    showDialog(item.title, item.description, item.image)
    const actions = element('div', '', 'actions')
    if (item.url) actions.append(link(item.url, '打开项目', 'pill'))
    if (item.source) actions.append(link(item.source, '查看源码', 'pill'))
    content.append(actions)
  }
  const cards = projects.map((item, i) => {
    const card = element('button', '', 'card')
    card.dataset.id = item.image.split('/').pop().split('.')[0]
    card.append(picture(item.image, item.title))
    card.onclick = (e) => {
      if (e.detail && moved) return
      if (i === current) openProject()
      else select(i)
    }
    deck.append(card)
    const page = element('button')
    page.setAttribute('aria-label', '切换到' + item.title)
    page.onclick = () => select(i)
    $('.pages').append(page)
    pages.push(page)
    return card
  })
  function arrange(delta = 0) {
    cards.forEach((card, i) => {
      let position = (i - current + count) % count
      if (position > count / 2) position -= count
      const x = position + delta
      const depth = Math.abs(x)
      card.style.transform =
        'translate3d(' +
        x * 105 +
        '%, ' +
        depth * 4 +
        '%, ' +
        -depth * 5 +
        'vw) rotateY(' +
        -x * 32 +
        'deg)'
      card.style.opacity = depth >= 1.9 ? 0 : 1
      card.style.pointerEvents = depth >= 1.9 ? 'none' : 'auto'
      card.style.zIndex = 100 - Math.round(depth * 10)
    })
  }
  function select(index) {
    current = (index + count) % count
    cards.forEach((card, i) => {
      const selected = i === current
      card.dataset.current = selected
      card.tabIndex = selected ? 0 : -1
      if (selected) pages[i].setAttribute('aria-current', 'true')
      else pages[i].removeAttribute('aria-current')
    })
    const item = projects[current]
    $('.project-title span').textContent = item.title
    $('.meta').textContent = item.type + '  /  ' + item.year
    arrange()
  }
  if (!count) {
    gallery.hidden = $('.caption').hidden = $('.pages').hidden = true
    return
  }
  if (count === 1) $('.prev').hidden = $('.next').hidden = $('.pages').hidden = true
  select(0)
  $('.project-title').onclick = openProject
  $('.prev').onclick = () => select(current - 1)
  $('.next').onclick = () => select(current + 1)
  document.addEventListener('keydown', (e) => {
    if (dialog.open || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    const bounds = gallery.getBoundingClientRect()
    if (bounds.bottom < 0 || bounds.top >= innerHeight) return
    e.preventDefault()
    const hadFocus = cards.includes(document.activeElement)
    select(current + (e.key === 'ArrowLeft' ? -1 : 1))
    if (hadFocus) cards[current].focus({ preventScroll: true })
  })
  gallery.onpointerdown = (e) => {
    if (!e.isPrimary || e.button || count < 2) return
    moved = false
    drag = { x: e.clientX, id: e.pointerId, width: deck.clientWidth }
  }
  gallery.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x
    if (!moved && Math.abs(dx) < 6) return
    if (!moved) {
      moved = true
      gallery.setPointerCapture(e.pointerId)
      gallery.classList.add('dragging')
    }
    arrange(Math.max(-1, Math.min(1, dx / drag.width)))
  }
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x
    if (moved) {
      gallery.classList.remove('dragging')
      select(
        current -
          (e.type === 'pointerup' && Math.abs(dx) > Math.min(50, drag.width * 0.14) ? Math.sign(dx) : 0),
      )
    }
    drag = null
  }
  gallery.onpointerup = gallery.onpointercancel = release
  gallery.onpointerleave = () => {
    if (!moved) drag = null
  }
})()
