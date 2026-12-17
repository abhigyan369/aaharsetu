"""
ST&QA Practical Lab 1: Introduction to Software Testing
======================================================
Activity 1: Divide Two Numbers — Fault, Error, and Failure Demonstration
Activity 2: Software Estimation & Timelines (Waterfall vs. Agile)

Terminology Definitions:
  - Error (Mistake): A human action that produces an incorrect result (e.g., programmer uses integer division '//' or omits zero check).
  - Fault (Defect/Bug): An incorrect step, process, or data definition in a software program resulting from an error.
  - Failure: The inability of a system or component to perform its required functions within specified performance requirements (runtime crash or incorrect output).
"""

import sys


def faulty_divide(a: float, b: float) -> float:
    """
    Function with an INTENTIONALLY INTRODUCED FAULT:
    1. Error by programmer: Substituted standard float division '/' with integer floor division '//',
       and omitted denominator zero validation.
    2. Fault in code: Result drops decimal precision and crashes on 0.
    """
    # Fault 1: integer floor division instead of floating point division
    # Fault 2: missing check for b == 0
    return a // b


def correct_divide(a: float, b: float) -> float:
    """Correct reference implementation with validation."""
    if b == 0:
        raise ZeroDivisionError("Cannot divide by zero. Denominator must be non-zero.")
    return a / b


def run_divide_demonstration():
    print("=" * 70)
    print("LAB 1 - ACTIVITY 1: FAULT vs. ERROR vs. FAILURE DEMONSTRATION")
    print("=" * 70)

    test_cases = [
        {"id": "TC-DIV-01", "a": 10, "b": 2, "expected": 5.0, "desc": "Even division"},
        {"id": "TC-DIV-02", "a": 7, "b": 2, "expected": 3.5, "desc": "Fractional division (Precision failure)"},
        {"id": "TC-DIV-03", "a": 5, "b": 0, "expected": "ZeroDivisionError", "desc": "Zero division crash (Crash failure)"},
    ]

    for tc in test_cases:
        a, b, expected, desc = tc["a"], tc["b"], tc["expected"], tc["desc"]
        print(f"\n[Test Case {tc['id']}] Input: a={a}, b={b} | Purpose: {desc}")
        print(f"  Expected Output: {expected}")
        try:
            actual = faulty_divide(a, b)
            print(f"  Faulty Output  : {actual}")
            if actual == expected:
                print("  Status         : PASS (Fault remained latent/dormant)")
            else:
                print(f"  Status         : FAILURE! (Fault executed -> erroneous state -> failure observed: expected {expected}, got {actual})")
        except Exception as e:
            print(f"  Faulty Output  : Exception Raised ({type(e).__name__}: {e})")
            if expected == "ZeroDivisionError":
                print("  Status         : RUNTIME CRASH (Unhandled exception directly caused by fault)")
            else:
                print(f"  Status         : UNEXPECTED FAILURE ({e})")


def run_estimation_model(kloc: float = 5.2):
    """
    Activity 2: Output timelines for both Agile and Waterfall models for given project size.
    Project: Food Waste Redistribution Platform (~5.2 KLOC)
    Using standard Basic COCOMO (Semi-detached model for web platforms):
      Effort (E) = a * (KLOC)^b  [Person-Months]
      Development Time (Tdev) = c * (Effort)^d  [Months]
      For semi-detached: a=3.0, b=1.12, c=2.5, d=0.35
    """
    print("\n" + "=" * 70)
    print(f"LAB 1 - ACTIVITY 2: ESTIMATION & TIMELINES (KLOC = {kloc})")
    print("=" * 70)

    # COCOMO Semi-detached parameters
    effort_pm = 3.0 * (kloc ** 1.12)
    tdev_months = 2.5 * (effort_pm ** 0.35)
    total_hours = effort_pm * 160  # 160 working hours/month
    team_size = max(1, round(effort_pm / tdev_months))

    print(f"\nProject Size: {kloc:.2f} KLOC (Python / FastAPI / SQLAlchemy / Jinja2)")
    print(f"Calculated Effort: {effort_pm:.2f} Person-Months (~{total_hours:.0f} engineering hours)")
    print(f"Calculated Duration: {tdev_months:.2f} Months (~{tdev_months * 4.33:.1f} Weeks)")
    print(f"Recommended Team Size: {team_size} Engineers\n")

    print("-" * 70)
    print("1. WATERFALL MODEL TIMELINE (Sequential, Phase-Gate)")
    print("-" * 70)
    waterfall_phases = [
        ("Requirements Analysis & SRS", 0.15),
        ("System & Architectural Design", 0.20),
        ("Implementation & Coding", 0.35),
        ("ST&QA Testing (Integration, System, Regression)", 0.20),
        ("Deployment & UAT Sign-off", 0.10),
    ]
    total_weeks = tdev_months * 4.33
    start_w = 0.0
    for phase, pct in waterfall_phases:
        w = total_weeks * pct
        print(f"  - {phase:<45} : Weeks {start_w:.1f} to {start_w + w:.1f} ({w:.1f} wks, {pct*100:.0f}%)")
        start_w += w

    print("\n" + "-" * 70)
    print("2. AGILE MODEL TIMELINE (Scrum / 2-Week Sprints)")
    print("-" * 70)
    sprint_duration_wks = 2.0
    num_sprints = int(round(total_weeks / sprint_duration_wks))
    print(f"  Total Sprints: {num_sprints} Sprints of {sprint_duration_wks:.0f} weeks each")
    sprint_plan = [
        "Sprint 0: Setup, DB Schema, JWT Auth, Architecture Baseline",
        "Sprint 1: Food Listings CRUD & Pydantic Validation & Unit Tests",
        "Sprint 2: Claim Flow, Atomic Row Locks & Race Condition Guard Tests",
        "Sprint 3: Real-Time Chat WebSocket & Spatial Haversine Distance Filters",
        "Sprint 4: Admin Dashboard, Automated Cron Notifications & Bug Fixing",
        "Sprint 5: System Testing, Performance Testing & Release Hardening",
    ]
    for i, sp in enumerate(sprint_plan[:num_sprints]):
        print(f"  - Sprint {i+1} (Weeks {i*2+1}-{i*2+2}): {sp}")


if __name__ == "__main__":
    run_divide_demonstration()
    run_estimation_model(5.2)

