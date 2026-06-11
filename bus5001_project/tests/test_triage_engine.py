from src.triage_engine import triage_message, baseline_classification


def test_water_leak_is_high_priority_facilities():
    result = triage_message("There is a water leak in Building C that has been running all morning.")
    assert result.issue_category == "Facilities - Water"
    assert result.urgency == "HIGH"
    assert result.followup_required == "Y"


def test_accessibility_issue_escalates():
    result = triage_message("The accessible entrance near the main building has been blocked for two days.")
    assert result.issue_category == "Accessibility and Inclusion"
    assert result.urgency == "CRITICAL"


def test_baseline_returns_category_and_urgency():
    baseline = baseline_classification("The air conditioning is running overnight in an empty office.")
    assert baseline["baseline_category"] == "Energy Efficiency"
    assert baseline["baseline_urgency"] == "HIGH"
