import { GenerateForm } from "@/features/generate/GenerateForm";

export default function GeneratePage(): React.ReactElement {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex flex-col gap-8">
      <div>
        <h1
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-heading-lg-size)",
          fontWeight: "var(--text-heading-lg-weight)",
          lineHeight: "var(--text-heading-lg-line-height)",
          color: "var(--color-text-primary)",
        }}
      >
        Generate
      </h1>
      <p
        className="mt-2"
        style={{
          fontSize: "var(--text-body-md-size)",
          color: "var(--color-text-secondary)",
        }}
      >
          Describe a component and generate production-ready code.
        </p>
      </div>
      
      <div className="w-full">
        <GenerateForm />
      </div>
    </div>
  );
}
