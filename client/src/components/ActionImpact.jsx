import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';

const ACTION_LABELS = {
  planted: 'Planted',
  removed_invasive: 'Removed',
  erosion_control: 'Erosion',
  documented: 'Documented',
  other: 'Other',
};

const ACTION_IMPACTS = {
  planted: 2,
  removed_invasive: 3,
  erosion_control: 3,
  documented: 1,
  other: 1,
};

const ACTION_COLORS = {
  planted: '#22c55e',
  removed_invasive: '#ef4444',
  erosion_control: '#f59e0b',
  documented: '#60a5fa',
  other: '#a78bfa',
};

const ACTION_FULL_LABELS = {
  planted: 'Planted native species',
  removed_invasive: 'Removed invasive species',
  erosion_control: 'Installed erosion control',
  documented: 'Documented / monitored',
  other: 'Other',
};

function Stat({ label, value, valueStyle }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-text-tertiary)' }}>{label}</span>
      <span className="text-xl font-black tabular-nums leading-none" style={valueStyle}>{value}</span>
    </div>
  );
}

const CustomTooltip = ({ active, payload, theme }) => {
  if (active && payload?.[0]) {
    const bg = theme === 'dark' ? '#1c1c1e' : '#f9fafb';
    const border = theme === 'dark' ? '#3f3f46' : '#e5e7eb';
    return (
      <div className="rounded-lg px-3 py-2 text-xs border" style={{ backgroundColor: bg, borderColor: border }}>
        <p style={{ color: 'var(--color-text-secondary)' }}>{payload[0].payload.fullLabel}</p>
        <p className="font-bold mt-0.5" style={{ color: payload[0].fill }}>
          {payload[0].value} {payload[0].value === 1 ? 'action' : 'actions'}
        </p>
      </div>
    );
  }
  return null;
};

export default function ActionImpact({ actions, submittedAt, healthScore }) {
  const { theme } = useTheme();

  const totalBoost = useMemo(
    () => actions.reduce((sum, a) => sum + (ACTION_IMPACTS[a.action_type] || 1), 0),
    [actions],
  );

  const currentScore = Math.min(100, (healthScore || 0) + totalBoost);

  const daysActive = useMemo(() => {
    if (!submittedAt) return 0;
    const diff = Date.now() - new Date(submittedAt).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }, [submittedAt]);

  const chartData = useMemo(() => {
    const counts = {};
    actions.forEach((a) => {
      counts[a.action_type] = (counts[a.action_type] || 0) + 1;
    });
    return Object.entries(ACTION_LABELS).map(([key, label]) => ({
      key,
      label,
      fullLabel: ACTION_FULL_LABELS[key],
      count: counts[key] || 0,
      color: ACTION_COLORS[key],
    })).filter((d) => d.count > 0);
  }, [actions]);

  const recent = useMemo(
    () => [...actions].sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at)).slice(0, 5),
    [actions],
  );

  const bgClass = theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const divideClass = theme === 'dark' ? 'divide-gray-800' : 'divide-gray-200';
  const chartAxisFill = theme === 'dark' ? '#52525b' : '#9ca3af';

  // Empty state — still show the metric grid but zeroed, with a prompt
  if (actions.length === 0) {
    return (
      <motion.div className={`${bgClass} border rounded-2xl overflow-hidden`} {...motionPresets.fadeIn}>
        <div className="px-6 pt-5 pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-4 h-4" style={{ color: 'var(--color-accent)' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
            <h2 className="font-bold text-base tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Field Impact</h2>
          </div>
          <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>Log field actions to start tracking ecosystem impact.</p>
        </div>
        <div className={`grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 ${divideClass}`}>
          <div className="px-6 py-4"><Stat label="Days Active" value={daysActive} valueStyle={{ color: 'var(--color-text-primary)' }} /></div>
          <div className="px-6 py-4"><Stat label="Total Actions" value={0} valueStyle={{ color: 'var(--color-text-tertiary)' }} /></div>
          <div className="px-6 py-4"><Stat label="Impact Points" value="+0" valueStyle={{ color: 'var(--color-text-tertiary)' }} /></div>
          <div className="px-6 py-4"><Stat label="Est. Score" value={healthScore || 0} valueStyle={{ color: 'var(--color-accent)' }} /></div>
        </div>
        <div className="px-6 py-8 text-center border-t" style={{ borderColor: 'var(--color-border)' }}>
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-secondary)' }}>No actions logged yet</p>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>Use the form above to record work on the ground — each action boosts the health score.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`${bgClass} border rounded-2xl overflow-hidden`}
      {...motionPresets.fadeIn}
    >
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-2 mb-1">
          <svg className="w-4 h-4" style={{ color: 'var(--color-accent)' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
          </svg>
          <h2 className="font-bold text-base tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Field Impact</h2>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>Progress driven by your logged field actions.</p>
      </div>

      {/* Stats row */}
      <div className={`grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 ${divideClass}`}>
        <div className="px-6 py-4">
          <Stat label="Days Active" value={daysActive} valueStyle={{ color: 'var(--color-text-primary)' }} />
        </div>
        <div className="px-6 py-4">
          <Stat label="Total Actions" value={actions.length} valueStyle={{ color: 'var(--color-text-primary)' }} />
        </div>
        <div className="px-6 py-4">
          <Stat label="Impact Points" value={`+${totalBoost}`} valueStyle={{ color: '#22c55e' }} />
        </div>
        <div className="px-6 py-4">
          <Stat label="Est. Score" value={currentScore} valueStyle={{ color: 'var(--color-accent)' }} />
        </div>
      </div>

      {/* Chart + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x" style={{ borderTop: '1px solid var(--color-border)', borderColor: 'var(--color-border)' }}>
        {/* Bar chart */}
        <div className="px-6 py-5">
          <p className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-text-tertiary)' }}>Actions by type</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={chartData} barSize={28} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: chartAxisFill }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10, fill: chartAxisFill }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip theme={theme} />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent timeline */}
        <div className="px-6 py-5">
          <p className="text-[11px] font-bold uppercase tracking-widest mb-4" style={{ color: 'var(--color-text-tertiary)' }}>Recent activity</p>
          <div className="space-y-3">
            {recent.map((a) => {
              const color = ACTION_COLORS[a.action_type] || 'var(--color-accent)';
              const impact = ACTION_IMPACTS[a.action_type] || 1;
              return (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="mt-0.5 w-2 h-2 rounded-full shrink-0 ring-2 ring-offset-1" style={{ backgroundColor: color, ringColor: `${color}40`, marginTop: '5px' }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {ACTION_FULL_LABELS[a.action_type] || a.action_type}
                      </p>
                      <span className="text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded-full" style={{ backgroundColor: '#22c55e18', color: '#22c55e' }}>
                        +{impact}
                      </span>
                    </div>
                    {a.notes && (
                      <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>{a.notes}</p>
                    )}
                    <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>
                      {new Date(a.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
