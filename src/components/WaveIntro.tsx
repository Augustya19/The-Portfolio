import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { SCROLL_SPRING } from '../lib/motion'

const SEGMENTS = 10

function Lemon() {
  const pt = (a: number, r: number) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden="true">
      <circle r="104" fill="#F5B21F" />
      <circle r="97" fill="#FED358" />
      <circle r="88" fill="#FFFBF8" />
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const a = (i * 2 * Math.PI) / SEGMENTS
        const b = ((i + 1) * 2 * Math.PI) / SEGMENTS
        return <path key={i} d={`M${pt(a + 0.07, 13)} L${pt(a + 0.05, 78)} A78 78 0 0 1 ${pt(b - 0.05, 78)} L${pt(b - 0.07, 13)} Z`} fill="#FFE27A" />
      })}
      <circle r="9" fill="#FFFBF8" />
    </svg>
  )
}

// Droplets thrown up either side of the lemon as it lands: [side, drift, peak height, size, start]
const DROPS: Array<[number, number, number, number, number]> = [
  [-1, 150, 150, 22, 0.32], [-1, 90, 210, 16, 0.33], [-1, 210, 110, 13, 0.34], [-1, 40, 170, 11, 0.35],
  [1, 140, 190, 20, 0.32], [1, 80, 130, 14, 0.335], [1, 220, 160, 17, 0.34], [1, 35, 220, 12, 0.35],
]

function Drop({ p, d }: { p: MotionValue<number>; d: [number, number, number, number, number] }) {
  const [side, drift, peak, size, start] = d
  const end = start + 0.22
  const t = useTransform(p, [start, end], [0, 1], { clamp: true })
  // start at the lemon's rim on the waterline, then arc outward
  const x = useTransform(t, (v) => side * (95 + drift * v))
  const y = useTransform(t, (v) => -peak * 4 * v * (1 - v))
  const opacity = useTransform(p, [start, start + 0.015, end - 0.05, end], [0, 1, 1, 0])
  const scale = useTransform(t, [0, 0.35, 1], [0.3, 1, 0.55])
  return <motion.i className="wave-drop" style={{ x, y, opacity, scale, width: size, height: size * 1.25 }} />
}

/**
 * The hand-off from the resume board to the case studies: a lemon from the
 * desk waits on the grid paper, a cobalt wave rises under it and carries it
 * off, and the wave becomes the Case Studies section.
 */
export function WaveIntro() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, SCROLL_SPRING)

  // Crest height in vh from the top of the stage: starts below, ends above.
  const crest = useTransform(p, [0, 0.82], [104, -14], { clamp: true })
  const waveY = useTransform(crest, (v) => `${v}vh`)
  const lemonY = useTransform(crest, (v) => `${Math.min(50, v - 2)}vh`)
  const lemonRotate = useTransform(p, [0, 1], [-20, 300])
  const lemonScale = useTransform(p, [0, 0.35, 0.8], [0.72, 1, 0.82])
  const hintOpacity = useTransform(p, [0, 0.18], [1, 0])
  const lineOpacity = useTransform(p, [0.5, 0.75], [0, 1])
  const lineY = useTransform(p, [0.5, 0.8], [40, 0])

  if (reduce) return null

  return (
    <div className="wave-intro" ref={ref} aria-hidden="true">
      <div className="wave-stage">
        <motion.p className="wave-hint" style={{ opacity: hintOpacity }}>keep scrolling, it gets juicier</motion.p>

        <motion.div className="wave-fill" style={{ y: waveY }}>
          <svg className="wave-edge" viewBox="0 0 1200 60" preserveAspectRatio="none">
            <path d="M0 30 Q75 0 150 30 T300 30 T450 30 T600 30 T750 30 T900 30 T1050 30 T1200 30 V62 H0Z" />
          </svg>
        </motion.div>

        <motion.div className="wave-lemon" style={{ y: lemonY }}>
          <motion.div className="wave-lemon-spin" style={{ rotate: lemonRotate, scale: lemonScale }}>
            <Lemon />
          </motion.div>
        </motion.div>

        <motion.div className="wave-splash" style={{ y: waveY }}>
          {DROPS.map((d, i) => (
            <Drop key={i} p={p} d={d} />
          ))}
        </motion.div>

        <motion.p className="wave-line" style={{ opacity: lineOpacity, y: lineY }}>
          Now for the <em>thinking</em> part.
        </motion.p>
      </div>
    </div>
  )
}
