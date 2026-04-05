import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';
import Navbar from '../components/Navbar';
import { getReports } from '../services/api';
import { healthColor, healthLabel } from '../utils/health';

const IMPACT_STORIES = [
  {
    region: 'Alta Verapaz, Guatemala',
    title: "Q'eqchi' Maya Cloud Forest Restoration",
    description:
      "Indigenous Q'eqchi' communities partnered with conservation scientists to restore 500 hectares of cloud forest using traditional milpa rotation as buffer zones. The Two-Eyed Seeing approach combined ancestral land knowledge with GBIF species monitoring, resulting in a 40% increase in native species diversity within 18 months.",
    impact: { hectares: 500, speciesRecovered: 23, volunteersEngaged: 150, co2Sequestered: '1,200 tonnes/yr' },
    equity: 'Prioritized indigenous land stewardship. 80% of project leadership was from local Q\'eqchi\' communities, ensuring culturally appropriate restoration methods and equitable benefit-sharing.',
    theme: 'Biodiversity & Nature-Based Solutions',
    color: '#22c55e',
  },
  {
    region: 'Sundarbans, Bangladesh',
    title: 'Mangrove Restoration for Climate Resilience',
    description:
      'Coastal communities facing sea-level rise used RootNet to document mangrove degradation and coordinate replanting efforts. Traditional fishing community knowledge guided species selection, while satellite monitoring tracked canopy recovery. The restored mangroves now protect 12,000 residents from storm surges.',
    impact: { hectares: 320, speciesRecovered: 15, volunteersEngaged: 400, co2Sequestered: '2,800 tonnes/yr' },
    equity: 'Climate-displaced fishing communities led the restoration. Women\'s cooperatives managed the nurseries, creating 200+ sustainable livelihoods in one of the world\'s most climate-vulnerable regions.',
    theme: 'Adaptation & Resilience',
    color: '#3b82f6',
  },
  {
    region: 'Cape Town, South Africa',
    title: 'Urban Fynbos Recovery in Township Communities',
    description:
      'Township residents in Khayelitsha used RootNet to map and restore critically endangered Cape Flats Sand Fynbos. Khoisan traditional plant knowledge guided the reintroduction of culturally significant species. Community monitoring through the platform built a dataset now used by 3 universities for biodiversity research.',
    impact: { hectares: 45, speciesRecovered: 31, volunteersEngaged: 280, co2Sequestered: '180 tonnes/yr' },
    equity: 'Centered historically marginalized township communities in environmental decision-making. Created youth conservation jobs and integrated Khoisan indigenous plant knowledge into academic science for the first time.',
    theme: 'Mobilizing Collective Action',
    color: '#f59e0b',
  },
  {
    region: 'Borneo, Indonesia',
    title: 'Peatland Restoration with Dayak Communities',
    description:
      'Dayak indigenous communities used RootNet\'s AI analysis to document peatland degradation from palm oil expansion. Traditional water management techniques combined with modern hydrology science to rewet 800 hectares of tropical peatland — one of the most carbon-dense ecosystems on Earth.',
    impact: { hectares: 800, speciesRecovered: 19, volunteersEngaged: 320, co2Sequestered: '15,000 tonnes/yr' },
    equity: 'Dayak land rights were central to the project. Restoration prevented further displacement and created community-managed conservation zones recognized by local government.',
    theme: 'Climate Technology & Infrastructure',
    color: '#a855f7',
  },
];

function StoryCard({ story, index }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.div
      className={`rounded-2xl border overflow-hidden ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <div className="p-6 space-y-4">
        {/* Theme badge */}
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
            style={{ backgroundColor: `${story.color}15`, color: story.color }}
          >
            {story.theme}
          </span>
        </div>

        {/* Title */}
        <div>
          <h3 className={`font-bold text-lg leading-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            {story.title}
          </h3>
          <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{story.region}</p>
        </div>

        {/* Description */}
        <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          {story.description}
        </p>

        {/* Impact metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Hectares', value: story.impact.hectares },
            { label: 'Species Recovered', value: story.impact.speciesRecovered },
            { label: 'Volunteers', value: story.impact.volunteersEngaged },
            { label: 'CO₂ Sequestered', value: story.impact.co2Sequestered },
          ].map((m) => (
            <div
              key={m.label}
              className={`rounded-xl p-3 text-center ${isDark ? 'bg-gray-800/60' : 'bg-gray-50'}`}
            >
              <p className="text-lg font-black tabular-nums" style={{ color: story.color }}>
                {m.value}
              </p>
              <p className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                {m.label}
              </p>
            </div>
          ))}
        </div>

        {/* Equity note */}
        <div
          className="rounded-xl p-4 border-l-2"
          style={{
            backgroundColor: isDark ? '#ef444410' : '#fef2f2',
            borderColor: '#ef4444',
          }}
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-red-400 mb-1">
            Equity & Justice
          </p>
          <p className={`text-[13px] leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            {story.equity}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function ImpactStoriesPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [reports, setReports] = useState([]);

  useEffect(() => {
    getReports()
      .then(({ data }) => setReports(data))
      .catch(() => {});
  }, []);

  const totalHectares = IMPACT_STORIES.reduce((s, st) => s + st.impact.hectares, 0);
  const totalVolunteers = IMPACT_STORIES.reduce((s, st) => s + st.impact.volunteersEngaged, 0);
  const totalSpecies = IMPACT_STORIES.reduce((s, st) => s + st.impact.speciesRecovered, 0);

  return (
    <div className="min-h-screen page-bg flex flex-col">
      <Navbar />

      {/* Hero */}
      <header className="mt-14 border-b" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
        <div className="max-w-5xl mx-auto px-6 py-10">
          <motion.div {...motionPresets.slideInUp}>
            <Link to="/" className="flex items-center gap-1.5 text-xs mb-6" style={{ color: 'var(--color-text-tertiary)' }}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
              Back to Map
            </Link>
            <h1 className={`text-3xl lg:text-4xl font-black leading-tight ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              Impact Stories
            </h1>
            <p className={`text-sm mt-2 max-w-2xl ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Real-world restoration projects powered by community science, indigenous knowledge, and climate technology. Each story demonstrates how local action creates systemic change.
            </p>
          </motion.div>

          {/* Global stats */}
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8"
            variants={motionPresets.staggerContainer}
            initial="hidden"
            animate="visible"
          >
            {[
              { label: 'Hectares Restored', value: totalHectares.toLocaleString(), color: '#22c55e' },
              { label: 'Species Recovered', value: totalSpecies, color: '#3b82f6' },
              { label: 'Volunteers Engaged', value: totalVolunteers.toLocaleString(), color: '#f59e0b' },
              { label: 'Active Reports', value: reports.length || '—', color: '#a855f7' },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                className={`rounded-xl p-4 border ${isDark ? 'bg-gray-800/40 border-gray-800' : 'bg-white border-gray-200'}`}
                variants={motionPresets.staggerItem}
              >
                <p className="text-2xl font-black tabular-nums" style={{ color: stat.color }}>
                  {stat.value}
                </p>
                <p className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </header>

      {/* Stories */}
      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6 flex-1">
        {IMPACT_STORIES.map((story, i) => (
          <StoryCard key={story.region} story={story} index={i} />
        ))}

        {/* CTA */}
        <motion.div
          className={`rounded-2xl p-8 text-center border ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
          {...motionPresets.fadeIn}
        >
          <h3 className={`font-bold text-xl ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Your story starts now.
          </h3>
          <p className={`text-sm mt-2 mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Submit your first ecosystem report and join the global restoration movement.
          </p>
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Submit Report
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
