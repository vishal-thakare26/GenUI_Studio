import dynamic from 'next/dynamic';

export const SandpackPreview = dynamic(() => import('./SandpackPreview'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] flex items-center justify-center bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-[var(--radius-lg)]">
      <span className="text-[var(--color-text-secondary)]">Loading preview environment...</span>
    </div>
  )
});
