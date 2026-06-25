"use client";

import React, { useState } from "react";

interface ExportActionsProps {
  code: string | null;
}

export function ExportActions({ code }: ExportActionsProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (!code) return;
    
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code to clipboard", err);
    }
  };

  const handleDownload = () => {
    if (!code) return;

    try {
      const blob = new Blob([code], { type: "text/javascript" });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement("a");
      a.href = url;
      a.download = "GeneratedComponent.jsx";
      document.body.appendChild(a);
      a.click();
      
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download file", err);
    }
  };

  const buttonBaseClass = "px-4 py-2 font-medium rounded-[var(--radius-md)] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-bg-base)] text-[var(--text-body-md-size)]";
  
  const ghostClass = code 
    ? "bg-transparent text-[var(--color-interactive-default)] hover:text-[var(--color-interactive-hover)] hover:bg-[var(--color-bg-surface-overlay)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-default)]" 
    : "bg-transparent text-[var(--color-interactive-disabled)] border border-[var(--color-border-subtle)] opacity-50 cursor-not-allowed";

  const successClass = "bg-[var(--color-success-muted)] text-[var(--color-success-default)] border border-[var(--color-success-default)]";

  return (
    <div className="flex flex-row items-center gap-3">
      <button 
        type="button"
        onClick={handleCopy} 
        disabled={!code}
        className={`${buttonBaseClass} ${isCopied ? successClass : ghostClass}`}
        style={{ '--tw-ring-color': 'var(--color-interactive-focus-ring)' } as React.CSSProperties}
      >
        {isCopied ? "Copied!" : "Copy Code"}
      </button>
      <button 
        type="button"
        onClick={handleDownload}
        disabled={!code}
        className={`${buttonBaseClass} ${ghostClass}`}
        style={{ '--tw-ring-color': 'var(--color-interactive-focus-ring)' } as React.CSSProperties}
      >
        Download .jsx
      </button>
    </div>
  );
}
