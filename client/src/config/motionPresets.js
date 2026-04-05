/**
 * Motion Presets for Framer Motion
 * Reusable animation configurations for consistent, professional animations
 */

export const motionPresets = {
  // Fade animations
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.4, ease: 'easeOut' },
  },

  fadeInFast: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2, ease: 'easeOut' },
  },

  // Slide animations
  slideInUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },

  slideInLeft: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },

  slideInRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },

  slideInDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.5, ease: 'easeOut' },
  },

  // Scale animations
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },

  scaleInSpring: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
      duration: 0.4,
    },
  },

  // Stagger container
  staggerContainer: {
    initial: 'hidden',
    animate: 'visible',
    exit: 'hidden',
    variants: {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.1,
          delayChildren: 0.2,
        },
      },
    },
  },

  // Stagger item (use inside staggerContainer)
  staggerItem: {
    variants: {
      hidden: { opacity: 0, y: 20 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.4, ease: 'easeOut' },
      },
    },
  },

  // Spring animations
  springBounce: {
    initial: { opacity: 0, scale: 0 },
    animate: { opacity: 1, scale: 1 },
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20,
    },
  },

  springElastic: {
    initial: { opacity: 0, scale: 0 },
    animate: { opacity: 1, scale: 1 },
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 10,
      mass: 1.2,
    },
  },

  // Hover animations (use in whileHover)
  hoverLift: {
    y: -4,
    transition: { duration: 0.2, ease: 'easeOut' },
  },

  hoverScale: {
    scale: 1.05,
    transition: { duration: 0.2, ease: 'easeOut' },
  },

  hoverGrow: {
    scale: 1.1,
    transition: { duration: 0.2, ease: 'easeOut' },
  },

  // Pulse animation (loading states)
  pulse: {
    animate: { opacity: [0.5, 1, 0.5] },
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },

  // Backdrop fade
  backdropFade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },

  // Modal entrance
  modal: {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 20, scale: 0.95 },
    transition: { duration: 0.3, ease: 'easeOut' },
  },

  // Smooth number counter transition (use with useMotionValue + useTransform)
  numberCounter: {
    initial: 0,
    animate: (target) => target,
    transition: { type: 'spring', stiffness: 100, damping: 20 },
  },
};

/**
 * Hook to detect if motion is preferred/allowed
 * Respects user's prefers-reduced-motion setting
 */
export const useMotionPreference = () => {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  return {
    prefersReducedMotion,
    // Return simple preset if motion disabled
    safePreset: (preset) => {
      if (prefersReducedMotion) {
        return {
          initial: {},
          animate: {},
          exit: {},
          transition: { duration: 0 },
        };
      }
      return preset;
    },
  };
};
