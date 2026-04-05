import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';

const THEMES = [
  {
    key: 'biodiversity',
    label: 'Biodiversity & Nature',
    icon: (
      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z" />
      </svg>
    ),
    color: '#22c55e',
  },
  {
    key: 'adaptation',
    label: 'Adaptation & Resilience',
    icon: (
      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    ),
    color: '#3b82f6',
  },
  {
    key: 'collectiveAction',
    label: 'Collective Action',
    icon: (
      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
      </svg>
    ),
    color: '#f59e0b',
  },
  {
    key: 'technology',
    label: 'Climate Technology',
    icon: (
      <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23-.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
    color: '#a855f7',
  },
];

export default function SystemsThinking({ plan }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const systems = plan?.systemsThinking;

  if (!systems) return null;

  const bgClass = isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const textClass = isDark ? 'text-gray-300' : 'text-gray-700';
  const subtitleClass = isDark ? 'text-gray-500' : 'text-gray-400';

  return (
    <motion.div className={`${bgClass} border rounded-2xl p-6 space-y-5`} {...motionPresets.fadeIn}>
      <div>
        <div className="flex items-center gap-2 mb-0.5">
          <h2 className={`font-bold text-base tracking-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Systems Thinking
          </h2>
          <span className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${isDark ? 'border-gray-700 text-gray-500' : 'border-gray-300 text-gray-400'}`}>
            4 Climate Themes
          </span>
        </div>
        <p className={`text-xs ${subtitleClass}`}>
          How this single restoration connects to all dimensions of the climate crisis.
        </p>
      </div>

      {/* Center node */}
      <div className="relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {THEMES.map((t, i) => {
            const text = systems[t.key];
            if (!text) return null;
            return (
              <motion.div
                key={t.key}
                className="rounded-xl p-4 border flex gap-3"
                style={{
                  backgroundColor: `${t.color}08`,
                  borderColor: `${t.color}20`,
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.1 * i }}
              >
                <div
                  className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${t.color}15`, color: t.color }}
                >
                  {t.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold mb-1" style={{ color: t.color }}>
                    {t.label}
                  </p>
                  <p className={`${textClass} text-[13px] leading-relaxed`}>{text}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Interconnection label */}
      <div className="flex items-center gap-2 pt-1">
        <div className={`flex-1 h-px ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`} />
        <span className={`text-[9px] font-bold uppercase tracking-widest ${subtitleClass}`}>
          All themes interconnected
        </span>
        <div className={`flex-1 h-px ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`} />
      </div>
    </motion.div>
  );
}
