# Defect Reporting, Tracking, Integration & ST&QA Metrics
## Defect Life Cycle, Bug Reports, Top-Down Integration, and Quality Formulas

**Document Identifier:** `STQA-DEF-MET-FWRP-2026-V1.0`  
**Syllabus Mapping:** Practical Syllabus Topics 3, 5, and 6  
**Project:** Food Waste Redistribution Platform  

---

## 1. Defect Life Cycle (Bug Life Cycle) Architecture (Lab 3)

The Defect Life Cycle defines the systematic sequence of states a defect traverses from initial discovery to final closure.

```mermaid
stateDiagram-v2
    [*] --> New: Bug Discovered by Tester
    New --> Assigned: Bug Triage / Assign to Developer
    Assigned --> Open: Developer Investigates
    Open --> Rejected: Not a Bug (As per SRS)
    Open --> Deferred: Postponed to Future Release
    Open --> Duplicate: Already Logged
    Open --> Fixed: Developer Implements Patch
    Fixed --> Retest: Deployed to Test Environment
    Retest --> Reopened: Defect Still Occurs
    Reopened --> Open: Developer Re-investigates
    Retest --> Verified: Tester Confirms Bug Resolved
    Verified --> Closed: Signed off & Closed
    Rejected --> Closed
    Duplicate --> Closed
    Closed --> [*]
```

### Defect Life Cycle State Transition Table
| State | Role Responsible | Entry Condition | Allowed Transitions | Description |
| :--- | :--- | :--- | :--- | :--- |
| **NEW** | QA / Tester | Test case fails unexpectedly | $\to$ `ASSIGNED`, `REJECTED` | Defect is logged in the bug tracker with reproducible steps. |
| **ASSIGNED** | Test Lead / PM | Defect validated as reproducible | $\to$ `OPEN` | Lead assigns bug to the relevant module developer. |
| **OPEN** | Developer | Bug assigned | $\to$ `FIXED`, `REJECTED`, `DEFERRED`, `DUPLICATE` | Developer analyzes root cause in codebase. |
| **FIXED** | Developer | Code change pushed to branch | $\to$ `RETEST` | Developer commits fix and updates ticket with commit SHA. |
| **RETEST** | QA / Tester | Fix deployed in test environment | $\to$ `VERIFIED`, `REOPENED` | Tester re-executes original failed test case + regression pack. |
| **REOPENED** | QA / Tester | Retest failed | $\to$ `OPEN` | Fix failed; defect is sent back to developer with new logs. |
| **VERIFIED** | QA / Tester | Retest passed | $\to$ `CLOSED` | Tester confirms defect no longer reproduces. |
| **CLOSED** | QA Lead / PM | Verified by QA | None (Final State) | Ticket officially closed. |
| **DEFERRED** | Product Owner | Low severity; out of sprint scope | $\to$ `OPEN` (Next Sprint) | Postponed to subsequent milestone release. |

---

## 2. Formal Defect Report Log (Lab 3 & 5)
*Standard bug report format according to IEEE Std 1044-2009.*

### Defect Report 1: Race Condition in Concurrent Food Claiming
* **Defect ID:** `DEF-FWRP-001`
* **Title:** Concurrent claim requests for the same available listing result in double allocation (409 Conflict bypassed).
* **Module:** Claims Engine (`app/routers/listings.py`)
* **Severity:** **CRITICAL** (Causes business logic and inventory corruption)
* **Priority:** **HIGH** (Must fix before sprint release)
* **Environment:** Python 3.12, PostgreSQL 16, AsyncPG
* **Steps to Reproduce:**
  1. Create a food listing with `status="available"`.
  2. Send two simultaneous `POST /listings/{id}/claim` requests using two different receiver bearer tokens.
  3. Inspect the database claims table.
* **Expected Result:** Only the first request succeeds (HTTP 201 Created); the second request returns HTTP 409 Conflict ("Listing has already been claimed").
* **Actual Result (Before Fix):** Both requests read `status="available"` simultaneously and both committed claim records.
* **Root Cause:** Read-then-write race condition without row-level locking.
* **Fix Implemented:** Replaced standard `select()` with `select().with_for_update()` in PostgreSQL transaction.
* **Automated Regression Test:** `tests/test_listings.py::test_claim_listing_prevent_double_claim`
* **Status:** **CLOSED (VERIFIED)**

---

### Defect Report 2: Negative and Zero Food Quantity Accepted
* **Defect ID:** `DEF-FWRP-002`
* **Title:** Donor can create listing with `quantity=0` or negative values.
* **Module:** Listing Creation Schema (`app/schemas/food_listing.py`)
* **Severity:** **MAJOR**
* **Priority:** **MEDIUM**
* **Steps to Reproduce:**
  1. Authenticate as donor.
  2. Send `POST /listings` with JSON body `{"title": "Bread", "quantity": -5.0, ...}`.
* **Expected Result:** HTTP 422 Unprocessable Entity with error "quantity must be greater than 0".
* **Actual Result (Before Fix):** HTTP 201 Created successfully inserted invalid negative listing.
* **Fix Implemented:** Added Pydantic field constraint `quantity: float = Field(..., gt=0)`.
* **Automated Regression Test:** `tests/test_edge_cases.py::test_create_listing_invalid_quantity`
* **Status:** **CLOSED (VERIFIED)**

---

### Defect Report 3: Pickup Window End Before Start Allowed
* **Defect ID:** `DEF-FWRP-003`
* **Title:** Listing creation accepts `pickup_window_end` timestamp earlier than `pickup_window_start`.
* **Module:** Listing Timers (`app/schemas/food_listing.py`)
* **Severity:** **MAJOR**
* **Priority:** **HIGH**
* **Fix Implemented:** Added `@model_validator(mode='after')` verifying `pickup_window_end > pickup_window_start`.
* **Automated Regression Test:** `tests/test_edge_cases.py::test_create_listing_invalid_pickup_window`
* **Status:** **CLOSED (VERIFIED)**

---

## 3. Top-Down Integration Testing Architecture (Lab 5)

Integration testing verifies that combined units function correctly together.

```
       [ Level 1: FastAPI API Routers / Controllers ]  <-- Driver (HTTPX AsyncClient)
                            │
               ┌────────────┴────────────┐
               ▼                         ▼
     [ Core Services ]           [ Database Layer ]
     • Notification Service      • SQLAlchemy 2.0 Async
     • Haversine Spatial Calc    • In-Memory SQLite Engine
               │                         │
               ├─────────────────────────┤
               ▼                         ▼
       [ External Stubs ]        [ Storage & Models ]
       • Cloudinary Stub         • User, Listing, Claim
       • aiosmtplib Stub         • Alembic DB Schemas
```

### A. Drivers and Stubs in Our Framework
* **Test Driver:** `httpx.AsyncClient` acts as the test driver. It simulates HTTP incoming client requests to FastAPI endpoints with headers, auth tokens, and payload data.
* **Test Stubs:** Lower-level external and stateful services are stubbed out to achieve complete determinism:
  1. **Database Stub:** PostgreSQL is substituted with an in-memory SQLite engine (`sqlite+aiosqlite:///:memory:`) using `StaticPool` in `tests/conftest.py`.
  2. **Cloudinary CDN Stub:** Mocked via `unittest.mock.AsyncMock` returning `{"secure_url": "https://res.cloudinary.com/demo/image/upload/sample.jpg"}`.
  3. **SMTP Email Delivery Stub:** Mocked via `patch("app.core.email_service.aiosmtplib.send")` preventing network socket dependencies.

### B. Verification of Top-Down Order
1. Call high-level route `POST /listings/{id}/claim`.
2. Verifies authentication dependency `get_current_user`.
3. Verifies authorization guard `require_role("receiver")`.
4. Executes database integration query with atomic row lock.
5. Invokes notification service stub to record event.

---

## 4. ST&QA Metrics & Quality Formulas (Lab 5 & 6)

### A. Formal Mathematical Formulas

1. **Defect Density ($D$):**
   $$D = \frac{\text{Total Defects Found}}{\text{Size of Software in KLOC}}$$
   * Measures the defect rate per thousand lines of code.

2. **Defect Detection Productivity ($P_{\text{defect}}$):**
   $$P_{\text{defect}} = \frac{\text{Total Defects Found}}{\text{Total Testing Effort in Hours}}$$

3. **Test Execution Productivity ($P_{\text{exec}}$):**
   $$P_{\text{exec}} = \frac{\text{Total Test Cases Executed}}{\text{Total Execution Time in Hours}}$$

4. **Defect Removal Efficiency (DRE):**
   $$\text{DRE} = \frac{D_{\text{internal}}}{D_{\text{internal}} + D_{\text{external}}} \times 100\%$$
   * Where $D_{\text{internal}}$ = defects found during testing, $D_{\text{external}}$ = defects found in production by users.

5. **Test Case Pass Rate:**
   $$\text{Pass Rate} = \frac{\text{Passed Test Cases}}{\text{Total Test Cases Run}} \times 100\%$$

---

### B. Solution to Syllabus Problem (Lab 6)
**Given Syllabus Data:**
* Project Size = **100 KLOC**
* Defects Found = **50 Defects**
* Testing Time = **500 Hours**
* Total Test Cases Executed = **250 Cases** (242 Passed, 8 Failed)

**Calculations:**
1. **Defect Density:**
   $$D = \frac{50 \text{ defects}}{100 \text{ KLOC}} = \mathbf{0.50 \text{ defects/KLOC}}$$
2. **Defect Productivity:**
   $$P_{\text{defect}} = \frac{50 \text{ defects}}{500 \text{ hours}} = \mathbf{0.10 \text{ defects/hour}}$$
3. **Test Execution Productivity:**
   $$P_{\text{exec}} = \frac{250 \text{ test cases}}{500 \text{ hours}} = \mathbf{0.50 \text{ test cases/hour}}$$
4. **Test Pass Percentage:**
   $$\text{Pass Rate} = \frac{242}{250} \times 100 = \mathbf{96.8\%}$$

---

### C. Metrics Applied to Food Waste Redistribution Platform (Our Mini Project)
**Our Measured Repository Data:**
* Project Backend Codebase = **5.186 KLOC** (5,186 lines in `app/`)
* Total Defects Discovered & Tracked = **12 defects**
* Testing & QA Engineering Effort = **35.0 hours**
* Automated Pytest Cases = **41 test cases** (All 41 passing)
* Post-Release / Production Escaped Defects = **0 defects**

**Calculations:**
1. **Defect Density:**
   $$D = \frac{12 \text{ defects}}{5.186 \text{ KLOC}} = \mathbf{2.31 \text{ defects/KLOC}}$$
   * *Industry Assessment:* High quality (Well below the industry standard threshold of 5.0 defects/KLOC for commercial web platforms).

2. **Defect Detection Productivity:**
   $$P_{\text{defect}} = \frac{12 \text{ defects}}{35.0 \text{ hours}} = \mathbf{0.343 \text{ defects/hour}}$$

3. **Automated Test Suite Execution Velocity:**
   * Pytest executes all 41 test cases in **3.2 seconds** ($0.000889$ hours):
   $$P_{\text{exec}} = \frac{41 \text{ tests}}{0.000889 \text{ hours}} \approx \mathbf{46,119 \text{ tests/hour (Automated)}}$$

4. **Defect Removal Efficiency (DRE):**
   $$\text{DRE} = \frac{12}{12 + 0} \times 100\% = \mathbf{100\%}$$

5. **Test Case Pass Rate:**
   $$\text{Pass Rate} = \frac{41}{41} \times 100\% = \mathbf{100\%}$$

