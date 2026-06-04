from typing import Dict


def format_meeting_extraction_prompt(notes: str) -> str:
    return (
        "You are an AI project coordinator. Extract tasks, owners, deadlines, decisions, "
        "and dependencies from the following meeting notes. Return a concise JSON-style summary.\n\n"
        f"Meeting Notes:\n{notes}\n"
    )


def format_transcript_analysis_prompt(transcript: str) -> str:
    return (
        "You are an AI project intelligence engine. Convert the meeting transcript into actionable project insights. "
        "Extract tasks, owners, deadlines, decisions, dependencies, risks, and follow-ups. Return a structured JSON-style summary.\n\n"
        f"Transcript:\n{transcript}\n"
    )


def format_question_prompt(question: str, context: Dict) -> str:
    summary = context.get("summary", "No context available.")
    return (
        "You are a project intelligence assistant. Answer the question using the current project context. "
        "If the answer cannot be inferred, say you need more information.\n\n"
        f"Project Context Summary:\n{summary}\n\n"
        f"Question: {question}\n"
    )


def format_report_prompt(context: Dict) -> str:
    project_count = len(context.get("projects", []))
    task_count = len(context.get("tasks", []))
    blockers = context.get("blockers", [])
    return (
        "You are generating an executive project intelligence report. Use the available context to provide a concise summary of progress, risks, and recommendations.\n\n"
        f"Projects: {project_count}\n"
        f"Open tasks: {task_count}\n"
        f"Blockers: {len(blockers)}\n"
    )
