import React from 'react';

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-default)]",
    primary: "bg-[var(--brand-light)] text-[var(--brand-primary)] border-[var(--brand-primary)] border-opacity-20",
    success: "bg-[var(--risk-low-bg)] text-[var(--risk-low)] border-[var(--risk-low)] border-opacity-20",
    warning: "bg-[var(--risk-mod-bg)] text-[var(--risk-moderate)] border-[var(--risk-moderate)] border-opacity-20",
    danger: "bg-[var(--risk-high-bg)] text-[var(--risk-high)] border-[var(--risk-high)] border-opacity-20",
    dangerSolid: "bg-[var(--risk-high)] text-white border-[var(--risk-high)]",
    successSolid: "bg-[var(--risk-low)] text-white border-[var(--risk-low)]"
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};
