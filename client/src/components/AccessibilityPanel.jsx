import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';
import { motionPresets } from '../config/motionPresets';

/**
 * AccessibilityPanel - FAB with accessibility controls
 * Theme toggle, font size, and high contrast mode
 */
const AccessibilityPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, fontSize, contrast, toggleTheme, updateFontSize, toggleContrast } =
    useTheme();

  const fontSizes = ['sm', 'md', 'lg'];
  const fontSizeLabels = { sm: 'Small', md: 'Medium', lg: 'Large' };

  return (
    <div className="fixed z-50 bottom-4 right-4 sm:bottom-6 sm:right-6">
      {/* Main FAB Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg flex items-center justify-center cursor-pointer transition-colors"
        {...motionPresets.springBounce}
        whileHover="hoverScale"
        variants={{
          hoverScale: { scale: 1.1 },
        }}
        aria-label="Accessibility settings"
        aria-expanded={isOpen}
        aria-controls="accessibility-panel"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6v6m0 0v6m0-6h6m0 0h6m0-6v6"
          />
        </svg>
      </motion.button>

      {/* Panel Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              {...motionPresets.backdropFade}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40"
              aria-hidden="true"
            />

            {/* Panel */}
            <motion.div
              id="accessibility-panel"
              {...motionPresets.slideInUp}
              className="absolute bottom-20 right-0 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 z-50"
            >
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Accessibility
              </h2>

              {/* Theme Toggle */}
              <div className="mb-6">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Theme
                  </span>
                  <motion.button
                    onClick={toggleTheme}
                    className="relative w-12 h-6 rounded-full bg-gray-300 dark:bg-gray-600 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                  >
                    <motion.div
                      className="absolute top-1 w-4 h-4 bg-white rounded-full"
                      animate={{ x: theme === 'dark' ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  </motion.button>
                  <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">
                    {theme === 'light' ? 'Light' : 'Dark'}
                  </span>
                </label>
              </div>

              {/* Font Size */}
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Font Size
                </p>
                <div className="flex gap-2">
                  {fontSizes.map((size) => (
                    <motion.button
                      key={size}
                      onClick={() => updateFontSize(size)}
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        fontSize === size
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      aria-pressed={fontSize === size}
                      aria-label={`Set font size to ${fontSizeLabels[size]}`}
                    >
                      {fontSizeLabels[size]}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* High Contrast */}
              <div className="mb-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    High Contrast
                  </span>
                  <motion.button
                    onClick={toggleContrast}
                    className="relative w-12 h-6 rounded-full bg-gray-300 dark:bg-gray-600 transition-colors"
                    whileHover={{ scale: 1.05 }}
                    aria-label={`Turn ${contrast === 'high' ? 'off' : 'on'} high contrast mode`}
                    aria-pressed={contrast === 'high'}
                  >
                    <motion.div
                      className="absolute top-1 w-4 h-4 bg-white rounded-full"
                      animate={{ x: contrast === 'high' ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  </motion.button>
                </label>
              </div>

              {/* Info text */}
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                Settings are saved to your browser
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AccessibilityPanel;
