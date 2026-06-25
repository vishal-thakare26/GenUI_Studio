export default function HistoryPage(): React.ReactElement {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-heading-lg-size)",
          fontWeight: "var(--text-heading-lg-weight)",
          lineHeight: "var(--text-heading-lg-line-height)",
          color: "var(--color-text-primary)",
        }}
      >
        History
      </h1>
      <p
        className="mt-2"
        style={{
          fontSize: "var(--text-body-md-size)",
          color: "var(--color-text-secondary)",
        }}
      >
        Your saved component generations will appear here.
      </p>
    </div>
  );
}
