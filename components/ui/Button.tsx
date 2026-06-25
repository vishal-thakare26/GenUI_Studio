import React, { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function Button({ children, className, ...props }: ButtonProps) {
  return (
    <button
      className={`w-full px-6 py-3 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-bg-base)] bg-[var(--color-accent-default)] hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent-active)] text-[var(--color-text-inverse)] rounded-[var(--radius-md)] ${className || ''}`}
      style={{
        fontSize: "var(--text-body-lg-size)",
        '--tw-ring-color': "var(--color-interactive-focus-ring)",
      } as React.CSSProperties}
      {...props}
    >
      {children}
    </button>
  );
}
