import React from 'react';
import { motion } from 'framer-motion';

export const ProgressBar = ({ progress = 0, className = '' }) => {
  return (
    <div className={`w-full h-2 bg-[var(--bg-subtle)] rounded-full overflow-hidden ${className}`}>
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="h-full bg-[var(--brand-primary)] rounded-full"
      />
    </div>
  );
};
