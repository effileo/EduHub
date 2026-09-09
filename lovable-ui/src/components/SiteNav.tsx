import { Link } from "@tanstack/react-router";

export function SiteNav() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-6 py-3 shadow-soft">
        <Link to="/" className="font-display text-xl font-extrabold tracking-tight text-primary">
          ARCH
        </Link>
        <div className="hidden items-center gap-8 text-sm font-medium text-foreground/80 md:flex">
          <Link to="/" className="hover:text-primary" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>Home</Link>
          <Link to="/features" className="hover:text-primary" activeProps={{ className: "text-primary" }}>Features</Link>
          <Link to="/dashboard" className="hover:text-primary" activeProps={{ className: "text-primary" }}>Student Hub</Link>
        </div>
        <Link
          to="/dashboard"
          className="rounded-full bg-gradient-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105"
        >
          Open Dashboard
        </Link>
      </nav>
    </header>
  );
}
