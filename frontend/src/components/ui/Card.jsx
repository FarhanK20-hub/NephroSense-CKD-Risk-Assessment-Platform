import React from 'react';

export const Card = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`bg-[var(--bg-card)] border border-[var(--border-default)] rounded-[var(--radius-md)] p-6 shadow-[var(--shadow-md)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
