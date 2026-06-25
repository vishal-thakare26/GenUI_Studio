import React, { SelectHTMLAttributes } from 'react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && (
        <label
          className="uppercase"
          style={{
            fontSize: "var(--text-label-size)",
            fontWeight: "var(--text-label-weight)",
            letterSpacing: "var(--text-label-letter-spacing)",
            color: "var(--color-text-secondary)",
          }}
        >
          {label}
        </label>
      )}
      <select
        className={`w-full p-3 transition-all focus:outline-none focus:ring-2 appearance-none bg-[var(--color-bg-input)] border border-[var(--color-border-default)] text-[var(--color-text-primary)] rounded-[var(--radius-md)] ${className || ''}`}
        style={{
          fontSize: "var(--text-body-md-size)",
          '--tw-ring-color': "var(--color-interactive-focus-ring)",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239E9690'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 1rem center",
          backgroundSize: "1.2em 1.2em",
          paddingRight: "2.5rem"
        } as React.CSSProperties}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
