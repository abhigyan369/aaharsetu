# IEEE 829 Master Test Plan
## Project: Food Waste Redistribution Platform

**Document Identifier:** `STQA-TP-FWRP-2026-V1.0`  
**Standard:** IEEE 829-2008 Standard for Software and System Test Documentation  
**Project Name:** Food Waste Redistribution Platform (`food_waste_redistribution`)  
**Target Architecture:** FastAPI · PostgreSQL · SQLAlchemy Async · Pytest · Docker  
**Status:** Approved / Baselined  
**Date:** Academic Year 2026  

---

## 1. Test Plan Identifier
* **Document Ref:** `STQA-TP-FWRP-2026-V1.0`
* **Applicability:** Unit, Integration, System, Security, and Regression Testing for the Food Waste Redistribution Platform.

---

## 2. References
1. IEEE Std 829-2008: *IEEE Standard for Software and System Test Documentation*.
2. IEEE Std 1044-2009: *Standard Classification for Software Anomalies*.
3. ISO/IEC/IEEE 29119: *Software Testing Standards*.
4. System Requirement Specification (SRS) for Food Waste Redistribution System.
5. Project Source Code Repository & Pytest Test Suite (`tests/`).

---

## 3. Introduction
The **Food Waste Redistribution Platform** is a full-stack, asynchronous web service designed to bridge the logistics gap between commercial food donors (restaurants, bakeries, grocery stores) and food recovery receivers (NGOs, shelters, community centers).

The system handles time-critical surplus food items, short pickup windows, concurrent claim attempts, and geographical location filtering. Consequently, rigorous verification and validation are mandatory to guarantee:
* Zero race conditions during food claiming (preventing double allocation).
* Robust Role-Based Access Control (RBAC) separating Donor, Receiver, and Admin capabilities.
* Strict validation of spatial coordinates and timestamp windows.
* Resilient asynchronous background processing (cron jobs, email triggers).

---

## 4. Test Items
The following modules represent the target test items (Software Under Test - SUT):

| Test Item ID | Module Name | Source Files | Responsibility |
| :--- | :--- | :--- | :--- |
| **TI-01** | Authentication & RBAC | `app/routers/auth.py`, `app/core/security.py`, `app/core/dependencies.py` | JWT generation, password hashing (`bcrypt`), role enforcement (`donor`, `receiver`, `admin`). |
| **TI-02** | Food Listings Engine | `app/routers/listings.py`, `app/models/food_listing.py`, `app/schemas/food_listing.py` | CRUD operations, spatial filtering (Haversine formula), status transitions. |
| **TI-03** | Claims & Concurrency | `app/routers/listings.py` (`claim_listing`), `app/models/claim.py` | Atomic claim handling, row-level database locking (`SELECT ... FOR UPDATE`), duplicate claim prevention. |
| **TI-04** | Donor-Receiver Connections | `app/routers/connections.py`, `app/models/connection.py` | Connection requests, state checks, accept/reject workflows. |
| **TI-05** | Real-Time Chat & History | `app/routers/chat.py`, `app/models/chat_message.py` | WebSocket duplex communication, message persistence, channel authorization. |
| **TI-06** | Notifications & Reminders | `app/routers/notifications.py`, `app/core/notification_service.py` | In-app alerts, read tracking, automated expiry reminders. |
| **TI-07** | Admin Intelligence | `app/routers/admin.py` | Aggregated analytics, SQL joins, dashboard authorization. |
| **TI-08** | Core Utilities & Spatial | `app/core/utils.py` | Great-circle Haversine distance computations, boundary validations. |

---

## 5. Software Risk Issues
| Risk ID | Identified Risk | Impact | Probability | Mitigation / Test Approach |
| :--- | :--- | :---: | :---: | :--- |
| **RSK-01** | Concurrency Race Condition: Two receivers claim the same food listing at the same millisecond. | Critical | Medium | Concurrency testing with simulated parallel async requests; test PostgreSQL `SELECT FOR UPDATE` atomic lock. |
| **RSK-02** | Expired / Past Date Input: Donor sets pickup window in the past or end time before start time. | Major | High | Pydantic schema validation tests (`tests/test_edge_cases.py`) with BVA/EP. |
| **RSK-03** | Privilege Escalation: Receiver accesses admin stats or edits another donor's listing. | Critical | Low | Comprehensive role-matrix tests using parameterized unauthorized user fixtures (`tests/test_admin.py`, `tests/test_listings.py`). |
| **RSK-04** | Spatial Math Error: Coordinates outside $[-90, 90]$ or $[-180, 180]$ cause floating-point or server crashes. | Moderate | Medium | Boundary Value Analysis (BVA) testing on coordinates (`test_edge_cases.py`). |
| **RSK-05** | External Service Hang: Cloudinary CDN or SMTP email hanging stalls client requests. | High | Medium | Integration testing with mocked stubs in `tests/conftest.py` ensuring isolation and deterministic test speed. |

---

## 6. Features to be Tested
* User Registration (Donor, Receiver) and self-admin registration blocking.
* User Authentication: Access Token (15-min TTL) and Refresh Token (7-day TTL) generation.
* Role-Based Route Guards: Donor-only routes, Receiver-only routes, Admin-only routes.
* Food Listing Creation with boundary data (valid/invalid quantities, pickup windows, coordinates).
* Listing Search & Proximity Filtering using Haversine algorithm.
* Concurrency-safe atomic listing claiming.
* Listing state transitions (`available` $\to$ `claimed` $\to$ `completed` / `cancelled` / `expired`).
* In-app notifications creation, retrieval, and status update.
* Real-time WebSocket chat and historical message queries.
* System Health endpoint (`GET /health`).

---

## 7. Features Not to be Tested
* Direct load testing of the third-party Cloudinary image hosting CDN (mocked via unit test stubs).
* Live SMTP email delivery to public mail relays (mocked via `AsyncMock` in `conftest.py`).
* Client browser JavaScript DOM layout quirks across legacy Internet Explorer browsers.

---

## 8. Approach (Testing Strategy)
The testing strategy employs a **hybrid V-Model & Agile Top-Down Integration** approach:
1. **Unit Testing (White-Box & Black-Box):**
   * Pydantic schemas: Equivalence Partitioning (EP) and Boundary Value Analysis (BVA).
   * Core utilities: Basis Path Testing, Control Flow Graph (CFG) analysis, Statement & Branch coverage on `haversine_distance`.
2. **Top-Down Integration Testing:**
   * High-level FastAPI routes invoked via `httpx.AsyncClient`.
   * Lower layers (PostgreSQL database, SMTP, Cloudinary) substituted with in-memory SQLite (`sqlite+aiosqlite:///:memory:`) and Async Stubs.
3. **Security & Authorization Testing:**
   * Negative testing with expired tokens, malformed JWTs, and invalid roles.
4. **Automated Regression Suite:**
   * Pytest automated test harness executing all 41 test cases synchronously on continuous integration (GitHub Actions).

---

## 9. Item Pass / Fail Criteria
* **Unit & Integration Tests:** 100% of automated tests (41/41) must pass without assertion errors or unhandled 500 exceptions.
* **Code Coverage:** Statement coverage across `app/` must exceed 85%; core business logic (`auth`, `listings`, `utils`) must exceed 90%.
* **Security Criteria:** 0 unauthorized privilege escalations (all unauthorized attempts must return 401 Unauthorized or 403 Forbidden).
* **Concurrency Criteria:** Zero double-claims under simulated race condition tests.

---

## 10. Suspension and Resumption Criteria
* **Suspension:** If database schema migrations fail to initialize in `conftest.py`, or if authentication tests fail across all endpoints, testing is suspended immediately.
* **Resumption:** Testing resumes once database migration scripts (`alembic`) and JWT cryptographic routines are debugged and validated.

---

## 11. Test Deliverables
1. **IEEE 829 Master Test Plan** (This document).
2. **Verification Checklist & Validation Test Matrix** (`BLACK_BOX_TEST_DESIGN.md`).
3. **White-Box Testing & Coverage Report** (`WHITE_BOX_AND_COVERAGE_ANALYSIS.md`).
4. **Defect Tracking Log & Quality Metrics Report** (`DEFECT_REPORTING_AND_METRICS.md`).
5. **Final Test Summary Report** (`FINAL_TEST_SUMMARY_REPORT.md`).
6. **Live Test Demonstration Scripts** (`scripts/stqa_labs/`).

---

## 12. Testing Tasks & Schedule

| Phase | Task Description | Dependencies | Effort (Hrs) |
| :--- | :--- | :--- | :---: |
| **Phase 1** | Requirement verification & IEEE 829 test plan formulation | SRS Approval | 6 |
| **Phase 2** | Test environment & fixture development (`conftest.py` in-memory SQLite) | DB Schemas | 8 |
| **Phase 3** | Unit test implementation & boundary test design (EP/BVA) | Route Schemas | 10 |
| **Phase 4** | Integration & concurrency test execution (atomic claim locks) | DB Models | 8 |
| **Phase 5** | White-box analysis, CFG derivation & cyclomatic complexity calculation | Core Algorithms | 5 |
| **Phase 6** | Defect logging, retesting, metrics collection & Final Report generation | All Test Suites | 6 |

---

## 13. Environmental Needs
* **Hardware:** Developer workstation (macOS / Linux / Windows, $\ge 8$ GB RAM, 4 CPU cores).
* **Software:** Python 3.12, Pytest 8.2+, HTTPX 0.27+, SQLAlchemy 2.0+, Aiosqlite.
* **Test Isolation:** In-memory SQLite with `StaticPool` to ensure complete test isolation and $< 5$ second test execution cycles without external network dependencies.

---

## 14. Responsibilities

| Role | Name / Team Member | Primary Responsibility |
| :--- | :--- | :--- |
| **Test Lead / QA Architect** | Student Team Lead | Test Plan creation, IEEE-829 compliance, metrics tracking. |
| **White-Box Test Engineer** | Student QA Engineer 1 | CFG construction, cyclomatic complexity, branch coverage analysis. |
| **Black-Box Test Engineer** | Student QA Engineer 2 | Equivalence Partitioning, Boundary Value Analysis, Login verification. |
| **Automation Engineer** | Student QA Engineer 3 | Pytest test scripts, async fixtures, concurrency test cases. |

---

## 15. Approvals
* **Prepared By:** ST&QA Student Project Team  
* **Reviewed By:** ST&QA Course Faculty / Laboratory Examiner  
* **Date:** 2026-11-15  

