from typing import Dict, List, Tuple, Any
from datetime import datetime, timedelta


def calculate_health_score(context: Dict) -> Dict[str, Any]:
    """Calculate project health score (0-100) based on multiple factors."""
    
    tasks = context.get("tasks", [])
    blockers = context.get("blockers", [])
    
    if not tasks:
        return {
            "score": 100,
            "level": "Excellent",
            "explanation": "No tasks to track",
            "factors": {}
        }
    
    score_factors = {}
    total_weight = 0
    weighted_sum = 0
    
    # Factor 1: Completion Rate (30% weight)
    completed_count = sum(1 for t in tasks if t.get("status") == "Completed")
    completion_rate = completed_count / len(tasks) * 100
    completion_score = completion_rate
    score_factors["completion_rate"] = {
        "value": completion_rate,
        "weight": 30,
        "contribution": completion_score * 0.3
    }
    total_weight += 30
    weighted_sum += completion_score * 0.3
    
    # Factor 2: Blocking Issues (25% weight)
    blocked_count = sum(1 for t in tasks if t.get("status") == "Blocked")
    blocker_penalty = min(blocked_count * 10, 100)
    blocking_score = 100 - blocker_penalty
    score_factors["blocking_issues"] = {
        "value": blocked_count,
        "weight": 25,
        "contribution": blocking_score * 0.25
    }
    total_weight += 25
    weighted_sum += blocking_score * 0.25
    
    # Factor 3: Task Ownership (20% weight)
    unowned_count = sum(1 for t in tasks if not t.get("owner"))
    ownership_penalty = min(unowned_count * 15, 100)
    ownership_score = 100 - ownership_penalty
    score_factors["task_ownership"] = {
        "value": unowned_count,
        "weight": 20,
        "contribution": ownership_score * 0.2
    }
    total_weight += 20
    weighted_sum += ownership_score * 0.2
    
    # Factor 4: Deadline Coverage (15% weight)
    tasks_with_deadline = sum(1 for t in tasks if t.get("deadline"))
    deadline_coverage = (tasks_with_deadline / len(tasks)) * 100
    deadline_score = deadline_coverage
    score_factors["deadline_coverage"] = {
        "value": deadline_coverage,
        "weight": 15,
        "contribution": deadline_score * 0.15
    }
    total_weight += 15
    weighted_sum += deadline_score * 0.15
    
    # Factor 5: Blocker Impact (10% weight)
    blocker_impact = len(blockers)
    blocker_impact_penalty = min(blocker_impact * 20, 100)
    blocker_impact_score = 100 - blocker_impact_penalty
    score_factors["blocker_impact"] = {
        "value": blocker_impact,
        "weight": 10,
        "contribution": blocker_impact_score * 0.1
    }
    total_weight += 10
    weighted_sum += blocker_impact_score * 0.1
    
    # Calculate final score
    final_score = int(weighted_sum / total_weight) if total_weight > 0 else 0
    
    # Determine health level
    if final_score >= 80:
        level = "Excellent"
    elif final_score >= 60:
        level = "Good"
    elif final_score >= 40:
        level = "At Risk"
    elif final_score >= 20:
        level = "Critical"
    else:
        level = "Blocked"
    
    # Generate explanation
    issues = []
    if blocked_count > 0:
        issues.append(f"{blocked_count} blocked task{'s' if blocked_count > 1 else ''}")
    if unowned_count > 0:
        issues.append(f"{unowned_count} task{'s' if unowned_count > 1 else ''} without owner")
    if blocker_impact > 0:
        issues.append(f"{blocker_impact} active blocker{'s' if blocker_impact > 1 else ''}")
    
    explanation = "; ".join(issues) if issues else "Project on track"
    
    return {
        "score": final_score,
        "level": level,
        "explanation": explanation,
        "factors": score_factors,
        "summary": {
            "completed_tasks": completed_count,
            "total_tasks": len(tasks),
            "blocked_tasks": blocked_count,
            "unowned_tasks": unowned_count,
            "active_blockers": blocker_impact
        }
    }


def detect_risks(context: Dict) -> List[Dict[str, Any]]:
    """Detect and analyze project risks."""
    
    risks = []
    tasks = context.get("tasks", [])
    blockers = context.get("blockers", [])
    
    # Risk 1: Blocked Tasks
    blocked_tasks = [t for t in tasks if t.get("status") == "Blocked"]
    if blocked_tasks:
        affected_by_blockers = {}
        for blocker in blockers:
            for task_id in blocker.get("affectedTasks", []):
                affected_by_blockers[task_id] = blocker
        
        for task in blocked_tasks:
            blocker_info = affected_by_blockers.get(task["id"], {})
            risks.append({
                "id": f"risk-blocked-{task['id']}",
                "type": "blocked_task",
                "title": f"Task blocked: {task['title']}",
                "description": f"This task is blocked and waiting on dependencies or blockers.",
                "impact": "high",
                "owner": task.get("owner", "Unassigned"),
                "recommendation": f"Resolve blockers preventing this task or reassign if owner unavailable.",
                "affected_tasks": [task["id"]]
            })
    
    # Risk 2: Missing Owners
    unowned_tasks = [t for t in tasks if not t.get("owner") and t.get("status") != "Completed"]
    if unowned_tasks:
        risks.append({
            "id": "risk-missing-owners",
            "type": "missing_owners",
            "title": f"Missing task owners ({len(unowned_tasks)} tasks)",
            "description": f"{len(unowned_tasks)} task(s) do not have assigned owners.",
            "impact": "high",
            "owner": None,
            "recommendation": "Immediately assign owners to all unowned tasks during next standup.",
            "affected_tasks": [t["id"] for t in unowned_tasks]
        })
    
    # Risk 3: Missing Deadlines
    undeadlined_tasks = [t for t in tasks if not t.get("deadline") and t.get("status") not in ["Completed", "Not Started"]]
    if undeadlined_tasks:
        risks.append({
            "id": "risk-missing-deadlines",
            "type": "missing_deadlines",
            "title": f"Missing deadlines ({len(undeadlined_tasks)} tasks)",
            "description": f"{len(undeadlined_tasks)} in-progress task(s) do not have deadlines.",
            "impact": "medium",
            "owner": None,
            "recommendation": "Set realistic deadlines for all in-progress work.",
            "affected_tasks": [t["id"] for t in undeadlined_tasks]
        })
    
    # Risk 4: Overdue Tasks
    today = datetime.now().date()
    overdue_tasks = [t for t in tasks if t.get("deadline") and t.get("status") != "Completed"]
    overdue_tasks = [t for t in overdue_tasks if datetime.strptime(t["deadline"], "%Y-%m-%d").date() < today]
    if overdue_tasks:
        risks.append({
            "id": "risk-overdue",
            "type": "overdue_tasks",
            "title": f"Overdue tasks ({len(overdue_tasks)} tasks)",
            "description": f"{len(overdue_tasks)} task(s) have passed their deadline.",
            "impact": "high",
            "owner": None,
            "recommendation": "Review overdue tasks immediately and update status or extend deadlines.",
            "affected_tasks": [t["id"] for t in overdue_tasks]
        })
    
    # Risk 5: Dependency Chain Failures
    deps_at_risk = []
    for task in tasks:
        if task.get("status") == "Blocked" and task.get("dependsOn"):
            blocking_tasks = [t for t in tasks if t["id"] in task.get("dependsOn", [])]
            if blocking_tasks:
                for blocking in blocking_tasks:
                    if blocking.get("status") != "Completed":
                        deps_at_risk.append({
                            "blocked_task": task,
                            "blocking_task": blocking
                        })
    
    if deps_at_risk:
        risks.append({
            "id": "risk-dependency-chain",
            "type": "dependency_failure",
            "title": f"Dependency chain failures ({len(deps_at_risk)} chains)",
            "description": f"Critical tasks are blocked by incomplete dependencies.",
            "impact": "critical",
            "owner": None,
            "recommendation": "Prioritize completion of blocking tasks in dependency chains.",
            "affected_tasks": [d["blocked_task"]["id"] for d in deps_at_risk]
        })
    
    # Risk 6: Active Blockers
    for blocker in blockers:
        if blocker.get("impact") in ["high", "critical"]:
            risks.append({
                "id": f"risk-blocker-{blocker['id']}",
                "type": "active_blocker",
                "title": f"Blocker: {blocker['title']}",
                "description": f"Impact: {blocker.get('impact').upper()}. Affects {len(blocker.get('affectedTasks', []))} task(s).",
                "impact": blocker.get("impact"),
                "owner": blocker.get("owner", "Unassigned"),
                "recommendation": f"Escalate to {blocker.get('owner', 'team lead')} and target ETA: {blocker.get('eta', 'TBD')}",
                "affected_tasks": blocker.get("affectedTasks", [])
            })
    
    return sorted(risks, key=lambda x: {"critical": 0, "high": 1, "medium": 2, "low": 3}.get(x["impact"], 4))


def generate_follow_ups(context: Dict) -> List[Dict[str, Any]]:
    """Generate intelligent follow-up messages for tasks."""
    
    follow_ups = []
    tasks = context.get("tasks", [])
    today = datetime.now().date()
    
    for task in tasks:
        if task.get("status") == "Not Started":
            follow_ups.append({
                "id": f"followup-{task['id']}",
                "type": "task_start",
                "recipient": task.get("owner", "Team Lead"),
                "subject": f"Ready to start: {task['title']}",
                "message": f"Hi {task.get('owner', 'Team').split('@')[0]},\n\n"
                          f"Task '{task['title']}' is ready to start.\n"
                          f"Deadline: {task.get('deadline', 'TBD')}\n"
                          f"Priority: {task.get('priority', 'Medium')}\n\n"
                          f"Can you confirm start date?",
                "priority": task.get("priority", "medium"),
                "task_id": task["id"]
            })
        
        elif task.get("status") == "In Progress":
            if task.get("deadline"):
                deadline_date = datetime.strptime(task["deadline"], "%Y-%m-%d").date()
                days_until = (deadline_date - today).days
                
                if days_until <= 2:
                    follow_ups.append({
                        "id": f"followup-{task['id']}-urgent",
                        "type": "deadline_approaching",
                        "recipient": task.get("owner", "Team Lead"),
                        "subject": f"URGENT: {task['title']} due in {days_until} day(s)",
                        "message": f"Hi {task.get('owner', 'Team').split('@')[0]},\n\n"
                                  f"Task '{task['title']}' is due on {task['deadline']} ({days_until} days).\n"
                                  f"Current status?\n"
                                  f"- On track for deadline?\n"
                                  f"- Any blockers?\n"
                                  f"- Need support?\n",
                        "priority": "critical",
                        "task_id": task["id"]
                    })
        
        elif task.get("status") == "Blocked":
            follow_ups.append({
                "id": f"followup-{task['id']}-blocked",
                "type": "blocked_task",
                "recipient": task.get("owner", "Team Lead"),
                "subject": f"BLOCKED: {task['title']} - needs immediate attention",
                "message": f"Hi {task.get('owner', 'Team').split('@')[0]},\n\n"
                          f"Task '{task['title']}' is blocked.\n"
                          f"What are the current blockers? Need help resolving them?\n"
                          f"Timeline for unblocking?",
                "priority": "critical",
                "task_id": task["id"]
            })
    
    return sorted(follow_ups, key=lambda x: {"critical": 0, "high": 1, "medium": 2}.get(x["priority"], 3))


def generate_daily_report(context: Dict, health_score: Dict) -> Dict[str, Any]:
    """Generate daily project report."""
    
    tasks = context.get("tasks", [])
    
    completed_today = [t for t in tasks if t.get("status") == "Completed"]
    in_progress = [t for t in tasks if t.get("status") == "In Progress"]
    blocked = [t for t in tasks if t.get("status") == "Blocked"]
    
    return {
        "type": "daily_report",
        "date": datetime.now().strftime("%Y-%m-%d"),
        "health_score": health_score["score"],
        "health_level": health_score["level"],
        "summary": {
            "completed": len(completed_today),
            "in_progress": len(in_progress),
            "blocked": len(blocked),
            "total": len(tasks)
        },
        "highlights": {
            "completed_tasks": [{"title": t["title"], "owner": t.get("owner", "Unassigned")} for t in completed_today[:5]],
            "in_progress_tasks": [{"title": t["title"], "owner": t.get("owner", "Unassigned")} for t in in_progress[:5]],
            "blocked_tasks": [{"title": t["title"], "reason": "Blocked"} for t in blocked[:3]]
        },
        "key_message": f"Project health is {health_score['level']}. {health_score['explanation']}"
    }


def generate_weekly_report(context: Dict, health_score: Dict, risks: List[Dict]) -> Dict[str, Any]:
    """Generate weekly project report."""
    
    tasks = context.get("tasks", [])
    blockers = context.get("blockers", [])
    decisions = context.get("decisions", [])
    
    completed = len([t for t in tasks if t.get("status") == "Completed"])
    in_progress = len([t for t in tasks if t.get("status") == "In Progress"])
    blocked = len([t for t in tasks if t.get("status") == "Blocked"])
    
    critical_risks = [r for r in risks if r.get("impact") == "critical"]
    high_risks = [r for r in risks if r.get("impact") == "high"]
    
    return {
        "type": "weekly_report",
        "week": datetime.now().strftime("%Y-W%W"),
        "health_score": health_score["score"],
        "health_level": health_score["level"],
        "summary": {
            "completed": completed,
            "in_progress": in_progress,
            "blocked": blocked,
            "total": len(tasks),
            "completion_rate": f"{(completed / len(tasks) * 100):.1f}%" if tasks else "0%"
        },
        "risks": {
            "critical": len(critical_risks),
            "high": len(high_risks),
            "total": len(risks)
        },
        "top_risks": risks[:3] if risks else [],
        "blockers": blockers[:5],
        "decisions_made": decisions,
        "recommendations": [
            "Focus on unblocking critical path items",
            "Assign owners to unowned tasks",
            "Review and extend deadlines if necessary",
            "Escalate critical risks to leadership"
        ]
    }


def generate_executive_summary(context: Dict, health_score: Dict, risks: List[Dict]) -> Dict[str, Any]:
    """Generate executive summary for leadership."""
    
    tasks = context.get("tasks", [])
    blockers = context.get("blockers", [])
    
    completed = len([t for t in tasks if t.get("status") == "Completed"])
    total = len(tasks)
    completion_rate = (completed / total * 100) if total > 0 else 0
    
    critical_risks = [r for r in risks if r.get("impact") == "critical"]
    
    status = "Green" if health_score["score"] >= 70 else "Yellow" if health_score["score"] >= 40 else "Red"
    
    return {
        "type": "executive_summary",
        "date": datetime.now().strftime("%Y-%m-%d"),
        "project_status": status,
        "health_score": health_score["score"],
        "key_metrics": {
            "completion_rate": f"{completion_rate:.1f}%",
            "completed_tasks": completed,
            "total_tasks": total,
            "active_blockers": len(blockers),
            "critical_risks": len(critical_risks)
        },
        "top_issue": critical_risks[0]["title"] if critical_risks else "No critical issues",
        "recommendations": [
            critical_risks[0]["recommendation"] if critical_risks else "Continue current pace",
            "Ensure all tasks have owners",
            "Monitor deadline adherence"
        ],
        "next_steps": [
            "Daily standup to address blockers",
            "Escalate critical risks immediately",
            "Review and adjust timeline if needed"
        ]
    }
