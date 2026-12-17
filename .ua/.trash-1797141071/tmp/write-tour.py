import json
from pathlib import Path
p=Path('.ua');r=json.loads((p/'tmp/ua-tour-results.json').read_text());idx=r['nodeSummaryIndex']
tour=[]
def add(title,desc,ids,lesson=None):
 step={'order':len(tour)+1,'title':title,'description':desc,'nodeIds':ids}
 assert all(i in idx for i in ids)
 if lesson:step['languageLesson']=lesson
 tour.append(step)
f=lambda p:'file:'+p
add('Start With One Donation',
'AaharSetu connects surplus-food donors with receivers who can collect the food. Read the README for the project purpose and setup, then keep one donation in mind: publish, discover, connect, claim, and confirm pickup. Some README frontend and authentication descriptions reflect an earlier version, so the following source-based stops explain the current implementation.',
['document:README.md'])
add('See Both Application Halves',
'Now find the assembly points: app.main:app creates FastAPI, while App.jsx maps browser URLs to React pages and shared components. The API client connects the two halves by attaching the saved access token and calling feature endpoints. FastAPI registers both /api and direct feature routes, retains Jinja pages under /pages, and can serve a built React interface.',
[f('app/main.py'),f('frontend/src/App.jsx'),f('frontend/src/services/api.js')],
'React components compose the visible interface; the router selects a page from the browser path. FastAPI include_router composes backend endpoints independently, so browser routes and JSON API routes are related but separate concerns.')
add('Learn The Stored Vocabulary',
'The most widely referenced model is User, which gives each account a donor, receiver, or admin role. FoodListing represents the donation offer, Claim records a receiver reservation, and Connection records the donor–receiver relationship required before a claim. The async session factory gives requests and jobs access to these persisted records; an offer and its reservation remain separate rows with separate status enums.',
[f('app/models/user.py'),f('app/models/food_listing.py'),f('app/models/claim.py'),f('app/models/connection.py'),f('app/db/database.py')],
'SQLAlchemy Mapped fields and foreign keys describe stored records and their relationships. An async session is a unit of database work; await lets other tasks run while database I/O is pending, and a commit makes the transaction durable.')
add('Trace Identity And Permissions',
'With users and roles established, follow how React restores a saved access token and fetches the current profile. On the backend, get_current_user verifies a Bearer token or cookie and loads the live user, while require_role builds reusable donor, receiver, and admin checks. Client route guards guide navigation; backend dependencies and ownership checks decide whether each operation is allowed.',
[f('frontend/src/context/AuthContext.jsx'),f('app/core/dependencies.py')],
'React context shares authentication state without passing it through every component. FastAPI Depends resolves prerequisites before calling an endpoint, and require_role uses a closure to capture the permitted roles.')
add('Publish Food And Images',
'An authenticated donor fills in food details, expiry, and pickup location in CreateListingPage. The form sends multipart FormData so an optional image can travel with the text fields; the backend creates the listing as available and uses the authenticated donor identity. The Cloudinary helper validates image type and size, uploads through a thread executor, and provides a placeholder when no image is supplied.',
[f('frontend/src/pages/CreateListingPage.jsx'),f('app/core/cloudinary_service.py')],
'FormData supports a multipart request containing text fields and binary file data. The API client leaves its Content-Type boundary to the browser; synchronous image-upload work is moved off the async event loop.')
add('Discover Nearby Donations',
'Once listings exist, BrowsePage combines category and status filters with a receiver location and grid/map views. It supplies a 10 km radius initially, while the backend calculates Haversine geographic distance and applies a radius only when the request includes one. Changing location or filters fetches another listing page, and signed-in users can save their chosen location to their profile.',
[f('frontend/src/pages/BrowsePage.jsx')],
'useEffect reruns the listing request when filter or coordinate state changes. Geographic distance is computed from coordinates; it does not represent road travel time or an AI matching score.')
add('Connect Claim And Complete',
'Before reserving food, a donor and receiver establish an accepted connection; reciprocal requests can also accept an existing invitation. Then claim_listing locks the donation row, checks the relationship, expiry, and availability, creates a pending Claim, and changes the listing from available to claimed in one transaction. The listing donor or claiming receiver can confirm collection, moving the claim to completed and the listing to picked_up.',
[f('app/routers/connections.py'),f('app/routers/listings.py')],
'SELECT FOR UPDATE holds a PostgreSQL row lock until transaction completion, serializing competing claims on that row. Application status checks run inside that protected transaction; SQLite tests do not prove PostgreSQL concurrency behavior.')
add('Follow Notifications And Expiry',
'The donation workflow also creates stored notifications, and the caller decides when to commit the notification helper’s flushed row. A claim commits before its separate notification transaction, while email delivery is queued as a FastAPI background task after a successful response. Scheduled jobs expire available past-due food every minute and check for one-hour expiry warnings every 15 minutes, using listing-specific markers to avoid repeat warnings.',
[f('app/core/notification_service.py'),f('app/core/scheduler.py')],
'flush sends pending ORM changes within the current transaction; commit completes that transaction. Timed jobs open their own async sessions because they run without a request-scoped database dependency, and in-process background work is not a durable task queue.')
add('Understand Live Pickup Chat',
'Building on identity and donor–receiver connections, the chat widget loads channel history with REST and exchanges new messages over a JWT-authenticated WebSocket. The server persists messages but tracks active sockets inside one process, and private channel names select live recipients. Current history reads and channel writes do not enforce participant membership, so the direct-message interface should not be treated as complete privacy protection.',
[f('frontend/src/components/Chat/UnifiedChatWidget.jsx'),f('app/routers/chat.py')],
'An effect owns the browser WebSocket lifecycle and cleans it up when authentication changes or the component unmounts. Persistent history and process-local socket delivery are separate mechanisms; additional workers need shared delivery coordination.')
add('Read Behavior Through Tests',
'Now compare the workflow with executable examples in the listing tests: creation, discovery, claims, ownership restrictions, cancellation, and pickup completion. conftest.py creates fresh in-memory SQLite tables, replaces request/job database sessions, mocks external services, and supplies role-specific users. These tests explain expected API behavior, while the successive duplicate-claim test and mocked integrations leave real PostgreSQL concurrency and external-service behavior outside their proof.',
[f('tests/conftest.py'),f('tests/test_listings.py')],
'Pytest fixtures supply repeatable dependencies to tests, and FastAPI dependency_overrides swaps the production database provider for a test provider. Async HTTP tests can exercise endpoint behavior without starting a network server.')
add('Package Test And Deploy',
'Finally, the Dockerfile builds React assets and a Python virtual environment in separate stages, then copies them into a non-root runtime that uses the startup script. That startup path waits for the database, applies Alembic migrations, optionally seeds an admin, and starts Uvicorn. GitHub Actions runs the SQLite test suite for pushes and pull requests, then calls the configured Render deployment hook after successful main/master pushes.',
['service:Dockerfile','pipeline:.github/workflows/tests.yml'],
'Multi-stage Docker builds separate build tools from the final runtime files. A CI job can depend on a prior test job; this workflow keeps deployment conditional on both test success and the branch/event trigger.')
assert 8<=len(tour)<=12
unique={i for s in tour for i in s['nodeIds']}
assert len(unique)==24,len(unique)
assert all(1<=len(s['nodeIds'])<=5 for s in tour)
assert [s['order'] for s in tour]==list(range(1,len(tour)+1))
(p/'intermediate/tour.json').write_text(json.dumps(tour,indent=2,ensure_ascii=False)+'\n')
print(json.dumps({'steps':len(tour),'uniqueFiles':len(unique),'titles':[s['title'] for s in tour]},indent=2))
