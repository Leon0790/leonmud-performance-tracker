import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const DOTS = [
  { top: '16%', left: '14%', size: 5, delay: 0.25 },
  { top: '28%', left: '62%', size: 4, delay: 0.5 },
  { top: '58%', left: '38%', size: 5, delay: 0.7 },
  { top: '72%', left: '76%', size: 4, delay: 0.4 },
  { top: '42%', left: '88%', size: 5, delay: 0.9 },
  { top: '80%', left: '22%', size: 4, delay: 1.05 },
];

/** One-shot sparkle shimmer shown when the dashboard opens. */
export default function SkySparkles() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {DOTS.map((dot, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0.25], scale: [0, 1, 0.7] }}
          transition={{ delay: dot.delay, duration: 1.5, ease: 'easeOut' }}
          className="absolute rounded-full bg-white ring-1 ring-brand-deep/20"
          style={{ top: dot.top, left: dot.left, width: dot.size, height: dot.size }}
        />
      ))}
    </div>
  );
}