import React, { TextareaHTMLAttributes } from 'react';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function TextArea({ label, className, ...props }: TextAreaProps) {
  return (
    <div className="flex flex-col gap-2">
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
      <textarea
        className={`w-full p-4 transition-all focus:outline-none focus:ring-2 bg-[var(--color-bg-input)] border border-[var(--color-border-default)] text-[var(--color-text-primary)] rounded-[var(--radius-md)] ${className || ''}`}
        style={{
          fontSize: "var(--text-body-md-size)",
          '--tw-ring-color': "var(--color-interactive-focus-ring)"
        } as React.CSSProperties}
        {...props}
      />
    </div>
  );
}
