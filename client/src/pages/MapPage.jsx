import { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import { getReports } from '../services/api.js';
import { healthColor, healthLabel } from '../utils/health.js';

// ── Mock real-time activity feed ─────────────────────────────────────────
const MAP_ACTIVITY = [
  { user: 'Mike R.', action: 'removed dangerous invasive plant', location: 'São Paulo, Brazil', timeAgo: '2h ago', color: '#ef4444' },
  { user: 'Aisha K.', action: 'planted 12 native trees', location: 'Nairobi, Kenya', timeAgo: '45m ago', color: '#22c55e' },
  { user: 'Carlos M.', action: 'documented ecosystem recovery', location: 'Guatemala City', timeAgo: '1h ago', color: '#60a5fa' },
  { user: 'Lina S.', action: 'installed erosion barriers', location: 'Medellín, Colombia', timeAgo: '3h ago', color: '#f59e0b' },
  { user: 'Raj P.', action: 'planted mangrove seedlings', location: 'Mumbai, India', timeAgo: '30m ago', color: '#22c55e' },
  { user: 'Sophie T.', action: 'removed invasive vines', location: 'Sydney, Australia', timeAgo: '4h ago', color: '#ef4444' },
  { user: 'Tomás G.', action: 'restored wetland habitat', location: 'Buenos Aires, Argentina', timeAgo: '1h ago', color: '#14b8a6' },
  { user: 'Fatima A.', action: 'documented 8 bird species', location: 'Marrakech, Morocco', timeAgo: '2h ago', color: '#60a5fa' },
];

// ── Tile layers (satellite default, street option) ──────────────────────────
const TILE_LAYERS = {
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '© Esri, Maxar, Earthstar Geographics',
    label: 'Satellite',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" />
        <path strokeLinecap="round" d="M6.34 6.34A9 9 0 1 0 17.66 17.66" />
        <path strokeLinecap="round" d="m14 2 2 2-6 6-2-2 6-6Z" />
      </svg>
    ),
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    label: 'Street',
    icon: (
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-5l3-3 3 3v5M3 20h18M3 20V10l9-7 9 7v10" />
      </svg>
    ),
  },
};

// ── Custom DivIcon ──────────────────────────────────────────────────────────
function createEcoMarker(score) {
  const color = healthColor(score);
  const shouldPulse = score !== null && score <= 70;
  const pulseColor = score !== null && score <= 40 ? '#ef4444' : '#eab308';

  return L.divIcon({
    className: '',
    html: `
      <div class="eco-marker-wrap">
        ${shouldPulse ? `<div class="eco-marker-ring" style="border-color:${pulseColor}50"></div>` : ''}
        <div class="eco-marker-dot" style="background:${color};box-shadow:0 2px 12px ${color}70,0 0 0 2.5px rgba(255,255,255,0.95)"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

const LEGEND = [
  { color: '#22c55e', label: 'Healthy', range: '71–100' },
  { color: '#eab308', label: 'Stressed', range: '41–70' },
  { color: '#ef4444', label: 'Critical', range: '0–40' },
];

// Inline overlay style (no dark: Tailwind — fully CSS-var based)
const overlayStyle = {
  backgroundColor: 'var(--color-overlay)',
  borderColor: 'var(--color-border)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  boxShadow: 'var(--shadow-md)',
};

export default function MapPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeLayer, setActiveLayer] = useState('satellite');
  const [visibleActivities, setVisibleActivities] = useState([]);
  const activityIdxRef = useRef(0);

  useEffect(() => {
    getReports()
      .then(({ data }) => setReports(data))
      .catch(() => setError('Could not load reports. Is the server running?'))
      .finally(() => setLoading(false));
  }, []);

  // Cycle through activity feed — show 3 at a time, add one every 3.5s
  useEffect(() => {
    if (loading) return;
    // Seed initial
    setVisibleActivities([MAP_ACTIVITY[0]].map((a, i) => ({ ...a, _key: 0 })));
    activityIdxRef.current = 1;
    const interval = setInterval(() => {
      const idx = activityIdxRef.current % MAP_ACTIVITY.length;
      activityIdxRef.current += 1;
      setVisibleActivities((prev) => {
        const next = [{ ...MAP_ACTIVITY[idx], _key: activityIdxRef.current }, ...prev];
        return next.slice(0, 3);
      });
    }, 3500);
    return () => clearInterval(interval);
  }, [loading]);

  const stats = useMemo(() => {
    const healthy = reports.filter((r) => r.health_score > 70).length;
    const stressed = reports.filter((r) => r.health_score > 40 && r.health_score <= 70).length;
    const critical = reports.filter((r) => r.health_score <= 40).length;
    return { total: reports.length, healthy, stressed, critical };
  }, [reports]);

  const tile = TILE_LAYERS[activeLayer];

  return (
    <div className="h-screen flex flex-col th-bg">
      <Navbar />

      <div className="flex-1 mt-14 relative overflow-hidden">
        <MapContainer
          center={[15.5, -90.5]}
          zoom={10}
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer key={activeLayer} url={tile.url} attribution={tile.attribution} />

          {reports.map((r) => (
            <Marker key={r.id} position={[r.lat, r.lng]} icon={createEcoMarker(r.health_score)}>
              <Popup className="eco-popup" maxWidth={220} minWidth={200}>
                <div className="eco-popup-card">
                  <div className="eco-popup-strip" style={{ background: healthColor(r.health_score) }} />
                  <div className="eco-popup-body">
                    <p className="eco-popup-location">{r.region_name || 'Unknown location'}</p>
                    <div className="eco-popup-score" style={{ color: healthColor(r.health_score) }}>
                      <span className="eco-popup-score-num">{r.health_score}</span>
                      <span className="eco-popup-score-label">{healthLabel(r.health_score)}</span>
                    </div>
                    {r.species_count > 0 && (
                      <p className="eco-popup-meta">{r.species_count} species detected</p>
                    )}
                    <p className="eco-popup-date">
                      {new Date(r.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <Link to={`/report/${r.id}`} className="eco-popup-link">View full plan →</Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* ── Stats bar ── */}
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 z-[900] flex items-center gap-1 border rounded-2xl px-4 py-2.5"
          style={overlayStyle}
        >
          <StatPill label="Reports" value={stats.total} valueStyle={{ color: 'var(--color-text-primary)' }} />
          <div className="w-px h-5 mx-1" style={{ backgroundColor: 'var(--color-border)' }} />
          <StatPill label="Healthy"  value={stats.healthy}  dot="#22c55e" valueStyle={{ color: '#22c55e' }} />
          <StatPill label="Stressed" value={stats.stressed} dot="#eab308" valueStyle={{ color: '#eab308' }} />
          <StatPill label="Critical" value={stats.critical} dot="#ef4444" valueStyle={{ color: '#ef4444' }} />
        </div>

        {/* ── Tile switcher ── */}
        <div
          className="absolute top-4 right-4 z-[900] flex flex-col gap-1 border rounded-xl p-1.5"
          style={overlayStyle}
        >
          {Object.entries(TILE_LAYERS).map(([key, layer]) => (
            <button
              key={key}
              onClick={() => setActiveLayer(key)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150"
              style={
                activeLayer === key
                  ? { backgroundColor: 'var(--color-accent)', color: '#fff' }
                  : { color: 'var(--color-text-secondary)', backgroundColor: 'transparent' }
              }
              onMouseEnter={e => { if (activeLayer !== key) e.currentTarget.style.backgroundColor = 'var(--color-bg-tertiary)'; }}
              onMouseLeave={e => { if (activeLayer !== key) e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              {layer.icon}
              {layer.label}
            </button>
          ))}
        </div>

        {/* ── Loading overlay ── */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center z-[999] backdrop-blur-sm"
              style={{ backgroundColor: 'var(--color-overlay-dim)' }}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-[3px] border-t-transparent animate-spin"
                  style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-accent)' }}
                />
                <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Loading reports…</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Error toast ── */}
        {error && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[999] text-sm px-4 py-2.5 rounded-xl border shadow-lg"
            style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' }}>
            {error}
          </div>
        )}

        {/* ── Submit FAB ── */}
        <Link
          to="/submit"
          className="absolute bottom-8 right-6 z-[900] flex items-center gap-2 text-white font-bold text-sm px-5 py-3 rounded-full transition-all duration-200 active:scale-95 select-none"
          style={{ backgroundColor: 'var(--color-accent)', boxShadow: '0 8px 24px color-mix(in srgb, var(--color-accent) 40%, transparent)' }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-accent-hover)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--color-accent)'}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Report
        </Link>

        {/* ── Live activity feed ── */}
        {!loading && visibleActivities.length > 0 && (
          <div className="absolute bottom-24 right-6 z-[900] flex flex-col gap-2 max-w-[260px]">
            <div className="flex items-center gap-2 mb-0.5">
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-400 animate-ping opacity-40" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.5)' }}>Live activity</span>
            </div>
            <AnimatePresence initial={false}>
              {visibleActivities.map((act) => (
                <motion.div
                  key={act._key}
                  initial={{ opacity: 0, x: 20, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -10, scale: 0.9 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl border"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.65)',
                    borderColor: 'rgba(255,255,255,0.08)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div className="relative mt-0.5 shrink-0">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: act.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] leading-snug" style={{ color: 'rgba(255,255,255,0.85)' }}>
                      <span className="font-bold">{act.user}</span>{' '}
                      <span style={{ color: 'rgba(255,255,255,0.55)' }}>{act.action}</span>
                    </p>
                    <p className="text-[10px] mt-0.5 flex items-center gap-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      <svg className="w-2.5 h-2.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" /></svg>
                      {act.location} · {act.timeAgo}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* ── Legend ── */}
        <div
          className="absolute bottom-8 left-4 z-[900] border rounded-xl px-4 py-3"
          style={overlayStyle}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest mb-2.5"
            style={{ color: 'var(--color-text-tertiary)' }}>
            Ecosystem Health
          </p>
          <div className="space-y-1.5">
            {LEGEND.map(({ color, label, range }) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color }} />
                <span className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>{label}</span>
                <span className="text-[11px] ml-auto pl-4" style={{ color: 'var(--color-text-tertiary)' }}>{range}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatPill({ label, value, valueStyle, dot }) {
  return (
    <div className="flex flex-col items-center px-2.5">
      <div className="flex items-center gap-1.5">
        {dot && <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dot }} />}
        <span className="text-base font-black tabular-nums leading-none" style={valueStyle}>{value}</span>
      </div>
      <span className="text-[10px] font-medium uppercase tracking-wide mt-0.5"
        style={{ color: 'var(--color-text-tertiary)' }}>
        {label}
      </span>
    </div>
  );
}



