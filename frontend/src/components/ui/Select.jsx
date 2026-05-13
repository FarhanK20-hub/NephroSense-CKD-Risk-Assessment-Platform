import React from 'react';
import { AlertCircle } from 'lucide-react';

export const Select = React.forwardRef(({ 
  label, options, error, ...props 
}, ref) => {
  return (
    <div className="flex flex-col w-full">
      {label && <label className="block text-[0.75rem] font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">{label}</label>}
      <div className="relative">
        <select
          ref={ref}
          className={`
            w-full h-[44px] bg-white border rounded-[var(--radius-sm)] text-[0.9375rem] text-[var(--text-primary)] pl-3 pr-10
            transition-all duration-200 outline-none appearance-none cursor-pointer
            ${error ? 'border-[var(--border-error)] focus:ring-4 focus:ring-red-100' : 
              'border-[var(--border-default)] focus:border-[var(--border-focus)] focus:ring-4 focus:ring-blue-50'}
          `}
          style={{
            backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%208l5%205%205-5%22%20stroke%3D%22%239CA3AF%22%20stroke-width%3D%222%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 12px center',
          }}
          {...props}
        >
          <option value="" disabled>Select option</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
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
Select.displayName = 'Select';
