import { useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { designWork, profile, type WorkCategory } from '../data'

type Filter = 'All' | Exclude<WorkCategory, 'UI/UX'>
const filters: Filter[] = ['All', 'Illustration', 'Branding']
const PAGE = 6
// Interface work lives in the case studies and live sites, so this gallery is visual work only.
const works = designWork.filter((w) => w.category !== 'UI/UX')
const artTones = ['blue', 'yellow', 'pink', 'peach', 'cobalt', 'ink'] as const
const tilts = [-2.5, 2, -1.5, 3, -3, 1.5]

function count(f: Filter) {
  return f === 'All' ? works.length : works.filter((w) => w.category === f).length
}

export function DesignWork() {
  const [active, setActive] = useState<Filter>('All')
  const [shown, setShown] = useState(PAGE)
  const reduce = useReducedMotion()
  const [broken, setBroken] = useState<Record<string, boolean>>({})
  const matching = active === 'All' ? works : works.filter((w) => w.category === active)
  const items = matching.slice(0, shown)
  const hidden = matching.length - items.length

  return (
    <section id="design-work" className="section work-section" aria-labelledby="work-title">
      <div className="container">
        <div className="head-row" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="section-head">
            <h2 id="work-title">Design Work</h2>
            <p>A collection of my visual explorations, from illustrations to brands.</p>
          </div>
          <a className="btn" href={profile.behance} target="_blank" rel="noopener noreferrer">
            View my Behance
          </a>
        </div>

        <div className="filters" role="group" aria-label="Filter design work">
          {filters.map((f) => (
            <button key={f} className="filter-chip" aria-pressed={active === f} onClick={() => { setActive(f); setShown(PAGE) }}>
              {f}
              <span className="chip-count">{count(f)}</span>
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <p className="empty-state">Nothing in this category yet.</p>
        ) : (
          <div className="work-grid">
            <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item, i) => {
              const n = designWork.indexOf(item)
              return (
                <motion.a
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: -70, scale: 1.08, rotate: tilts[n % tilts.length] * 4 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ type: 'spring', stiffness: 150, damping: 10, mass: 0.8, delay: (i % 3) * 0.12, layout: { type: 'spring', stiffness: 160, damping: 22 } }}
                  className="note-card"
                  key={item.link}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.title}, ${item.category}. Opens on Behance in a new tab.`}
                  style={{ '--tilt': `${tilts[n % tilts.length]}deg` } as CSSProperties}
                >
                  <svg className="clip" viewBox="0 0 20 44" aria-hidden="true">
                    <path d="M6 30V9a4 4 0 0 1 8 0v24a6 6 0 0 1-12 0V12" fill="none" stroke="#9A9AA2" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <div className={`note-art art-${artTones[n % artTones.length]}`}>
                    {!item.image || broken[item.link] ? (
                      <span className="art-placeholder">{item.title}</span>
                    ) : (
                      <img
                        src={item.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={item.focus ? { objectPosition: item.focus } : undefined}
                        referrerPolicy="no-referrer"
                        onError={() => setBroken((b) => ({ ...b, [item.link]: true }))}
                      />
                    )}
                  </div>
                  <div className="note-text">
                    <h3 className="note-title">{item.title}</h3>
                    <span className="note-category">{item.category}</span>
                  </div>
                </motion.a>
              )
            })}
            </AnimatePresence>
          </div>
        )}

        {hidden > 0 && (
          <div className="work-more">
            <button className="btn btn-quiet" onClick={() => setShown((n) => n + PAGE)}>
              Show more
              <span className="chip-count">{Math.min(PAGE, hidden)}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
