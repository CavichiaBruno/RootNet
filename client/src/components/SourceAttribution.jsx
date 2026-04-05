import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';

const CATEGORY_LABELS = {
  academic: 'Academic',
  government: 'Government',
  organization: 'Organization',
  web: 'Web',
};

const CATEGORY_COLORS = {
  academic: '#22c55e',
  government: '#3b82f6',
  organization: '#8b5cf6',
  web: '#f59e0b',
};

function CredibilityBar({ score }) {
  const pct = Math.round(score * 100);
  const color = pct >= 85 ? '#22c55e' : pct >= 70 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <div className="h-1 w-10 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span className="text-[10px] font-bold tabular-nums" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default function SourceAttribution({ planSources = [], confidence = 0, verificationStatus = [] }) {
  const [expandedGroup, setExpandedGroup] = useState(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const totalSources = planSources.reduce((sum, g) => sum + (g.sources?.length || 0), 0);
  const verifiedChecks = verificationStatus.filter((v) => v.sources?.length > 0).length;

  if (totalSources === 0 && verifiedChecks === 0) return null;

  const bgClass = isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const subtitleClass = isDark ? 'text-gray-500' : 'text-gray-400';

  return (
    <motion.div
      className={`${bgClass} border rounded-2xl p-5 space-y-4`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <svg className="w-4 h-4 shrink-0" style={{ color: '#22c55e' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
            </svg>
            <h2 className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>
              Evidence &amp; Source Audit
            </h2>
          </div>
          <p className={`text-xs ${subtitleClass}`}>
            This plan is grounded in {totalSources} verified web sources.
            {verifiedChecks > 0 && ` ${verifiedChecks} key claims cross-checked.`}
          </p>
        </div>
        {confidence > 0 && (
          <div className="text-right shrink-0">
            <div
              className="text-2xl font-black tabular-nums"
              style={{
                color: confidence >= 70 ? '#22c55e' : confidence >= 50 ? '#f59e0b' : '#ef4444',
              }}
            >
              {confidence}%
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-tertiary)' }}>
              Source confidence
            </div>
          </div>
        )}
      </div>

      {/* Source group pills */}
      {planSources.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {planSources.map((group) => {
            const isOpen = expandedGroup === group.queryLabel;
            return (
              <button
                key={group.queryLabel}
                onClick={() => setExpandedGroup(isOpen ? null : group.queryLabel)}
                className="flex items-center gap-1.5 text-[11px] font-medium border rounded-full px-2.5 py-1 transition-colors"
                style={{
                  borderColor: isOpen ? 'var(--color-accent)' : 'var(--color-border)',
                  color: isOpen ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                  backgroundColor: isOpen
                    ? 'color-mix(in srgb, var(--color-accent) 8%, transparent)'
                    : 'transparent',
                }}
              >
                {group.queryLabel}
                <span className="font-bold" style={{ color: 'var(--color-text-tertiary)' }}>
                  ({group.sources?.length || 0})
                </span>
                <svg
                  className="w-3 h-3 transition-transform"
                  style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" />
                </svg>
              </button>
            );
          })}
        </div>
      )}

      {/* Expanded source list */}
      <AnimatePresence>
        {expandedGroup &&
          (() => {
            const group = planSources.find((g) => g.queryLabel === expandedGroup);
            if (!group) return null;
            return (
              <motion.div
                key={expandedGroup}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div
                  className="border rounded-xl overflow-hidden"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  {(group.sources || []).map((source, i) => (
                    <a
                      key={i}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 p-3 border-b last:border-b-0 transition-opacity hover:opacity-75"
                      style={{
                        borderColor: 'var(--color-border)',
                        backgroundColor: 'var(--color-bg-tertiary)',
                      }}
                    >
                      <span
                        className="shrink-0 mt-0.5 text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${CATEGORY_COLORS[source.category] || '#f59e0b'}18`,
                          color: CATEGORY_COLORS[source.category] || '#f59e0b',
                        }}
                      >
                        {CATEGORY_LABELS[source.category] || 'Web'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-xs font-semibold leading-snug line-clamp-1"
                          style={{ color: 'var(--color-text-primary)' }}
                        >
                          {source.title}
                        </p>
                        {source.snippet && (
                          <p
                            className="text-[11px] mt-0.5 leading-relaxed line-clamp-2"
                            style={{ color: 'var(--color-text-tertiary)' }}
                          >
                            {source.snippet}
                          </p>
                        )}
                      </div>
                      <CredibilityBar score={source.credibility} />
                    </a>
                  ))}
                </div>
              </motion.div>
            );
          })()}
      </AnimatePresence>

      {/* Fact-check results */}
      {verificationStatus.length > 0 && (
        <div>
          <p
            className="text-[11px] font-bold uppercase tracking-wider mb-2"
            style={{ color: 'var(--color-text-tertiary)' }}
          >
            Cross-checked claims
          </p>
          <div className="space-y-2">
            {verificationStatus.map((check, i) => (
              <div
                key={i}
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: 'var(--color-bg-tertiary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-start gap-2.5">
                  {check.sources?.length > 0 ? (
                    <svg
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: '#22c55e' }}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: '#f59e0b' }}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                    </svg>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                      {check.label}
                    </p>
                    {check.answer && (
                      <p
                        className="text-[11px] mt-0.5 leading-relaxed line-clamp-3"
                        style={{ color: 'var(--color-text-tertiary)' }}
                      >
                        {check.answer}
                      </p>
                    )}
                    {check.sources?.length > 0 && (
                      <div className="flex gap-3 mt-1.5 flex-wrap">
                        {check.sources.slice(0, 2).map((s, j) => (
                          <a
                            key={j}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] underline truncate max-w-[220px]"
                            style={{ color: '#3b82f6' }}
                          >
                            {s.title?.slice(0, 55) || s.url}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <span
                    className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border"
                    style={{
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-tertiary)',
                    }}
                  >
                    {check.sources?.length || 0} src
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
