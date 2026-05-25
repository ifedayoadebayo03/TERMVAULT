import React from 'react';

interface TuiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'ghost';
  fullWidth?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function TuiButton({ children, variant = 'primary', fullWidth, className = '', ...props }: TuiButtonProps) {
  let baseStyles = "font-mono px-4 py-1 text-xs font-bold uppercase flex items-center justify-center transition-colors focus:outline-none focus:ring-1 focus:ring-[#4ade80]";
  
  if (variant === 'primary') {
    baseStyles += " bg-[#4ade80] text-black hover:bg-[#22c55e]";
  } else if (variant === 'danger') {
    baseStyles += " bg-[#ef4444] text-white hover:bg-red-600 focus:ring-red-500";
  } else if (variant === 'ghost') {
    baseStyles += " border border-[#4ade80] text-[#4ade80] hover:bg-[#4ade80]/10";
  }

  if (fullWidth) {
    baseStyles += " w-full";
  }

  return (
    <button className={`${baseStyles} ${className}`} {...props}>
      {children}
    </button>
  );
}
