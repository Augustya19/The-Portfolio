import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { liveSites } from '../data'
import { Reveal, useFinePointer } from '../lib/motion'

const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** Types the address out, one character at a time, whenever it changes. */
function TypedUrl({ text, instant }: { text: string; instant: boolean }) {
  const [n, setN] = useState(instant ? text.length : 0)
  useEffect(() => {
    if (instant) return setN(text.length)
    setN(0)
    const t = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(t), v) : v + 1)), 22)
    return () => clearInterval(t)
  }, [text, instant])
  return (
    <span className="bw-url-text">
      {text.slice(0, n)}
      {n < text.length && <i className="bw-caret" />}
    </span>
  )
}

/**
 * The shipped projects, shown in a browser window you can actually play
 * with: pick a tab, then move the pointer over the screen to scroll the site.
 */
export function LiveSites() {
  const [active, setActive] = useState(0)
  const site = liveSites[active]
  const reduce = useReducedMotion()
  const fine = useFinePointer()
  const live = fine && !reduce

  const view = useRef<HTMLDivElement>(null)
  const max = useRef(0)
  // The newest page is the last one in the viewport (an old one may still be sliding out).
  const measure = () => {
    const pages = view.current?.querySelectorAll<HTMLImageElement>('.bw-page img')
    const img = pages?.[pages.length - 1]
    if (view.current && img) max.current = Math.max(0, img.offsetHeight - view.current.offsetHeight)
  }
  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Pointer height over the screen scrolls the page inside it.
  const t = useMotionValue(0)
  const pan = useSpring(t, { stiffness: 55, damping: 18, mass: 0.6 })
  const y = useTransform(pan, (v) => -v * max.current)
  const thumb = useTransform(pan, (v) => `${v * 100}%`)
  const thumbShift = useTransform(pan, (v) => `${-v * 100}%`)

  // The whole window leans a little toward the pointer.
  const tx = useMotionValue(0)
  const ty = useMotionValue(0)
  const rotateY = useSpring(useTransform(tx, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 20 })
  const rotateX = useSpring(useTransform(ty, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 20 })

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!live || !view.current) return
    const w = e.currentTarget.getBoundingClientRect()
    tx.set((e.clientX - w.left) / w.width - 0.5)
    ty.set((e.clientY - w.top) / w.height - 0.5)
    const v = view.current.getBoundingClientRect()
    t.set(Math.min(1, Math.max(0, (e.clientY - v.top - v.height * 0.12) / (v.height * 0.76))))
  }
  const onLeave = () => {
    tx.set(0)
    ty.set(0)
  }
  const pick = (i: number) => {
    if (i === active) return
    setActive(i)
    t.set(0)
  }

  return (
    <section id="live" className="section live" aria-labelledby="live-title">
      <div className="container">
        <Reveal>
          <div className="section-head">
            <p className="live-kicker"><span className="live-dot" aria-hidden="true" />Live right now</p>
            <h2 id="live-title">Sites I’ve shipped</h2>
            <p>Designed, built and deployed by me. Pick one and take it for a spin.</p>
          </div>
        </Reveal>

        <div className="live-grid">
          <div className="live-list" role="tablist" aria-label="Live sites">
            {liveSites.map((s, i) => (
              <button
                key={s.url}
                type="button"
                role="tab"
                id={`live-tab-${i}`}
                aria-selected={i === active}
                aria-controls="live-panel"
                className="live-tab"
                onClick={() => pick(i)}
              >
                {i === active && (
                  <motion.span
                    layoutId="live-pick"
                    className="live-pick"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="live-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="live-name">{s.name}</span>
                <span className="live-kind">{s.kind}</span>
              </button>
            ))}
          </div>

          <div className="live-screen" id="live-panel" role="tabpanel" aria-labelledby={`live-tab-${active}`}>
            <motion.div
              className="bw"
              onPointerMove={onMove}
              onPointerLeave={onLeave}
              style={live ? { rotateX, rotateY, transformPerspective: 1400 } : undefined}
            >
              <span className="bw-shadow" style={{ background: site.tone }} aria-hidden="true" />
              <div className="bw-bar">
                <span className="bw-dots" aria-hidden="true"><i /><i /><i /></span>
                <a className="bw-url" href={site.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${site.name} live site in a new tab`}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v6.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                  <TypedUrl text={host(site.url)} instant={!!reduce} />
                </a>
                <a className="bw-open" href={site.url} target="_blank" rel="noopener noreferrer">Visit ↗</a>
              </div>

              <div className="bw-view" ref={view} data-auto={!live && !reduce ? '' : undefined}>
                {!reduce && <span key={`load-${active}`} className="bw-load" aria-hidden="true" />}
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={site.url}
                    className="bw-page"
                    initial={reduce ? false : { opacity: 0, x: 60, scale: 0.97 }}
                    animate={{ opacity: 1, x: 0, scale: 1, transition: { type: 'spring', stiffness: 170, damping: 24, delay: reduce ? 0 : 0.42 } }}
                    exit={reduce ? undefined : { opacity: 0, x: -60, scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 170, damping: 24 }}
                  >
                    <motion.img
                      src={site.shot}
                      alt={`Screenshot of the ${site.name} website`}
                      draggable={false}
                      onLoad={measure}
                      style={live ? { y } : undefined}
                    />
                  </motion.div>
                </AnimatePresence>
                {live && (
                  <span className="bw-scroll" aria-hidden="true">
                    <motion.i style={{ top: thumb, y: thumbShift }} />
                  </span>
                )}
              </div>
            </motion.div>

            <div className="live-foot">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={site.url}
                  className="live-desc"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  {site.description}
                </motion.p>
              </AnimatePresence>
              {live && <span className="live-hand" aria-hidden="true">↑ move your cursor over the screen to scroll it</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
