import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";

export default function NavHeader(): React.ReactElement {
  return (
    <header
      className="nav-header sticky top-0 z-50 w-full border-b"
      style={{
        backgroundColor: "var(--color-bg-surface)",
        borderColor: "var(--color-border-muted)",
      }}
    >
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo / Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 transition-opacity hover:opacity-80"
        >
          <div
            className="flex h-8 w-8 items-center justify-center font-bold"
            style={{
              backgroundColor: "var(--color-accent-default)",
              color: "var(--color-text-inverse)",
              borderRadius: "var(--radius-md)",
              fontSize: "var(--text-body-lg-size)",
            }}
          >
            G
          </div>
          <span
            className="hidden sm:inline-block"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "var(--text-heading-md-size)",
              fontWeight: "var(--text-heading-md-weight)",
              color: "var(--color-text-primary)",
            }}
          >
            GenUI Studio
          </span>
        </Link>

        {/* Navigation Links & Auth */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Link
              href="/generate"
              className="nav-link px-3 py-2 transition-colors"
              style={{
                fontSize: "var(--text-body-md-size)",
                color: "var(--color-text-secondary)",
                borderRadius: "var(--radius-md)",
              }}
            >
              Generate
            </Link>
            <Link
              href="/history"
              className="nav-link px-3 py-2 transition-colors"
              style={{
                fontSize: "var(--text-body-md-size)",
                color: "var(--color-text-secondary)",
                borderRadius: "var(--radius-md)",
              }}
            >
              History
            </Link>
          </div>
          
          <div className="flex items-center border-l pl-4" style={{ borderColor: 'var(--color-border-muted)' }}>
            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="px-4 py-2 font-medium transition-colors hover:opacity-90"
                style={{
                  backgroundColor: "var(--color-accent-default)",
                  color: "var(--color-text-inverse)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "var(--text-body-md-size)"
                }}
              >
                Sign In
              </Link>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </div>
        </div>
      </nav>
    </header>
  );
}
