import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { profile } from '../data'
import { Reveal, useFinePointer } from '../lib/motion'

export function About() {
  const badgeRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const live = fine && !reduce

  // The badge leans toward the pointer, and can be pulled on its lanyard.
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), { stiffness: 140, damping: 16 })
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), { stiffness: 140, damping: 16 })
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width - 0.5)
    py.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    px.set(0)
    py.set(0)
  }

  useEffect(() => {
    const el = badgeRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id="about" className="section container" aria-labelledby="about-title">
      <div className="about-grid">
        <div className="badge-wrap" ref={badgeRef} data-in={inView || undefined}>
          <motion.div
            className="badge-pull"
            drag={live}
            dragSnapToOrigin
            dragElastic={0.35}
            dragConstraints={{ left: -60, right: 60, top: -10, bottom: 90 }}
            dragTransition={{ bounceStiffness: 260, bounceDamping: 9 }}
            whileDrag={{ scale: 1.04, cursor: 'grabbing' }}
            onPointerMove={live ? onMove : undefined}
            onPointerLeave={live ? onLeave : undefined}
            style={live ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
          >
          <img
            draggable={false}
            className="id-badge"
            src="assets/badge.webp"
            width={1100}
            height={1332}
            alt="Augustya's ID badge on a blue floral lanyard, reading Augustya, Creative License"
          />
          </motion.div>
          {live && <span className="badge-nudge" aria-hidden="true">pull me ↑</span>}
        </div>

        <Reveal>
          <h2 id="about-title" className="about-title">
            About me
          </h2>
          <p className="about-body">{profile.summary}</p>
          <ul className="tags" aria-label="Focus areas">
            {profile.tags.map((tag) => (
              <li key={tag} className="tag">{tag}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.12}>
          <h3 className="connect-title">Let’s connect</h3>
          <ul className="contact-list">
            <li>
              <span className="contact-label">Email</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
            <li>
              <span className="contact-label">Phone</span>
              <a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>{profile.phone}</a>
            </li>
            <li>
              <span className="contact-label">GitHub</span>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">github.com/Augustya19</a>
            </li>
            <li>
              <span className="contact-label">Behance</span>
              <a href={profile.behance} target="_blank" rel="noopener noreferrer">behance.net/augustyayadav</a>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
