"""Simple local chatbot engine matching the ESG incident reporting design."""
from dataclasses import dataclass, asdict

@dataclass
class IncidentReport:
    issue_type: str = ""
    location: str = ""
    duration: str = ""
    description: str = ""
    contact_permission: str = ""

    def escalation_level(self) -> str:
        text = f"{self.issue_type} {self.duration} {self.description}".lower()
        if "access" in text or "blocked" in text or "unsafe" in text:
            return "Priority escalation to ESG Operations and Accessibility Office"
        if "leak" in text or "water" in text or "all morning" in text:
            return "High priority ticket to Facilities Maintenance"
        return "Standard ESG operations ticket"

    def to_ticket(self) -> dict:
        data = asdict(self)
        data["ticket_type"] = self.escalation_level()
        data["status"] = "Logged for human review"
        return data
