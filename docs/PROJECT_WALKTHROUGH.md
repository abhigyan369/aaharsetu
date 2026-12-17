# Understanding AaharSetu

AaharSetu connects people with surplus food to people who can collect it. A donor publishes a food listing, a receiver establishes a connection with the donor and claims the food, and one of them confirms pickup. Admins can inspect platform activity through analytics dashboards.

This walkthrough describes the current source code. Some older comments and README sections describe earlier versions of the application.

## Explore the interactive map

Understand-Anything's graph is saved in `.ua/knowledge-graph.json`: 120 analyzed files, 331 nodes, 808 relationships, nine architectural layers, and an 11-step tour. Restart its local dashboard with `bash .ua/start-dashboard.sh` and open the complete token-bearing URL it prints. Choose **INFO → Start Tour** in a narrow window, or use the guided-tour control in the desktop layout. Start with “Start With One Donation,” then follow the source references.

The dashboard can show a working-tree warning because this repository already contains uncommitted files. This analysis read current file contents; it did not commit or discard those changes. See `.ua/analysis-report.json` for validation results and analysis limitations.

## Follow one donation

Imagine a restaurant has 20 extra portions of rice.

1. **Sign in as a donor.** The React login page calls `authApi.login()`. FastAPI checks the password hash and returns JWTs. React stores the access token and fetches `/auth/me` to find the user's identity and role.
2. **Create the listing.** `CreateListingPage.jsx` submits food details, pickup location, expiry, and an optional image as `FormData`. `create_listing()` in `app/routers/listings.py` checks the donor role, validates the pickup window, uploads the image through Cloudinary (or uses a placeholder), and saves a `FoodListing` with status `available`.
3. **Discover the food.** `BrowsePage.jsx` requests listings. The API can filter by food type and status. With coordinates, it calculates Haversine distance, optionally filters by radius, sorts by distance, and paginates the result. Leaflet displays locations on a map. Distance is geographic distance, not road travel distance.
4. **Connect first.** A donor and receiver must have an accepted `Connection`. Sending, accepting, and declining requests live in `app/routers/connections.py`. The listing detail screen exposes these actions.
5. **Claim it.** `claim_listing()` checks the receiver role, locks the listing row using `SELECT … FOR UPDATE`, checks the accepted connection, expiry, and availability, creates a pending `Claim`, and changes the listing to `claimed` in one transaction.
6. **Tell the donor.** After the claim transaction commits, the endpoint writes an in-app notification in a separate transaction and schedules email delivery using FastAPI `BackgroundTasks`. Email errors are handled by the email service. Because notification persistence happens after the claim commit, a notification database error could still produce an error response after the claim has succeeded.
7. **Coordinate pickup.** The chat widget uses a WebSocket for live messages and REST for history. Messages are stored in `chat_messages`; active sockets are tracked in memory.
8. **Confirm collection.** `complete_listing()` allows the listing's donor or the claiming receiver to finish the handoff. It changes the claim to `completed` and the listing to `picked_up`.

```mermaid
sequenceDiagram
    participant D as Donor
    participant UI as React UI
    participant API as FastAPI
    participant DB as PostgreSQL
    participant R as Receiver
    D->>UI: Publish surplus food
    UI->>API: POST /api/listings/
    API->>DB: Save available listing
    R->>UI: Browse and connect with donor
    UI->>API: Request / accept connection
    API->>DB: Save accepted connection
    R->>UI: Claim food
    UI->>API: POST /api/listings/{id}/claim
    API->>DB: Lock listing; create Claim; mark claimed
    API->>DB: Persist donor notification
    API-->>UI: Claim created
    D->>UI: Confirm pickup
    UI->>API: POST /api/listings/{id}/complete
    API->>DB: Claim completed; listing picked_up
```

## The architecture

```mermaid
flowchart LR
    React[React pages and components] --> Client[services/api.js]
    Client --> Routes[FastAPI routers]
    Routes --> Auth[JWT and role dependencies]
    Routes --> Schemas[Pydantic validation]
    Routes --> Models[SQLAlchemy models]
    Models --> DB[(PostgreSQL)]
    Routes --> Cloud[Cloudinary images]
    Routes --> Mail[SMTP email]
    Jobs[APScheduler jobs] --> Models
    Jobs --> Mail
    React <-->|WebSocket| Chat[Chat router]
    Chat --> Models
    Legacy[Jinja templates] --> Pages[Pages router]
    Pages --> Models
```

| Location | What it does | Why you would open it |
| --- | --- | --- |
| `app/main.py` | Creates FastAPI, registers routers, starts and stops the scheduler, serves assets and the React fallback | Understand how the application is assembled |
| `frontend/src/App.jsx` | Maps browser paths to pages and wraps them in authentication state | Find the screen for a feature |
| `frontend/src/services/api.js` | Central HTTP client and feature APIs; attaches the access token | Trace a click to a backend endpoint |
| `frontend/src/context/AuthContext.jsx` | Login, logout, profile, token persistence, and auth restoration | Understand frontend authentication |
| `app/routers/` | HTTP and WebSocket handlers; much of the business logic lives here | Understand permissions and workflows |
| `app/schemas/` | Pydantic request/response types | Understand accepted input and returned JSON |
| `app/models/` | SQLAlchemy tables and relationships | Understand what is stored |
| `app/db/database.py` | Async database engine, session factory, and `get_db` dependency | Understand how requests access the database |
| `app/core/` | Settings, password/JWT utilities, auth dependencies, image/email services, scheduler | Understand shared behavior |
| `app/templates/` | Older server-rendered pages | Understand the parallel Jinja interface |
| `migrations/versions/` | Versioned database changes | Understand how tables evolved |
| `tests/` | API and utility tests using an in-memory SQLite database | See examples of intended behavior |
| `Dockerfile`, `scripts/start.sh`, `.github/workflows/tests.yml` | Build, database readiness, migrations, server startup, CI, and deployment hook | Understand delivery and deployment |

There is no separate business-service layer for every feature. For example, claim validation, transaction handling, and notification orchestration are concentrated in the listings router.

## The six database models

| Model | Meaning | Important links |
| --- | --- | --- |
| `User` | A donor, receiver, or admin with profile and optional location | Owns listings, claims, notifications |
| `FoodListing` | A donation offer: title, quantity, category, pickup times/location, expiry, image, status | Belongs to a donor; can have claim records |
| `Claim` | A receiver's reservation and pickup record | Connects a listing and receiver |
| `Connection` | A relationship request between donor and receiver | Tracks requester and pending/accepted/declined status |
| `Notification` | A stored message and read flag | Belongs to a user |
| `ChatMessage` | A message with sender, channel, text, and timestamp | Belongs to its sender; channel identifies conversation |

A listing and a claim are separate records because they describe different things: the offer and the receiver's reservation. Their states move together during claim and completion.

```mermaid
stateDiagram-v2
    [*] --> available: Donor creates listing
    available --> claimed: Connected receiver claims
    claimed --> picked_up: Donor or receiver completes
    available --> expired: Expiry passes
    available --> cancelled: Donor cancels
    claimed --> cancelled: Donor cancels
    expired --> cancelled: Donor cancels
```

The model also defines claim states `pending`, `confirmed`, `completed`, and `cancelled`. An enum defines possible values; it does not prove that an API endpoint implements every possible transition. The normal claim endpoint creates `pending`, and completion accepts `pending` or `confirmed`. Cancelling a listing currently changes the listing status without also cancelling its claim record.

## Authentication, step by step

`security.py` hashes passwords and signs/verifies JWTs. A JWT identifies the user through its `sub` claim. For protected HTTP routes, `get_current_user()` accepts a Bearer header or falls back to the access-token cookie, verifies the token, then reads the current user from the database. `require_role()` adds the donor/receiver/admin check. Ownership checks inside endpoints decide whether the authenticated person may change that particular resource.

The React frontend stores its access token in `localStorage`. The Jinja login flow uses an HTTP-only cookie. These are two interfaces with different token handling. Frontend `ProtectedRoute` helps navigation, while backend dependencies enforce permissions even if someone sends requests directly.

## Two frontend paths and two API prefixes

The current app registers JSON routers under `/api/...` and directly under `/auth`, `/listings`, `/chat`, and other feature prefixes. In local React development, Vite proxies `/api` to port 8000 and removes `/api`; those calls therefore use the direct backend routes. In a built deployment, the frontend can call `/api` routes directly.

The Jinja router is mounted under `/pages`. Its older comments and some internal links still describe root paths. The React application is mounted from `frontend/dist` when that build directory exists. Specific `/listings/new` and listing-detail handlers also serve the SPA for browser navigation; the detail handler distinguishes HTML navigation from JSON requests using the Accept header. Running FastAPI alone without the frontend build does not create the React interface at `/`.

## Run the React interface locally

With Python dependencies installed in `.venv`, frontend dependencies installed, PostgreSQL running, and `.env` configured with the database URL and signing key, use two terminals from the project root.

In the first terminal, apply database migrations and start FastAPI:

```bash
source .venv/bin/activate
alembic upgrade head
uvicorn app.main:app --reload
```

In the second terminal, start the React development server:

```bash
npm --prefix frontend run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. If Understand-Anything's dashboard already occupies that port, Vite chooses another available port. Vite forwards `/api` requests and WebSockets to FastAPI on port 8000. This development setup does not require building `frontend/dist` first. FastAPI's `/docs` API explorer is available when `DEBUG=true`.

## Work that happens without a user click

- Every minute, `expire_stale_listings()` marks available, past-expiry listings as expired. Listing operations also invoke expiry cleanup.
- Every 15 minutes, `check_expiring_listings()` finds available food expiring within an hour, saves a warning, and optionally emails the donor. A marker containing the listing ID prevents repeat warnings.
- FastAPI background tasks send claim emails after the response. These are in-process tasks, not a durable queue.

## Read the project in this order

1. `app/main.py` and `frontend/src/App.jsx`: identify the application pieces.
2. `app/models/user.py`, `food_listing.py`, `claim.py`, and `connection.py`: learn the nouns and states.
3. `frontend/src/services/api.js`: see the contract between frontend and backend.
4. `app/core/dependencies.py`, `security.py`, and `app/routers/auth.py`: learn identity and permissions.
5. `create_listing`, `list_listings`, `claim_listing`, and `complete_listing` in `app/routers/listings.py`: trace the main business flow.
6. `app/routers/connections.py` and `frontend/src/pages/ListingDetailPage.jsx`: see the required connection step.
7. `app/core/scheduler.py`, `notification_service.py`, and `email_service.py`: trace notifications and expiry.
8. `app/routers/chat.py` and `UnifiedChatWidget.jsx`: trace live communication.
9. `tests/test_listings.py`, `tests/test_connections.py`, and `tests/conftest.py`: compare implementation with intended behavior.
10. `Dockerfile`, `scripts/start.sh`, and migrations: understand how the application starts outside development.

## Distinguish implementation from claims

- The PostgreSQL row lock is the mechanism for serializing competing claims. SQLite-based tests do not establish PostgreSQL row-lock behavior under real concurrency.
- Location filtering currently fetches matching rows and calculates distance in Python. It is not a spatial database index or an AI recommendation system. The React browse page supplies a 10 km default; the backend itself applies a radius only when `max_distance_km` is supplied, despite its older docstring mentioning a default radius.
- WebSocket connections and scheduled jobs live inside one application process. Multiple workers need coordination for consistent chat delivery and scheduler execution.
- Chat uses private-channel names for targeted live delivery, but the current REST history endpoint has no authentication dependency, and the send loop does not check channel membership. Treat private-chat access control as incomplete.
- `is_verified` exists in the user model; a field alone does not establish a complete verification workflow.
- Login returns refresh tokens, but the React auth code currently stores and uses the access token. Do not assume automatic refresh is implemented.
- The donor dashboard filters the listing page returned by the public API to the current donor. Its displayed counts describe those fetched records, so they can omit donations beyond that page or records excluded by the API's default expiry filtering.
- The React creation form offers `produce`, `dairy`, and `beverage`, while the backend food-type enum accepts `cooked`, `packaged`, `raw`, `bakery`, and `other`. Selecting one of the unmatched values is rejected by API validation.

These observations are for understanding the code and its limits; this walkthrough does not change application behavior.

Validation during this walkthrough: all 52 existing pytest tests passed with an isolated in-memory SQLite database and email disabled. This does not validate deployment, PostgreSQL locking under concurrency, or external image/email integrations.

## Explain it in 30 seconds

“AaharSetu is a food redistribution application with a React frontend, FastAPI backend, and a PostgreSQL data model. Donors publish surplus food; receivers browse by location, connect with donors, and claim available listings. The claim transaction uses a database row lock to prevent competing claims. The platform also provides pickup confirmation, chat, notifications, expiry jobs, and admin analytics. SQLAlchemy handles persistence, Pydantic validates API data, and Alembic manages database schema changes.”
