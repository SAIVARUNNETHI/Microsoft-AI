import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen p-10">
      <section className="mx-auto max-w-6xl rounded-3xl border border-slate-800 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/40">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-400">AI at Work</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Team Coordination Copilot</h1>
            <p className="mt-4 max-w-2xl text-slate-300">
              A productivity-first experience to turn meeting inputs into actionable project intelligence, risk detection, and executive reporting.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Dashboard", "/dashboard"],
            ["Projects", "/projects"],
            ["Team Coordination", "/team-coordination"],
            ["AI Command Center", "/ai-command-center"],
            ["Reports", "/reports"]
          ].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-3xl border border-slate-800 bg-slate-950 p-6 transition hover:border-cyan-400/40 hover:bg-slate-900">
              <h2 className="text-xl font-semibold text-white">{label}</h2>
              <p className="mt-2 text-slate-400">Open the {label} experience.</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
