import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';

const NAV_LINKS = [
  { path: '/', label: 'Explore' },
  { path: '/submit', label: 'New Report' },
  { path: '/impact', label: 'Impact' },
];

const FONT_SIZES = ['sm', 'md', 'lg'];

function RootNetLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 30 30" fill="none" aria-hidden="true">
      <circle cx="15" cy="15" r="15" fill="#22c55e" opacity="0.15" />
      <path
        d="M15 24C9 19.5 7 13 10.5 8c2-3 5.5-4.5 9.5-3 3.5 1 6 4.5 5.5 9.5C25 19 20.5 22.5 15 24z"
        fill="#22c55e"
      />
      <path
        d="M15 24c0-5-1.5-9-6-12.5"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const { theme, fontSize, toggleTheme, updateFontSize } = useTheme();

  const currentIdx = FONT_SIZES.indexOf(fontSize);
  const nextSize = FONT_SIZES[(currentIdx + 1) % FONT_SIZES.length];
  const fontLabel = { sm: 'S', md: 'M', lg: 'L' }[fontSize];

  return (
    <motion.nav
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-[1001] h-14"
    >
      {/* Glass background — uses CSS vars, always correct */}
      <div
        className="absolute inset-0 border-b backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--color-overlay)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      />

      <div className="relative h-full max-w-6xl mx-auto px-5 flex items-center justify-between gap-4">
        {/* ── Logo ── */}
        <Link to="/map" className="flex items-center gap-2.5 shrink-0">
          <motion.div whileHover={{ scale: 1.08 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
            <RootNetLogo />
          </motion.div>
          <div className="flex flex-col leading-none">
            <span className="th-text font-black text-[15px] tracking-tight leading-tight">RootNet</span>
            <span
              className="text-[9.5px] font-bold tracking-[0.12em] uppercase leading-none mt-0.5"
              style={{ color: 'var(--color-accent)' }}
            >
              Ecosystem Monitor
            </span>
          </div>
        </Link>

        {/* ── Right side ── */}
        <div className="flex items-center gap-1">

          {/* Font size cycle button */}
          <button
            onClick={() => updateFontSize(nextSize)}
            title={`Font size: ${fontSize.toUpperCase()} → click to change`}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors text-[11px] font-black"
            style={{ color: 'var(--color-text-tertiary)' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--color-bg-tertiary)'; e.currentTarget.style.color = 'var(--color-text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = ''; e.currentTarget.style.color = 'var(--color-text-tertiary)'; }}
          >
            <span style={{ fontSize: '9px', lineHeight: 1, opacity: 0.7 }}>A</span>
            <span style={{ fontSize: '13px', lineHeight: 1 }}>A</span>
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--color-bg-tertiary)'; e.currentTarget.style.color = 'var(--color-text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = ''; e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
          >
            <motion.div
              key={theme}
              initial={{ rotate: -20, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </motion.div>
          </button>

          {/* Divider */}
          <div className="w-px h-5 mx-1" style={{ backgroundColor: 'var(--color-border)' }} />

          {/* Nav links */}
          {NAV_LINKS.map(({ path, label }) => {
            const isActive = pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className="relative px-3.5 py-2 text-sm font-semibold rounded-lg transition-colors outline-none"
                style={{
                  color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                  backgroundColor: isActive ? 'color-mix(in srgb, var(--color-accent) 10%, transparent)' : 'transparent',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'var(--color-bg-tertiary)';
                    e.currentTarget.style.color = 'var(--color-text-primary)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                  }
                }}
              >
                {label}
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-lg"
                    style={{ boxShadow: '0 0 0 1.5px color-mix(in srgb, var(--color-accent) 35%, transparent)' }}
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}

