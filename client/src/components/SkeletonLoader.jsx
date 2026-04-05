import React from 'react';
import { motion } from 'framer-motion';
import { motionPresets } from '../config/motionPresets';

/**
 * SkeletonLoader - Animated skeleton placeholder
 * Used while data is loading
 */
export const SkeletonLoader = ({
  width = '100%',
  height = '20px',
  borderRadius = '4px',
  className = '',
}) => {
  return (
    <motion.div
      className={`bg-gray-200 dark:bg-gray-700 ${className}`}
      style={{
        width,
        height,
        borderRadius,
      }}
      {...motionPresets.pulse}
    />
  );
};

/**
 * SkeletonCard - Card-like skeleton for loading states
 */
export const SkeletonCard = ({ className = '' }) => {
  return (
    <motion.div
      className={`p-4 rounded-lg border border-gray-200 dark:border-gray-700 ${className}`}
      variants={motionPresets.staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={motionPresets.staggerItem}>
        <SkeletonLoader height="24px" className="mb-3" />
      </motion.div>
      <motion.div variants={motionPresets.staggerItem}>
        <SkeletonLoader height="16px" className="mb-2" width="80%" />
      </motion.div>
      <motion.div variants={motionPresets.staggerItem}>
        <SkeletonLoader height="16px" width="60%" />
      </motion.div>
    </motion.div>
  );
};

/**
 * SkeletonText - Multiple skeleton lines for text
 */
export const SkeletonText = ({ lines = 3, className = '' }) => {
  return (
    <div className={className}>
      {Array.from({ length: lines }).map((_, i) => (
        <motion.div
          key={i}
          className="mb-2"
          variants={motionPresets.staggerItem}
        >
          <SkeletonLoader
            height="16px"
            width={i === lines - 1 ? '70%' : '100%'}
          />
        </motion.div>
      ))}
    </div>
  );
};

export default SkeletonLoader;
