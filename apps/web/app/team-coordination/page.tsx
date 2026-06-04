"use client";

import { useState } from "react";
import { ingestProjectInput } from "@/lib/api";

export default function TeamCoordinationPage() {
  const [notes, setNotes] = useState(
    "Review launch checklist, assign owners, confirm deadlines. Action: finalize requirements by Friday. Decision: use Gemini for intelligence extraction. Blocker: dependency on UX design handoff by next Tuesday."
  );
  const [file, setFile] = useState<File | null>(null);
  const [sourceType, setSourceType] = useState("manual");
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateSourceFromFile(file?: File | null) {
    if (!file) {
      setSourceType("manual");
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "txt" || ext === "pdf" || ext === "docx") {
      setSourceType("transcript");
    } else if (ext === "mp3" || ext === "wav") {
      setSourceType("audio");
    } else if (ext === "mp4") {
      setSourceType("video");
    } else {
      setSourceType("manual");
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;
    setFile(selectedFile);
    updateSourceFromFile(selectedFile);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const formData = new FormData();
      formData.append("source", sourceType);
      formData.append("notes", notes);
      formData.append("description", sourceType === "manual" ? "Manual discussion input" : file?.name || "Uploaded project input");
      if (file) {
        formData.append("file", file);
      }

      const result = await ingestProjectInput(formData);
      setAnalysis(result);
    } catch (err: any) {
      setError(err.message || "Unable to ingest project input.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-10">
      <section className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-semibold text-white">Team Coordination</h1>
            <p className="text-slate-400">
              Upload meeting transcripts, recordings, or paste discussion text. The project intelligence engine will convert conversation inputs into tasks, decisions, dependencies, risks, follow-ups, and executive reporting.
            </p>
          </div>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-200">Manual Discussion Notes</label>
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-4 text-slate-100 shadow-inner focus:border-cyan-400 focus:outline-none"
                  rows={8}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-200">Upload Transcript / Recording</label>
                  <input
                    type="file"
                    accept=".txt,.pdf,.docx,.mp3,.wav,.mp4"
                    onChange={handleFileChange}
                    className="mt-2 block w-full text-sm text-slate-200 file:mr-4 file:rounded-full file:border-0 file:bg-cyan-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Supported: .txt, .pdf, .docx, .mp3, .wav, .mp4. Audio/video uploads use speech-to-text stubs in this demo.
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-200">Input Source</label>
                  <select
                    value={sourceType}
                    onChange={(event) => setSourceType(event.target.value)}
                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-slate-100 focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="manual">Manual discussion</option>
                    <option value="transcript">Transcript upload</option>
                    <option value="audio">Audio recording</option>
                    <option value="video">Video recording</option>
                    <option value="teams_transcript">Teams transcript</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="rounded-3xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Ingesting project intelligence..." : "Ingest project input"}
            </button>
          </form>
        </div>

        {error ? (
          <div className="rounded-3xl border border-rose-500 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : null}

        {analysis ? (
          <div className="space-y-8">
            <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
              <div className="flex flex-col gap-3">
                <h2 className="text-2xl font-semibold text-white">Project Intelligence Output</h2>
                <p className="text-slate-400">Source: {analysis.source}</p>
              </div>

              {analysis.transcript ? (
                <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Transcript / Generated Text</p>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-200">{analysis.transcript}</p>
                </div>
              ) : null}

              {analysis.tasks && analysis.tasks.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Tasks Extracted ({analysis.tasks.length})</p>
                  {analysis.tasks.map((task: any) => (
                    <div key={task.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white">{task.title}</h3>
                          <p className="mt-1 text-sm text-slate-400">Owner: {task.owner || "Unassigned"}</p>
                          <p className="text-sm text-slate-400">Deadline: {task.deadline || "Not set"}</p>
                          <p className="text-sm text-slate-400">Dependencies: {task.dependsOn?.join(", ") || "None"}</p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-yellow-600 px-3 py-1 text-xs font-semibold text-white">
                          {task.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {analysis.decisions && analysis.decisions.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Decisions ({analysis.decisions.length})</p>
                  {analysis.decisions.map((decision: string, i: number) => (
                    <div key={i} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                      <p className="text-slate-300">• {decision}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {analysis.dependencies && analysis.dependencies.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Dependencies ({analysis.dependencies.length})</p>
                  {analysis.dependencies.map((dependency: any) => (
                    <div key={dependency.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                      <p className="text-sm text-slate-300">{dependency.description}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {analysis.risks && analysis.risks.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Detected Risks ({analysis.risks.length})</p>
                  {analysis.risks.map((risk: any) => (
                    <div key={risk.id} className="rounded-2xl border border-red-500 bg-red-950/20 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-white">{risk.title}</h3>
                          <p className="mt-1 text-sm text-slate-300">{risk.description}</p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                          {risk.impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {analysis.follow_ups && analysis.follow_ups.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Follow-Up Recommendations ({analysis.follow_ups.length})</p>
                  {analysis.follow_ups.map((followUp: any) => (
                    <div key={followUp.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                      <p className="font-semibold text-white">{followUp.subject}</p>
                      <p className="mt-2 text-sm text-slate-300 whitespace-pre-wrap">{followUp.message}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {analysis.executive_summary ? (
                <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-sm uppercase tracking-wider text-slate-400">Executive Summary</p>
                  <div className="mt-4 space-y-3 text-slate-200">
                    <p>Status: {analysis.executive_summary.project_status}</p>
                    <p>Completion: {analysis.executive_summary.key_metrics?.completion_rate || "N/A"}</p>
                    <p>Top issue: {analysis.executive_summary.top_issue}</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
