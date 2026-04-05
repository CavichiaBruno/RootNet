import { useEffect, useState, useRef, useMemo } from 'react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts';
import { useParams, Link, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import SpeciesCarousel from '../components/SpeciesCarousel.jsx';
import RestorationPlan from '../components/RestorationPlan.jsx';
import EcoDashboard from '../components/EcoDashboard.jsx';
import ActionImpact from '../components/ActionImpact.jsx';
import OwenChat from '../components/OwenChat.jsx';
import GenerationalImpact from '../components/GenerationalImpact.jsx';
import SystemsThinking from '../components/SystemsThinking.jsx';
import EquityPanel from '../components/EquityPanel.jsx';
import SourceAttribution from '../components/SourceAttribution.jsx';
import { getReport, logAction, getActions, getSpeciesInfo, getAlerts, regenerateReport } from '../services/api.js';
import { healthColor, healthLabel } from '../utils/health.js';

const ACTION_LABELS = {
  planted: 'Planted native species',
  removed_invasive: 'Removed invasive species',
  documented: 'Documented / monitored',
  erosion_control: 'Installed erosion control',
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

// ── Mock community contributors (seeded by reportId) ──────────────────────
const MOCK_MEMBERS = [
  { initials: 'CR', color: '#22c55e' },
  { initials: 'LS', color: '#60a5fa' },
  { initials: 'DM', color: '#f59e0b' },
  { initials: 'AP', color: '#a78bfa' },
  { initials: 'JK', color: '#ef4444' },
  { initials: 'RM', color: '#fb923c' },
  { initials: 'SK', color: '#14b8a6' },
];

function CommunityStrip({ reportId, actionCount }) {
  // Deterministic total: base 8 + extras from logged actions, capped nicely
  const total = 8 + Math.min(actionCount * 2, 14);
  const shown = MOCK_MEMBERS.slice(0, 4);
  const more = total - shown.length;
  return (
    <div className="px-5 py-3.5 border-b shrink-0" style={{ borderColor: 'var(--color-border)' }}>
      <div className="flex items-center gap-2.5">
        {/* Avatar stack */}
        <div className="flex -space-x-2 shrink-0">
          {shown.map((m) => (
            <div
              key={m.initials}
              className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black text-white ring-2"
              style={{ backgroundColor: m.color, ringColor: 'var(--color-bg-secondary)' }}
              title={m.initials}
            >
              {m.initials}
            </div>
          ))}
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold ring-2"
            style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)', ringColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
          >
            +{more}
          </div>
        </div>
        {/* Label */}
        <p className="text-[11px] leading-snug" style={{ color: 'var(--color-text-tertiary)' }}>
          <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>{total} people</span>{' '}
          contributed to restore this region
        </p>
      </div>
    </div>
  );
}

function GuideLink({ href, label, color, icon }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className={`flex items-center gap-1.5 text-[11px] ${color} hover:opacity-75 transition-opacity`}>
      {icon}{label}
    </a>
  );
}

function PlantingGuides({ keySpecies, toPlant }) {
  const [speciesLinks, setSpeciesLinks] = useState({});
  const names = keySpecies?.length
    ? keySpecies.slice(0, 4)
    : toPlant ? [toPlant.split(' ').slice(0, 2).join(' ')] : [];

  useEffect(() => {
    if (!names.length) return;
    names.forEach(async (sp) => {
      try {
        const { data } = await getSpeciesInfo(sp);
        const top = data.results?.[0];
        if (top) setSpeciesLinks((prev) => ({ ...prev, [sp]: top }));
      } catch {}
    });
  }, [names.join('|')]);

  if (!names.length) return null;

  return (
    <div className="rounded-2xl p-6 overflow-hidden border" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      <h2 className="font-bold text-base tracking-tight mb-1" style={{ color: 'var(--color-text-primary)' }}>Planting Guides</h2>
      <p className="text-xs mb-5" style={{ color: 'var(--color-text-tertiary)' }}>Curated resources for key species in this plan.</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {names.map((sp) => {
          const q = encodeURIComponent(`how to plant ${sp} native restoration`);
          const tavilyLink = speciesLinks[sp];
          return (
            <div key={sp} className="rounded-xl p-3.5 flex flex-col gap-3 border" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)' }}>
              <p className="text-xs font-semibold italic leading-snug line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>{sp}</p>
              <div className="flex flex-col gap-2 mt-auto">
                <GuideLink
                  href={`https://www.youtube.com/results?search_query=${q}`}
                  label="YouTube guides" color="text-red-400"
                  icon={<svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a2.994 2.994 0 0 0-2.108-2.118C19.53 3.5 12 3.5 12 3.5s-7.53 0-9.39.568A2.994 2.994 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a2.994 2.994 0 0 0 2.108 2.118C4.47 20.5 12 20.5 12 20.5s7.53 0 9.39-.568a2.994 2.994 0 0 0 2.108-2.118C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.75 15.5v-7l6.5 3.5-6.5 3.5z" /></svg>}
                />
                <GuideLink
                  href={`https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(sp)}`}
                  label="iNaturalist" color="text-green-400"
                  icon={<svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path strokeLinecap="round" d="M12 7v5l3 3" /></svg>}
                />
                {tavilyLink ? (
                  <GuideLink
                    href={tavilyLink.url}
                    label={tavilyLink.title?.slice(0, 28) || 'Learn more'}
                    color="text-sky-400"
                    icon={<svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>}
                  />
                ) : (
                  <span className="text-[11px] italic" style={{ color: 'var(--color-text-tertiary)' }}>Searching…</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── QuickWinsPanel ────────────────────────────────────────────────────────
const STEP_COLORS = ['#22c55e', '#3b82f6', '#a855f7'];
const STEP_TIMES  = ['This week', '1 month', '3 months'];
const STEP_DIFF   = ['Quick win', 'Medium effort', 'Long-term'];

function QuickWinsPanel({ plan }) {
  const acts = (Array.isArray(plan?.priorityActions) ? plan.priorityActions : []);
  if (!acts.length) return null;
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
        <div>
          <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Priority Actions</h2>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>AI-recommended steps to restore this ecosystem.</p>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>{acts.length} steps</span>
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
        {acts.map((action, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }} className="flex items-start gap-4 px-5 py-3.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black shrink-0" style={{ backgroundColor: `${STEP_COLORS[i % 3]}15`, color: STEP_COLORS[i % 3], border: `1.5px solid ${STEP_COLORS[i % 3]}30` }}>{i + 1}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>{action}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-tertiary)' }}>{STEP_TIMES[i % 3]}</span>
                <span className="text-[11px] font-semibold" style={{ color: STEP_COLORS[i % 3] }}>{STEP_DIFF[i % 3]}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── ThreatOpportunityMatrix ───────────────────────────────────────────────
function ThreatOpportunityMatrix({ plan }) {
  if (!plan?.toPlant && !plan?.toRemove) return null;
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {plan.toRemove && (
        <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'rgba(239,68,68,0.25)' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" /></svg>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#ef4444' }}>Threat — Remove First</p>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>{plan.toRemove}</p>
        </div>
      )}
      {plan.toPlant && (
        <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'rgba(34,197,94,0.25)' }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: 'rgba(34,197,94,0.12)', color: '#22c55e' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#22c55e' }}>Opportunity — Plant</p>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>{plan.toPlant}</p>
        </div>
      )}
    </div>
  );
}

// ── StepByStepGuide ──────────────────────────────────────────────────────
const PHASE_META = [
  { label: 'Phase 1 — Immediate', sub: 'First 2–4 weeks', color: '#ef4444' },
  { label: 'Phase 2 — Short-term', sub: '1–3 months',     color: '#f59e0b' },
  { label: 'Phase 3 — Sustained',  sub: '3+ months',      color: '#22c55e' },
];

function StepByStepGuide({ plan }) {
  const [openPhase, setOpenPhase] = useState(0);
  const acts = (Array.isArray(plan?.priorityActions) ? plan.priorityActions : []);
  if (!acts.length) return null;
  const slices = [
    acts.slice(0, 1),
    acts.slice(1, Math.max(2, acts.length - 1)),
    acts.slice(Math.max(2, acts.length - 1)),
  ];
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Restoration Roadmap</h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>
          Phased step-by-step guide.{plan.timeline && <> Estimated total: <span className="font-semibold" style={{ color: 'var(--color-text-secondary)' }}>{plan.timeline}</span>.</>}
        </p>
      </div>
      <div>
        {PHASE_META.map((ph, pi) => {
          const steps = slices[pi];
          if (!steps?.length) return null;
          const isOpen = openPhase === pi;
          return (
            <div key={pi} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
              <button onClick={() => setOpenPhase(isOpen ? -1 : pi)} className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left transition-colors" style={{ backgroundColor: isOpen ? `${ph.color}08` : 'transparent' }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0" style={{ backgroundColor: `${ph.color}18`, color: ph.color }}>{pi + 1}</div>
                  <div>
                    <p className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>{ph.label}</p>
                    <p className="text-[11px]" style={{ color: 'var(--color-text-tertiary)' }}>{ph.sub} · {steps.length} {steps.length === 1 ? 'action' : 'actions'}</p>
                  </div>
                </div>
                <svg className="w-4 h-4 shrink-0 transition-transform" style={{ color: 'var(--color-text-tertiary)', transform: isOpen ? 'rotate(180deg)' : 'none' }} fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
                    <div className="px-6 pb-5 pt-1 space-y-3">
                      {steps.map((step, si) => (
                        <div key={si} className="flex items-start gap-3">
                          <div className="mt-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0" style={{ backgroundColor: `${ph.color}20`, color: ph.color }}>{si + 1}</div>
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>{step}</p>
                        </div>
                      ))}
                      {pi === 0 && plan.toRemove && (
                        <div className="mt-2 pl-8 border-l-2" style={{ borderColor: 'rgba(239,68,68,0.4)' }}>
                          <p className="text-xs font-bold mb-0.5" style={{ color: '#ef4444' }}>Priority removal:</p>
                          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{plan.toRemove.split('.')[0]}.</p>
                        </div>
                      )}
                      {pi === 1 && plan.toPlant && (
                        <div className="mt-2 pl-8 border-l-2" style={{ borderColor: 'rgba(34,197,94,0.4)' }}>
                          <p className="text-xs font-bold mb-0.5" style={{ color: '#22c55e' }}>Key species to establish:</p>
                          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{plan.toPlant.split('.')[0]}.</p>
                        </div>
                      )}
                      {pi === 2 && plan.resilienceNote && (
                        <div className="mt-2 pl-8 border-l-2" style={{ borderColor: 'rgba(34,197,94,0.4)' }}>
                          <p className="text-xs italic" style={{ color: 'var(--color-text-secondary)' }}>{plan.resilienceNote}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      {plan.traditionalKnowledge && (
        <div className="px-5 py-3 border-t" style={{ borderColor: 'var(--color-border)', backgroundColor: 'rgba(245,158,11,0.04)' }}>
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: '#f59e0b' }}>Traditional Knowledge</p>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{plan.traditionalKnowledge}</p>
        </div>
      )}
    </div>
  );
}

// ── EcoRadarChart ─────────────────────────────────────────────────────────
const RADAR_KEYS   = ['biodiversity', 'adaptation', 'collectiveAction', 'technology'];
const RADAR_LABELS = ['Biodiversity', 'Resilience', 'Community', 'Technology'];

function EcoRadarChart({ plan, healthScore }) {
  const radarData = useMemo(() => {
    if (!plan?.systemsThinking) return [];
    return RADAR_KEYS.map((key, i) => {
      const text = plan.systemsThinking[key] || '';
      const score = Math.min(95, Math.max(25, Math.round(text.split(' ').length * 2.8)));
      return { subject: RADAR_LABELS[i], value: score, fullMark: 100 };
    });
  }, [plan]);

  const projection = useMemo(() => {
    const h = Math.max(0, Math.min(100, healthScore || 0));
    const boost = (100 - h) * 0.65;
    return [
      { t: 'Now',  best: h,                               base: h },
      { t: '3mo',  best: Math.round(h + boost * 0.15),    base: Math.round(h + boost * 0.08) },
      { t: '6mo',  best: Math.round(h + boost * 0.35),    base: Math.round(h + boost * 0.18) },
      { t: '1yr',  best: Math.round(h + boost * 0.60),    base: Math.round(h + boost * 0.30) },
      { t: '2yr',  best: Math.round(h + boost * 0.85),    base: Math.round(h + boost * 0.50) },
    ];
  }, [healthScore]);

  const hColor = healthColor(healthScore);
  if (!radarData.length) return null;

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Ecosystem Dimensions</h2>
        <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>Health profile and projected recovery over 2 years.</p>
      </div>
      <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x" style={{ borderColor: 'var(--color-border)' }}>
        <div className="px-4 py-5">
          <p className="text-[10px] font-bold uppercase tracking-widest mb-2 px-2" style={{ color: 'var(--color-text-tertiary)' }}>4 Climate Dimensions</p>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData} margin={{ top: 5, right: 25, bottom: 5, left: 25 }}>
              <PolarGrid stroke="var(--color-border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'var(--color-text-tertiary)', fontWeight: 600 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="value" stroke={hColor} fill={hColor} fillOpacity={0.2} strokeWidth={2.5} dot={{ r: 4, fill: hColor, strokeWidth: 0 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="px-4 py-5">
          <p className="text-[10px] font-bold uppercase tracking-widest mb-2 px-2" style={{ color: 'var(--color-text-tertiary)' }}>Recovery Projection</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={projection} margin={{ top: 10, right: 16, bottom: 0, left: -16 }}>
              <defs>
                <linearGradient id="bestGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={hColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={hColor} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.5} />
              <XAxis dataKey="t" tick={{ fontSize: 11, fill: 'var(--color-text-tertiary)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--color-text-tertiary)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: 11 }} labelStyle={{ color: 'var(--color-text-secondary)', fontWeight: 700 }} />
              <Area type="monotone" dataKey="best" name="With restoration" stroke={hColor} fill="url(#bestGrad)" strokeWidth={2.5} dot={false} />
              <Area type="monotone" dataKey="base" name="Without action" stroke="#60a5fa" fill="url(#baseGrad)" strokeWidth={2} strokeDasharray="5 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="px-5 py-2.5 border-t flex flex-wrap items-center gap-4" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-tertiary)' }}>
        <div className="flex items-center gap-1.5"><div className="w-5 h-0.5 rounded" style={{ backgroundColor: hColor }} /><span className="text-[10px]" style={{ color: 'var(--color-text-tertiary)' }}>With restoration</span></div>
        <div className="flex items-center gap-1.5"><div className="w-5 border-t-2 border-dashed" style={{ borderColor: '#60a5fa' }} /><span className="text-[10px]" style={{ color: 'var(--color-text-tertiary)' }}>Without action</span></div>
      </div>
    </div>
  );
}

// ── CarbonEstimator ───────────────────────────────────────────────────────
const CARBON_KG_PER_ACTION = { planted: 18, removed_invasive: 8, erosion_control: 12, documented: 2, other: 5 };

function CarbonEstimator({ actions }) {
  const actionsArray = Array.isArray(actions) ? actions : [];
  const totalKg   = useMemo(() => actionsArray.reduce((s, a) => s + (CARBON_KG_PER_ACTION[a.action_type] || 5), 0), [actionsArray]);
  const treePlants = actionsArray.filter(a => a.action_type === 'planted').length;
  const removals  = actionsArray.filter(a => a.action_type === 'removed_invasive').length;

  const metrics = [
    { label: 'CO₂ Sequestered (est.)', value: actionsArray.length > 0 ? `${totalKg} kg/yr` : '0 kg/yr', color: actionsArray.length > 0 ? '#22c55e' : 'var(--color-text-tertiary)' },
    { label: 'Trees Established',       value: `~${treePlants * 4}`,    color: treePlants > 0 ? '#34d399' : 'var(--color-text-tertiary)' },
    { label: 'Invasive Events Cleared', value: `${removals}`,           color: removals > 0 ? '#f87171' : 'var(--color-text-tertiary)' },
    { label: '10-Year CO₂ Impact',      value: `${(totalKg * 10 / 1000).toFixed(2)} t`, color: actionsArray.length > 0 ? '#60a5fa' : 'var(--color-text-tertiary)' },
  ];

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Carbon & Ecosystem Impact</h2>
        <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>Estimated gains from logged field actions.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ borderColor: 'var(--color-border)' }}>
        {metrics.map((m, i) => (
          <div key={m.label} className="px-4 py-3.5 flex flex-col gap-1" style={{ borderRight: i < 3 ? '1px solid var(--color-border)' : 'none' }}>
            <div className="text-lg font-black tabular-nums" style={{ color: m.color }}>{m.value}</div>
            <div className="text-[9px] font-bold uppercase tracking-widest leading-tight" style={{ color: 'var(--color-text-tertiary)' }}>{m.label}</div>
          </div>
        ))}
      </div>
      <div className="px-5 py-2.5 border-t" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-tertiary)' }}>
        <p className="text-[10px]" style={{ color: 'var(--color-text-tertiary)' }}>Estimates based on typical native-species restoration benchmarks.</p>
      </div>
    </div>
  );
}

// ── CommunityNetworkPanel ─────────────────────────────────────────────────
const MOCK_ACTIVITY_POOL = [
  { type: 'planted',          text: 'planted native tree seedlings',         member: 0 },
  { type: 'removed_invasive', text: 'cleared invasive shrubs along trail',   member: 1 },
  { type: 'documented',       text: 'photographed & logged 4 new species',   member: 2 },
  { type: 'erosion_control',  text: 'installed sediment barrier near creek', member: 3 },
  { type: 'planted',          text: 'established wildflower patch',          member: 4 },
  { type: 'removed_invasive', text: 'removed invasive grass (2 hrs)',        member: 5 },
  { type: 'documented',       text: 'submitted water quality observation',   member: 6 },
  { type: 'planted',          text: 'replanted 8 native shrubs post-frost',  member: 0 },
  { type: 'erosion_control',  text: 'reinforced hillside with brush bundles',member: 1 },
];

const AGO_LABELS = ['3h ago', '5h ago', 'Yesterday', '2 days ago', '3 days ago', '4 days ago', '5 days ago', '6 days ago', '1 week ago'];

function CommunityNetworkPanel({ reportId, actions, speciesCount }) {
  // Deterministic seed from reportId
  const seed = useMemo(() => {
    const str = String(reportId || 'default');
    return str.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  }, [reportId]);

  const actionsArray = Array.isArray(actions) ? actions : [];

  const { totalContributors, totalCO2, communityActions, goalPct, feed } = useMemo(() => {
    const base = (seed % 12) + 4;
    const totalContributors = base;
    const mockCount = (seed % 5) + 4;
    const totalCO2 = actionsArray.reduce((s, a) => s + (CARBON_KG_PER_ACTION[a.action_type] || 5), 0)
      + mockCount * 9 + (seed % 40);
    const communityActions = actionsArray.length + mockCount + (seed % 3);
    const goalTarget = 50;
    const goalPct = Math.min(100, Math.round((communityActions / goalTarget) * 100));

    // Build activity feed: real user actions first (newest), then mock entries
    const realFeed = actionsArray.slice().reverse().slice(0, 3).map((a, i) => ({
      member: MOCK_MEMBERS[seed % MOCK_MEMBERS.length],
      text: ACTION_LABELS[a.action_type] || a.action_type,
      type: a.action_type,
      ago: i === 0 ? 'Just now' : AGO_LABELS[i],
      isYou: true,
    }));

    const pool = [...MOCK_ACTIVITY_POOL];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = (seed + i) % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const mockFeed = pool.slice(0, 6 - realFeed.length).map((item, i) => ({
      member: MOCK_MEMBERS[(seed + item.member) % MOCK_MEMBERS.length],
      text: item.text,
      type: item.type,
      ago: AGO_LABELS[realFeed.length + i] || '1 week ago',
      isYou: false,
    }));

    return { totalContributors, totalCO2, communityActions, goalPct, feed: [...realFeed, ...mockFeed] };
  }, [seed, actionsArray]);

  const statsItems = [
    { label: 'Contributors', value: totalContributors, color: '#a855f7' },
    { label: 'Actions Logged', value: communityActions, color: '#22c55e' },
    { label: 'CO₂ Offset (est.)', value: `${totalCO2} kg`, color: '#34d399' },
    { label: 'Species Protected', value: speciesCount || '—', color: '#60a5fa' },
  ];

  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      {/* Header */}
      <div className="px-5 py-4 border-b flex items-start justify-between gap-4" style={{ borderColor: 'var(--color-border)' }}>
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#22c55e' }} />
            <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Community Network</h2>
          </div>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>
            {totalContributors} contributors restoring this ecosystem together.
          </p>
        </div>
        <div className="flex -space-x-2 shrink-0">
          {MOCK_MEMBERS.slice(0, 5).map((m) => (
            <div key={m.initials} className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white ring-2 ring-[var(--color-bg-secondary)]" style={{ backgroundColor: m.color }}>
              {m.initials}
            </div>
          ))}
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ring-2 ring-[var(--color-bg-secondary)]" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}>
            +{totalContributors - 5}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0" style={{ borderColor: 'var(--color-border)' }}>
        {statsItems.map((s) => (
          <div key={s.label} className="px-4 py-3 flex flex-col gap-0.5">
            <div className="text-lg font-black tabular-nums" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-text-tertiary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Community goal progress */}
      <div className="px-5 py-3.5 border-t border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-[11px] font-bold" style={{ color: 'var(--color-text-primary)' }}>Community Goal — 50 logged actions</p>
          <span className="text-xs font-black tabular-nums" style={{ color: goalPct >= 80 ? '#22c55e' : goalPct >= 50 ? '#f59e0b' : '#60a5fa' }}>{goalPct}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
          <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${goalPct}%` }} transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{ backgroundColor: goalPct >= 80 ? '#22c55e' : goalPct >= 50 ? '#f59e0b' : '#60a5fa' }} />
        </div>
        <p className="text-[11px] mt-1.5" style={{ color: 'var(--color-text-tertiary)' }}>
          {goalPct < 100 ? `${50 - Math.round(communityActions)} more actions to unlock "Ecosystem Stabilized" status.` : 'Goal reached — ecosystem stabilized badge earned!'}
        </p>
      </div>

      {/* Activity feed */}
      <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
        {feed.slice(0, 4).map((item, i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-2.5">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0 ring-2 ring-[var(--color-bg-secondary)]" style={{ backgroundColor: item.member.color }}>
              {item.member.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  {item.isYou ? 'You' : item.member.initials}
                </span>
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{item.text}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ACTION_COLORS[item.type] || '#60a5fa' }} />
              <span className="text-[11px] font-mono whitespace-nowrap" style={{ color: 'var(--color-text-tertiary)' }}>{item.ago}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer CTA */}
      <div className="px-5 py-2.5 border-t" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-tertiary)' }}>
        <p className="text-[10px]" style={{ color: 'var(--color-text-tertiary)' }}>
          Log field actions in the <span className="font-semibold" style={{ color: 'var(--color-accent)' }}>Actions</span> tab to grow the network's impact.
        </p>
      </div>
    </div>
  );
}

// ── SpeciesIntelPanel ─────────────────────────────────────────────────────
const STATUS_CONFIG = {
  native:     { label: 'Native / Beneficial', color: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
  invasive:   { label: 'Invasive / Threat',   color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  detected:   { label: 'Detected',            color: '#60a5fa', bg: 'rgba(96,165,250,0.1)' },
};

function classifySpecies(name, commonName, plan) {
  if (!plan) return 'detected';
  const needle = (name + ' ' + (commonName || '')).toLowerCase();
  const plantText = (plan.toPlant || '').toLowerCase();
  const removeText = (plan.toRemove || '').toLowerCase();
  const parts = name.toLowerCase().split(' ');
  const matchesText = (text) => parts.some(p => p.length > 3 && text.includes(p)) || (commonName && text.includes(commonName.toLowerCase()));
  if (matchesText(plantText) || plantText.includes(needle)) return 'native';
  if (matchesText(removeText) || removeText.includes(needle)) return 'invasive';
  return 'detected';
}

function SpeciesIntelPanel({ species, plan }) {
  const classified = useMemo(() => {
    if (!Array.isArray(species)) return [];
    return species.map(s => ({ ...s, status: classifySpecies(s.name, s.commonName, plan) }));
  }, [species, plan]);
  const nativeCount   = classified.filter(s => s.status === 'native').length;
  const invasiveCount = classified.filter(s => s.status === 'invasive').length;
  if (!species || !species.length) return null;
  return (
    <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
      {/* Header */}
      <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Species Intelligence</h2>
            <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>AI classification against the restoration plan.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(34,197,94,0.1)', color: '#22c55e' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />{nativeCount} native
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-current" />{invasiveCount} {invasiveCount === 1 ? 'threat' : 'threats'}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-tertiary)' }}>
              {species.length} total
            </span>
          </div>
        </div>
      </div>
      {/* Species grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-px" style={{ backgroundColor: 'var(--color-border)' }}>
        {classified.map((s, i) => {
          const cfg = STATUS_CONFIG[s.status];
          return (
            <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
              className="flex flex-col gap-1 px-4 py-3" style={{ backgroundColor: 'var(--color-bg-secondary)' }}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold leading-snug italic" style={{ color: 'var(--color-text-primary)' }}>{s.name}</p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap" style={{ backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</span>
              </div>
              {s.commonName && <p className="text-[11px]" style={{ color: 'var(--color-text-tertiary)' }}>{s.commonName}</p>}
            </motion.div>
          );
        })}
      </div>
      {/* Legend */}
      <div className="px-5 py-2.5 border-t flex flex-wrap gap-3" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-tertiary)' }}>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg.color }} />
            <span className="text-[10px]" style={{ color: 'var(--color-text-tertiary)' }}>{cfg.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Tab definitions ────────────────────────────────────────────────────────
const TAB_ORDER = ['overview', 'species', 'plan', 'analysis', 'actions', 'pueblos'];

const slideVariants = {
  enter:  (d) => ({ x: d * 48, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 340, damping: 32 } },
  exit:   (d) => ({ x: d * -48, opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } }),
};

export default function ReportPage() {
  const { id } = useParams();
  const location = useLocation();
  const isGenerating = id === 'generating';
  const genCoords = location.state?.coords;

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actions, setActions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [actionType, setActionType] = useState('planted');
  const [actionNotes, setActionNotes] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  // ── Tab state ────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('overview');
  const directionRef = useRef(0);
  const handleTabChange = (newTab) => {
    const newIdx = TAB_ORDER.indexOf(newTab);
    const oldIdx = TAB_ORDER.indexOf(activeTab);
    directionRef.current = newIdx > oldIdx ? 1 : -1;
    setActiveTab(newTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const estimatedBoost = actions.reduce((sum, a) => sum + (ACTION_IMPACTS[a.action_type] || 1), 0);
  const currentScore = report ? Math.min(100, (report.health_score || 0) + estimatedBoost) : null;

  const fetchActions = () =>
    getActions(id)
      .then(({ data }) => setActions(Array.isArray(data) ? data : []))
      .catch(() => setActions([]));

  const fetchAlerts = () =>
    getAlerts(id)
      .then(({ data }) => setAlerts(Array.isArray(data) ? data : []))
      .catch(() => setAlerts([]));

  useEffect(() => {
    if (isGenerating) return;          // generating page — don't fetch yet
    setLoading(true);
    setError(null);
    setReport(null);
    getReport(id)
      .then(({ data }) => {
        // Detect broken plans from the premature-return bug: plan exists but has no summary
        const plan = data.restoration_plan;
        const isBroken = plan && !plan.summary && !plan.priorityActions;
        if (isBroken) {
          setRegenerating(true);
          return regenerateReport(id)
            .then(({ data: fresh }) => setReport(fresh))
            .catch(() => setReport({ ...data, restoration_plan: null }))  // nullify broken plan — components handle null gracefully
            .finally(() => setRegenerating(false));
        }
        setReport(data);
      })
      .catch(() => setError('Report not found.'))
      .finally(() => setLoading(false));
    fetchActions();
    fetchAlerts();
  }, [id, isGenerating]);

  const handleLogAction = async (e) => {
    e.preventDefault();
    if (!actionType) return;
    setSubmittingAction(true);
    try {
      await logAction(id, { action_type: actionType, notes: actionNotes });
      setActionSuccess(true);
      setActionNotes('');
      await fetchActions();
      setShowForm(false);
      setTimeout(() => setActionSuccess(false), 3000);
    } catch {
      alert('Failed to log action. Please try again.');
    } finally {
      setSubmittingAction(false);
    }
  };

  // ── Generating skeleton ─────────────────────────────────────────────
  if (isGenerating) {
    return (
      <div className="min-h-screen page-bg flex flex-col">
        <Navbar />
        <header className="mt-14 shrink-0 border-b" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
          <div className="max-w-[1600px] mx-auto px-6 py-5">
            <div className="flex items-center justify-between mb-3">
              <Link to="/map" className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
                All Reports
              </Link>
            </div>
            <div className="flex items-end justify-between gap-6 flex-wrap">
              <div>
                <div className="h-8 w-64 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                {genCoords && (
                  <p className="text-sm font-mono mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
                    {genCoords.lat.toFixed(5)}, {genCoords.lng.toFixed(5)}
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <div className="h-12 w-20 rounded-lg animate-pulse ml-auto" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                <div className="h-3 w-16 rounded mt-2 animate-pulse ml-auto" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
              </div>
            </div>
          </div>
        </header>

        <div className="flex max-w-[1600px] w-full mx-auto">
          {/* Skeleton sidebar */}
          <div className="w-72 shrink-0 sticky top-14 self-start" style={{ height: 'calc(100vh - 3.5rem)' }}>
          <aside className="h-full overflow-y-auto flex flex-col border-r th-bg" style={{ borderColor: 'var(--color-border)' }}>
            {genCoords ? (
              <div className="h-56 shrink-0">
                <MapContainer center={[genCoords.lat, genCoords.lng]} zoom={12} className="h-full w-full" zoomControl={false} dragging={false} scrollWheelZoom={false} doubleClickZoom={false}>
                  <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution="© Esri" />
                  <CircleMarker center={[genCoords.lat, genCoords.lng]} radius={12} pathOptions={{ fillColor: 'var(--color-accent)', fillOpacity: 0.9, color: '#ffffff', weight: 2 }} />
                </MapContainer>
              </div>
            ) : (
              <div className="h-56 shrink-0 animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
            )}
            <div className="px-5 pt-4 pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="h-3 w-40 rounded animate-pulse mb-2" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
              {genCoords && (
                <p className="text-[11px] font-mono" style={{ color: 'var(--color-text-tertiary)' }}>
                  {genCoords.lat.toFixed(4)}°, {genCoords.lng.toFixed(4)}°
                </p>
              )}
            </div>
            <div className="px-5 pt-4 pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between mb-2">
                <div className="h-3 w-24 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                <div className="h-3 w-12 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
            </div>
          </aside>
          </div>

          {/* Skeleton main content */}
          <main className="flex-1 min-w-0 px-8 lg:px-12 py-8 space-y-8 page-bg">
            {/* Generating banner */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 px-5 py-4 rounded-2xl border"
              style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
            >
              <div className="w-10 h-10 rounded-full border-[3px] border-t-transparent animate-spin shrink-0"
                style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-accent)' }} />
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>Generating ecosystem report…</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>Identifying species, analysing ecosystem health, and building a restoration plan</p>
              </div>
            </motion.div>

            {/* Skeleton cards */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border p-6 space-y-4" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                  <div className="h-4 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)', width: `${100 + i * 30}px` }} />
                </div>
                <div className="space-y-2.5">
                  <div className="h-3 w-full rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                  <div className="h-3 w-4/5 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                  <div className="h-3 w-3/5 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                </div>
                {i === 1 && (
                  <div className="flex gap-3 pt-2">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="flex-1 h-28 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </main>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen page-bg flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center mt-14">
          <p className="text-sm animate-pulse" style={{ color: 'var(--color-text-tertiary)' }}>Loading report…</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen page-bg flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center mt-14 gap-4">
          <p className="text-red-500 text-sm">{error || 'Report not found.'}</p>
          <Link to="/map" className="text-sm hover:underline" style={{ color: 'var(--color-accent)' }}>Back to map</Link>
        </div>
      </div>
    );
  }

  const plan = report.restoration_plan;

  // Species from iNaturalist. When empty, build fallback entries from the plan.
  const species = (() => {
    const detected = report.species_detected || [];
    if (detected.length > 0) return detected;
    if (!plan) return [];
    const fallback = [];
    const seen = new Set();
    (plan.keySpeciesForImages || []).forEach((name) => {
      if (name && !seen.has(name)) {
        seen.add(name);
        fallback.push({ name, commonName: null, description: null, score: 0.8, photoUrl: null });
      }
    });
    const extractItalic = (text) => {
      if (!text) return [];
      return text.match(/[A-Z][a-z]+ [a-z]{3,}/g) || [];
    };
    [...extractItalic(plan.toPlant), ...extractItalic(plan.toRemove)].forEach((name) => {
      if (!seen.has(name)) {
        seen.add(name);
        fallback.push({ name, commonName: null, description: null, score: 0.7, photoUrl: null });
      }
    });
    return fallback;
  })();

  const scoreColor = healthColor(report.health_score);
  const scoreLabel = healthLabel(report.health_score);
  const planSources = report.plan_sources || [];
  const confidence = report.health_score_confidence || 0;
  const verificationStatus = report.verification_status || [];
  const totalSources = planSources.reduce((sum, g) => sum + (g.sources?.length || 0), 0);
  const totalAlerts = alerts.reduce((sum, g) => sum + (g.items?.length || 0), 0);

  // ── Tab definitions ────────────────────────────────────────────────────────
  const TABS = [
    { id: 'overview',  label: 'Overview' },
    { id: 'species',   label: 'Species',   badge: species.length || null },
    { id: 'plan',      label: 'Plan' },
    { id: 'analysis',  label: 'Analysis' },
    { id: 'actions',   label: 'Actions',   badge: actions.length || null },
    { id: 'pueblos',   label: 'Pueblos & Equity' },
  ];

  return (
    <div className="page-bg">
      <Navbar />

      {/* ── Hero header ──────────────────────────────────────────────────── */}
      <header className="mt-14 shrink-0 border-b" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
        <div className="max-w-[1600px] mx-auto px-6 pt-3 pb-4">
          <div className="flex items-center justify-between mb-3">
            <Link to="/map" className="flex items-center gap-1.5 text-xs transition-colors" style={{ color: 'var(--color-text-tertiary)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-tertiary)'}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
              All Reports
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-tertiary)' }}>
                {new Date(report.submitted_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
              </span>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors"
                style={{ borderColor: 'var(--color-border)', color: copied ? '#22c55e' : 'var(--color-text-secondary)', backgroundColor: 'var(--color-bg-tertiary)' }}
              >
                {copied
                  ? <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
                  : <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" /></svg>}
                {copied ? 'Copied!' : 'Share'}
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <h1 className="text-xl lg:text-2xl font-black leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                {report.region_name || 'Ecosystem Report'}
              </h1>
              <p className="text-xs font-mono mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
                {parseFloat(report.lat).toFixed(5)}, {parseFloat(report.lng).toFixed(5)}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              {/* Score pill */}
              <div className="text-right">
                <div className="text-4xl font-black leading-none tabular-nums" style={{ color: scoreColor }}>
                  {report.health_score}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: scoreColor }}>{scoreLabel}</div>
              </div>
              {/* Mini health bar */}
              <div className="w-24">
                <div className="relative h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
                  <div className="h-full rounded-full" style={{ width: `${report.health_score}%`, background: scoreColor, opacity: estimatedBoost > 0 ? 0.35 : 1 }} />
                  {estimatedBoost > 0 && <div className="absolute inset-y-0 left-0 rounded-full transition-all" style={{ width: `${currentScore}%`, background: 'var(--color-accent)' }} />}
                </div>
                <div className="flex gap-1 mt-1.5 flex-wrap">
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full border" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)', color: 'var(--color-text-tertiary)' }}>{species.length} taxa</span>
                  {confidence > 0 && <span className="text-[9px] px-1.5 py-0.5 rounded-full border" style={{ backgroundColor: 'rgba(34,197,94,0.07)', borderColor: 'rgba(34,197,94,0.2)', color: '#22c55e' }}>{confidence}%</span>}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Slide tab bar ─────────────────────────────────────────────── */}
        <div className="max-w-[1600px] mx-auto px-6 relative">
          <div className="flex gap-0 overflow-x-auto scrollbar-none">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className="relative flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors shrink-0"
                  style={{ color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)' }}
                >
                  <span>{tab.label}</span>
                  {tab.badge ? (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: isActive ? 'var(--color-accent)' : 'var(--color-bg-tertiary)', color: isActive ? '#fff' : 'var(--color-text-secondary)' }}>
                      {tab.badge}
                    </span>
                  ) : null}
                  {/* Active underline */}
                  {isActive && (
                    <motion.div
                      layoutId="tab-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-accent)' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ── Body: sidebar + tab content ──────────────────────────────────── */}
      <div className="max-w-[1600px] w-full mx-auto flex items-start">

        {/* Sticky sidebar */}
        <div className="w-64 shrink-0 sticky top-14 overflow-y-auto flex flex-col border-r th-bg" style={{ height: 'calc(100vh - 3.5rem)', borderColor: 'var(--color-border)' }}>

            {/* Mini map */}
            <div className="h-32 shrink-0">
              <MapContainer center={[report.lat, report.lng]} zoom={12} className="h-full w-full" zoomControl={false} dragging={false} scrollWheelZoom={false} doubleClickZoom={false}>
                <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution="© Esri" />
                <CircleMarker center={[report.lat, report.lng]} radius={10} pathOptions={{ fillColor: scoreColor, fillOpacity: 0.9, color: '#ffffff', weight: 2 }} />
              </MapContainer>
            </div>

            {/* Location */}
            <div className="px-4 pt-3 pb-2.5 border-b" style={{ borderColor: 'var(--color-border)' }}>
              {report.region_name && <p className="text-xs font-semibold leading-snug line-clamp-2 mb-1" style={{ color: 'var(--color-text-primary)' }}>{report.region_name}</p>}
              <p className="text-[11px] font-mono" style={{ color: 'var(--color-text-tertiary)' }}>{Number(report.lat).toFixed(4)}°, {Number(report.lng).toFixed(4)}°</p>
              {report.submitted_at && <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>{new Date(report.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
            </div>

            {/* Community strip */}
            <CommunityStrip reportId={id} actionCount={actions.length} />

            {/* Field Log */}
            <div className="flex flex-col flex-1">
              <div className="px-4 pt-3 pb-2 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs" style={{ color: 'var(--color-text-primary)' }}>Field Log</h3>
                  {actions.length > 0 && (
                    <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>
                      {actions.length} {actions.length === 1 ? 'action' : 'actions'} · <span style={{ color: '#22c55e' }}>+{estimatedBoost} pts</span>
                    </p>
                  )}
                </div>
                <button onClick={() => setShowForm((v) => !v)} className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--color-accent)' }}>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    {showForm ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />}
                  </svg>
                  {showForm ? 'Cancel' : 'Log'}
                </button>
              </div>

              {actionSuccess && (
                <div className="mx-4 mb-2 px-3 py-2 rounded-lg border" style={{ backgroundColor: 'color-mix(in srgb, var(--color-accent) 10%, transparent)', borderColor: 'color-mix(in srgb, var(--color-accent) 25%, transparent)' }}>
                  <p className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>Action logged.</p>
                </div>
              )}

              {showForm && (
                <form onSubmit={handleLogAction} className="px-4 pb-3 space-y-2">
                  <select value={actionType} onChange={(e) => setActionType(e.target.value)} className="w-full text-xs rounded-lg px-3 py-2 border focus:outline-none" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                    {Object.entries(ACTION_LABELS).map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
                  </select>
                  <textarea value={actionNotes} onChange={(e) => setActionNotes(e.target.value)} placeholder="Notes (optional)" rows={2} className="w-full text-xs rounded-lg px-3 py-2 border focus:outline-none resize-none" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} />
                  <button type="submit" disabled={submittingAction} className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-lg transition-colors">
                    {submittingAction ? 'Saving…' : 'Save to Field Log'}
                  </button>
                </form>
              )}

              <div className="px-4 pb-5">
                {actions.length === 0 ? (
                  <p className="text-[11px] text-center py-6" style={{ color: 'var(--color-text-tertiary)' }}>No actions yet.<br />Be the first to act.</p>
                ) : (
                  <div className="space-y-2">
                    {actions.map((a) => {
                      const typeColor = ACTION_COLORS[a.action_type] || 'var(--color-accent)';
                      const impact = ACTION_IMPACTS[a.action_type] || 1;
                      return (
                        <div key={a.id} className="rounded-xl p-2.5 border" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)' }}>
                          <div className="flex items-start gap-2">
                            <div className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 border" style={{ backgroundColor: `${typeColor}20`, borderColor: `${typeColor}40` }}>
                              <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: typeColor }} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] font-semibold leading-snug truncate" style={{ color: 'var(--color-text-primary)' }}>{ACTION_LABELS[a.action_type] || a.action_type}</p>
                                <span className="text-[10px] font-bold shrink-0 px-1 py-0.5 rounded-full" style={{ backgroundColor: '#22c55e18', color: '#22c55e' }}>+{impact}</span>
                              </div>
                              {a.notes && <p className="text-[10px] mt-0.5 line-clamp-1" style={{ color: 'var(--color-text-tertiary)' }}>{a.notes}</p>}
                              <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>{new Date(a.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
        </div>

        {/* ── Animated tab content ─────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait" custom={directionRef.current}>
            <motion.main
              key={activeTab}
              custom={directionRef.current}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="px-6 lg:px-10 py-6 pb-24 space-y-5 page-bg min-h-full"
            >

              {/* ── REGENERATING BANNER ────────────────────────────────── */}
              {regenerating && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border p-5 flex items-center gap-4"
                  style={{ backgroundColor: 'rgba(96,165,250,0.08)', borderColor: 'rgba(96,165,250,0.3)' }}>
                  <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin shrink-0" style={{ borderColor: '#60a5fa', borderTopColor: 'transparent' }} />
                  <div>
                    <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>Regenerating ecosystem analysis…</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>This report had incomplete data. AI is rebuilding it now — all tabs will populate automatically.</p>
                  </div>
                </motion.div>
              )}

              {/* ── OVERVIEW ─────────────────────────────────────────── */}
              {activeTab === 'overview' && (
                <>
                  <EcoDashboard plan={plan} speciesCount={species.length} actions={actions} submittedAt={report.submitted_at} />
                  {actions.length > 0 && <CommunityNetworkPanel reportId={report.id} actions={actions} speciesCount={species.length} />}
                  {plan && <QuickWinsPanel plan={plan} />}
                  {totalAlerts > 0 && (
                    <div className="rounded-2xl border p-4" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'rgba(245,158,11,0.3)' }}>
                      <div className="flex items-center gap-2 mb-2.5">
                        <svg className="w-4 h-4 shrink-0" style={{ color: '#f59e0b' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                        </svg>
                        <h3 className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>Regional Alerts</h3>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>{totalAlerts} recent</span>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {alerts.flatMap((g) => g.items).slice(0, 4).map((item, ii) => (
                          <a key={ii} href={item.url} target="_blank" rel="noopener noreferrer" className="block rounded-xl p-2.5 border transition-opacity hover:opacity-75" style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)' }}>
                            <p className="text-xs font-semibold line-clamp-1" style={{ color: 'var(--color-text-primary)' }}>{item.title}</p>
                            {item.snippet && <p className="text-[11px] mt-0.5 line-clamp-2" style={{ color: 'var(--color-text-tertiary)' }}>{item.snippet}</p>}
                            {item.publishedDate && <p className="text-[10px] mt-1 font-mono" style={{ color: 'var(--color-text-tertiary)' }}>{new Date(item.publishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* ── SPECIES ────────────────────────────────────────────── */}
              {activeTab === 'species' && (
                <>
                  <SpeciesIntelPanel species={species} plan={plan} />
                  <SpeciesCarousel species={species} />
                  {plan && <PlantingGuides keySpecies={plan.keySpeciesForImages} toPlant={plan.toPlant} />}
                </>
              )}

              {/* ── PLAN ─────────────────────────────────────────────── */}
              {activeTab === 'plan' && (
                <>
                  {plan
                    ? (
                      <>
                        <StepByStepGuide plan={plan} />
                        <RestorationPlan plan={plan} sourceCount={totalSources} confidence={confidence} />
                      </>
                    )
                    : (
                      <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
                        <p className="text-sm font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Restoration plan not available</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>Submit a report to generate the AI restoration plan for this region.</p>
                      </div>
                    )
                  }
                </>
              )}

              {/* ── ANALYSIS (includes grounding / sources) ───────── */}
              {activeTab === 'analysis' && (
                <>
                  <EcoRadarChart plan={plan} healthScore={report.health_score} />
                  {plan && <SystemsThinking plan={plan} />}
                  {plan && <GenerationalImpact plan={plan} sourceCount={totalSources} />}
                  {/* Source evidence — always attempt render; shows its own empty state if no sources */}
                  {plan && <SourceAttribution planSources={planSources} confidence={confidence} verificationStatus={verificationStatus} />}
                </>
              )}

              {/* ── ACTIONS ──────────────────────────────────────────── */}
              {activeTab === 'actions' && (
                <>
                  {/* Always-visible log form */}
                  <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
                    <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                      <h2 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>Log a Field Action</h2>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-tertiary)' }}>Record work done on the ground. Each action boosts the health score.</p>
                    </div>
                    <div className="p-6">
                      {actionSuccess && (
                        <div className="mb-4 px-4 py-3 rounded-xl border" style={{ backgroundColor: 'rgba(34,197,94,0.08)', borderColor: 'rgba(34,197,94,0.25)' }}>
                          <p className="text-sm font-semibold" style={{ color: '#22c55e' }}>Action logged successfully.</p>
                        </div>
                      )}
                      <form onSubmit={handleLogAction} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--color-text-tertiary)' }}>Action Type</label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {Object.entries(ACTION_LABELS).map(([val, lbl]) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => setActionType(val)}
                                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-all"
                                style={actionType === val
                                  ? { backgroundColor: `${ACTION_COLORS[val]}18`, borderColor: `${ACTION_COLORS[val]}60`, color: ACTION_COLORS[val] }
                                  : { backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }
                                }
                              >
                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ACTION_COLORS[val] }} />
                                {lbl}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--color-text-tertiary)' }}>Notes (optional)</label>
                          <textarea
                            value={actionNotes}
                            onChange={(e) => setActionNotes(e.target.value)}
                            placeholder="Describe what you did, where, and any observations…"
                            rows={3}
                            className="w-full text-sm rounded-xl px-4 py-3 border focus:outline-none resize-none"
                            style={{ backgroundColor: 'var(--color-bg-tertiary)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <div className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                            Selected: <span className="font-semibold" style={{ color: ACTION_COLORS[actionType] }}>{ACTION_LABELS[actionType]}</span>
                            {' '}&mdash; <span className="font-bold" style={{ color: '#22c55e' }}>+{ACTION_IMPACTS[actionType]} pts</span>
                          </div>
                          <button
                            type="submit"
                            disabled={submittingAction}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50 transition-colors"
                            style={{ backgroundColor: 'var(--color-accent)' }}
                          >
                            {submittingAction ? 'Saving…' : 'Save Action'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* Impact chart + carbon estimator — always shown, components handle empty state */}
                  <ActionImpact actions={actions} submittedAt={report.submitted_at} healthScore={report.health_score} />
                  <CarbonEstimator actions={actions} />
                </>
              )}

              {/* ── PUEBLOS ORIGINARIOS ──────────────────────────────── */}
              {activeTab === 'pueblos' && (
                plan
                  ? <EquityPanel plan={plan} regionName={report.region_name} />
                  : (
                    <div className="rounded-2xl border p-8 text-center" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Report still generating</p>
                      <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>Indigenous knowledge and equity data will appear once the restoration plan is ready.</p>
                    </div>
                  )
              )}

            </motion.main>
          </AnimatePresence>
        </div>
      </div>

      <OwenChat reportId={id} reportName={report.region_name} />
    </div>
  );
}
