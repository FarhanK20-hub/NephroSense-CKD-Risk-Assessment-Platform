import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export const Input = React.forwardRef(({ 
  label, unit, helperText, error, warning, success, ...props 
}, ref) => {


  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="block text-[0.75rem] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">{label}</label>}
      <div className="relative">
        <input 
          ref={ref}
          className={`
            w-full h-[44px] bg-white border rounded-[var(--radius-sm)] text-[0.9375rem] text-[var(--text-primary)] px-3
            transition-all duration-200 outline-none
            placeholder:text-[var(--text-muted)]
            ${error ? 'border-[var(--border-error)] focus:ring-4 focus:ring-red-100' : 
              success ? 'border-[var(--risk-low)] focus:ring-4 focus:ring-green-100' :
              warning ? 'border-[var(--risk-moderate)] focus:ring-4 focus:ring-amber-100' :
              'border-[var(--border-default)] focus:border-[var(--border-focus)] focus:ring-4 focus:ring-blue-50'}
          `}
          style={{ paddingRight: unit ? '60px' : '12px' }}
          {...props}
        />
        {unit && (
          <span className="absolute right-[12px] top-1/2 -translate-y-1/2 text-[0.8rem] text-[var(--text-muted)] pointer-events-none select-none">
            {unit}
          </span>
        )}
      </div>
      {(helperText || error || warning || success) && (
        <div className="flex items-center gap-1.5 text-xs mt-0.5">
          {error ? <AlertCircle className="w-3.5 h-3.5 text-[var(--border-error)]" /> :
           warning ? <AlertCircle className="w-3.5 h-3.5 text-[var(--risk-moderate)]" /> :
           success ? <CheckCircle2 className="w-3.5 h-3.5 text-[var(--risk-low)]" /> : null}
          <span className={`
            ${error ? 'text-[var(--border-error)]' : ''}
            ${warning ? 'text-[var(--risk-moderate)]' : ''}
            ${success ? 'text-[var(--risk-low)]' : ''}
            ${!error && !warning && !success ? 'text-[var(--text-muted)]' : ''}
          `}>
            {error || warning || success || helperText}
          </span>
        </div>
      )}
    </div>
  );
});

Input.displayName = "Input";
