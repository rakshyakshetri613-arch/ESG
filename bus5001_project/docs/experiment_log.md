# BUS5001 ESG Automation Experiment Log

## Q1 chatbot flow

Use case: Sustainability incident reporting assistant.

Test path 1: water leak.
- User: "There is a water leak in Building C that has been running all morning."
- Captured issue: Facilities - Water.
- Location: Building C, Level 1 kitchen.
- Duration: all morning.
- Endpoint: High priority ticket to Facilities Maintenance.
- Observation: The flow collects structured data and escalates because water leakage creates waste, cost and safety risk.

Test path 2: accessibility barrier.
- User: "The accessible entrance near the main building has been blocked for two days."
- Captured issue: Accessibility and Inclusion.
- Endpoint: Priority escalation to ESG Operations and Accessibility Office.
- Observation: Accessibility barriers should not be treated as low-priority facilities issues because they may create equity, safety and compliance risk.

## Q3 LLM-style prompt template

Revised prompt used for evaluation:

You are an ESG operations triage assistant for a large organisation. Classify the employee message strictly using the allowed labels. Do not invent facts. If the message is ambiguous, set followup_required to Y and explain the missing information in escalation_reason. Return valid JSON only with these keys: issue_category, urgency, sentiment, followup_required, recommended_team, escalation_reason, data_sensitivity_risk, brief_summary. Allowed urgency values are LOW, MEDIUM, HIGH and CRITICAL. Treat accessibility blocks, safety hazards, active leaks and likely policy breaches as human-review cases.

## Q3 sample outputs

Message: There is a water leak in Building C that has been running all morning.

Expected JSON:
```json
{
  "issue_category": "Facilities - Water",
  "urgency": "HIGH",
  "sentiment": "NEGATIVE",
  "followup_required": "Y",
  "recommended_team": "Facilities Maintenance Team",
  "escalation_reason": "Operational issue may cause waste, service disruption or policy breach.",
  "data_sensitivity_risk": "LOW",
  "brief_summary": "There is a water leak in Building C that has been running all morning."
}
```

Message: The accessible entrance near the main building has been blocked for two days.

Expected JSON:
```json
{
  "issue_category": "Accessibility and Inclusion",
  "urgency": "CRITICAL",
  "sentiment": "NEGATIVE",
  "followup_required": "Y",
  "recommended_team": "Accessibility and Inclusion Office",
  "escalation_reason": "Potential safety, accessibility or compliance risk requires human review.",
  "data_sensitivity_risk": "MEDIUM",
  "brief_summary": "The accessible entrance near the main building has been blocked for two days."
}
```

Message: I want to report that one of our suppliers may not meet our sustainability policy.

Expected JSON:
```json
{
  "issue_category": "Sustainable Procurement",
  "urgency": "HIGH",
  "sentiment": "NEUTRAL",
  "followup_required": "Y",
  "recommended_team": "Procurement Governance Team",
  "escalation_reason": "Operational issue may cause waste, service disruption or policy breach.",
  "data_sensitivity_risk": "MEDIUM",
  "brief_summary": "I want to report that one of our suppliers may not meet our sustainability policy."
}
```

## Baseline comparison

A keyword baseline performed well for obvious water, waste and energy words. It was less reliable for ambiguous text because it cannot reason about compliance consequences, evidence gaps, employee sentiment or data sensitivity. The LLM-style output is more useful when it is constrained to a JSON schema, but it still requires validation and human oversight before tickets are closed.

## Q4 NotebookLM-style evidence

Scenario: A student preparing an ESG policy briefing uploads lecture notes, a sustainability policy and an ESG reporting standard summary. The AI assistant is evaluated for source-grounded summaries, Q&A, briefing generation, study guide generation and audio overview support.

Observations:
- Source-grounded chat is useful when citations are checked manually.
- Study guides help with exam preparation but can simplify complex governance concepts.
- Audio overviews support accessibility and mobile revision but may present uncertain ideas too confidently.
- The tool is suitable for low-risk academic support when students verify evidence and acknowledge AI use.
