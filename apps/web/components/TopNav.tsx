import Link from "next/link";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Team Coordination", href: "/team-coordination" },
  { label: "AI Command Center", href: "/ai-command-center" },
  { label: "Reports", href: "/reports" },
  { label: "Testing", href: "/testing" },
];

export function TopNav() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/90 px-6 py-4 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500 text-sm font-semibold text-slate-950">
            AI
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Team Coordination Copilot</p>
            <p className="text-xs text-slate-500">AI at Work: Productivity & Teamwork Reimagined</p>
          </div>
        </div>
        <nav className="hidden gap-4 sm:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-2xl px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-900 hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
