import { motion, useReducedMotion } from 'framer-motion'

/** Fades content in and up by 12px, once, as it scrolls into view. Skipped for people who prefer reduced motion. */
export default function Reveal({ children, delay = 0, className }) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}