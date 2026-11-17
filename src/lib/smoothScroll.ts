import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/**
 * Gentle momentum scrolling on desktop. Phones and tablets keep their native
 * scrolling, and it stays off for anyone who has asked for less motion.
 */
export function startSmoothScroll() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!fine || reduce) return
  document.documentElement.style.scrollBehavior = 'auto'
  const lenis = new Lenis({ duration: 1.05, wheelMultiplier: 0.95, anchors: { offset: -72 }, autoRaf: true })
  // Let the case-study window and other scrollable panels scroll on their own.
  document.querySelectorAll('[data-lenis-prevent], .mac, .bw-view').forEach((el) => el.setAttribute('data-lenis-prevent', ''))
  return lenis
}
