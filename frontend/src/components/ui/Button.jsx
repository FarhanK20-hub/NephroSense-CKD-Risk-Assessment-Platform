import React from 'react';
import { motion } from 'framer-motion';

export const Button = React.forwardRef(({ 
  children, variant = 'primary', size = 'md', className = '', ...props 
}, ref) => {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-full";
  
  const variants = {
    primary: "bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-hover)] focus:ring-[var(--brand-primary)]",
    secondary: "bg-white text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] focus:ring-[var(--border-default)]",
    ghost: "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] focus:ring-[var(--bg-subtle)]",
    outline: "bg-transparent text-[var(--brand-primary)] border border-[var(--brand-primary)] hover:bg-[var(--brand-light)] focus:ring-[var(--brand-primary)]"
  };

  const sizes = {
    sm: "h-9 px-4 text-sm",
    md: "h-11 px-6 text-base",
    lg: "h-14 px-8 text-lg"
  };

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;

  return (
    <motion.button 
      ref={ref}
      whileHover={{ scale: props.disabled ? 1 : 1.02 }}
      whileTap={{ scale: props.disabled ? 1 : 0.98 }}
      className={classes}
      {...props}
    >
      {children}
    </motion.button>
  );
});

Button.displayName = "Button";
