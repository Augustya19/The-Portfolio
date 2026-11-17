import { useEffect, useState } from 'react'

const SECTIONS: Array<[string, string]> = [
  ['top', 'hero.tsx'],
  ['about', 'about.tsx'],
  ['live', 'live-sites.tsx'],
  ['experience', 'experience.tsx'],
  ['case-studies', 'case-studies.tsx'],
  ['design-work', 'design-work.tsx'],
]

/** An editor status bar, shown only in Code mode. It follows the scroll. */
export function StatusBar() {
  const [on, setOn] = useState(false)
  const [file, setFile] = useState('hero.tsx')
  const [line, setLine] = useState(1)

  useEffect(() => {
    const onMode = (e: Event) => setOn((e as CustomEvent<boolean>).detail)
    window.addEventListener('modechange', onMode)
    return () => window.removeEventListener('modechange', onMode)
  }, [])

  useEffect(() => {
    if (!on) return
    let raf = 0
    const update = () => {
      raf = 0
      setLine(Math.max(1, Math.round(window.scrollY / 22)))
      let current = SECTIONS[0][1]
      for (const [id, name] of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = name
      }
      setFile(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [on])

  if (!on) return null
  return (
    <div className="statusbar" aria-hidden="true">
      <span className="sb-branch">⎇ main</span>
      <span className="sb-ok">✓ 0 problems</span>
      <span className="sb-file">src/{file}</span>
      <span className="sb-push" />
      <span>Ln {line}, Col 1</span>
      <span className="sb-hide">UTF-8</span>
      <span className="sb-hide">TypeScript React</span>
    </div>
  )
}
