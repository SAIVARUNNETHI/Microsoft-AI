"use client";

import { useEffect, useState } from "react";
import { fetchDailyReport, fetchWeeklyReport, fetchExecutiveSummary } from "@/lib/api";

export default function ReportsPage() {
  const [daily, setDaily] = useState<any>(null);
  const [weekly, setWeekly] = useState<any>(null);
  const [executive, setExecutive] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [dailyData, weeklyData, executiveData] = await Promise.all([
          fetchDailyReport(),
          fetchWeeklyReport(),
          fetchExecutiveSummary(),
        ]);
        setDaily(dailyData);
        setWeekly(weeklyData);
        setExecutive(executiveData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen p-10">
        <div className="text-center">
          <p className="text-slate-400">Generating reports...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-10">
      <section className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8">
          <h1 className="text-3xl font-semibold text-white">Project Reports</h1>
          <p className="mt-3 text-slate-400">Daily, weekly, and executive reports powered by AI analysis.</p>
        </div>

        {error ? (
          <div className="rounded-3xl border border-rose-500 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : null}

        {/* Executive Summary */}
        {executive ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row">
              <div>
                <p className="text-sm uppercase tracking-wider text-slate-400">Executive Summary</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">{executive.date}</h2>
              </div>
              <div className={`inline-flex items-center rounded-full px-6 py-2 font-semibold text-lg ${
                executive.project_status === "Green"
                  ? "bg-green-600 text-white"
                  : executive.project_status === "Yellow"
                  ? "bg-yellow-600 text-white"
                  : "bg-red-600 text-white"
              }`}>
                {executive.project_status}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-xs uppercase tracking-wider text-slate-400">Completion Rate</p>
                <p className="mt-3 text-3xl font-bold text-cyan-400">{executive.key_metrics.completion_rate}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-xs uppercase tracking-wider text-slate-400">Tasks Completed</p>
                <p className="mt-3 text-3xl font-bold text-green-400">{executive.key_metrics.completed_tasks}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-xs uppercase tracking-wider text-slate-400">Critical Risks</p>
                <p className="mt-3 text-3xl font-bold text-red-400">{executive.key_metrics.critical_risks}</p>
              </div>
            </div>

            <div className="mt-6 space-y-6 border-t border-slate-800 pt-6">
              <div>
                <p className="font-semibold text-white">Top Issue</p>
                <p className="mt-2 text-slate-300">{executive.top_issue}</p>
              </div>
              <div>
                <p className="font-semibold text-white">Recommendations</p>
                <ul className="mt-2 space-y-1">
                  {executive.recommendations.map((rec: string, i: number) => (
                    <li key={i} className="text-slate-300">• {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {/* Daily and Weekly Reports */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Daily Report */}
          {daily ? (
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
              <div className="mb-6 border-b border-slate-800 pb-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Daily Report</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">{daily.date}</h3>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Completed</p>
                  <p className="mt-2 text-2xl font-bold text-green-400">{daily.summary.completed}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">In Progress</p>
                  <p className="mt-2 text-2xl font-bold text-blue-400">{daily.summary.in_progress}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Blocked</p>
                  <p className="mt-2 text-2xl font-bold text-red-400">{daily.summary.blocked}</p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
                <p className="font-semibold text-white">Key Message</p>
                <p className="mt-2 text-sm text-slate-300">{daily.key_message}</p>
              </div>
            </div>
          ) : null}

          {/* Weekly Report */}
          {weekly ? (
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
              <div className="mb-6 border-b border-slate-800 pb-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Weekly Report</p>
                <h3 className="mt-2 text-2xl font-semibold text-white">{weekly.week}</h3>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Completion Rate</p>
                  <p className="mt-2 text-2xl font-bold text-cyan-400">{weekly.summary.completion_rate}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Critical Risks</p>
                  <p className="mt-2 text-2xl font-bold text-red-400">{weekly.risks.critical}</p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Active Blockers</p>
                  <p className="mt-2 text-2xl font-bold text-orange-400">{weekly.blockers.length}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
