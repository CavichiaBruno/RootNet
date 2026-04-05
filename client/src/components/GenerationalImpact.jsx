import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';

const GENERATIONS = [
  {
    key: 'shortTerm',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    label: '1–2 Years',
    subtitle: 'What you will see',
    color: '#22c55e',
  },
  {
    key: 'mediumTerm',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
      </svg>
    ),
    label: '5–10 Years',
    subtitle: 'What your children inherit',
    color: '#3b82f6',
  },
  {
    key: 'longTerm',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
    label: '25–50 Years',
    subtitle: "Your grandchildren's legacy",
    color: '#a855f7',
  },
];

export default function GenerationalImpact({ plan, sourceCount = 0 }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const impact = plan?.generationalImpact;

  if (!impact) return null;

  const bgClass = isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const textClass = isDark ? 'text-gray-300' : 'text-gray-700';
  const subtitleClass = isDark ? 'text-gray-500' : 'text-gray-400';

  return (
    <motion.div className={`${bgClass} border rounded-2xl p-6 space-y-5`} {...motionPresets.fadeIn}>
      <div>
        <h2 className={`font-bold text-base tracking-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
          Generational Impact
        </h2>
        <p className={`text-xs mt-0.5 ${subtitleClass}`}>
          Your restoration echoes across generations — from today's work to your grandchildren's world.
        </p>
      </div>

      <div className="relative">
        {/* Vertical connector line */}
        <motion.div
          className={`absolute left-[19px] top-10 w-px ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}
          initial={{ height: 0 }}
          animate={{ height: 'calc(100% - 40px)' }}
          transition={{ duration: 0.8, delay: 0.3 }}
        />

        <div className="space-y-6">
          {GENERATIONS.map((gen, i) => {
            const text = impact[gen.key];
            if (!text) return null;
            return (
              <motion.div
                key={gen.key}
                className="flex gap-4"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 * i }}
              >
                <div
                  className="shrink-0 z-10 w-10 h-10 rounded-full flex items-center justify-center border"
                  style={{
                    backgroundColor: `${gen.color}15`,
                    borderColor: `${gen.color}30`,
                    color: gen.color,
                  }}
                >
                  {gen.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-sm font-bold" style={{ color: gen.color }}>
                      {gen.label}
                    </span>
                    <span className={`text-[10px] uppercase tracking-wider font-semibold ${subtitleClass}`}>
                      {gen.subtitle}
                    </span>
                  </div>
                  <p className={`${textClass} text-sm leading-relaxed`}>{text}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {sourceCount > 0 && (
        <p className={`text-[10px] ${subtitleClass} border-t pt-3`} style={{ borderColor: isDark ? '#27272a' : '#e5e7eb' }}>
          Projections grounded in{' '}
          <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
            {sourceCount} verified sources
          </span>{' '}
          on indigenous land stewardship and regional climate vulnerability.
        </p>
      )}
    </motion.div>
  );
}
