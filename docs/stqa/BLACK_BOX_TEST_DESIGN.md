# Black-Box Test Design Specification
## Equivalence Partitioning, Boundary Value Analysis, Decision Tables & Verification Checklist

**Document Identifier:** `STQA-BB-FWRP-2026-V1.0`  
**Syllabus Mapping:** Practical Syllabus Topics 2, 3, 4, and 8  
**Project:** Food Waste Redistribution Platform  

---

## 1. Verification Checklist vs. Validation Test Cases (Lab 2)

### A. Static Verification Checklist (Reviews & Walkthroughs)
*Verification answers the question: "Are we building the product right?" (Conducted without executing code).*

| Category | Check Item | Verification Method | Status |
| :--- | :--- | :--- | :---: |
| **Requirements Review** | Ensure every food listing has mandatory fields: title, food_type, quantity, pickup window, location. | SRS Review vs. Schema Spec | PASS |
| **Design Verification** | Verify JWT access token expiry is restricted to 15 minutes and refresh token to 7 days. | Architectural Review | PASS |
| **Database Verification**| Ensure foreign key constraints on `claims.listing_id`, `claims.receiver_id` prevent orphaned records. | Schema DDL Inspection | PASS |
| **Security Verification**| Verify that user passwords are never stored in plaintext and use Bcrypt with work factor $\ge 12$. | Code Review (`security.py`) | PASS |
| **Concurrency Design** | Verify database queries for claiming surplus inventory use `with_for_update()` to prevent race conditions. | Code Walkthrough (`listings.py`) | PASS |
| **Static Code Analysis** | Zero unresolved linting errors using Ruff / Flake8 and type compliance with Mypy. | Static Analysis Tool | PASS |

---

### B. Validation Test Cases for Login Flow (Lab 2 & Lab 9)
*Validation answers the question: "Are we building the right product?" (Conducted by executing the dynamic system).*

| Test Case ID | Test Objective | Preconditions | Input Data | Expected Result | Actual Result | Status | Automated Test Link |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-VAL-LOG-01** | Valid credentials for registered donor | User registered in DB | `email="donor@example.com"`, `password="securepassword123"` | HTTP 200 OK, JSON containing `access_token` and `refresh_token`, token_type="bearer" | HTTP 200 OK, valid JWTs returned | **PASS** | `test_auth.py::test_login_success` |
| **TC-VAL-LOG-02** | Valid credentials for registered receiver | Receiver registered in DB | `email="receiver@example.com"`, `password="securepassword123"` | HTTP 200 OK, valid JWT with role="receiver" | HTTP 200 OK | **PASS** | `test_auth.py::test_login_success` |
| **TC-VAL-LOG-03** | Incorrect password for existing user | User registered in DB | `email="donor@example.com"`, `password="wrongpass999"` | HTTP 401 Unauthorized, detail="Incorrect email or password" | HTTP 401 Unauthorized | **PASS** | `test_auth.py::test_login_wrong_password` |
| **TC-VAL-LOG-04** | Non-existent user email | No user with email | `email="ghost@nonexistent.com"`, `password="anypassword"` | HTTP 401 Unauthorized, detail="Incorrect email or password" | HTTP 401 Unauthorized | **PASS** | `test_auth.py::test_login_nonexistent_user` |
| **TC-VAL-LOG-05** | Empty email field | None | `email=""`, `password="password123"` | HTTP 422 Unprocessable Entity (Validation Error) | HTTP 422 Unprocessable Entity | **PASS** | `test_auth.py::test_signup_validation_error` |
| **TC-VAL-LOG-06** | Malformed email syntax | None | `email="not-an-email"`, `password="password123"` | HTTP 422 Unprocessable Entity | HTTP 422 Unprocessable Entity | **PASS** | `test_edge_cases.py` |
| **TC-VAL-LOG-07** | SQL Injection in login input | None | `email="' OR '1'='1"`, `password="' OR '1'='1"` | HTTP 401 Unauthorized or 422 (Safely handled via SQLAlchemy parameters) | HTTP 422 / 401 safely handled | **PASS** | `test_auth.py` |

---

## 2. Equivalence Partitioning (EP) & Boundary Value Analysis (BVA) (Lab 3 & Lab 8)

### A. Syllabus Exercise: Age Field (18 – 60 Years) for Web Application
*Specification: An input field accepts an integer age between 18 and 60 inclusive.*

#### Equivalence Partitioning (EP):
* **Class 1 (Invalid):** Age $< 18$ (Underage)
* **Class 2 (Valid):** $18 \le \text{Age} \le 60$ (Eligible working age)
* **Class 3 (Invalid):** Age $> 60$ (Overage)
* **Class 4 (Invalid):** Non-numeric / Float / Special characters

#### Boundary Value Analysis (BVA):
* Boundaries are at: **18** and **60**.
* Boundary test values: $\text{Min}-1 (17)$, $\text{Min} (18)$, $\text{Min}+1 (19)$, $\text{Nominal} (35)$, $\text{Max}-1 (59)$, $\text{Max} (60)$, $\text{Max}+1 (61)$.

| Test Case ID | Technique | Input Value | Class Covered | Expected Result | Evaluation Notes |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **TC-AGE-BVA-01** | BVA (Min - 1) | `17` | Invalid Lower | Error: "Age must be at least 18" | Boundary condition test |
| **TC-AGE-BVA-02** | BVA (Min) | `18` | Valid (Lower Boundary) | Accepted (Status: 200 OK) | Exact lower boundary |
| **TC-AGE-BVA-03** | BVA (Min + 1) | `19` | Valid (Nominal) | Accepted (Status: 200 OK) | Just inside boundary |
| **TC-AGE-BVA-04** | EP (Nominal) | `35` | Valid Middle | Accepted (Status: 200 OK) | Representative nominal |
| **TC-AGE-BVA-05** | BVA (Max - 1) | `59` | Valid (Nominal) | Accepted (Status: 200 OK) | Just inside boundary |
| **TC-AGE-BVA-06** | BVA (Max) | `60` | Valid (Upper Boundary) | Accepted (Status: 200 OK) | Exact upper boundary |
| **TC-AGE-BVA-07** | BVA (Max + 1) | `61` | Invalid Upper | Error: "Age must not exceed 60" | Boundary condition test |
| **TC-AGE-EP-08** | EP (Negative) | `-5` | Invalid Lower | Error: "Age cannot be negative" | Extreme negative value |
| **TC-AGE-EP-09** | EP (Extreme) | `150` | Invalid Upper | Error: "Invalid age value" | Extreme upper value |
| **TC-AGE-EP-10** | EP (Data Type) | `"abc"` | Invalid Type | Error: "Integer value required" | Type validation error |

---

### B. Project EP & BVA Specification: Food Quantity Field
*Specification: `quantity` field in `FoodListingCreate` schema must be a positive float $> 0.0$ and $\le 5000.0$ kg.*

| Test Case ID | Technique | Input (`quantity`) | Partition / Boundary | Expected Result | Code Reference |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **TC-QTY-BVA-01** | BVA ($\text{Min}-0.1$) | `-0.1` | Invalid Negative | HTTP 422 Unprocessable Entity | `test_edge_cases.py::test_create_listing_invalid_quantity` |
| **TC-QTY-BVA-02** | BVA ($\text{Min}$) | `0.0` | Invalid Zero Boundary | HTTP 422 Unprocessable Entity | `test_edge_cases.py::test_create_listing_invalid_quantity` |
| **TC-QTY-BVA-03** | BVA ($\text{Min}+0.01$)| `0.01` | Valid Minimum | HTTP 201 Created | `test_listings.py` |
| **TC-QTY-EP-04** | EP (Nominal) | `25.5` | Valid Nominal | HTTP 201 Created | `test_listings.py::test_create_listing_donor_success` |
| **TC-QTY-BVA-05** | BVA ($\text{Max}$) | `5000.0` | Valid Maximum | HTTP 201 Created | `test_listings.py` |
| **TC-QTY-BVA-06** | BVA ($\text{Max}+1.0$) | `5001.0` | Invalid Excessive | HTTP 422 Unprocessable Entity | Schema upper limit guard |

---

### C. Project EP & BVA Specification: Geographic Latitude Coordinates
*Specification: `latitude` must strictly be in range $[-90.0, 90.0]$ degrees.*

| Test Case ID | Technique | Input (`latitude`) | Partition / Boundary | Expected Result | Code Reference |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **TC-LAT-BVA-01** | BVA ($\text{Min}-1.0$) | `-91.0` | Invalid Underflow | HTTP 422 Unprocessable Entity | `test_edge_cases.py::test_create_listing_invalid_coordinates` |
| **TC-LAT-BVA-02** | BVA ($\text{Min}$) | `-90.0` | Valid South Pole | HTTP 201 Created | `test_listings.py` |
| **TC-LAT-EP-03** | EP (Nominal) | `28.6139` | Valid Coordinate (Delhi) | HTTP 201 Created | `test_listings.py::test_create_listing_donor_success` |
| **TC-LAT-BVA-04** | BVA ($\text{Max}$) | `90.0` | Valid North Pole | HTTP 201 Created | `test_listings.py` |
| **TC-LAT-BVA-05** | BVA ($\text{Max}+0.01$)| `90.01` | Invalid Overflow | HTTP 422 Unprocessable Entity | `test_edge_cases.py::test_create_listing_invalid_coordinates` |

---

### D. Project EP & BVA Specification: User Password Length
*Specification: Password length must be $\ge 8$ characters and $\le 128$ characters.*

| Test Case ID | Technique | Input Password Length | Partition | Expected Result | Code Reference |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **TC-PWD-BVA-01** | BVA ($\text{Min}-1$) | 7 characters (`"pass123"`) | Invalid Short | HTTP 422 Unprocessable Entity | `test_edge_cases.py::test_signup_short_password` |
| **TC-PWD-BVA-02** | BVA ($\text{Min}$) | 8 characters (`"pass1234"`) | Valid Boundary | HTTP 201 Created | `test_auth.py` |
| **TC-PWD-EP-03** | EP (Nominal) | 16 characters | Valid Nominal | HTTP 201 Created | `test_auth.py::test_signup_donor_success` |
| **TC-PWD-BVA-04** | BVA ($\text{Max}$) | 128 characters | Valid Maximum | HTTP 201 Created | Bcrypt schema upper limit |
| **TC-PWD-BVA-05** | BVA ($\text{Max}+1$) | 129 characters | Invalid Long | HTTP 422 Unprocessable Entity | DoS prevention guard |

---

## 3. Black-Box Transaction Testing & Decision Tables (Lab 4)

### A. Syllabus Exercise: ATM Cash Withdrawal (Decision Table & Black-Box Test)
*Conditions: C1: Valid Card & PIN? | C2: Account Balance $\ge$ Withdrawal Amount? | C3: ATM Daily Cash Limit Exceeded? | C4: ATM Dispenser has sufficient cash?*

| Rule / Condition | Rule 1 (Success) | Rule 2 (Bad PIN) | Rule 3 (Low Balance) | Rule 4 (Daily Limit) | Rule 5 (ATM Empty) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **C1: Valid Card & PIN?** | **Yes** | **No** | **Yes** | **Yes** | **Yes** |
| **C2: Balance $\ge$ Amount?**| **Yes** | Don't Care | **No** | **Yes** | **Yes** |
| **C3: Daily Limit Exceeded?**| **No** | Don't Care | Don't Care | **Yes** | **No** |
| **C4: Dispenser Cash Available?**| **Yes** | Don't Care | Don't Care | Don't Care | **No** |
| **Action: Dispense Cash** | ✅ **Yes** | ❌ **No** | ❌ **No** | ❌ **No** | ❌ **No** |
| **Action: Debit Account** | ✅ **Yes** | ❌ **No** | ❌ **No** | ❌ **No** | ❌ **No** |
| **Action: Display Error Message**| None | "Invalid PIN" | "Insufficient Funds" | "Daily Limit Reached" | "ATM Temporarily Empty" |

---

### B. Project Mapping: Food Listing Claim Transaction (Decision Table)
*In our Food Waste Redistribution Platform, claiming food mirrors ATM withdrawal with critical business guards.*

* **Conditions:**
  * **C1:** Is user authenticated with role=`receiver`?
  * **C2:** Is active Donor-Receiver Connection approved?
  * **C3:** Is food listing status == `available`?
  * **C4:** Is current timestamp $<$ pickup_window_end (Not Expired)?

| Decision Rule | Rule 1 (Success) | Rule 2 (Role Block) | Rule 3 (No Connection) | Rule 4 (Race/Claimed) | Rule 5 (Expired) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **C1: Role == `receiver`?** | **Yes** | **No (Donor)** | **Yes** | **Yes** | **Yes** |
| **C2: Connection Approved?** | **Yes** | Don't Care | **No** | **Yes** | **Yes** |
| **C3: Status == `available`?**| **Yes** | Don't Care | Don't Care | **No (`claimed`)** | **Yes** |
| **C4: Timestamp < Window End?**| **Yes** | Don't Care | Don't Care | Don't Care | **No (Expired)** |
| **Action: Create Claim Record** | ✅ **Yes** | ❌ **No** | ❌ **No** | ❌ **No** | ❌ **No** |
| **Action: Update Status $\to$ `claimed`** | ✅ **Yes** | ❌ **No** | ❌ **No** | ❌ **No** | ❌ **No** |
| **HTTP Response Status** | **HTTP 201 Created** | **HTTP 403 Forbidden** | **HTTP 403 Forbidden** | **HTTP 409 Conflict** | **HTTP 400 Bad Request** |
| **Automated Test Link** | `test_claim_listing_receiver_success` | `test_claim_listing_rejected_for_donor` | `test_claim_food_without_connection` | `test_claim_listing_prevent_double_claim` | `test_edge_cases.py` |

---

## 4. State Transition Testing (Food Listing Lifecycle)

```
       [ Draft / New ]
              │
              ▼ (Donor submits listing)
      ┌───────────────┐
      │   AVAILABLE   │ ◄──────────────────────────────┐
      └───────┬───────┘                                │
              │                                        │
     Claim by │                 Donor Cancels          │ Receiver Cancels
     Receiver │                 ┌──────────────────────┼─────────────┐
              ▼                 ▼                      │             ▼
      ┌───────────────┐  ┌─────────────┐               │       ┌───────────┐
      │    CLAIMED    │  │  CANCELLED  │               └───────┤ CANCELLED │
      └───────┬───────┘  └─────────────┘                       └───────────┘
              │
     Pickup   │                 Time > Window End
     Complete │                 ┌──────────────────────┐
              ▼                 ▼                      ▼
      ┌───────────────┐  ┌─────────────┐
      │   COMPLETED   │  │   EXPIRED   │
      └───────────────┘  └─────────────┘
```

| Current State | Event / Trigger | Guard Condition | Next State | Expected HTTP Code | Test Reference |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **Available** | POST `/listings/{id}/claim` | Caller is Receiver | **Claimed** | 201 Created | `test_listings.py` |
| **Claimed** | POST `/listings/{id}/claim` | Second Receiver attempts | **Claimed** (No Change) | 409 Conflict | `test_listings.py` |
| **Available** | DELETE `/listings/{id}` | Caller is Owner Donor | **Cancelled** | 200 OK | `test_listings.py` |
| **Claimed** | POST `/listings/{id}/complete` | Caller is Donor or Receiver | **Completed** | 200 OK | `test_listings.py` |
| **Available** | Cron / Background Task | `now() > pickup_window_end` | **Expired** | Internal Status | `test_edge_cases.py` |

