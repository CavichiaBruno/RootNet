import { motion } from 'framer-motion';
import { useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { healthTailwind, healthLabel } from '../utils/health.js';
import { motionPresets } from '../config/motionPresets';

function AnimatedNumber({ value }) {
  const motionValue = useMotionValue(0);
  const displayValue = useTransform(motionValue, Math.round);

  useEffect(() => {
    motionValue.set(value != null ? value : 0);
  }, [value, motionValue]);

  return <motion.span>{displayValue}</motion.span>;
}

export default function HealthBadge({ score, size = 'md' }) {
  const bg = healthTailwind(score);
  const label = healthLabel(score);

  const sizeClass = size === 'lg'
    ? 'text-base px-3 py-1.5 gap-2'
    : 'text-xs px-2 py-1 gap-1.5';

  return (
    <motion.span
      className={`inline-flex items-center font-semibold rounded-full text-white ${bg} ${sizeClass}`}
      {...motionPresets.scaleInSpring}
      whileHover="hoverScale"
      variants={{
        hoverScale: { scale: 1.05 },
      }}
    >
      <motion.span className="w-1.5 h-1.5 rounded-full bg-white/50" />
      {score != null ? (
        <>
          <AnimatedNumber value={score} />
          <span>/100</span>
        </>
      ) : (
        '—'
      )}
      {' · '}
      {label}
    </motion.span>
  );
}
