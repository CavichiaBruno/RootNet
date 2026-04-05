import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceDot,
} from 'recharts';
import { useTheme } from '../hooks/useTheme';
import { healthColor, healthLabel } from '../utils/health.js';
import { motionPresets } from '../config/motionPresets';

function RadialGauge({ score }) {
  const { theme } = useTheme();
  const c = Math.max(0, Math.min(100, score || 0));
  const color = healthColor(c);
  const r = 46; const cx = 54; const cy = 54;
  const startA = 215; const totalA = 290;
  const angle = startA + (c / 100) * totalA;
  const xy = (a, rad) => {
    const rd = ((a - 90) * Math.PI) / 180;
    return { x: cx + rad * Math.cos(rd), y: cy + rad * Math.sin(rd) };
  };
  const arc = (a1, a2, rad) => {
    const p1 = xy(a1, rad), p2 = xy(a2, rad);
    return `M ${p1.x} ${p1.y} A ${rad} ${rad} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
  };

  const bgStroke = theme === 'dark' ? '#27272a' : '#e5e7eb';
  const textFill = theme === 'dark' ? '#52525b' : '#9ca3af';

  return (
    <motion.svg width="108" height="96" viewBox="0 0 108 96" {...motionPresets.scaleIn}>
      <path d={arc(startA, startA + totalA, r)} fill="none" stroke={bgStroke} strokeWidth="10" strokeLinecap="round" />
      {c > 0 && <path d={arc(startA, angle, r)} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />}
      <text x={cx} y={cy + 5} textAnchor="middle" fill={color} fontSize="20" fontWeight="800">{c}</text>
      <text x={cx} y={cy + 18} textAnchor="middle" fill={textFill} fontSize="9">/100</text>
    </motion.svg>
  );
}

// Synthetic recovery projection based on current health score
function buildProjection(healthScore) {
  const h = Math.max(0, Math.min(100, healthScore || 0));
  const boost = (100 - h) * 0.65; // max possible recovery
  return [
    { t: 'Now', score: h },
    { t: '3 mo', score: Math.round(Math.min(100, h + boost * 0.15)) },
    { t: '6 mo', score: Math.round(Math.min(100, h + boost * 0.35)) },
    { t: '1 yr', score: Math.round(Math.min(100, h + boost * 0.60)) },
    { t: '2 yr', score: Math.round(Math.min(100, h + boost * 0.85)) },
  ];
}

const ACTION_IMPACTS_ECO = {
  planted: 2,
  removed_invasive: 3,
  erosion_control: 3,
  documented: 1,
  other: 1,
};

const CustomTooltip = ({ active, payload, theme }) => {
  if (active && payload?.length) {
    const bgClass = theme === 'dark' ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300';
    const textClass = theme === 'dark' ? 'text-gray-200' : 'text-gray-800';
    return (
      <div className={`${bgClass} border rounded-lg px-3 py-2 text-xs ${textClass} space-y-0.5`}>
        {payload.map((p) => (
          <div key={p.dataKey}>
            {p.name}: <span className="font-bold" style={{ color: p.stroke || p.fill }}>{p.value}</span>/100
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function EcoDashboard({ plan, speciesCount, actions = [], submittedAt }) {
  const { theme } = useTheme();

  if (!plan) return null;
  const proj = buildProjection(plan.healthScore);
  const boost = proj[proj.length - 1].score - proj[0].score;
  const actionsCount = Array.isArray(plan.priorityActions) ? plan.priorityActions.length : 1;
  const timelineShort = plan.timeline?.split(' ').slice(0, 3).join(' ') || '—';

  const fieldBoost = actions.reduce((sum, a) => sum + (ACTION_IMPACTS_ECO[a.action_type] || 1), 0);
  const currentScore = fieldBoost > 0 ? Math.min(100, plan.healthScore + fieldBoost) : null;

  const daysActive = submittedAt
    ? Math.max(0, Math.floor((Date.now() - new Date(submittedAt).getTime()) / 86400000))
    : null;

  const bgClass = theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const divideClass = theme === 'dark' ? 'divide-gray-800' : 'divide-gray-200';
  const chartGridStroke = theme === 'dark' ? '#27272a' : '#e5e7eb';
  const chartTextFill = theme === 'dark' ? '#52525b' : '#9ca3af';
  const chartLabelFill = theme === 'dark' ? '#52525b' : '#9ca3af';

  return (
    <motion.div
      className={`${bgClass} border rounded-2xl overflow-hidden flex flex-col lg:flex-row lg:items-stretch lg:divide-x ${divideClass} divide-y lg:divide-y-0`}
      {...motionPresets.fadeIn}
    >
      {/* Gauge */}
      <motion.div
        className="px-6 py-5 flex flex-row lg:flex-col items-center justify-start lg:justify-center gap-4 lg:gap-1 shrink-0"
        variants={motionPresets.staggerItem}
      >
        <RadialGauge score={plan.healthScore} />
        <div className="lg:text-center">
          <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} mb-1`}>
            Health Score
          </p>
          <motion.span
            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full tracking-wide uppercase inline-block"
            style={{ background: `${healthColor(plan.healthScore)}18`, color: healthColor(plan.healthScore) }}
            {...motionPresets.scaleInSpring}
          >
            {healthLabel(plan.healthScore)}
          </motion.span>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        className={`px-7 py-5 flex flex-col justify-center gap-4 shrink-0 lg:min-w-[180px] ${theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'}`}
        variants={motionPresets.staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <StatRow label="Species Observed" value={speciesCount} />
        <StatRow label="Recovery (2 yr)" value={`+${boost} pts`} />
        {currentScore !== null
          ? <StatRow label="Est. Current" value={currentScore} highlight />
          : <StatRow label="Priority Actions" value={actionsCount} />
        }
        {daysActive !== null
          ? <StatRow label="Days Active" value={daysActive} />
          : <StatRow label="Timeline" value={timelineShort} />
        }
      </motion.div>

      {/* Chart */}
      <motion.div
        className="flex-1 px-7 py-5 min-w-0"
        {...motionPresets.slideInUp}
      >
        <div className="flex items-center justify-between mb-4">
          <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
            Projected Recovery
          </p>
          {currentScore !== null && (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[10px]" style={{ color: '#22c55e' }}>
                <span className="inline-block w-3 h-0.5 rounded" style={{ backgroundColor: '#22c55e' }} /> Projected
              </span>
              <span className="flex items-center gap-1 text-[10px]" style={{ color: '#f59e0b' }}>
                <span className="inline-block w-3 h-0.5 rounded" style={{ backgroundColor: '#f59e0b' }} /> Actual
              </span>
            </div>
          )}
        </div>
        <ResponsiveContainer width="100%" height={130}>
          <AreaChart data={proj} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={chartGridStroke} strokeDasharray="4 4" />
            <XAxis dataKey="t" tick={{ fill: chartTextFill, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: chartTextFill, fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip theme={theme} />} />
            <Area
              type="monotone"
              dataKey="score"
              name="Projected"
              stroke="#22c55e"
              strokeWidth={2.5}
              fill="url(#rg)"
              dot={{ fill: '#22c55e', r: 3.5, strokeWidth: 0 }}
              activeDot={{ r: 5.5, fill: '#22c55e' }}
            />
            {currentScore !== null && (
              <ReferenceDot
                x="Now"
                y={currentScore}
                r={6}
                fill="#f59e0b"
                stroke="#fff"
                strokeWidth={2}
                label={{ value: `${currentScore}`, position: 'top', fontSize: 10, fill: '#f59e0b' }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  );
}

function StatRow({ label, value, highlight }) {
  const { theme } = useTheme();
  const labelClass = theme === 'dark' ? 'text-gray-500' : 'text-gray-600';
  const valueClass = highlight ? 'text-green-400' : (theme === 'dark' ? 'text-gray-100' : 'text-gray-900');

  return (
    <motion.div
      className="flex items-center justify-between gap-8"
      variants={motionPresets.staggerItem}
    >
      <span className={`${labelClass} text-xs whitespace-nowrap`}>{label}</span>
      <span className={`${valueClass} text-sm font-semibold tabular-nums`}>{value ?? '—'}</span>
    </motion.div>
  );
}
