import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const sizeClasses = {
  sm: 'h-10 px-3 text-xs',
  md: 'h-11 px-3.5 text-sm',
  lg: 'h-12 px-4 text-base',
};

const PasswordInput = forwardRef(
  (
    {
      label,
      icon,
      error,
      hint,
      inputSize = 'md',
      focusColor = 'indigo',
      labelClassName = '',
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = useState(false);
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const focusClass = focusColor === 'emerald'
      ? 'focus:ring-emerald-500/20 focus:border-emerald-600'
      : 'focus:ring-indigo-500/20 focus:border-indigo-600';

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={labelClassName || 'block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5'}
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center justify-center shrink-0 z-10">
              {icon}
            </div>
          )}
          <input
            {...props}
            ref={ref}
            id={inputId}
            type={isVisible ? 'text' : 'password'}
            className={`
              w-full rounded-xl border bg-white text-slate-900
              transition-colors duration-150 pr-11
              placeholder:text-slate-400
              focus:outline-none focus:ring-2 ${focusClass}
              disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
              ${error ? 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500' : 'border-slate-300 hover:border-slate-400'}
              ${icon ? 'pl-10' : ''}
              ${sizeClasses[inputSize] || sizeClasses.md}
              ${className}
            `}
          />
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            className="absolute right-2.5 h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label={isVisible ? 'Hide password' : 'Show password'}
            aria-pressed={isVisible}
            title={isVisible ? 'Hide password' : 'Show password'}
          >
            {isVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-rose-600 font-medium">{error}</p>}
        {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';

export default PasswordInput;
