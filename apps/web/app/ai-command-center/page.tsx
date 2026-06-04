"use client";

import { useState } from "react";
import { askAIQuestion } from "@/lib/api";

export default function AICommandCenterPage() {
  const [question, setQuestion] = useState("What are the top project risks this week?");
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggestedQuestions = [
    "What blockers exist?",
    "What risks currently exist?",
    "Which tasks are overdue?",
    "Who owns backend development?",
    "What decisions were made?",
    "Generate weekly report.",
    "Generate executive summary.",
    "What is the project health score?",
    "Which tasks are blocked?",
    "How many tasks need owners?"
  ];

  async function handleAsk(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await askAIQuestion(question);
      setResponse(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSuggestedQuestion(q: string) {
    setQuestion(q);
  }

  return (
    <main className="min-h-screen p-10">
      <section className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
          <h1 className="text-3xl font-semibold text-white">AI Command Center</h1>
          <p className="mt-3 text-slate-400">
            Ask the AI assistant about project status, blockers, risks, and follow-up actions. The AI uses extracted project context to provide intelligent insights.
          </p>
        </div>

        {error ? (
          <div className="rounded-3xl border border-rose-500 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : null}

        {/* Query Form */}
        <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
          <form className="space-y-4" onSubmit={handleAsk}>
            <label className="block text-sm font-semibold text-slate-200">Your Question</label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about blockers, risks, tasks, decisions..."
              className="w-full rounded-3xl border border-slate-800 bg-slate-900 px-6 py-4 text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-3xl bg-cyan-500 px-8 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Asking AI..." : "Ask AI"}
            </button>
          </form>

          {/* Suggested Questions */}
          <div className="mt-8 pt-8 border-t border-slate-800">
            <p className="mb-4 text-sm font-semibold text-slate-300">Quick Questions:</p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestedQuestion(q)}
                  className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2 text-left text-sm text-slate-300 transition hover:border-cyan-400 hover:bg-slate-900/80"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Response */}
        {response ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-950 p-8">
            <h2 className="text-2xl font-semibold text-white">AI Response</h2>

            <div className="mt-6 space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Question</p>
                <p className="mt-2 font-semibold text-white">{response.question}</p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Answer</p>
                <p className="mt-3 text-slate-200">{response.answer}</p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                <p className="text-sm uppercase tracking-wider text-slate-400">Project Context</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-400">Projects</p>
                    <p className="mt-1 text-2xl font-bold text-cyan-400">{response.context_summary.projects}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Active Blockers</p>
                    <p className="mt-1 text-2xl font-bold text-orange-400">{response.context_summary.blockers}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
