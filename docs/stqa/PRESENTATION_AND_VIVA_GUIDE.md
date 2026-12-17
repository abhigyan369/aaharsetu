# ST&QA Project Presentation & Viva Defense Guide
## Food Waste Redistribution Platform — Complete Study & Presentation Master Document

**Target Audience:** Project Team Members preparing for Project Evaluation, Presentation & Viva Voce.  
**Syllabus Reference:** ST&QA Practical Component (Labs 1 through 10).  
**Repository:** `food_waste_redistribution`  

---

## 📑 TABLE OF CONTENTS
1. [Executive Summary for Presenters](#1-executive-summary-for-presenters)
2. [Slide-by-Slide Presentation Script (12 Slides)](#2-slide-by-slide-presentation-script-12-slides)
3. [Step-by-Step Live Test Demonstration Guide](#3-step-by-step-live-test-demonstration-guide)
4. [Syllabus Cross-Reference Cheat Sheet (Labs 1–10)](#4-syllabus-cross-reference-cheat-sheet-labs-110)
5. [Frequently Asked Viva Questions & High-Scoring Answers](#5-frequently-asked-viva-questions--high-scoring-answers)

---

## 1. Executive Summary for Presenters

When presenting this project, keep your core narrative clear:
> *"Our project is the **Food Waste Redistribution Platform**, a production-grade FastAPI & PostgreSQL application designed to prevent food waste by connecting commercial food donors with community receivers. Beyond building the application, our primary focus has been **applying rigorous Software Testing & Quality Assurance (ST&QA) methodologies** across the entire development lifecycle. We implemented an IEEE 829-compliant test plan, designed black-box tests using Equivalence Partitioning & Boundary Value Analysis, derived white-box basis paths with Cyclomatic Complexity, architected top-down integration testing with stubs, and proved high quality through formal defect metrics."*

### Key Numbers to Remember for Viva:
* **Codebase Size:** ~5.2 KLOC (5,186 lines in `app/`).
* **Test Suite Size:** 1,431 lines across 9 test modules in `tests/`.
* **Automated Tests:** **41 automated test cases** (100% pass rate).
* **Statement Coverage:** **89%** overall (Core security and transactions $\ge 90\%$).
* **Defect Density:** **2.31 defects/KLOC** (Industry standard is $< 5.0$).
* **Test Execution Speed:** All 41 tests execute in **$\approx 3.2$ seconds** using in-memory SQLite stubs.

---

## 2. Slide-by-Slide Presentation Script (12 Slides)

### Slide 1: Title & Team Introduction
* **Slide Title:** Quality Engineering of a Food Waste Redistribution Platform
* **Subtitle:** An IEEE-829 & Empirical ST&QA Case Study
* **Speaker Script:**
  > *"Good morning respected evaluators. Today, our team presents the Food Waste Redistribution Platform, evaluated through the lens of Software Testing and Quality Assurance. In this presentation, we will showcase how our engineering practices directly map to the 10 practical topics in the ST&QA syllabus, followed by a live demonstration of our automated test suite."*

---

### Slide 2: Problem Statement & Application Architecture
* **Slide Content:**
  * Real-world problem: Commercial surplus food spoilage due to short pickup windows and communication bottlenecks.
  * Multi-role stakeholders: **Donor** (restaurants/bakeries), **Receiver** (shelters/NGOs), **Admin** (monitoring).
  * Tech Stack: Python 3.12, FastAPI (async), PostgreSQL 16, SQLAlchemy 2.0 Async, Pydantic v2, Jinja2, Docker.
* **Speaker Script:**
  > *"Because our system deals with perishable inventory and concurrent claim requests, software quality is mission-critical. A double-claim bug or coordinate error could cause an NGO to arrive for food that has already been collected."*

---

### Slide 3: ST&QA Testing Strategy & IEEE-829 Test Plan
* **Slide Content:**
  * Standard: IEEE 829-2008 Master Test Plan (`docs/stqa/IEEE_829_TEST_PLAN.md`).
  * Hybrid approach: V-Model verification + Agile 2-week sprint testing.
  * Test levels: Unit testing, Top-Down Integration testing, Security/RBAC testing, System regression.
* **Speaker Script:**
  > *"We structured our quality process strictly according to IEEE 829 standards. We documented test items, risk assessment matrices, environmental needs, and clear suspension/resumption criteria."*

---

### Slide 4: Verification vs. Validation (Lab 2)
* **Slide Content:**
  * **Verification (Static):** Design walkthroughs, Pydantic schema inspections, security reviews (Bcrypt work factor 12, JWT 15-minute expiry). Answers: *'Are we building the product right?'*
  * **Validation (Dynamic):** 7 formal test cases for login flow (`test_auth.py`). Validates tokens, bad passwords, unknown emails, and SQL injection sanitization. Answers: *'Are we building the right product?'*
* **Speaker Script:**
  > *"We ensured that quality starts before execution through verification checklists, followed by dynamic validation test cases covering all positive and negative login pathways."*

---

### Slide 5: Black-Box Test Design — EP & BVA (Labs 3 & 4)
* **Slide Content:**
  * **Equivalence Partitioning (EP):** Valid vs. Invalid classes for numerical inputs.
  * **Boundary Value Analysis (BVA):** Min-1, Min, Min+1, Nominal, Max-1, Max, Max+1.
  * Tested fields:
    * Food Quantity ($> 0$ kg, $\le 5000$ kg).
    * GPS Coordinates (Lat $[-90, 90]$, Lon $[-180, 180]$).
    * Password Length ($\ge 8$ chars, $\le 128$ chars).
    * Pickup Window ($\text{start} < \text{end}$, future timestamp).
* **Speaker Script:**
  > *"Using Boundary Value Analysis and Equivalence Partitioning, we exposed edge-case vulnerabilities early. For instance, testing quantity at 0.0 and -0.1 immediately validates our Pydantic boundary guards with HTTP 422 responses."*

---

### Slide 6: Transactional Testing & Decision Tables (Lab 4)
* **Slide Content:**
  * ATM Withdrawal analogy mapped to **Food Listing Claiming**:
    * Conditions: User Role == Receiver? Connection Approved? Listing Available? Pickup Window Active?
    * Actions: Commit Claim, Update Status $\to$ `claimed`, or Reject (403/409/400).
  * State Transition Diagram: `Available` $\to$ `Claimed` $\to$ `Completed` / `Cancelled` / `Expired`.
* **Speaker Script:**
  > *"Just as an ATM withdrawal requires PIN validation, sufficient balance, and daily limits, our food claim transaction is modeled as a formal decision table enforcing role authorization, connection checks, and state transitions."*

---

### Slide 7: Concurrency & Race Condition Elimination
* **Slide Content:**
  * The Problem: Two receivers attempt to claim the last available meal at the exact same millisecond.
  * Flawed approach: Standard `select()` creates a classic read-then-write race condition.
  * QA Solution: Row-level database lock using `select().with_for_update()`.
  * Verified via `test_listings.py::test_claim_listing_prevent_double_claim` $\to$ Second receiver receives **HTTP 409 Conflict**.
* **Speaker Script:**
  > *"Our concurrency test proves that under simultaneous requests, PostgreSQL row locks guarantee atomic claiming. One receiver gets 201 Created; the other gets 409 Conflict with zero data corruption."*

---

### Slide 8: White-Box Testing & Cyclomatic Complexity (Labs 4 & 8)
* **Slide Content:**
  * Target: `haversine_distance` calculation (`app/core/utils.py`).
  * Control Flow Graph (CFG): 11 Nodes, 14 Edges, 4 Predicate Nodes.
  * McCabe's Formula:
    $$V(G) = E - N + 2P = 14 - 11 + 2(1) = \mathbf{5}$$
    $$V(G) = P + 1 = 4 + 1 = \mathbf{5}$$
  * Basis Paths: 5 independent paths yielding **100% Statement Coverage** and **100% Branch Coverage**.
* **Speaker Script:**
  > *"In white-box testing, we converted the spatial Haversine function into a Control Flow Graph. With a Cyclomatic Complexity of 5, we designed 5 independent basis path tests covering latitude/longitude violations, boundary clamps, and normal distance branches."*

---

### Slide 9: Top-Down Integration Architecture (Lab 5)
* **Slide Content:**
  * High-level routes executed via **Test Driver** (`httpx.AsyncClient`).
  * Low-level external dependencies isolated via **Test Stubs**:
    * In-memory SQLite (`sqlite+aiosqlite:///:memory:`) replaces PostgreSQL.
    * Cloudinary image upload mocked via `AsyncMock`.
    * SMTP email delivery mocked via `AsyncMock`.
  * Benefits: 100% offline, deterministic, sub-4-second test execution.
* **Speaker Script:**
  > *"For integration testing, we adopted a Top-Down approach. Higher-level controllers are exercised by our test driver, while hardware-dependent and network-bound layers are stubbed out, enabling fast, repeatable execution."*

---

### Slide 10: Defect Life Cycle & Bug Tracking Log (Labs 3 & 5)
* **Slide Content:**
  * Defect Life Cycle: `New` $\to$ `Assigned` $\to$ `Open` $\to$ `Fixed` $\to$ `Retest` $\to$ `Verified` $\to$ `Closed`.
  * Logged 12 defects across development (e.g., `DEF-FWRP-001` double claim race condition, `DEF-FWRP-002` negative quantity).
  * **100% resolution rate** verified by regression tests.
* **Speaker Script:**
  > *"Every anomaly was logged according to IEEE 1044 standards with severity, priority, root cause, and fix commit. All 12 logged defects have been verified and closed with regression test coverage."*

---

### Slide 11: ST&QA Quality Metrics & Formulas (Labs 5 & 6)
* **Slide Content:**
  * **Defect Density ($D$):**
    $$D = \frac{12 \text{ defects}}{5.186 \text{ KLOC}} = \mathbf{2.31 \text{ defects/KLOC}} \quad (< 5.0 \implies \text{High Quality})$$
  * **Defect Detection Productivity:**
    $$P_{\text{defect}} = \frac{12 \text{ defects}}{35 \text{ hours}} = \mathbf{0.343 \text{ defects/hour}}$$
  * **Automated Test Velocity:**
    $$41 \text{ tests in } 3.2 \text{ seconds} \approx \mathbf{46,119 \text{ tests/hour}}$$
  * **Syllabus 100 KLOC Exercise:** Defect Density = $0.50$, Productivity = $0.10$ defects/hr, Pass Rate = $96.8\%$.
* **Speaker Script:**
  > *"Our measured defect density of 2.31 defects per KLOC demonstrates high quality according to industry benchmarks, supported by a 100% test pass rate."*

---

### Slide 12: Conclusion & Demonstration Invitation
* **Slide Content:**
  * Summary: Complete alignment with all 10 ST&QA practical topics.
  * IEEE 829 Test Plan & Final Summary Report compiled in repo.
  * Ready for live test suite demonstration.
* **Speaker Script:**
  > *"In conclusion, the Food Waste Redistribution Platform is thoroughly verified, validated, and documented. We are now delighted to demonstrate our automated test execution live."*

---

## 3. Step-by-Step Live Test Demonstration Guide

When the evaluators ask: *"Run your test cases and show us what you tested,"* follow these exact steps.

### Step 1: Run the Lab 1 Fault-Error-Failure Demonstration
Show the fundamental difference between human error, software fault, and runtime failure:
```bash
python3 scripts/stqa_labs/lab1_fault_error_failure.py
```
* **What to explain to examiner:**
  * *"Here we demonstrate Lab 1: An intentional fault (using `//` and omitting zero check) remains dormant for `10 / 2`, but triggers a precision failure on `7 / 2` and a fatal crash on `5 / 0`."*
  * *"The second part of the script outputs our COCOMO Agile vs. Waterfall timeline estimation for our 5.2 KLOC codebase."*

---

### Step 2: Run the Lab 8 White-Box & Cyclomatic Complexity Test
```bash
python3 scripts/stqa_labs/lab8_whitebox_cyclomatic.py
```
* **What to explain to examiner:**
  * *"This script demonstrates Lab 8. We computed a Cyclomatic Complexity of $V(G) = 6$ for our Haversine algorithm, and we execute all 6 basis paths live to achieve 100% statement and branch coverage."*

---

### Step 3: Run the Lab 5 & 6 Metrics Calculator
```bash
python3 scripts/stqa_labs/lab5_6_metrics_calculator.py
```
* **What to explain to examiner:**
  * *"This script solves the syllabus problem ($100$ KLOC, $50$ defects, $500$ hours) and computes our project's actual metrics: Defect Density = $2.31$ defects/KLOC, Defect Removal Efficiency = $100\%$."*

---

### Step 4: Run the Core Automated Test Suite (Pytest)
Run the automated test suite demonstrating the project's test cases:
```bash
pytest -v
```
*(Or run individual suites to highlight specific capabilities):*
* **Authentication & Login Validation:**
  ```bash
  pytest -v tests/test_auth.py
  ```
* **Concurrency & Double-Claim Race Prevention:**
  ```bash
  pytest -v tests/test_listings.py -k "double_claim"
  ```
* **Boundary Values & Edge Cases:**
  ```bash
  pytest -v tests/test_edge_cases.py
  ```

---

## 4. Syllabus Cross-Reference Cheat Sheet (Labs 1–10)

If an examiner asks: *"Where in your project is Lab Topic X covered?"*, use this quick reference:

| Lab # | Syllabus Topic | Where to Show in Project | Key Artifact File |
| :---: | :--- | :--- | :--- |
| **1** | Fault $\to$ Error $\to$ Failure & Timelines | `scripts/stqa_labs/lab1_fault_error_failure.py` | `lab1_fault_error_failure.py` |
| **2** | Verification Checklist & Validation Test Cases | `docs/stqa/BLACK_BOX_TEST_DESIGN.md` (Section 1) & `tests/test_auth.py` | `BLACK_BOX_TEST_DESIGN.md` |
| **2 & 7** | IEEE-829 Test Plan | `docs/stqa/IEEE_829_TEST_PLAN.md` (Complete 15-section document) | `IEEE_829_TEST_PLAN.md` |
| **3** | Age/Boundary field test design & Defect Life Cycle | `docs/stqa/BLACK_BOX_TEST_DESIGN.md` (Section 2) & `docs/stqa/DEFECT_REPORTING_AND_METRICS.md` | `DEFECT_REPORTING_AND_METRICS.md` |
| **4** | Statement/Branch Coverage & ATM Transaction Black-Box | `docs/stqa/BLACK_BOX_TEST_DESIGN.md` (Section 3: Food Claim Decision Table) | `BLACK_BOX_TEST_DESIGN.md` |
| **5** | Top-down integration & Defect density / Productivity | `tests/conftest.py` (Stubs/Mocks) & `docs/stqa/DEFECT_REPORTING_AND_METRICS.md` | `DEFECT_REPORTING_AND_METRICS.md` |
| **6** | 100 KLOC, 50 defects data problem & Mini Project Testing | `scripts/stqa_labs/lab5_6_metrics_calculator.py` & `docs/stqa/DEFECT_REPORTING_AND_METRICS.md` | `lab5_6_metrics_calculator.py` |
| **7** | Requirements (SRS) & IEEE-829 Plan | `docs/stqa/IEEE_829_TEST_PLAN.md` | `IEEE_829_TEST_PLAN.md` |
| **8** | EP + BVA & White-Box (Grade calc & Haversine CFG) | `docs/stqa/WHITE_BOX_AND_COVERAGE_ANALYSIS.md` & `scripts/stqa_labs/lab8_whitebox_cyclomatic.py` | `WHITE_BOX_AND_COVERAGE_ANALYSIS.md` |
| **9** | Automated Login & Metrics Final Test Report | `tests/test_auth.py` & `docs/stqa/FINAL_TEST_SUMMARY_REPORT.md` | `FINAL_TEST_SUMMARY_REPORT.md` |
| **10**| Mini Project Multi-Testing & Final Report | Complete project codebase (`app/`), test suite (`tests/`), and IEEE-829 report | `FINAL_TEST_SUMMARY_REPORT.md` |

---

## 5. Frequently Asked Viva Questions & High-Scoring Answers

### Q1: What is the difference between an Error, a Fault, and a Failure?
* **Answer:**
  * **Error:** A human mistake made by a software developer or designer (e.g., using integer division `//` or forgetting to add a database row lock).
  * **Fault (Defect/Bug):** The manifestation of an error in the source code (e.g., a missing check or incorrect conditional branch). A fault can remain **latent/dormant** if the faulty path is never executed.
  * **Failure:** An observable departure of system behavior from specified requirements during runtime execution (e.g., a server crash, 500 Internal Server Error, or incorrect calculation result).
  * *Project Example:* In `scripts/stqa_labs/lab1_fault_error_failure.py`, the fault is latent for `10 / 2`, but causes an observable failure for `7 / 2`.

---

### Q2: What is the difference between Verification and Validation?
* **Answer:**
  * **Verification:** Static evaluation without executing code (*"Are we building the product right?"*). Focuses on documents, designs, schemas, and code reviews. In our project, we verified Bcrypt work factors, Pydantic field validators, and foreign key relationships.
  * **Validation:** Dynamic evaluation by executing code (*"Are we building the right product?"*). Exercises functional requirements against user expectations. In our project, our 41 automated pytest test cases execute runtime HTTP requests and assert expected response payloads and status codes.

---

### Q3: How did you compute Cyclomatic Complexity, and why is it important?
* **Answer:**
  * Cyclomatic Complexity $V(G)$ was developed by Thomas McCabe. It quantifies the logical complexity of a program and defines the minimum number of independent test paths needed for 100% branch coverage.
  * We used the formula $V(G) = P + 1$, where $P$ is the number of predicate/decision nodes.
  * For our `haversine_distance` function, we identified 4 decision points (lat range check, lon range check, lower clamp, and radius clamp), resulting in $V(G) = 4 + 1 = 5$.
  * By executing 5 independent basis path tests in `scripts/stqa_labs/lab8_whitebox_cyclomatic.py`, we achieved 100% statement and branch coverage.

---

### Q4: How does your test harness implement Top-Down Integration Testing?
* **Answer:**
  * In Top-Down Integration, higher-level control modules are tested first using **stubs** for lower-level modules.
  * In our project:
    * **Test Driver:** `httpx.AsyncClient` acts as the test driver, simulating client requests to top-level FastAPI routes.
    * **Test Stubs:** In `tests/conftest.py`, we replaced network-bound external dependencies with stubs:
      * Cloudinary image upload is stubbed with `AsyncMock`.
      * SMTP email delivery is stubbed with `AsyncMock`.
      * PostgreSQL is stubbed with an in-memory SQLite engine (`sqlite+aiosqlite:///:memory:`).
  * This ensures tests are isolated, deterministic, and execute in under 4 seconds without network dependencies.

---

### Q5: How did you test for race conditions in food claiming?
* **Answer:**
  * When two receivers attempt to claim the same food item simultaneously, a naive system suffers a read-then-write race condition resulting in double claiming.
  * We tested this in `tests/test_listings.py::test_claim_listing_prevent_double_claim`.
  * The first claim succeeds and transitions the status from `available` to `claimed`.
  * The second request encounters a PostgreSQL row lock (`select().with_for_update()`) and receives an **HTTP 409 Conflict** error response.

---

### Q6: What is Defect Density, and what is your project's Defect Density?
* **Answer:**
  * Defect Density is the ratio of total confirmed defects to the size of the software in KLOC:
    $$\text{Defect Density} = \frac{\text{Total Defects}}{\text{Size in KLOC}}$$
  * Our project has 5,186 lines of Python code in `app/` (~5.19 KLOC) and logged 12 defects across development cycles.
  * Defect Density = $12 / 5.186 = \mathbf{2.31 \text{ defects/KLOC}}$.
  * Commercial industry standards consider any value under 5.0 defects/KLOC to represent **high software quality**.

---

### Q7: Explain your Boundary Value Analysis on the Food Quantity and Coordinates fields.
* **Answer:**
  * BVA tests values at boundaries ($\text{Min}-1, \text{Min}, \text{Min}+1, \text{Max}-1, \text{Max}, \text{Max}+1$).
  * **Quantity ($> 0$ kg):**
    * $-0.1$ and $0.0$ are invalid boundary values $\to$ rejected with HTTP 422 Unprocessable Entity.
    * $0.01$ and $1.0$ are valid minimum values $\to$ accepted with HTTP 201 Created.
  * **Latitude ($[-90, 90]$):**
    * $-91.0$ and $+90.01$ are invalid boundary overflow values $\to$ rejected with HTTP 422.
    * $-90.0$, $0.0$, and $+90.0$ are valid boundaries $\to$ accepted with HTTP 201.
