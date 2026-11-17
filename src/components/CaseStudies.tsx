import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { caseStudies } from '../data'
import { CaseFinder } from './CaseFinder'
import { CaseFolder } from './CaseFolder'

export function CaseStudies() {
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  return (
    <section id="case-studies" className="section cases" aria-labelledby="cases-title">
      <div className="container">
        <div className="head-row" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="section-head">
            <h2 id="cases-title">Case Studies</h2>
            <p>Product thinking, user research and design in action.</p>
          </div>
          <button className="btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
            View all case studies
          </button>
        </div>

        <ul className="case-grid" role="list">
          {caseStudies.filter((c) => c.featured).map((study, i) => (
            <motion.li
              key={study.notion}
              initial={reduce ? false : { opacity: 0, y: 60, rotate: i % 2 ? 5 : -5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ type: 'spring', stiffness: 80, damping: 14, delay: (i % 4) * 0.08 }}
            >
              <CaseFolder study={study} />
            </motion.li>
          ))}
        </ul>
        <CaseFinder open={open} onClose={() => setOpen(false)} />
      </div>
    </section>
  )
}
