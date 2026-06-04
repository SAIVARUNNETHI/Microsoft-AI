from typing import Optional

from fastapi import APIRouter, File, Form, Query, UploadFile
from app.data_store import load_project_state, save_project_state, load_demo_datasets
from app.file_utils import extract_text_from_upload
from app.ai_service import ingest_project_input, extract_project_intelligence, generate_project_report, answer_project_question
from app.ai_intelligence import calculate_health_score, detect_risks, generate_follow_ups, generate_daily_report, generate_weekly_report, generate_executive_summary
from app.schemas import ExtractPayload, QueryPayload

router = APIRouter()

@router.get("/context")
def get_context():
    return load_project_state()

@router.post("/extract")
def extract_notes(payload: ExtractPayload):
    result = extract_project_intelligence(payload.dict())
    state = load_project_state()
    state.setdefault("meetings", []).append({
        "meeting_id": f"mtg-{len(state.get('meetings', [])) + 1:03d}",
        "title": payload.description or "Imported meeting notes",
        "notes": payload.notes,
        "transcript": payload.transcript,
        "source": payload.source,
    })
    state.setdefault("tasks", []).extend(result.get("tasks", []))
    state.setdefault("blockers", []).extend(result.get("blockers", []))
    state.setdefault("decisions", []).extend(result.get("decisions", []))
    state.setdefault("dependencies", []).extend(result.get("dependencies", []))
    state["last_extraction"] = result
    save_project_state(state)
    return result

@router.post("/ingest")
async def ingest_input(
    source: str = Form("manual"),
    notes: str = Form(""),
    description: str = Form(""),
    transcript: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    file_transcript = ""
    filename = None
    if file:
        filename = file.filename
        file_transcript = extract_text_from_upload(file.filename, file.file)

    payload = {
        "source": source,
        "notes": notes,
        "description": description or filename or "Uploaded project input",
        "transcript": transcript or file_transcript or notes,
    }

    result = ingest_project_input(payload)
    state = load_project_state()
    state.setdefault("meetings", []).append({
        "meeting_id": f"mtg-{len(state.get('meetings', [])) + 1:03d}",
        "title": description or filename or "Uploaded project input",
        "source": source,
        "file_name": filename,
        "transcript": result.get("transcript"),
    })
    state.setdefault("tasks", []).extend(result.get("tasks", []))
    state.setdefault("blockers", []).extend(result.get("blockers", []))
    state.setdefault("decisions", []).extend(result.get("decisions", []))
    state.setdefault("dependencies", []).extend(result.get("dependencies", []))
    state["last_extraction"] = result
    save_project_state(state)
    return result

@router.get("/reports")
def reports():
    state = load_project_state()
    return generate_project_report(state)

@router.post("/ai-query")
def ai_query(payload: QueryPayload):
    state = load_project_state()
    return answer_project_question(payload.question, state)

@router.get("/health-score")
def health_score():
    state = load_project_state()
    return calculate_health_score(state)

@router.get("/risks")
def risks():
    state = load_project_state()
    return detect_risks(state)

@router.get("/follow-ups")
def follow_ups():
    state = load_project_state()
    return generate_follow_ups(state)

@router.get("/daily-report")
def daily_report():
    state = load_project_state()
    health = calculate_health_score(state)
    return generate_daily_report(state, health)

@router.get("/weekly-report")
def weekly_report():
    state = load_project_state()
    health = calculate_health_score(state)
    risks = detect_risks(state)
    return generate_weekly_report(state, health, risks)

@router.get("/executive-summary")
def executive_summary():
    state = load_project_state()
    health = calculate_health_score(state)
    risks = detect_risks(state)
    return generate_executive_summary(state, health, risks)

@router.get("/demo-scenarios")
def demo_scenarios():
    """List all available demo scenarios."""
    datasets = load_demo_datasets()
    return {"scenarios": list(datasets.keys())}

@router.get("/demo-scenario/{scenario_name}")
def demo_scenario(scenario_name: str):
    """Load a specific demo scenario and return analysis."""
    datasets = load_demo_datasets()
    
    if scenario_name not in datasets:
        return {"error": f"Scenario '{scenario_name}' not found"}
    
    scenario = datasets[scenario_name]
    health = calculate_health_score(scenario)
    risks = detect_risks(scenario)
    follow_ups = generate_follow_ups(scenario)
    daily = generate_daily_report(scenario, health)
    weekly = generate_weekly_report(scenario, health, risks)
    executive = generate_executive_summary(scenario, health, risks)
    
    return {
        "scenario_name": scenario_name,
        "scenario_description": scenario.get("name", ""),
        "context": scenario,
        "analysis": {
            "health_score": health,
            "risks": risks,
            "follow_ups": follow_ups,
            "daily_report": daily,
            "weekly_report": weekly,
            "executive_summary": executive
        }
    }
