import React from 'react';
import { AlertCircle } from 'lucide-react';

export const ToggleGroup = React.forwardRef(({ 
  label, options, value, onChange, error, ...props 
}, ref) => {
  return (
    <div className="flex flex-col w-full">
      {label && <label className="block text-[0.75rem] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">{label}</label>}
      <div className="flex bg-[var(--bg-subtle)] p-1 rounded-[var(--radius-sm)] border border-[var(--border-default)]" ref={ref} {...props}>
        {options.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              type="button"
              key={opt.value}
              onClick={() => onChange(opt.value)}
              className={`
                flex-1 min-h-[44px] min-w-[80px] rounded-md text-[0.9375rem] font-medium transition-all duration-200
                ${isSelected 
                  ? 'bg-white text-[var(--text-primary)] shadow-sm' 
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/5'}
              `}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-xs mt-1.5 text-[var(--border-error)]">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
});
ToggleGroup.displayName = 'ToggleGroup';
