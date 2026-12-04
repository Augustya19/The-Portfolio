import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/jetbrains-mono'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startSmoothScroll } from './lib/smoothScroll'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

const lenis = startSmoothScroll()

// Open straight at a section when the link carries one, e.g. /#case-studies.
// The page renders after the browser's own jump, so jump again once it is laid out.
function jumpToHash() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const el = id ? document.getElementById(id) : null
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -72, immediate: true, force: true })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'auto' })
}
if (window.location.hash) {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  // React mounts a beat after load, so wait for the section, then settle twice
  // in case images or the intro shift the layout.
  let tries = 0
  const wait = setInterval(() => {
    tries += 1
    if (document.getElementById(decodeURIComponent(window.location.hash.slice(1))) || tries > 60) {
      clearInterval(wait)
      jumpToHash()
      setTimeout(jumpToHash, 500)
      setTimeout(jumpToHash, 1500)
    }
  }, 50)
}
