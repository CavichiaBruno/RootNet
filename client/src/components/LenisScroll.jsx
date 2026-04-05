import React, { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * LenisScroll - Wrapper component for smooth scrolling
 * Only activates on desktop screens (≥1024px)
 * Respects prefers-reduced-motion setting
 */
const LenisScroll = ({ children }) => {
  useEffect(() => {
    // Check if motion is reduced
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Check if desktop (≥1024px)
    const isDesktop = window.innerWidth >= 1024;

    if (!prefersReducedMotion && isDesktop) {
      // Initialize Lenis
      const lenis = new Lenis({
        lerp: 0.1, // Smoothing factor (0.1 = very smooth, 0.5 = less smooth)
        wheelMultiplier: 1.2, // Wheel scroll multiplier
        smartphone: { smooth: false }, // Disable on mobile
        tablet: { smooth: false }, // Disable on tablet
      });

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }

      requestAnimationFrame(raf);

      return () => {
        lenis.destroy();
      };
    }
  }, []);

  return <>{children}</>;
};

export default LenisScroll;
