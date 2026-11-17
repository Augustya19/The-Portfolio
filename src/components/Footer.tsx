import type { CSSProperties } from 'react'
import { profile } from '../data'
import { useInViewOnce } from '../lib/useInView'
import { Marquee } from './Marquee'

const band = ['Let’s make something together', 'Design it', 'Build it', 'Ship it']

function Check({ done, n = 0 }: { done: boolean; n?: number }) {
  return (
    <svg className={`todo-box${done ? ' is-done' : ''}`} viewBox="0 0 28 28" aria-hidden="true" style={{ '--n': n } as CSSProperties}>
      <path className="todo-square" d="M5 6.5c5-1.2 12.5-1.4 17.6-.6.8 5.6.9 11.4.2 16.4-5.6.8-11.8.9-17.3.2-.9-5.3-1-10.8-.5-16z" />
      <path className="todo-tick" d="M8 14.5l4.2 4.3L22.5 6" />
    </svg>
  )
}

export function Footer() {
  const [noteRef, noteIn] = useInViewOnce<HTMLDivElement>(0.6)
  return (
    <footer className="footer">
      <Marquee words={band} className="marquee-band" speed={80} />
      <div className="container footer-top">
        <div>
          <h2 className="footer-signoff">Let’s make something together.</h2>
          <a className="footer-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>

        <div className="sticky" aria-label="Augustya's to-do list" ref={noteRef} data-in={noteIn || undefined}>
          <span className="sticky-tape" aria-hidden="true" />
          <p className="sticky-title">to-do</p>
          <ul className="todo">
            <li className="is-done" style={{ '--n': 0 } as CSSProperties}><Check done n={0} />design it</li>
            <li className="is-done" style={{ '--n': 1 } as CSSProperties}><Check done n={1} />build it</li>
            <li className="is-done" style={{ '--n': 2 } as CSSProperties}><Check done n={2} />ship it</li>
            <li className="todo-open">
              <a href={`mailto:${profile.email}?subject=${encodeURIComponent('Let’s work together')}`}>
                <Check done={false} />
                hire Augustya
              </a>
              <span className="todo-nudge" aria-hidden="true">↖ this one’s on you</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-inner">
        <a className="nav-logo" href="#top">{profile.brand}</a>
        <div className="footer-links">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.behance} target="_blank" rel="noopener noreferrer">Behance</a>
        </div>
        <span className="footer-copy">© 2026 {profile.name}</span>
      </div>
    </footer>
  )
}
