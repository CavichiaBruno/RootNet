import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { askOwen } from '../services/api.js';
import { motionPresets } from '../config/motionPresets';

const WELCOME = {
  role: 'assistant',
  content:
    "Hi, I'm Owen — your ecosystem restoration assistant. Ask me anything about this report: what to plant, when to act, why certain species matter, or how to get started.",
};

function LoadingDots({ isDark }) {
  const dotColor = isDark ? '#a1a1a6' : '#9ca3af';
  return (
    <span className="flex gap-1">
      {[0, 150, 300].map((delay) => (
        <motion.span
          key={delay}
          className="w-1.5 h-1.5 rounded-full"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.6, delay: delay / 1000, repeat: Infinity }}
          style={{ backgroundColor: dotColor }}
        />
      ))}
    </span>
  );
}

export default function OwenChat({ reportId, reportName }) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', content: text };
    const history = [...messages, userMsg].filter((m) => m.role !== 'system');

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await askOwen(reportId, history.slice(-10));
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I ran into an issue. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const bgClass = isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200';
  const headerBgClass = isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-200';
  const messageBgUser = 'bg-green-500 text-white';
  const messageBgAssistant = isDark ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-gray-100 border-gray-200 text-gray-800';
  const suggestedBtnClass = isDark
    ? 'bg-gray-800 hover:bg-gray-700 border-gray-600 text-gray-400'
    : 'bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-600';
  const inputBgClass = isDark
    ? 'bg-gray-800 border-gray-600 placeholder-gray-500 focus-within:border-green-500 text-gray-200'
    : 'bg-gray-100 border-gray-300 placeholder-gray-400 focus-within:border-green-500 text-gray-900';

  return (
    <>
      {/* Floating trigger button */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        {...motionPresets.springBounce}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 right-6 z-40 w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 shadow-lg flex items-center justify-center transition-colors"
        aria-label="Chat with Owen"
        aria-expanded={open}
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.svg
              key="close"
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              {...motionPresets.scaleIn}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </motion.svg>
          ) : (
            <motion.svg
              key="chat"
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
              {...motionPresets.scaleIn}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155"
              />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            {...motionPresets.slideInUp}
            className={`fixed bottom-32 right-6 z-50 w-[22rem] max-w-[calc(100vw-2rem)] ${bgClass} border rounded-2xl shadow-2xl flex flex-col overflow-hidden`}
            style={{ height: '480px' }}
          >
            {/* Header */}
            <motion.div
              className={`flex items-center gap-3 px-4 py-3 ${headerBgClass} border-b shrink-0`}
              {...motionPresets.fadeInFast}
            >
              <motion.div
                className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white font-bold text-sm select-none"
                {...motionPresets.scaleInSpring}
              >
                O
              </motion.div>
              <div>
                <p className={`${isDark ? 'text-gray-100' : 'text-gray-900'} font-semibold text-sm leading-none`}>
                  Owen
                </p>
                <p
                  className={`${isDark ? 'text-gray-500' : 'text-gray-500'} text-[11px] mt-0.5 truncate max-w-[14rem]`}
                >
                  {reportName}
                </p>
              </div>
            </motion.div>

            {/* Messages */}
            <motion.div
              className={`flex-1 overflow-y-auto px-4 py-3 space-y-3 ${isDark ? 'bg-gray-950/50' : 'bg-gray-50/50'}`}
              variants={motionPresets.staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  variants={motionPresets.staggerItem}
                >
                  <motion.div
                    className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap border ${
                      m.role === 'user'
                        ? `${messageBgUser} rounded-br-sm border-green-500`
                        : `${messageBgAssistant} rounded-bl-sm`
                    }`}
                    {...motionPresets.scaleIn}
                  >
                    {m.content}
                  </motion.div>
                </motion.div>
              ))}
              {loading && (
                <motion.div className="flex justify-start" variants={motionPresets.staggerItem}>
                  <div className={`${messageBgAssistant} rounded-2xl rounded-bl-sm px-4 py-3 border`}>
                    <LoadingDots isDark={isDark} />
                  </div>
                </motion.div>
              )}
              <div ref={bottomRef} />
            </motion.div>

            {/* Suggested questions */}
            {messages.length === 1 && (
              <motion.div
                className="px-4 pb-2 flex flex-wrap gap-1.5 shrink-0"
                variants={motionPresets.staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {[
                  'What should I plant first?',
                  'Why remove the pigs?',
                  'How long will recovery take?',
                ].map((q) => (
                  <motion.button
                    key={q}
                    onClick={async () => {
                      const userMsg = { role: 'user', content: q };
                      const history = [...messages, userMsg];
                      setMessages(history);
                      setLoading(true);
                      try {
                        const { data } = await askOwen(reportId, history.slice(-10));
                        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
                      } catch {
                        setMessages((prev) => [
                          ...prev,
                          { role: 'assistant', content: 'Sorry, I ran into an issue. Please try again.' },
                        ]);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className={`text-[11px] ${suggestedBtnClass} border px-2 py-1 rounded-full transition-colors`}
                    variants={motionPresets.staggerItem}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {q}
                  </motion.button>
                ))}
              </motion.div>
            )}

            {/* Input */}
            <motion.div
              className={`px-3 pb-3 shrink-0 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'} pt-2`}
              {...motionPresets.fadeInFast}
            >
              <div
                className={`flex gap-2 items-end ${inputBgClass} rounded-xl border px-3 py-2 transition-colors`}
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask Owen anything…"
                  rows={1}
                  className={`flex-1 bg-transparent text-sm resize-none outline-none max-h-24 leading-snug ${
                    isDark ? 'text-gray-200 placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                  }`}
                />
                <motion.button
                  onClick={send}
                  disabled={!input.trim() || loading}
                  className="shrink-0 w-7 h-7 rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-40 flex items-center justify-center transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10.894 2.553a1 1 0 0 0-1.788 0l-7 14a1 1 0 0 0 1.169 1.409l.003-.001.774-.23 7-.33V17a1 1 0 0 0 2 0v-.598l7 .33.773.23a1 1 0 0 0 1.17-1.408l-7-14Z" />
                  </svg>
                </motion.button>
              </div>
              <p
                className={`text-[10px] text-center mt-1.5 ${
                  isDark ? 'text-gray-600' : 'text-gray-500'
                }`}
              >
                Enter to send · Shift+Enter for new line
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
