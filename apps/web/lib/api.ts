const BACKEND_URL = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000" : "http://localhost:8000";

async function fetchWithTimeout(input: RequestInfo, init: RequestInit = {}, timeout = 10000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(input, { ...init, signal: controller.signal });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      throw new Error(body || response.statusText || "Request failed");
    }
    return response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchContext() {
  return fetchWithTimeout(`${BACKEND_URL}/api/context`);
}

export async function extractMeetingNotes(notes: string) {
  return fetchWithTimeout(`${BACKEND_URL}/api/extract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ notes, source: "manual" }),
  });
}

export async function ingestProjectInput(formData: FormData) {
  return fetchWithTimeout(`${BACKEND_URL}/api/ingest`, {
    method: "POST",
    body: formData,
  });
}

export async function fetchReport() {
  return fetchWithTimeout(`${BACKEND_URL}/api/reports`);
}

export async function askAIQuestion(question: string) {
  return fetchWithTimeout(`${BACKEND_URL}/api/ai-query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
}

export async function fetchHealthScore() {
  return fetchWithTimeout(`${BACKEND_URL}/api/health-score`);
}

export async function fetchRisks() {
  return fetchWithTimeout(`${BACKEND_URL}/api/risks`);
}

export async function fetchFollowUps() {
  return fetchWithTimeout(`${BACKEND_URL}/api/follow-ups`);
}

export async function fetchDailyReport() {
  return fetchWithTimeout(`${BACKEND_URL}/api/daily-report`);
}

export async function fetchWeeklyReport() {
  return fetchWithTimeout(`${BACKEND_URL}/api/weekly-report`);
}

export async function fetchExecutiveSummary() {
  return fetchWithTimeout(`${BACKEND_URL}/api/executive-summary`);
}

export async function fetchDemoScenarios() {
  return fetchWithTimeout(`${BACKEND_URL}/api/demo-scenarios`);
}

export async function fetchDemoScenario(scenarioName: string) {
  const payload = await fetchWithTimeout(`${BACKEND_URL}/api/demo-scenario/${scenarioName}`);
  if (payload?.error) {
    throw new Error(payload.error);
  }
  return payload;
}
