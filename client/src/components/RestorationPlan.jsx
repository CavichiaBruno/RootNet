import { motion } from 'framer-motion';
import { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot } from 'recharts';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';

// Extract ALL scientific (Latin binomial) names from AI text.
// Only grabs names inside parentheses like "(Copernicia alba)" to avoid false positives.
// Falls back to leading binomials if no parenthesized names found.
function extractAllSpeciesNames(text) {
  if (!text) return [];
  const names = new Set();
  // 1) Names inside parentheses: (Genus species) — most reliable
  const parenMatches = text.matchAll(/\(([A-Z][a-z]+ [a-z]+(?:\s[a-z]+)?)\)/g);
  for (const m of parenMatches) names.add(m[1].trim());
  // 2) If no parenthesized names found, try leading binomial
  if (names.size === 0) {
    const leading = text.match(/^([A-Z][a-z]{2,} [a-z]{2,})/);
    if (leading) names.add(leading[1].trim());
  }
  return [...names];
}

// Fetch photos for MULTIPLE species at once
function useMultiSpeciesPhotos(names) {
  const [photoMap, setPhotoMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!names.length) { setLoading(false); return; }
    setLoading(true);
    setPhotoMap({});

    Promise.all(
      names.map(async (name) => {
        try {
          const url = new URL('https://api.inaturalist.org/v1/observations');
          url.searchParams.set('taxon_name', name);
          url.searchParams.set('quality_grade', 'research');
          url.searchParams.set('photos', 'true');
          url.searchParams.set('per_page', '6');
          url.searchParams.set('order_by', 'votes');
          const res = await fetch(url.toString(), { headers: { 'User-Agent': 'RootNet/1.0' } });
          const data = await res.json();
          const seen = new Set();
          const photos = [];
          for (const obs of data.results || []) {
            const raw = obs.photos?.[0]?.url;
            if (!raw || seen.has(raw)) continue;
            seen.add(raw);
            photos.push(raw.replace('square', 'medium'));
            if (photos.length >= 3) break;
          }
          return { name, photos };
        } catch {
          return { name, photos: [] };
        }
      })
    )
      .then((results) => {
        const map = {};
        for (const { name, photos } of results) map[name] = photos;
        setPhotoMap(map);
      })
      .finally(() => setLoading(false));
  }, [names.join('|')]);

  return { photoMap, loading };
}

function SpeciesGallery({ text, accentColor }) {
  const speciesNames = extractAllSpeciesNames(text);
  const { photoMap, loading } = useMultiSpeciesPhotos(speciesNames);

  if (!speciesNames.length) return null;

  return (
    <div className="mt-3 space-y-3">
      {loading ? (
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-24 h-20 rounded-xl animate-pulse shrink-0" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
          ))}
        </div>
      ) : (
        speciesNames.map((name) => {
          const photos = photoMap[name] || [];
          if (!photos.length) return null;
          return (
            <div key={name}>
              <p className="text-[10px] font-semibold italic mb-1.5" style={{ color: accentColor }}>
                {name}
              </p>
              <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollSnapType: 'x mandatory' }}>
                {photos.map((src, i) => (
                  <a
                    key={i}
                    href={`https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-xl overflow-hidden border hover:opacity-90 transition-opacity"
                    style={{
                      width: '6rem',
                      height: '5rem',
                      scrollSnapAlign: 'start',
                      borderColor: `${accentColor}30`,
                      display: 'block',
                    }}
                  >
                    <img
                      src={src}
                      alt={name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
                    />
                  </a>
                ))}
                <a
                  href={`https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 w-24 h-20 rounded-xl flex flex-col items-center justify-center gap-1 border text-[10px] font-semibold transition-opacity hover:opacity-80"
                  style={{
                    borderColor: `${accentColor}30`,
                    backgroundColor: `${accentColor}0d`,
                    color: accentColor,
                    scrollSnapAlign: 'start',
                  }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                  </svg>
                  See more
                </a>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

function TimelineChart({ healthScore, isDark }) {
  const startScore = healthScore || 30;
  const data = useMemo(() => {
    // Model a logarithmic recovery curve from current score toward ~95
    const target = 95;
    const gap = target - startScore;
    const milestones = [
      { year: 'Now', score: startScore, label: 'Current' },
      { year: 'Year 1', score: Math.round(startScore + gap * 0.12), label: 'Stabilisation' },
      { year: 'Year 2', score: Math.round(startScore + gap * 0.22), label: 'Pioneer growth' },
      { year: 'Year 3', score: Math.round(startScore + gap * 0.34), label: 'Ground cover' },
      { year: 'Year 5', score: Math.round(startScore + gap * 0.50), label: 'Young canopy' },
      { year: 'Year 10', score: Math.round(startScore + gap * 0.68), label: 'Canopy closure' },
      { year: 'Year 25', score: Math.round(startScore + gap * 0.85), label: 'Mature forest' },
      { year: 'Year 50', score: Math.round(startScore + gap * 0.96), label: 'Full recovery' },
    ];
    return milestones;
  }, [startScore]);

  const gridColor = isDark ? '#27272a' : '#e5e7eb';
  const textColor = isDark ? '#71717a' : '#9ca3af';

  return (
    <motion.div
      className="rounded-xl border p-4"
      style={{ backgroundColor: isDark ? '#0a0a0c' : '#f9fafb', borderColor: isDark ? '#1f1f23' : '#e5e7eb' }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="year"
            tick={{ fill: textColor, fontSize: 10, fontWeight: 600 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: textColor, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: isDark ? '#18181b' : '#ffffff',
              border: `1px solid ${gridColor}`,
              borderRadius: 10,
              fontSize: 12,
              padding: '8px 12px',
            }}
            labelStyle={{ color: isDark ? '#d4d4d8' : '#374151', fontWeight: 700, marginBottom: 2 }}
            itemStyle={{ color: '#22c55e' }}
            formatter={(value, _name, props) => [`Health: ${value}/100`, props.payload.label]}
          />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#22c55e"
            strokeWidth={2.5}
            fill="url(#scoreGrad)"
            dot={{ r: 3, fill: '#22c55e', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#22c55e', stroke: '#fff', strokeWidth: 2 }}
          />
          <ReferenceDot x="Now" y={startScore} r={6} fill="#ef4444" stroke="#fff" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center gap-4 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-[10px] font-semibold" style={{ color: textColor }}>Current ({startScore})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
          <span className="text-[10px] font-semibold" style={{ color: textColor }}>Projected recovery</span>
        </div>
      </div>
    </motion.div>
  );
}

function Label({ children, color, isDark }) {
  const defaultColor = isDark ? 'text-gray-500' : 'text-gray-400';
  return (
    <motion.p
      className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${color || defaultColor}`}
      variants={motionPresets.staggerItem}
    >
      {children}
    </motion.p>
  );
}

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // not JSON — treat each non-empty line as an item
      return value.split('\n').map((s) => s.trim()).filter(Boolean);
    }
    return [value];
  }
  return [];
}

export default function RestorationPlan({ plan, sourceCount = 0, confidence = 0 }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!plan) return null;
  const actions = toArray(plan.priorityActions);

  const bgClass = isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const dividerClass = isDark ? 'border-gray-800' : 'border-gray-200';
  const titleClass = isDark ? 'text-gray-100' : 'text-gray-900';
  const textClass = isDark ? 'text-gray-300' : 'text-gray-700';
  const borderColorClass = isDark ? 'border-green-500/30' : 'border-green-400/30';
  const accentBgClass = isDark ? 'bg-green-500/10' : 'bg-green-400/10';

  return (
    <motion.div
      className={`${bgClass} border rounded-2xl p-6 space-y-7`}
      {...motionPresets.fadeIn}
    >
      <motion.h2
        className={`${titleClass} font-bold text-base tracking-tight`}
        variants={motionPresets.staggerItem}
      >
        Restoration Plan
      </motion.h2>

      {/* Verification banner */}
      {sourceCount > 0 && (
        <motion.div
          className="flex items-center gap-2 px-3 py-2 rounded-xl border"
          style={{
            backgroundColor: isDark ? 'rgba(34,197,94,0.07)' : 'rgba(34,197,94,0.05)',
            borderColor: isDark ? 'rgba(34,197,94,0.2)' : 'rgba(34,197,94,0.15)',
          }}
          variants={motionPresets.staggerItem}
        >
          <svg className="w-3.5 h-3.5 shrink-0" style={{ color: '#22c55e' }} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          <p className="text-[11px]" style={{ color: isDark ? '#86efac' : '#16a34a' }}>
            Verified against <span className="font-bold">{sourceCount} ecological sources</span>
            {confidence > 0 && (
              <span> &mdash; <span className="font-bold">{confidence}%</span> source confidence</span>
            )}
          </p>
        </motion.div>
      )}

      {/* Current State */}
      <motion.div variants={motionPresets.staggerContainer} initial="hidden" animate="visible">
        <Label isDark={isDark}>Current State</Label>
        <motion.p className={`${textClass} text-[15px] leading-relaxed`} variants={motionPresets.staggerItem}>
          {plan.summary}
        </motion.p>
      </motion.div>

      <motion.div className={`border-t ${dividerClass}`} variants={motionPresets.staggerItem} />

      {/* Priority Actions — visual timeline */}
      <motion.div variants={motionPresets.staggerContainer} initial="hidden" animate="visible">
        <Label isDark={isDark}>Priority Actions</Label>
        <div className="relative mt-1">
          {actions.length > 1 && (
            <motion.div
              className={`absolute left-[13px] top-7 h-[calc(100%-28px)] w-px ${isDark ? 'bg-gray-800' : 'bg-gray-300'}`}
              initial={{ height: 0 }}
              animate={{ height: 'calc(100% - 28px)' }}
              transition={{ duration: 0.6, delay: 0.3 }}
            />
          )}
          <div className="space-y-5">
            {actions.map((action, i) => (
              <motion.div
                key={i}
                className="flex gap-3.5"
                variants={motionPresets.staggerItem}
                whileHover={{ x: 4 }}
              >
                <motion.div
                  className={`shrink-0 z-10 w-7 h-7 rounded-full text-green-400 text-xs flex items-center justify-center font-bold border ${accentBgClass} ${borderColorClass}`}
                  {...motionPresets.scaleInSpring}
                >
                  {i + 1}
                </motion.div>
                <motion.p className={`${textClass} text-sm leading-relaxed pt-1`} variants={motionPresets.staggerItem}>
                  {action}
                </motion.p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div className={`border-t ${dividerClass}`} variants={motionPresets.staggerItem} />

      {/* Plant / Remove */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-6"
        variants={motionPresets.staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={motionPresets.staggerItem}>
          <Label isDark={isDark} color="text-green-500">
            What to Plant
          </Label>
          <motion.p className={`${textClass} text-sm leading-relaxed`} variants={motionPresets.staggerItem}>
            {plan.toPlant}
          </motion.p>
          <SpeciesGallery text={plan.toPlant} accentColor="#22c55e" />
        </motion.div>
        <motion.div variants={motionPresets.staggerItem}>
          <Label isDark={isDark} color="text-red-400">
            What to Remove
          </Label>
          <motion.p className={`${textClass} text-sm leading-relaxed`} variants={motionPresets.staggerItem}>
            {plan.toRemove}
          </motion.p>
          <SpeciesGallery text={plan.toRemove} accentColor="#ef4444" />
        </motion.div>
      </motion.div>

      <motion.div className={`border-t ${dividerClass}`} variants={motionPresets.staggerItem} />

      {/* Traditional Knowledge */}
      <motion.div variants={motionPresets.staggerContainer} initial="hidden" animate="visible">
        <Label isDark={isDark}>Traditional Knowledge</Label>
        <motion.p
          className={`border-l-2 ${isDark ? 'border-gray-700' : 'border-gray-300'} pl-4 ${isDark ? 'text-gray-400' : 'text-gray-600'} text-sm leading-relaxed italic`}
          variants={motionPresets.staggerItem}
        >
          {plan.traditionalKnowledge}
        </motion.p>
      </motion.div>

      {/* Indigenous Wisdom — Two-Eyed Seeing */}
      {plan.indigenousWisdom && (
        <>
          <motion.div className={`border-t ${dividerClass}`} variants={motionPresets.staggerItem} />
          <motion.div variants={motionPresets.staggerContainer} initial="hidden" animate="visible">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded flex items-center justify-center" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
              </div>
              <Label isDark={isDark} color="text-amber-500">Two-Eyed Seeing — Indigenous Wisdom</Label>
            </div>
            <motion.p
              className={`border-l-2 ${isDark ? 'border-amber-500/30' : 'border-amber-400/30'} pl-4 ${isDark ? 'text-gray-400' : 'text-gray-600'} text-sm leading-relaxed italic`}
              variants={motionPresets.staggerItem}
            >
              {plan.indigenousWisdom}
            </motion.p>
          </motion.div>
        </>
      )}

      <motion.div className={`border-t ${dividerClass}`} variants={motionPresets.staggerItem} />

      {/* Timeline Chart + Climate Resilience */}
      <motion.div variants={motionPresets.staggerContainer} initial="hidden" animate="visible">
        <Label isDark={isDark}>Restoration Timeline</Label>
        <motion.p className={`${textClass} text-sm leading-relaxed mb-4`} variants={motionPresets.staggerItem}>
          {plan.timeline}
        </motion.p>
        <TimelineChart healthScore={plan.healthScore} isDark={isDark} />
      </motion.div>

      <motion.div className={`border-t ${dividerClass}`} variants={motionPresets.staggerItem} />

      <motion.div variants={motionPresets.staggerContainer} initial="hidden" animate="visible">
        <Label isDark={isDark}>Climate Resilience</Label>
        <motion.p className={`${textClass} text-sm leading-relaxed`} variants={motionPresets.staggerItem}>
          {plan.resilienceNote}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
