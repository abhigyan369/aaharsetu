"""
ST&QA Practical Lab 5 & 6: Test Metrics and Quality Measurement
==============================================================
Activity:
  1. Solve syllabus data problem: Data: 100 KLOC, 50 defects, 500 hours
  2. Compute Defect Density, Productivity, Defect Removal Efficiency (DRE),
     and Test Execution Velocity for Food Waste Redistribution Platform.
"""

def compute_metrics(name: str, kloc: float, defects: int, hours: float, total_tests: int, passed_tests: int):
    print("=" * 75)
    print(f"METRICS REPORT FOR: {name.upper()}")
    print("=" * 75)
    print(f"Input Parameters:")
    print(f"  - Codebase Size        : {kloc:.2f} KLOC ({kloc * 1000:,.0f} Lines of Code)")
    print(f"  - Total Defects Found  : {defects} defects")
    print(f"  - Testing Effort (Time): {hours:.1f} hours")
    print(f"  - Total Test Cases     : {total_tests} test cases")
    print(f"  - Passed Test Cases    : {passed_tests} test cases")

    # Formula 1: Defect Density = Defects / KLOC
    defect_density = defects / kloc if kloc > 0 else 0

    # Formula 2: Tester Productivity (Defects found / hour)
    defect_productivity = defects / hours if hours > 0 else 0

    # Formula 3: Test Execution Productivity (Test cases executed / hour)
    test_exec_productivity = total_tests / hours if hours > 0 else 0

    # Formula 4: Test Pass Percentage
    pass_pct = (passed_tests / total_tests * 100) if total_tests > 0 else 0

    # Formula 5: Defect Rate per Hour
    defect_rate_per_kloc_hr = defect_density / hours if hours > 0 else 0

    print("\nCalculated Quality & Productivity Metrics:")
    print(f"  1. Defect Density (Defects / KLOC)               : {defect_density:.2f} defects/KLOC")
    print(f"  2. Defect Detection Productivity (Defects / Hr)  : {defect_productivity:.3f} defects/hr")
    print(f"  3. Test Execution Productivity (Tests / Hr)      : {test_exec_productivity:.2f} tests/hr")
    print(f"  4. Test Case Pass Rate                           : {pass_pct:.1f}%")
    print(f"  5. Defect Discovery Rate per KLOC-Hour           : {defect_rate_per_kloc_hr:.4f}")

    # Industry benchmark comparison
    print("\nIndustry Benchmark Comparison:")
    if defect_density < 5:
        rating = "EXCELLENT / HIGH QUALITY (< 5 defects/KLOC for web apps)"
    elif defect_density <= 15:
        rating = "ACCEPTABLE / AVERAGE (5 - 15 defects/KLOC)"
    else:
        rating = "POOR QUALITY (> 15 defects/KLOC, requires refactoring)"
    print(f"  - Quality Rating: {rating}")
    print("-" * 75)


if __name__ == "__main__":
    # 1. Syllabus Question (Lab 6)
    compute_metrics(
        name="Syllabus Problem (Lab 6)",
        kloc=100.0,
        defects=50,
        hours=500.0,
        total_tests=250,
        passed_tests=242
    )

    print("\n")

    # 2. Food Waste Redistribution Platform (Our Mini Project)
    compute_metrics(
        name="Food Waste Redistribution Platform (Mini Project)",
        kloc=5.186,   # ~5.2 KLOC app code
        defects=12,    # Total defects identified and tracked during test cycles
        hours=35.0,    # Total testing engineering hours
        total_tests=41, # Automated pytest test cases
        passed_tests=41 # 100% currently passing
    )

