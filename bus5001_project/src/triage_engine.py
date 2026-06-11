"""Deterministic ESG message triage engine.

The logic mirrors the prototype prompt output used in the browser app. It is not
intended to replace a production LLM. It provides repeatable evidence for the
assessment by converting an ESG-related operational message into a structured
JSON-style record and a simple baseline classification.
"""
from __future__ import annotations

from dataclasses import dataclass, asdict
import json
import re
from typing import Dict, List

CATEGORY_KEYWORDS = {
    "Facilities - Water": ["water", "leak", "tap", "pipe", "flood"],
    "Waste and Recycling": ["recycling", "bin", "waste", "contaminated", "landfill"],
    "Energy Efficiency": ["air conditioning", "ac", "lights", "overnight", "energy", "heating"],
    "Sustainable Procurement": ["supplier", "procurement", "vendor", "purchasing", "sustainability policy"],
    "Accessibility and Inclusion": ["accessible", "accessibility", "entrance", "blocked", "wheelchair", "lift"],
    "Governance and Conduct": ["policy", "governance", "conduct", "compliance", "audit"],
}

TEAM_MAP = {
    "Facilities - Water": "Facilities Maintenance Team",
    "Waste and Recycling": "Waste and Cleaning Team",
    "Energy Efficiency": "Energy Management Team",
    "Sustainable Procurement": "Procurement Governance Team",
    "Accessibility and Inclusion": "Accessibility and Inclusion Office",
    "Governance and Conduct": "ESG Governance Team",
    "General ESG": "ESG Operations Desk",
}

NEGATIVE_TERMS = ["blocked", "running", "leak", "contaminated", "unsafe", "urgent", "problem", "issue", "all morning", "two days"]
CRITICAL_TERMS = ["unsafe", "blocked", "flood", "injury", "hazard"]
HIGH_TERMS = ["leak", "running all morning", "two days", "overnight", "not meet", "breach"]
MEDIUM_TERMS = ["contaminated", "checking", "supplier", "policy", "recycling"]
SENSITIVE_TERMS = ["supplier", "conduct", "governance", "accessibility", "accessible", "personal", "health"]

@dataclass
class TriageResult:
    issue_category: str
    urgency: str
    sentiment: str
    followup_required: str
    recommended_team: str
    escalation_reason: str
    data_sensitivity_risk: str
    brief_summary: str


def _contains_any(text: str, words: List[str]) -> bool:
    return any(word in text for word in words)


def classify_category(message: str) -> str:
    text = message.lower()
    scores: Dict[str, int] = {}
    for category, keywords in CATEGORY_KEYWORDS.items():
        scores[category] = sum(1 for kw in keywords if kw in text)
    category, score = max(scores.items(), key=lambda item: item[1])
    return category if score > 0 else "General ESG"


def classify_urgency(message: str, category: str) -> str:
    text = message.lower()
    if _contains_any(text, CRITICAL_TERMS) and category == "Accessibility and Inclusion":
        return "CRITICAL"
    if _contains_any(text, CRITICAL_TERMS) and ("unsafe" in text or "flood" in text):
        return "CRITICAL"
    if _contains_any(text, HIGH_TERMS):
        return "HIGH"
    if _contains_any(text, MEDIUM_TERMS):
        return "MEDIUM"
    return "LOW"


def sentiment(message: str) -> str:
    text = message.lower()
    if _contains_any(text, NEGATIVE_TERMS):
        return "NEGATIVE"
    if "thank" in text or "great" in text or "working" in text:
        return "POSITIVE"
    return "NEUTRAL"


def brief_summary(message: str) -> str:
    clean = re.sub(r"\s+", " ", message.strip())
    if len(clean) <= 95:
        return clean
    return clean[:92].rstrip() + "..."


def triage_message(message: str) -> TriageResult:
    category = classify_category(message)
    urgency = classify_urgency(message, category)
    required = "Y" if urgency in {"MEDIUM", "HIGH", "CRITICAL"} else "N"
    sensitivity = "MEDIUM" if _contains_any(message.lower(), SENSITIVE_TERMS) else "LOW"
    if category == "Accessibility and Inclusion" or urgency == "CRITICAL":
        escalation = "Potential safety, accessibility or compliance risk requires human review."
    elif urgency == "HIGH":
        escalation = "Operational issue may cause waste, service disruption or policy breach."
    elif required == "Y":
        escalation = "Follow-up required to confirm corrective action and close the issue."
    else:
        escalation = "No immediate escalation required; record for trend monitoring."
    return TriageResult(
        issue_category=category,
        urgency=urgency,
        sentiment=sentiment(message),
        followup_required=required,
        recommended_team=TEAM_MAP.get(category, "ESG Operations Desk"),
        escalation_reason=escalation,
        data_sensitivity_risk=sensitivity,
        brief_summary=brief_summary(message),
    )


def baseline_classification(message: str) -> Dict[str, str]:
    category = classify_category(message)
    urgency = classify_urgency(message, category)
    return {"baseline_category": category, "baseline_urgency": urgency}


def triage_as_json(message: str) -> str:
    return json.dumps(asdict(triage_message(message)), indent=2)


if __name__ == "__main__":
    samples = [
        "There is a water leak in Building C that has been running all morning.",
        "The accessible entrance near the main building has been blocked for two days.",
        "I want to report that one of our suppliers may not meet our sustainability policy.",
    ]
    for sample in samples:
        print("Message:", sample)
        print(triage_as_json(sample))
        print("Baseline:", baseline_classification(sample))
        print("-" * 80)
