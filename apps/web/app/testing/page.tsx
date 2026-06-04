"use client";

import { useEffect, useState } from "react";
import { fetchDemoScenarios, fetchDemoScenario } from "@/lib/api";

export default function TestingPage() {
  const [scenarios, setScenarios] = useState<string[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string>("healthy_project");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const scenariosData = await fetchDemoScenarios();
        setScenarios(scenariosData.scenarios);
        if (scenariosData.scenarios.length > 0) {
          setSelectedScenario(scenariosData.scenarios[0]);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    async function loadScenario() {
      try {
        setLoading(true);
        const scenarioData = await fetchDemoScenario(selectedScenario);
        setData(scenarioData);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    if (selectedScenario) {
      loadScenario();
    }
  }, [selectedScenario]);

  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  const getRiskColor = (impact: string) => {
    if (impact === "critical") return "border-l-4 border-red-500 bg-red-950/20";
    if (impact === "high") return "border-l-4 border-orange-500 bg-orange-950/20";
    return "border-l-4 border-yellow-500 bg-yellow-950/20";
  };

  return (
    <main className="min-h-screen p-10">
      <section className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8">
          <h1 className="text-3xl font-semibold text-white">Demo Testing Center</h1>
          <p className="mt-3 text-slate-400">
            Switch between demo scenarios to see how the AI Coordination Copilot analyzes different project states.
          </p>
        </div>

        {error ? (
          <div className="rounded-3xl border border-rose-500 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : null}

        {/* Scenario Selector */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {scenarios.map((scenario) => (
            <button
              key={scenario}
              onClick={() => setSelectedScenario(scenario)}
              className={`rounded-3xl border px-6 py-4 text-center transition ${
                selectedScenario === scenario
                  ? "border-cyan-400 bg-cyan-500/10 text-cyan-200"
                  : "border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <p className="text-sm font-semibold capitalize">{scenario.replace(/_/g, " ")}</p>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center">
            <p className="text-slate-400">Loading scenario analysis...</p>
          </div>
        ) : data && data.analysis ? (
          <div className="space-y-8">
            {/* Scenario Description */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
              <p className="text-sm uppercase tracking-wider text-slate-400">Scenario</p>
              <p className="mt-2 text-xl font-semibold text-white">{data.scenario_description}</p>
            </div>

            {/* Health Score */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
              <p className="text-sm uppercase tracking-wider text-slate-400">Project Health Analysis</p>
              <div className="mt-6 flex items-center justify-between gap-4 sm:flex-row">
                <div>
                  <p className={`text-5xl font-bold ${getHealthColor(data.analysis?.health_score?.score ?? 0)}`}>
                    {data.analysis?.health_score?.score ?? "N/A"}
                  </p>
                  <p className="mt-2 text-xl text-slate-300">{data.analysis?.health_score?.level ?? "Unknown"}</p>
                </div>
                <div className="flex-1 space-y-2 text-sm text-slate-300">
                  <p>
                    <strong>Completed:</strong> {data.analysis.health_score?.summary?.completed_tasks ?? 0}
                    {" / "}
                    {data.analysis.health_score?.summary?.total_tasks ?? 0}
                  </p>
                  <p>
                    <strong>Blocked:</strong> {data.analysis.health_score?.summary?.blocked_tasks ?? 0}
                  </p>
                  <p>
                    <strong>Unowned:</strong> {data.analysis.health_score?.summary?.unowned_tasks ?? 0}
                  </p>
                  <p>
                    <strong>Blockers:</strong> {data.analysis.health_score?.summary?.active_blockers ?? 0}
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-slate-800">
                <p className="text-slate-300">{data.analysis.health_score?.explanation ?? "No explanation available."}</p>
              </div>
            </div>

            {/* Risks */}
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-wider text-slate-400">Risk Detection ({data.analysis?.risks?.length ?? 0} risks)</p>
              {(data.analysis?.risks?.length ?? 0) === 0 ? (
                <div className="rounded-3xl border border-green-500/30 bg-green-950/20 p-6 text-green-200">
                  ✓ No risks detected
                </div>
              ) : (
                <div className="space-y-3">
                  {data.analysis?.risks?.map((risk: any) => (
                    <div key={risk.id} className={`rounded-3xl border border-slate-800 p-6 ${getRiskColor(risk.impact)}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-white">{risk.title}</h3>
                          <p className="mt-1 text-sm text-slate-300">{risk.description}</p>
                          <div className="mt-3 rounded-2xl bg-slate-900/30 p-3">
                            <p className="text-xs font-semibold uppercase text-slate-400">Recommendation</p>
                            <p className="mt-1 text-sm text-slate-200">{risk.recommendation}</p>
                          </div>
                        </div>
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase text-white ${
                          risk.impact === "critical" ? "bg-red-600" : risk.impact === "high" ? "bg-orange-600" : "bg-yellow-600"
                        }`}>
                          {risk.impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Follow-Ups */}
            <div className="space-y-4">
              <p className="text-sm uppercase tracking-wider text-slate-400">AI Follow-Ups ({data.analysis?.follow_ups?.length ?? 0})</p>
              {(data.analysis?.follow_ups?.length ?? 0) === 0 ? (
                <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 text-slate-300">
                  No follow-ups needed
                </div>
              ) : (
                <div className="space-y-3">
                  {data.analysis?.follow_ups?.slice(0, 5).map((followUp: any) => (
                    <div key={followUp.id} className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-white">{followUp.subject}</h3>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{followUp.message}</p>
                          <p className="mt-2 text-xs text-slate-500">To: {followUp.recipient}</p>
                        </div>
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                          followUp.priority === "critical" ? "bg-red-600 text-white" : "bg-slate-700 text-slate-200"
                        }`}>
                          {followUp.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reports */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Daily Report */}
              <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Daily Report</p>
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-300">
                    <strong>Completed:</strong> {data.analysis.daily_report?.summary?.completed ?? 0}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong>In Progress:</strong> {data.analysis.daily_report?.summary?.in_progress ?? 0}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong>Blocked:</strong> {data.analysis.daily_report?.summary?.blocked ?? 0}
                  </p>
                  <div className="mt-4 rounded-2xl bg-slate-900/30 p-3">
                    <p className="text-xs font-semibold uppercase text-slate-400">Key Message</p>
                    <p className="mt-1 text-sm text-slate-200">{data.analysis.daily_report?.key_message ?? "No summary available."}</p>
                  </div>
                </div>
              </div>

              {/* Weekly Report */}
              <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Weekly Report</p>
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-300">
                    <strong>Completion Rate:</strong> {data.analysis.weekly_report?.summary?.completion_rate ?? "N/A"}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong>Critical Risks:</strong> {data.analysis.weekly_report?.risks?.critical ?? 0}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong>High Risks:</strong> {data.analysis.weekly_report?.risks?.high ?? 0}
                  </p>
                  <p className="text-sm text-slate-300">
                    <strong>Active Blockers:</strong> {data.analysis.weekly_report?.blockers?.length ?? 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6">
              <p className="text-sm uppercase tracking-wider text-slate-400">Executive Summary</p>
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-4">
                  <div className={`inline-flex items-center rounded-full px-4 py-2 font-semibold ${
                    data.analysis.executive_summary?.project_status === "Green" 
                      ? "bg-green-600 text-white"
                      : data.analysis.executive_summary?.project_status === "Yellow"
                      ? "bg-yellow-600 text-white"
                      : "bg-red-600 text-white"
                  }`}>
                    Status: {data.analysis.executive_summary?.project_status ?? "Unknown"}
                  </div>
                  <p className="text-sm text-slate-300">
                    Completion: {data.analysis.executive_summary?.key_metrics?.completion_rate ?? "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase text-slate-400">Top Issue</p>
                  <p className="text-sm text-slate-200">{data.analysis.executive_summary?.top_issue ?? "No issue available."}</p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
