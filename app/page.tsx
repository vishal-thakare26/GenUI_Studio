export default function Home(): React.ReactElement {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-display-size)",
          fontWeight: "var(--text-display-weight)",
          lineHeight: "var(--text-display-line-height)",
          color: "var(--color-text-primary)",
        }}
      >
        GenUI Studio
      </h1>
      <p
        className="mt-4 max-w-lg text-center"
        style={{
          fontSize: "var(--text-body-lg-size)",
          lineHeight: "var(--text-body-lg-line-height)",
          color: "var(--color-text-secondary)",
        }}
      >
        AI-powered UI component generation. Describe what you need, pick a
        design style, and get production-ready React + Tailwind code instantly.
      </p>
    </div>
  );
}
