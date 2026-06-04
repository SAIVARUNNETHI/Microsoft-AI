"use client";

import { useEffect, useState } from "react";
import { fetchHealthScore, fetchRisks, fetchContext } from "@/lib/api";

export default function DashboardPage() {
  const [health, setHealth] = useState<any>(null);
  const [risks, setRisks] = useState<any[]>([]);
  const [context, setContext] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [healthData, risksData, contextData] = await Promise.all([
          fetchHealthScore(),
          fetchRisks(),
          fetchContext(),
        ]);
        setHealth(healthData);
        setRisks(risksData);
        setContext(contextData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  const getHealthBgColor = (score: number) => {
    if (score >= 80) return "bg-green-950";
    if (score >= 60) return "bg-yellow-950";
    if (score >= 40) return "bg-orange-950";
    return "bg-red-950";
  };

  const getRiskColor = (impact: string) => {
    if (impact === "critical") return "border-red-500 bg-red-950";
    if (impact === "high") return "border-orange-500 bg-orange-950";
    return "border-yellow-500 bg-yellow-950";
  };

  if (loading) {
    return (
      <div className="min-h-screen p-10">
        <div className="text-center">
          <p className="text-slate-400">Loading project intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-10">
      <section className="space-y-8 mx-auto max-w-7xl">
        {error ? (
          <div className="rounded-3xl border border-rose-500 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : null}

        {/* Health Score Card */}
        {health ? (
          <div className={`rounded-3xl border border-slate-800 ${getHealthBgColor(health.score ?? 0)} p-8 shadow-xl shadow-slate-950/20`}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Project Health</p>
                <h1 className={`text-5xl font-bold ${getHealthColor(health.score ?? 0)} mt-3`}>{health.score ?? "N/A"}</h1>
                <p className="mt-2 text-lg text-slate-300">{health.level ?? "Unknown"}</p>
              </div>
              <div className="flex-1 space-y-2">
                <p className="text-sm font-semibold text-slate-200">Status Summary</p>
                <div className="space-y-1 text-sm text-slate-300">
                  <p>✓ Completed: {health.summary?.completed_tasks ?? 0}/{health.summary?.total_tasks ?? context?.tasks?.length ?? 0}</p>
                  <p>⏳ In Progress: {context?.tasks?.filter((t: any) => t.status === "In Progress").length ?? 0}</p>
                  <p>🚫 Blocked: {health.summary?.blocked_tasks ?? 0}</p>
                  <p>👤 Unowned: {health.summary?.unowned_tasks ?? 0}</p>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-sm text-slate-300"><strong>Key Issues:</strong> {health.explanation ?? "No issues detected"}</p>
            </div>
          </div>
        ) : null}

        {context?.last_extraction ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-sm uppercase tracking-wider text-slate-400">Latest Project Intelligence</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-slate-400 text-xs uppercase">Source</p>
                <p className="mt-2 text-lg font-semibold text-white">{context.last_extraction.source}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-slate-400 text-xs uppercase">Tasks</p>
                <p className="mt-2 text-lg font-semibold text-white">{context.last_extraction.summary?.task_count ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-slate-400 text-xs uppercase">Decisions</p>
                <p className="mt-2 text-lg font-semibold text-white">{context.last_extraction.decisions?.length ?? 0}</p>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-slate-400 text-xs uppercase">Dependencies</p>
                <p className="mt-2 text-lg font-semibold text-white">{context.last_extraction.dependencies?.length ?? 0}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-slate-400 text-xs uppercase">Blockers</p>
                <p className="mt-2 text-lg font-semibold text-white">{context.last_extraction.blockers?.length ?? 0}</p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Risks Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Active Risks</h2>
          {risks.length === 0 ? (
            <div className="rounded-3xl border border-green-500/30 bg-green-950/20 p-6 text-green-200">
              ✓ No active risks detected
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {risks.map((risk) => (
                <div key={risk.id} className={`rounded-3xl border ${getRiskColor(risk.impact)} p-6`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{risk.title}</h3>
                      <p className="mt-2 text-sm text-slate-300">{risk.description}</p>
                      <div className="mt-4 space-y-2">
                        <p className="text-xs uppercase tracking-wider text-slate-400">Owner</p>
                        <p className="text-sm text-slate-200">{risk.owner || "Unassigned"}</p>
                      </div>
                      <div className="mt-3 rounded-2xl bg-slate-900/30 p-3">
                        <p className="text-xs font-semibold uppercase text-slate-400">Recommendation</p>
                        <p className="mt-1 text-sm text-slate-200">{risk.recommendation}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold uppercase text-slate-200">
                      {risk.impact}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
