import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';
import { getRegionContext } from '../services/api';

function ImageGallery({ images, title, isDark }) {
  if (!images?.length) return null;
  const valid = images.filter((u) => typeof u === 'string' && u.startsWith('http'));
  if (!valid.length) return null;
  return (
    <div className="mt-3">
      {title && (
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}
        >
          {title}
        </p>
      )}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {valid.slice(0, 6).map((url, i) => (
          <a
            key={i}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-xl overflow-hidden border hover:opacity-80 transition-opacity"
            style={{ borderColor: isDark ? '#27272a' : '#e5e7eb' }}
          >
            <img
              src={url}
              alt=""
              loading="lazy"
              className="w-28 h-20 object-cover block"
              onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

function SourceLink({ source, isDark }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-lg p-2.5 border transition-opacity hover:opacity-80"
      style={{
        backgroundColor: isDark ? '#1a1a1e' : '#f9fafb',
        borderColor: isDark ? '#27272a' : '#e5e7eb',
      }}
    >
      <p className="text-[11px] font-semibold line-clamp-1" style={{ color: isDark ? '#d4d4d8' : '#374151' }}>
        {source.title}
      </p>
      {source.snippet && (
        <p className="text-[10px] line-clamp-2 mt-0.5" style={{ color: isDark ? '#71717a' : '#9ca3af' }}>
          {source.snippet}
        </p>
      )}
    </a>
  );
}

export default function EquityPanel({ plan, regionName }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [context, setContext] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!regionName) return;
    setLoading(true);
    getRegionContext(regionName)
      .then(({ data }) => setContext(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [regionName]);

  if (!plan?.equityNote && !plan?.indigenousWisdom && !context && !loading) return null;

  const bgClass = isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';
  const textClass = isDark ? 'text-gray-300' : 'text-gray-700';
  const subtitleClass = isDark ? 'text-gray-500' : 'text-gray-400';
  const dividerClass = isDark ? 'border-gray-800' : 'border-gray-200';
  const cardBgClass = isDark ? 'bg-gray-800/50' : 'bg-gray-50';

  return (
    <motion.div className={`${bgClass} border rounded-2xl p-6 space-y-6`} {...motionPresets.fadeIn}>
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-0.5">
          <h2 className={`font-bold text-base tracking-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Equity, Justice & Indigenous Knowledge
          </h2>
        </div>
        <p className={`text-xs ${subtitleClass}`}>
          Grounded in real-world research — integrating Two-Eyed Seeing with environmental justice.
        </p>
      </div>

      {/* Equity & Justice */}
      {plan?.equityNote && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#ef444420', color: '#ef4444' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0 0 12 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971Zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0 2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 0 1-2.031.352 5.989 5.989 0 0 1-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971Z" />
              </svg>
            </div>
            <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${subtitleClass}`}>
              Equity & Justice Lens
            </p>
          </div>
          <p className={`${textClass} text-sm leading-relaxed`}>{plan.equityNote}</p>
        </div>
      )}

      {plan?.equityNote && plan?.indigenousWisdom && (
        <div className={`border-t ${dividerClass}`} />
      )}

      {/* Indigenous Knowledge — Two-Eyed Seeing */}
      {plan?.indigenousWisdom && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            </div>
            <div>
              <p className={`text-[10px] font-bold uppercase tracking-[0.14em] ${subtitleClass}`}>
                Two-Eyed Seeing (Etuaptmumk)
              </p>
            </div>
          </div>
          <div
            className={`border-l-2 pl-4 ${isDark ? 'border-amber-500/30' : 'border-amber-400/30'}`}
          >
            <p className={`${textClass} text-sm leading-relaxed italic`}>{plan.indigenousWisdom}</p>
          </div>
        </div>
      )}

      {/* Grounded Sources from Tavily */}
      {loading && (
        <div className="flex items-center gap-2 py-3">
          <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: isDark ? '#3f3f46' : '#d1d5db', borderTopColor: 'transparent' }} />
          <span className={`text-xs ${subtitleClass}`}>Researching regional context…</span>
        </div>
      )}

      {/* Empty state when Tavily is unavailable and plan has no equity fields */}
      {!loading && !plan?.equityNote && !plan?.indigenousWisdom &&
        (!context || (!context.indigenous?.sources?.length && !context.equity?.sources?.length &&
          !context.stories?.sources?.length && !context.indigenousImages?.length)) && (
        <div className={`rounded-xl p-5 text-center ${cardBgClass}`}>
          <p className={`text-sm font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Regional data is being sourced
          </p>
          <p className={`text-[12px] ${subtitleClass}`}>
            Indigenous knowledge and equity context will populate once your restoration plan is fully generated.
            If this persists, try regenerating the plan from this report.
          </p>
        </div>
      )}

      {context && (context.indigenous?.sources?.length > 0 || context.equity?.sources?.length > 0 ||
        context.stories?.sources?.length > 0 || context.indigenousImages?.length > 0) && (
        <>
          <div className={`border-t ${dividerClass}`} />
          <div className="space-y-4">
            {/* Indigenous Research Sources */}
            {context.indigenous?.sources?.length > 0 && (
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${subtitleClass}`}>
                  Indigenous Knowledge Sources
                </p>
                {context.indigenous.answer && (
                  <p className={`${textClass} text-[13px] leading-relaxed mb-3 ${cardBgClass} rounded-lg p-3`}>
                    {context.indigenous.answer}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {context.indigenous.sources.slice(0, 4).map((s, i) => (
                    <SourceLink key={i} source={s} isDark={isDark} />
                  ))}
                </div>
                <ImageGallery images={context.indigenous.images} isDark={isDark} />
              </div>
            )}

            {/* Indigenous Community Gallery */}
            {context.indigenousImages?.length > 0 && (
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${subtitleClass}`}>
                  Indigenous Community Stewardship
                </p>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {context.indigenousImages.slice(0, 6).map((url, i) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-xl overflow-hidden border hover:opacity-80 transition-opacity"
                      style={{ borderColor: isDark ? '#27272a' : '#e5e7eb' }}
                    >
                      <img
                        src={url}
                        alt="Indigenous community environmental stewardship"
                        loading="lazy"
                        className="w-32 h-24 object-cover block"
                        onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Equity Research Sources */}
            {context.equity?.sources?.length > 0 && (
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${subtitleClass}`}>
                  Environmental Justice Sources
                </p>
                {context.equity.answer && (
                  <p className={`${textClass} text-[13px] leading-relaxed mb-3 ${cardBgClass} rounded-lg p-3`}>
                    {context.equity.answer}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {context.equity.sources.slice(0, 4).map((s, i) => (
                    <SourceLink key={i} source={s} isDark={isDark} />
                  ))}
                </div>
                <ImageGallery images={context.equity.images} isDark={isDark} />
              </div>
            )}

            {/* Success Stories */}
            {context.stories?.sources?.length > 0 && (
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-2 ${subtitleClass}`}>
                  Restoration Success Stories in This Region
                </p>
                {context.stories.answer && (
                  <p className={`${textClass} text-[13px] leading-relaxed mb-3 ${cardBgClass} rounded-lg p-3`}>
                    {context.stories.answer}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {context.stories.sources.slice(0, 4).map((s, i) => (
                    <SourceLink key={i} source={s} isDark={isDark} />
                  ))}
                </div>
                <ImageGallery images={context.stories.images} isDark={isDark} />
              </div>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}
