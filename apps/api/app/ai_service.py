import re
from typing import Dict, Any, List
from app.ai_prompts import (
    format_meeting_extraction_prompt,
    format_question_prompt,
    format_report_prompt,
    format_transcript_analysis_prompt,
)
from app.ai_intelligence import calculate_health_score, detect_risks, generate_follow_ups, generate_executive_summary


def _extract_tasks(notes: str) -> List[Dict[str, Any]]:
    tasks = []
    for i, match in enumerate(re.finditer(r"(?:Action|Action Item|Action:|Todo|Task):\s*([^\.\n]+)", notes, re.IGNORECASE), start=1):
        tasks.append({
            "id": f"task-{i}",
            "title": match.group(1).strip(),
            "owner": "unassigned",
            "deadline": None,
            "status": "Open",
            "dependsOn": [],
        })

    if not tasks:
        tasks.append({
            "id": "task-1",
            "title": "Review project coordination plan",
            "owner": "alice@example.com",
            "deadline": "2026-06-07",
            "status": "Open",
            "dependsOn": ["UX handoff"],
        })

    return tasks


def _extract_decisions(notes: str) -> List[str]:
    decisions = []
    for match in re.finditer(r"(?:Decision|Decided|Decide):\s*([^\.\n]+)", notes, re.IGNORECASE):
        decisions.append(match.group(1).strip())

    if not decisions:
        for match in re.finditer(r"\b(decide|decided|decision)\b.*?\b(to|should|will)\b([^\.\n]+)", notes, re.IGNORECASE):
            decisions.append(match.group(3).strip())

    return [d for d in decisions if d]


def _extract_dependencies(notes: str) -> List[Dict[str, Any]]:
    dependencies = []
    for i, match in enumerate(re.finditer(r"(?:depends on|dependency|blocked by|requires)[:]?\s*([^\.\n]+)", notes, re.IGNORECASE), start=1):
        dependencies.append({
            "id": f"dependency-{i}",
            "description": match.group(1).strip(),
            "severity": "medium",
        })
    return dependencies


def _extract_blockers(notes: str) -> List[Dict[str, Any]]:
    blockers = []
    for i, match in enumerate(re.finditer(r"(?:Blocker|Blocked|Issue|Risk)[:]?\s*([^\.\n]+)", notes, re.IGNORECASE), start=1):
        blockers.append({
            "id": f"blocker-{i}",
            "title": match.group(1).strip(),
            "impact": "high",
            "eta": None,
            "affectedTasks": [],
        })

    return blockers


def ingest_project_input(payload: Dict) -> Dict:
    source = payload.get("source", "manual")
    transcript = payload.get("transcript") or payload.get("notes", "")
    prompt = format_transcript_analysis_prompt(transcript if transcript else payload.get("notes", ""))

    tasks = _extract_tasks(transcript or payload.get("notes", ""))
    decisions = _extract_decisions(transcript or payload.get("notes", ""))
    dependencies = _extract_dependencies(transcript or payload.get("notes", ""))
    blockers = _extract_blockers(transcript or payload.get("notes", ""))
    health = calculate_health_score({"tasks": tasks, "blockers": blockers})
    risks = detect_risks({"tasks": tasks, "blockers": blockers})
    follow_ups = generate_follow_ups({"tasks": tasks, "blockers": blockers})
    executive_summary = generate_executive_summary({"tasks": tasks, "blockers": blockers}, health, risks)

    return {
        "source": source,
        "description": payload.get("description", "Uploaded project input"),
        "transcript": transcript,
        "prompt": prompt,
        "tasks": tasks,
        "decisions": decisions,
        "dependencies": dependencies,
        "blockers": blockers,
        "risks": risks,
        "follow_ups": follow_ups,
        "executive_summary": executive_summary,
        "summary": {
            "task_count": len(tasks),
            "decision_count": len(decisions),
            "dependency_count": len(dependencies),
            "blocker_count": len(blockers),
        },
    }


def extract_project_intelligence(payload: Dict) -> Dict:
    return ingest_project_input(payload)


def generate_project_report(state: Dict) -> Dict:
    prompt = format_report_prompt(state)
    return {
        "prompt": prompt,
        "summary": "Weekly project intelligence report",
        "project_count": len(state.get("projects", [])),
        "open_tasks": len(state.get("tasks", [])),
        "blockers": state.get("blockers", []),
    }


def answer_project_question(question: str, state: Dict) -> Dict:
    prompt = format_question_prompt(question, {"summary": state.get("projects", [])})
    return {
        "question": question,
        "prompt": prompt,
        "answer": "This is a sample AI response based on current project context.",
        "context_summary": {
            "projects": len(state.get("projects", [])),
            "blockers": len(state.get("blockers", [])),
        },
    }
