import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSpeciesInfo } from '../services/api.js';

/**
 * Fetches a medium-quality photo from iNaturalist for a taxon name.
 * Falls back gracefully if nothing found.
 */
function useInatPhoto(taxonName, existingUrl) {
  const [url, setUrl] = useState(existingUrl || null);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (url || tried || !taxonName) return;
    setTried(true);
    const apiUrl = new URL('https://api.inaturalist.org/v1/taxa');
    apiUrl.searchParams.set('q', taxonName);
    apiUrl.searchParams.set('per_page', '1');
    fetch(apiUrl.toString(), { headers: { 'User-Agent': 'RootNet/1.0' } })
      .then((r) => r.json())
      .then((data) => {
        const photo = data.results?.[0]?.default_photo?.medium_url
          || data.results?.[0]?.default_photo?.url?.replace('square', 'medium');
        if (photo) setUrl(photo);
      })
      .catch(() => {});
  }, [taxonName, url, tried]);

  return url;
}

function SpeciesPhoto({ species, className = 'w-full h-40 object-cover' }) {
  const [failed, setFailed] = useState(false);
  const fetchedUrl = useInatPhoto(species.name, species.photoUrl);
  const photoUrl = failed ? null : (fetchedUrl || species.photoUrl);

  if (!photoUrl) {
    return (
      <div className="w-full h-40 flex items-center justify-center px-3"
        style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
        <span className="text-[11px] italic text-center leading-snug line-clamp-3"
          style={{ color: 'var(--color-text-tertiary)' }}>
          {species.commonName || species.name}
        </span>
      </div>
    );
  }
  return (
    <img
      src={photoUrl}
      alt={species.commonName || species.name}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function SpeciesModal({ species, onClose }) {
  const [tavilyResult, setTavilyResult] = useState(null);
  const [loadingTavily, setLoadingTavily] = useState(false);

  // Always call hook unconditionally (Rules of Hooks) — result used in render below
  const fetchedPhotoUrl = useInatPhoto(species?.name, species?.photoUrl);

  // Only hit Tavily if we have no cached description — to avoid wasting API calls
  const hasDescription = Boolean(species?.description);

  useEffect(() => {
    if (!species) return;
    setTavilyResult(null);
    // Always fetch Tavily for the external links, but skip it for the description if we already have one
    setLoadingTavily(!hasDescription);
    getSpeciesInfo(species.name)
      .then(({ data }) => setTavilyResult(data.results?.[0] || null))
      .catch(() => {})
      .finally(() => setLoadingTavily(false));
  }, [species?.name]);

  if (!species) return null;

  const inatUrl = `https://www.inaturalist.org/taxa/search?q=${encodeURIComponent(species.name)}`;
  const wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(species.name.replace(/ /g, '_'))}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
        className="relative w-full max-w-md rounded-2xl overflow-hidden border shadow-2xl"
        style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
          style={{ backgroundColor: 'rgba(0,0,0,0.4)', color: '#fff' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Photo */}
        <div className="relative h-52 w-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg-tertiary)' }}>
          {(species.photoUrl || fetchedPhotoUrl) ? (
            <SpeciesPhoto species={species} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" strokeWidth={1} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9Zm0 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm0 10c-2.33 0-4.31-1.46-5.11-3.5C8.59 13.6 10.27 13 12 13s3.41.6 5.11 1.5C16.31 16.54 14.33 17 12 17Z" />
              </svg>
            </div>
          )}
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <p className="text-white font-black text-lg leading-tight line-clamp-2">
              {species.commonName || species.name}
            </p>
            <p className="text-white/70 text-xs italic mt-0.5">{species.name}</p>
          </div>
        </div>

        {/* Info body */}
        <div className="px-5 py-4 space-y-3">
          {/* Description: prefer cached wikipedia summary, fall back to Tavily snippet */}
          {species.description ? (
            <p className="text-xs leading-relaxed line-clamp-5" style={{ color: 'var(--color-text-secondary)' }}>
              {species.description}
            </p>
          ) : loadingTavily ? (
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
              <div className="h-2.5 w-5/6 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
              <div className="h-2.5 w-3/4 rounded animate-pulse" style={{ backgroundColor: 'var(--color-bg-tertiary)' }} />
            </div>
          ) : tavilyResult?.content ? (
            <p className="text-xs leading-relaxed line-clamp-4" style={{ color: 'var(--color-text-secondary)' }}>
              {tavilyResult.content}
            </p>
          ) : (
            <p className="text-xs italic" style={{ color: 'var(--color-text-tertiary)' }}>
              No description available for this species.
            </p>
          )}

          {/* Links */}
          <div className="flex gap-2 pt-1 flex-wrap">
            <a
              href={inatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-opacity hover:opacity-80"
              style={{ backgroundColor: '#22c55e20', color: '#22c55e' }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" /><path strokeLinecap="round" d="M12 7v5l3 3" />
              </svg>
              iNaturalist
            </a>
            <a
              href={wikiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-opacity hover:opacity-80"
              style={{ backgroundColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)' }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              Wikipedia
            </a>
            {tavilyResult?.url && (
              <a
                href={tavilyResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-opacity hover:opacity-80"
                style={{ backgroundColor: '#60a5fa20', color: '#60a5fa' }}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
                {tavilyResult.title?.slice(0, 22) || 'Learn more'}
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SpeciesCarousel({ species }) {
  const [selected, setSelected] = useState(null);

  if (!species || species.length === 0) return null;
  return (
    <div>
      <h2 className="font-bold text-base tracking-tight mb-3" style={{ color: 'var(--color-text-primary)' }}>
        Species Detected{' '}
        <span className="font-normal text-sm" style={{ color: 'var(--color-text-tertiary)' }}>({species.length})</span>
      </h2>
      <div
        className="flex gap-3 overflow-x-auto pb-3"
        style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
      >
        {species.map((s, i) => (
          <button
            key={i}
            onClick={() => setSelected(s)}
            className="shrink-0 rounded-xl overflow-hidden border text-left transition-all duration-150 hover:scale-[1.03] hover:shadow-lg active:scale-[0.98] focus:outline-none focus-visible:ring-2"
            style={{
              width: '10.5rem',
              scrollSnapAlign: 'start',
              backgroundColor: 'var(--color-bg-secondary)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
              cursor: 'pointer',
            }}
          >
            <SpeciesPhoto species={s} />
            <div className="px-3 py-2.5">
              {s.commonName && (
                <p className="text-xs font-semibold leading-snug line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>
                  {s.commonName}
                </p>
              )}
              <p className="text-[11px] italic mt-0.5 truncate" style={{ color: 'var(--color-text-tertiary)' }}>{s.name}</p>
              <p className="text-[10px] mt-1.5 font-medium" style={{ color: 'var(--color-accent)' }}>Tap to explore →</p>
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {selected && <SpeciesModal species={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  );
}

