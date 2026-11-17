import { useEffect, useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'

const skills = ['Graphic design', 'UI/UX', 'Illustration', 'Web design', 'Figma to code', 'Branding']

function Row({ words }: { words: string[] }) {
  return (
    <span className="marquee-row">
      {words.map((w, i) => (
        <span key={w + i} className="marquee-item">
          {w}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1c.8 6.2 4.8 10.2 11 11-6.2.8-10.2 4.8-11 11-.8-6.2-4.8-10.2-11-11 6.2-.8 10.2-4.8 11-11z" />
          </svg>
        </span>
      ))}
    </span>
  )
}

/**
 * A band of words that drifts on its own and speeds up (and leans) with the
 * scroll, in whichever direction the page is moving.
 */
export function Marquee({ words = skills, className = '', speed = 60 }: { words?: string[]; className?: string; speed?: number }) {
  const reduce = useReducedMotion()
  const rowRef = useRef<HTMLSpanElement>(null)
  const width = useRef(0)
  const x = useMotionValue(0)
  const dir = useRef(1)
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 40 })
  const boost = useTransform(velocity, [-2500, 0, 2500], [-5, 0, 5], { clamp: true })
  const skew = useTransform(velocity, [-2500, 0, 2500], [8, 0, -8], { clamp: true })

  useEffect(() => {
    const el = rowRef.current
    if (!el) return
    const measure = () => (width.current = el.getBoundingClientRect().width)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useAnimationFrame((_, delta) => {
    if (reduce || !width.current) return
    const b = boost.get()
    if (b > 0.3) dir.current = 1
    else if (b < -0.3) dir.current = -1
    const step = (dir.current * speed + b * speed) * (Math.min(delta, 50) / 1000)
    let next = x.get() - step
    if (next <= -width.current) next += width.current
    if (next > 0) next -= width.current
    x.set(next)
  })

  return (
    <div className={`marquee ${className}`} role="presentation" aria-hidden="true">
      <motion.div className="marquee-track" style={{ x, skewX: reduce ? 0 : skew }}>
        <span ref={rowRef} style={{ display: 'flex' }}><Row words={words} /></span>
        <Row words={words} />
        <Row words={words} />
      </motion.div>
    </div>
  )
}
