import React, { forwardRef } from 'react';

interface TuiInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const TuiInput = forwardRef<HTMLInputElement, TuiInputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className={`flex flex-col space-y-1 ${className}`}>
        {label && <label className="text-[10px] text-[#71717a] mb-1 uppercase tracking-wider">{label}</label>}
        <div className="flex items-center">
          <input
            ref={ref}
            className="bg-[#18181b] text-[#d1d5db] border border-[#27272a] focus:border-[#4ade80] outline-none w-full px-3 py-1 font-mono text-xs placeholder:text-[#a1a1aa]"
            {...props}
          />
        </div>
        {error && <span className="text-[#ef4444] text-[10px] uppercase mt-1">! ERR: {error}</span>}
      </div>
    );
  }
);

TuiInput.displayName = 'TuiInput';
