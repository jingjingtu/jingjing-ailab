import { Viewer } from './Viewer'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'

type Project = {
  title: string
  type: string
  year: string
  description: string
  question?: string
  image: string
  cover?: string
  model?: string
  toy?: string
  backdrop?: string
  logo?: string
  color?: string
  source?: string
  url?: string
}
type Profile = {
  name: string
  displayName: string
  studio: string
  roles: string[]
  bio: string
  principle: string
  decisions: { project: string; title: string; reason: string; url: string }[]
  github: string
  xiaohongshu: string
  douyin: string
  email?: string
  projects: Project[]
}
declare global {
  interface Window {
    profile: Profile
    offlineAssets?: Record<string, string>
  }
}
const data = window.profile
const { projects } = data
const asset = (name: string) => window.offlineAssets?.[name] || name
const blank = { target: '_blank', rel: 'noopener noreferrer' }
const year = new Date().getFullYear()
const contactImage = 'assets/toys/mail.webp'
type Panel = 'contact' | Project | null
type Open = (item: Panel) => void
const networks = [
  [data.github, 'GitHub', 'github'],
  [data.xiaohongshu, '小红书', 'xiaohongshu'],
  [data.douyin, '抖音', 'tiktok'],
].filter(([url]) => url)

function Socials({ expanded = false }) {
  return (
    <div className={expanded ? 'accounts' : 'socials'}>
      {networks.map(([href, title, icon]) => (
        <a {...blank} href={href} key={title} aria-label={title} title={title}>
          <img src={asset('assets/icons/' + icon + '.svg')} alt="" />
          {expanded && (
            <>
              {title}
              <ArrowUpRight size={20} />
            </>
          )}
        </a>
      ))}
      {expanded && data.email && (
        <a href={'mailto:' + data.email}>
          {data.email}
          <ArrowUpRight size={20} />
        </a>
      )}
    </div>
  )
}
function ProjectLinks({ project: p }: { project: Project }) {
  return (
    <div className="links">
      {p.url && (
        <a {...blank} href={p.url} className="pill">
          体验项目 <ArrowUpRight />
        </a>
      )}
      {p.source && (
        <a {...blank} href={p.source} className={'pill' + (p.url ? ' ghost' : '')}>
          GitHub <ArrowUpRight />
        </a>
      )}
    </div>
  )
}
function Dialog({ panel, open }: { panel: Panel; open: Open }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (panel) {
      ref.current!.showModal()
      ref.current!.scrollTop = 0
    }
  }, [panel])
  return (
    <dialog
      ref={ref}
      onClose={() => open(null)}
      aria-labelledby="dialog-title"
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close()
      }}
    >
      {panel && (
        <article className={panel === 'contact' ? 'contact-panel' : 'project-panel'}>
          <button
            className="round close"
            type="button"
            aria-label="关闭"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
          {panel === 'contact' ? (
            <>
              <img className="mail" src={asset(contactImage)} alt="" />
              <h2 id="dialog-title">联系我</h2>
              <p>欢迎在小红书或抖音私信我，聊聊 AI、设计或合作。</p>
              <Socials expanded />
            </>
          ) : (
            <>
              <img
                className={panel.model === 'still' ? 'screen camera' : 'screen'}
                src={asset(panel.image)}
                alt={panel.title + ' 项目预览'}
              />
              <div className="detail">
                <small>
                  {panel.type} · {panel.year}
                </small>
                <h2 id="dialog-title">{panel.title}</h2>
                <p>
                  {panel.question && <strong className="question">{panel.question}</strong>}
                  {panel.description}
                </p>
                <ProjectLinks project={panel} />
              </div>
            </>
          )}
        </article>
      )}
    </dialog>
  )
}

type Slide = {
  model: string
  name: string
  title: string
  image: string
  color: string
  labels: string[]
  panel: Panel
  flat?: boolean
}
const intro: Slide = {
  model: '',
  name: data.name,
  title: data.displayName,
  image: 'assets/toys/portrait.webp',
  color: '#f8c8a1',
  labels: data.roles,
  panel: null,
}
const contact: Slide = {
  model: 'mail',
  name: '联系我',
  title: 'Say Hi',
  image: contactImage,
  color: '#fc8073',
  labels: [data.studio, '联系我'],
  panel: 'contact',
}
const items: Slide[] = projects.map((p) => ({
  model: p.model || '',
  name: p.logo || p.title,
  title: p.backdrop || p.logo || p.title,
  image: p.toy || p.cover || p.image,
  flat: !p.toy,
  color: p.color || '#dae1e4',
  labels: p.type.split('·').map((s) => s.trim()),
  panel: p,
}))
const center = Math.ceil(items.length / 2)
const slides = [...items.slice(0, center), intro, ...items.slice(center), contact]

// Fit each word to the stage after the local font is available.
function Word({ text }: { text: string }) {
  const word = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = word.current!
    const fit = () => {
      const width = el.offsetWidth
      if (width)
        el.style.setProperty(
          '--fit',
          String(Math.min(el.parentElement!.clientWidth / width, el.parentElement!.clientHeight / 100)),
        )
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    observer.observe(el.parentElement!)
    return () => observer.disconnect()
  }, [text])
  return (
    <h1>
      <span ref={word}>{text}</span>
    </h1>
  )
}

function Hero({ open }: { open: Open }) {
  const [index, select] = useState(center)
  const current = slides[index]
  const reduced = useReducedMotion()
  const direction = useRef(1)
  const dock = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const step = (d: number) => {
    direction.current = d
    select((i) => (i + d + slides.length) % slides.length)
  }
  const pick = (i: number) => {
    direction.current = i < index ? -1 : 1
    select(i)
  }
  const visit = () =>
    current.panel ? open(current.panel) : document.getElementById('about')?.scrollIntoView()
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (
        document.querySelector('dialog[open]') ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        hero.current!.getBoundingClientRect().bottom < innerHeight * 0.45
      )
        return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        step(e.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])
  useLayoutEffect(() => {
    const bar = dock.current!,
      tile = bar.children[index] as HTMLElement
    bar.scrollTo({
      left: tile.offsetLeft + (tile.offsetWidth - bar.clientWidth) / 2,
      behavior: reduced ? 'instant' : 'smooth',
    })
  }, [index, reduced])
  const action =
    current === intro ? '关于我' : current === contact ? '联系我' : '查看' + current.name + '详情'
  return (
    <section id="home" ref={hero} aria-label="作品展台">
      <header>
        <a href="#home" className="brand" onClick={() => pick(center)}>
          <img src={asset('assets/icons/bunny.svg')} alt="" />
          {data.name} <b>AILab</b>
        </a>
        <nav aria-label="主导航">
          <a href="#home" onClick={() => pick(center)} aria-current="page">
            首页
          </a>
          <a href="#work">项目</a>
          <a href="#about">关于我</a>
        </nav>
        <button className="pill" onClick={() => open('contact')}>
          联系我 <ArrowUpRight />
        </button>
      </header>
      <div className="stage">
        <Word key={current.title} text={current.title} />
        <div className="ground" />
        <Viewer
          id={current.model}
          ids={slides.map((s) => s.model)}
          poster={asset(current.image)}
          label={current.name}
          action={action}
          visit={visit}
          dir={direction.current}
          reduced={!!reduced}
        />
        <span className="tag tag0">{current.labels[0]}</span>
        {current.panel ? (
          <button className="tag tag1 visit" onClick={visit}>
            {current === contact ? '联系我' : '查看项目'} <ArrowUpRight size={14} />
          </button>
        ) : (
          <span className="tag tag1">{current.labels[1]}</span>
        )}
      </div>
      <div className="picker" role="group" aria-label="选择作品">
        <button className="round prev" aria-label="上一个" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <div className="dock" ref={dock}>
          {slides.map((s, i) => (
            <button
              key={i}
              className="tile"
              onClick={() => (index === i ? visit() : pick(i))}
              aria-pressed={index === i}
              aria-label={s.name}
              style={{ '--tile': s.color } as React.CSSProperties}
            >
              <span className="label">{s.name}</span>
              <span className="thumb">
                <img draggable={false} src={asset(s.image)} alt="" className={s.flat ? 'fill' : ''} />
              </span>
            </button>
          ))}
        </div>
        <button className="round next" aria-label="下一个" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="status" aria-live="polite">
        {current.name} · {action}
      </div>
      <div className="baseline">
        <Socials />
        <button className="principle" onClick={visit}>
          {current === intro ? data.principle : current.panel === 'contact'
            ? '聊聊你的产品难题' : current.panel?.question || action}
        </button>
        <a className="scroll" href="#gallery">
          Scroll <ArrowDown size={15} />
        </a>
      </div>
    </section>
  )
}

function Gallery({ open }: { open: Open }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const right = useTransform(scrollYProgress, [0, 1], ['-24vw', '6vw'])
  const left = useTransform(scrollYProgress, [0, 1], ['6vw', '-24vw'])
  const reduced = useReducedMotion()
  const copies = Math.ceil(7 / Math.max(1, projects.length))
  return (
    <section id="gallery" aria-label="项目图集" ref={ref}>
      {[right, left].map((x, i) => (
        <motion.div className="strip" key={i} style={{ x: reduced ? 0 : x }}>
          {Array.from({ length: copies }, (_, k) =>
            projects.map((p, j) => {
              const item = projects[(j + i * 2) % projects.length]
              return (
                <button key={k + '-' + j} tabIndex={-1} onClick={() => open(item)}>
                  <img
                    loading="lazy"
                    src={asset((i ? item.image : item.cover) || item.image)}
                    alt={item.title}
                  />
                </button>
              )
            }),
          )}
        </motion.div>
      ))}
    </section>
  )
}

function Character({
  letter,
  i,
  length,
  progress,
}: {
  letter: string
  i: number
  length: number
  progress: MotionValue<number>
}) {
  const opacity = useTransform(progress, [i / (length + 5), (i + 6) / (length + 5)], [0.28, 1])
  return (
    <motion.span aria-hidden style={{ opacity }}>
      {letter}
    </motion.span>
  )
}
function About({ open }: { open: Open }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.94', 'end 0.69'] })
  const reduced = useReducedMotion()
  return (
    <section id="about" aria-label="关于我">
      <img
        src={asset('assets/avatar.png')}
        className="avatar"
        loading="lazy"
        alt={data.name + '的托腮漫画头像'}
      />
      <h2>Hi, 我是{data.name}</h2>
      <p ref={ref} aria-label={data.bio}>
        {reduced
          ? data.bio
          : Array.from(data.bio).map((letter, i) => (
              <Character
                key={i}
                letter={letter}
                i={i}
                length={data.bio.length}
                progress={scrollYProgress}
              />
            ))}
      </p>
      <div className="decisions">
        {data.decisions.map(({ project, title, reason, url }) => (
          <a key={url} href={url} {...blank}>
            <small>{project} <ArrowUpRight size={16} /></small>
            <strong>{title}</strong>
            <span>{reason}</span>
          </a>
        ))}
      </div>
      <button className="pill" onClick={() => open('contact')}>
        联系我 <ArrowUpRight />
      </button>
    </section>
  )
}
function Card({
  project: p,
  i,
  progress,
  open,
}: {
  project: Project
  i: number
  progress: MotionValue<number>
  open: Open
}) {
  const scale = useTransform(
    progress,
    [i / projects.length, 1],
    [1, 1 - Math.min(5, projects.length - i - 1) * 0.027],
  )
  const reduced = useReducedMotion()
  return (
    <motion.article
      className="card"
      style={{ scale: reduced ? 1 : scale, top: 16 + Math.min(i, 5) * 16 }}
    >
      <div className="card-top">
        <span className="number">{String(i + 1).padStart(2, '0')}</span>
        <div>
          <small>
            {p.type} · {p.year}
          </small>
          <h3>{p.title}</h3>
        </div>
        <ProjectLinks project={p} />
      </div>
      <div className="card-grid">
        <div className="card-text">
          <div className="toy-block" style={{ background: p.color }}>
            {p.toy && <img loading="lazy" src={asset(p.toy)} alt="" />}
          </div>
          <p>
            {p.question && <strong className="question">{p.question}</strong>}
            {p.description}
          </p>
        </div>
        <button
          className={p.model === 'still' ? 'screenshot camera' : 'screenshot'}
          aria-label={'查看' + p.title + '详情'}
          onClick={() => open(p)}
        >
          <img src={asset(p.image)} loading="lazy" alt={p.title + ' 项目预览'} />
        </button>
      </div>
    </motion.article>
  )
}
function Work({ open }: { open: Open }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return (
    <section id="work" aria-label="项目">
      <h2>
        Projects<sup>({String(projects.length).padStart(2, '0')})</sup>
      </h2>
      <div className="stack" ref={ref}>
        {projects.map((p, i) => (
          <Card project={p} key={i} i={i} progress={scrollYProgress} open={open} />
        ))}
      </div>
      {data.github && (
        <a {...blank} className="pill" href={data.github + '?tab=repositories'}>
          全部 GitHub 项目 <ArrowUpRight />
        </a>
      )}
    </section>
  )
}
function App() {
  const [panel, open] = useState<Panel>(null)
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <Hero open={open} />
        <Gallery open={open} />
        <About open={open} />
        <Work open={open} />
      </main>
      <footer>
        <Socials />
        <span>
          © {year} {data.studio}
        </span>
        <a href="#home">
          回到顶部 <ArrowUp size={16} />
        </a>
      </footer>
      <Dialog panel={panel} open={open} />
    </MotionConfig>
  )
}
document.title = data.studio + ' · ' + data.roles[0]
createRoot(document.getElementById('root')!).render(<App />)
