import json
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parents[4] / "data" / "dummy"
PROJECT_STATE_FILE = DATA_PATH / "project_state.json"
DEMO_DATASETS_FILE = DATA_PATH / "demo_datasets.json"

DEFAULT_STATE = {
    "projects": [],
    "meetings": [],
    "tasks": [],
    "blockers": [],
    "decisions": [],
    "dependencies": [],
    "reports": [],
    "last_extraction": None,
}


def load_project_state() -> dict:
    PROJECT_STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not PROJECT_STATE_FILE.exists():
        save_project_state(DEFAULT_STATE)
    with PROJECT_STATE_FILE.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def save_project_state(state: dict) -> dict:
    PROJECT_STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    with PROJECT_STATE_FILE.open("w", encoding="utf-8") as handle:
        json.dump(state, handle, indent=2)
    return state


def load_demo_datasets() -> dict:
    """Load demo datasets for testing and demonstration."""
    if DEMO_DATASETS_FILE.exists():
        with DEMO_DATASETS_FILE.open("r", encoding="utf-8") as handle:
            return json.load(handle)
    return {}
