import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';

export default function SpeciesCard({ species }) {
  const { theme } = useTheme();
  const pct = Math.round(species.score * 100);

  const barColor = pct > 80 ? 'bg-green-500' : pct > 60 ? 'bg-yellow-500' : 'bg-gray-400';
  const bgClass = theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-200';
  const textClass = theme === 'dark' ? 'text-gray-100' : 'text-gray-900';
  const secondaryTextClass = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
  const progressBgClass = theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300';

  return (
    <motion.div
      className={`${bgClass} rounded-lg p-3 border flex items-center gap-3`}
      {...motionPresets.scaleIn}
      whileHover="hoverScale"
      variants={{
        hoverScale: { scale: 1.05, y: -4 },
      }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex-1 min-w-0">
        <motion.p className={`${textClass} font-medium text-sm truncate italic`}>{species.name}</motion.p>
        {species.commonName && (
          <motion.p className={`${secondaryTextClass} text-xs truncate not-italic`}>
            {species.commonName}
          </motion.p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className={`text-xs ${secondaryTextClass} font-mono`}>{pct}%</span>
        <motion.div className={`w-16 h-1.5 ${progressBgClass} rounded-full overflow-hidden`}>
          <motion.div
            className={`h-full rounded-full ${barColor}`}
            initial={{ width: '0%' }}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.2 }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
