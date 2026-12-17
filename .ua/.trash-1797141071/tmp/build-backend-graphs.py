import json, pathlib, math
root=pathlib.Path('/Users/abhigyankumar/food_waste_redistribution')
ua=root/'.ua'; data=json.load(open(ua/'intermediate/batches.json'))
file_info={
'app/core/config.py':('Loads and validates environment-backed application settings, including database URL normalization, JWT settings, CORS origins, email, and Cloudinary configuration.','configuration security singleton'),
'app/core/dependencies.py':('Authenticates protected HTTP requests using a Bearer token or cookie, fetches the current database user, and builds reusable donor, receiver, and admin role checks.','authentication authorization dependency-injection'),
'app/core/security.py':('Hashes and checks passwords with bcrypt and creates signed access/refresh JWTs; token decoding verifies signature and expiry.','authentication password-hashing jwt'),
'app/db/database.py':('Creates the async SQLAlchemy engine and session factory and supplies one database session per HTTP request with guaranteed cleanup.','database async dependency-injection'),
'app/main.py':('Assembles FastAPI routers under both /api and legacy direct prefixes, mounts Jinja pages under /pages, and serves a built React frontend. Its lifespan starts expiry jobs at one-minute and fifteen-minute intervals.','entry-point routing scheduler'),
'app/routers/__init__.py':('Marks the router package and documents the intended feature-oriented endpoint modules; application wiring imports those modules from app/main.py.','package routing documentation'),
'app/routers/auth.py':('Implements donor/receiver signup, password login returning JWTs, and current-user profile retrieval and editing. Self-signup cannot create admins.','api-handler authentication profile'),
'app/routers/chat.py':('Provides persisted chat history and JWT-authenticated WebSocket messaging with process-local socket management. Live delivery uses private channel participant IDs, but history and channel writes lack membership authorization.','api-handler websocket chat'),
'app/routers/notifications.py':('Lists only the current user\'s notifications with pagination/unread filtering and marks owned notifications read using an idempotent GET endpoint.','api-handler notifications authorization'),
'app/routers/pages.py':('Renders the legacy Jinja interface using cookie-based JWT login, donor listings, browsing, donation details, and notifications. Mounted under /pages, while several internal links retain older root URLs.','api-handler server-rendering legacy-ui'),
'app/schemas/chat.py':('Defines chat input fields and history response records with sender identity, channel, message text, and creation time. The WebSocket receive loop constructs records directly rather than validating ChatMessageCreate.','validation serialization chat'),
'app/schemas/token.py':('Defines the login response containing access and refresh JWTs plus bearer type, and the internal decoded user-ID model. A schema does not provide token refresh behavior by itself.','validation serialization jwt'),
'scripts/seed_admin.py':('Creates an initial verified admin from environment-provided credentials, refusing missing/short credentials and conflicting non-admin accounts. Existing admin accounts are left unchanged.','script administration bootstrap'),
 'tests/conftest.py':('Creates fresh in-memory SQLite tables for each test, overrides request and background-job sessions, mocks image/email services, and provides role-specific users and JWT headers.','test fixtures database'),
'app/core/cloudinary_service.py':('Validates optional image extensions, content types, and a five-megabyte size limit, then uploads via Cloudinary in a thread executor. Missing images use a placeholder URL.','service image-upload async'),
'app/core/utils.py':('Provides timezone-aware expiry checks and Haversine geographic distance calculation used by listing discovery. Missing coordinates are allowed by the radius helper.','utility geolocation expiry'),
'app/models/food_listing.py':('Maps food donation offers to the food_listings table with donor ownership, quantity, category, pickup window/location, expiry, image URL, and status. Defines the food-category and listing-state enums.','data-model database donation'),
'app/routers/listings.py':('Implements listing creation, filtered discovery, updates, cancellation, claiming, and pickup completion. Claims require an accepted donor/receiver connection and lock the listing row before changing availability; notifications are committed after the claim.','api-handler transaction workflow'),
'app/schemas/__init__.py':('Re-exports user, token, listing, claim, and notification Pydantic schemas as a shared import surface.','barrel validation serialization'),
'app/schemas/claim.py':('Separates optional claim notes, future update fields, full claim responses with receiver details, and compact claim summaries. Claim identity and status are controlled by workflow endpoints rather than create input.','validation serialization claim'),
'app/schemas/food_listing.py':('Defines validated donation fields, optional edit fields, full responses with donor details, lightweight listing summaries, and pagination envelopes. The shared base validates pickup-window ordering.','validation serialization donation'),
'app/schemas/notification.py':('Defines stored notification responses and internal create/read-state update contracts. Public routes expose listing and marking notifications read, rather than arbitrary client creation.','validation serialization notifications'),
'app/schemas/user.py':('Defines profile, signup, partial update, authenticated response, and limited public user schemas. Passwords occur only in signup input and password hashes are excluded from responses.','validation serialization profile'),
 'tests/test_edge_cases.py':('Tests invalid listing quantity, pickup windows and coordinates, expired/malformed JWTs, Haversine calculations, and stale-listing cleanup.','test validation expiry'),
}
func_summaries={
'get_current_user':'Selects the Bearer header or cookie token, validates its JWT subject, fetches the live user, and returns a uniform 401 response on authentication failure.',
'require_role':'Builds an authentication dependency that checks the fetched user against the allowed role set and raises 403 when access is denied.',
'hash_password':'Hashes a plaintext password with the configured bcrypt password context before storage.',
'verify_password':'Checks a supplied plaintext password against a stored bcrypt hash.',
'create_access_token':'Creates a signed JWT with the user ID as subject, an expiry timestamp, and access-token type.',
'create_refresh_token':'Creates a longer-lived signed JWT with refresh-token type; it does not implement a token-exchange endpoint.',
'decode_access_token':'Decodes a JWT using the configured signing key and algorithm, returning its payload or None when JWT verification fails.',
'get_db':'Yields a new async session for the request and closes it in a finally block after processing.',
'lifespan':'Registers one-minute stale-listing cleanup and fifteen-minute expiry-warning jobs, starts the scheduler, and shuts it down when FastAPI exits.',
'health_check':'Runs SELECT 1 to check database connectivity and returns an application status payload or HTTP 503 on failure.',
'signup':'Rejects admin self-registration and duplicate emails, hashes the password, and persists an unverified donor or receiver profile.',
'login':'Looks up the email, verifies the password including a dummy hash path for unknown users, and returns access and refresh tokens.',
'get_me':'Returns the user already authenticated by the shared current-user dependency.',
'update_me':'Applies supplied profile and location values to the authenticated user, commits the changes, and returns the refreshed record.',
'get_chat_history':'Fetches a bounded channel history with sender data and returns chronological messages; this endpoint currently has no authentication dependency.',
'websocket_chat_endpoint':'Authenticates the WebSocket using its JWT query parameter, stores incoming messages, and broadcasts them to channel-targeted sockets. It does not verify sender membership in private channels.',
'list_notifications':'Returns the current user\'s notifications newest first, optionally filtering unread messages and applying limit/offset pagination.',
'mark_notification_read':'Fetches a notification scoped to the current user and sets is_read once; unknown and other-user IDs both return 404.',
'_fetch_user':'Looks up the current user from decoded cookie token data, returning None when no identity is present.',
'_require_login':'Returns a login redirect when token data is absent and otherwise allows the legacy page handler to continue.',
'_set_auth_cookie':'Sets the access JWT in an HTTP-only, SameSite=Lax cookie, enabling Secure according to environment/debug settings.',
'_get_current_user_from_cookie':'Verifies the access-token cookie and converts its subject to internal TokenData, returning None for absent or malformed identity.',
'landing_page':'Loads an optional cookie-authenticated user and renders the legacy landing template with authentication context.',
'signup_page':'Renders the legacy signup form with a donor or receiver role preselection from the query string.',
'login_page':'Renders the legacy login template with an optional status message.',
'login_submit':'Checks form credentials, issues an access JWT cookie, and redirects according to donor, receiver, or admin role.',
'logout':'Deletes the access-token cookie and redirects to the root landing URL.',
'donor_dashboard':'Requires cookie login and donor/admin role, queries the current donor\'s listings, and renders the legacy dashboard.',
'browse_listings':'Runs expiry cleanup, queries available non-expired listings, applies food-type and ordering choices, and renders the legacy browse template.',
'listing_detail':'Loads a listing and donor plus relevant active claims to render role-appropriate claim/completion actions in the legacy detail template.',
'notifications_page':'Requires cookie login and renders notifications belonging to the current user.',
'seed_admin':'Validates environment credentials and idempotently creates a verified admin, refusing to replace an existing non-admin account.',
'setup_test_db':'Creates fresh SQLite tables before each test, substitutes test sessions for database/listing/scheduler modules, and drops tables and restores factories afterward.',
'db_session':'Yields an async session bound to the isolated test database.',
'mock_external_services':'Replaces Cloudinary uploads, email senders, and scheduler lifecycle calls so tests avoid external services.',
'client':'Overrides FastAPI get_db with test sessions and yields an HTTPX ASGI client, removing dependency overrides after the test.',
'_create_test_user':'Persists a hashed-password test user, signs an access token, and returns the user, token, and authorization header.',
'donor_user':'Creates the primary donor test user and Bearer credentials.',
'receiver_user':'Creates the primary receiver test user and Bearer credentials.',
'other_donor_user':'Creates a separate donor for listing ownership and authorization tests.',
'other_receiver_user':'Creates a separate receiver for competing-claim and ownership scenarios.',
'admin_user':'Creates an admin test user and Bearer credentials for admin-route tests.',
'_configure_cloudinary':'Configures the Cloudinary SDK from typed settings when credentials are present and logs missing configuration otherwise.',
'_validate_image_file':'Rejects unsupported image extensions or content types and files larger than five megabytes before an upload is attempted.',
'upload_image':'Returns a placeholder when no file is supplied; otherwise reads and validates bytes and runs the synchronous Cloudinary upload in a thread executor.',
'is_past_expiry':'Treats naive expiry timestamps as UTC and checks them against the current UTC time, with no expiry meaning not expired.',
'haversine':'Computes geographic distance in kilometres between latitude/longitude points using the Haversine formula and clamps floating-point roundoff.',
'is_within_distance':'Checks a listing against a geographic radius and includes listings with missing location coordinates.',
'expire_stale_listings':'Bulk-updates available past-expiry listings to expired inside a fresh async database transaction.',
'get_listing_or_404':'Fetches a listing with donor details, returns 404 if absent, and commits an expired status when an available listing is past expiry.',
'create_listing':'Accepts validated multipart fields and an optional image, checks pickup ordering, uploads the image, and saves an available listing owned by the authenticated donor.',
'list_listings':'Cleans up expired offers and returns filtered, paginated listings; coordinates enable Python Haversine sorting and an explicitly supplied radius limits distance.',
'get_new_listing_page':'Serves the built React index for direct /listings/new navigation, returning 404 when no frontend build exists.',
'get_listing':'Serves the built SPA for HTML navigation requests; otherwise returns the requested listing with donor details via the shared fetch helper.',
'update_listing':'Checks donor ownership and available status before applying explicitly supplied fields and returning a refreshed listing with donor details.',
'cancel_listing':'Checks donor ownership and soft-cancels a listing unless already cancelled or picked up; it does not update associated claim records.',
'claim_listing':'Locks the listing row, requires an accepted connection and unexpired available food, then commits a pending claim and claimed listing. Donor notification persistence and background email follow that transaction.',
'complete_listing':'Allows the owning donor or active claiming receiver to change the active claim to completed and the claimed listing to picked_up.',
 'test_create_listing_invalid_quantity':'Asserts that a donor\'s listing request with negative quantity is rejected by validation.',
 'test_create_listing_invalid_pickup_window':'Asserts that a pickup window ending before it begins is rejected.',
 'test_create_listing_invalid_coordinates':'Asserts that out-of-range latitude and longitude are rejected.',
 'test_expired_token_returns_401':'Creates an already-expired JWT and checks that protected profile access returns 401.',
 'test_malformed_token_returns_401':'Checks that an invalid JWT string is rejected by the protected profile endpoint.',
 'test_haversine_distance_computation':'Checks zero and intercity distances plus radius behavior with near, far, and missing coordinates.',
 'test_expire_stale_listings_background_job':'Persists an expired available listing, runs cleanup, and verifies that its status becomes expired.',
}
class_summaries={
'Settings':'Typed environment settings with required database/signing configuration and validators for CORS origins and PostgreSQL connection schemes.',
'ConnectionManager':'Tracks live WebSockets in one process and broadcasts globally or to user IDs parsed from a private channel name.',
'ChatMessageCreate':'Input schema bounding channel length and message length; the current WebSocket loop does not use this model.',
'ChatMessageOut':'Serialized chat response with message ID, sender identity/role, channel, content, and creation timestamp.',
'TokenResponse':'Login response containing access_token, refresh_token, and bearer token_type.',
'TokenData':'Internal representation of the user ID parsed from a decoded JWT subject.',
'FoodType':'Allowed donation categories: cooked, packaged, raw, bakery, and other.',
'ListingStatus':'Donation lifecycle values available, claimed, picked_up, expired, and cancelled.',
'FoodListing':'SQLAlchemy donation table linking a donor to quantity, category, pickup location/window, expiry, image URL, and status.',
'ClaimBase':'Shared optional pickup notes bounded to one thousand characters.',
'ClaimCreate':'Claim input containing only optional notes; listing and receiver identities are supplied by the path and authentication.',
'ClaimUpdate':'Optional claim status and notes contract reserved for admin or future update usage.',
'ClaimRead':'Full persisted claim response including listing/receiver IDs, status, time, notes, and optional public receiver profile.',
'ClaimSummary':'Compact claim identity, receiver, timestamp, and status for embedding in other responses.',
'FoodListingBase':'Shared validated donation fields with a model-level validator that rejects reversed pickup windows.',
'FoodListingCreate':'Creation contract inheriting donation fields while keeping donor identity and status outside client control.',
'FoodListingUpdate':'Optional donation edit fields excluding status; the router applies only explicitly supplied fields.',
'FoodListingRead':'Full listing response adding database ID, donor ID, lifecycle status, timestamp, and optional public donor profile.',
'FoodListingSummary':'Lightweight listing response for discovery with optional computed distance in kilometres.',
'FoodListingListResponse':'Pagination envelope containing total count, limit, offset, and listing summaries.',
'NotificationRead':'Notification response containing owner ID, message, read flag, and creation timestamp.',
'NotificationCreate':'Internal contract for notification owner and message content.',
'NotificationUpdate':'Contract describing an is_read update.',
'UserBase':'Shared validated name, email, role, optional phone, and location fields.',
'UserCreate':'Signup input extending profile data with an eight-to-one-hundred-character plaintext password.',
'UserUpdate':'Optional profile/location fields plus a verification field in the schema; the profile endpoint applies its own supported-field subset.',
'UserRead':'Authenticated profile response adding database identity, verification flag, and timestamp without password hashes.',
'UserPublic':'Limited profile embedded in listings and claims, containing identity, name, role, and optional location.',
}
all_records={}
for i in (3,4):
 for r in json.load(open(ua/f'tmp/ua-file-extract-results-{i}.json'))['results']: all_records[r['path']]=r
all_exports=data['exportsByPath']
# Structure-derived known callable/class identity lookup, including cross-batch exports.
all_symbol_types={}
for path,r in all_records.items():
 for f in r.get('functions',[]): all_symbol_types[(path,f['name'])]='function'
 for c in r.get('classes',[]): all_symbol_types[(path,c['name'])]='class'
for batch_index in (3,4):
 b=next(x for x in data['batches'] if x['batchIndex']==batch_index)
 results=json.load(open(ua/f'tmp/ua-file-extract-results-{batch_index}.json'))
 nodes=[]; edges=[]; selected={}
 def edge(s,t,kind,w):
  if s!=t: edges.append({'source':s,'target':t,'type':kind,'direction':'forward','weight':w})
 for r in results['results']:
  path=r['path']; summary,tags=file_info[path]
  comp='complex' if r['nonEmptyLines']>200 or path in ['app/routers/chat.py','app/core/dependencies.py','app/main.py','tests/conftest.py'] else 'moderate' if r['nonEmptyLines']>=50 else 'simple'
  tags=tags.split(); nodes.append({'id':'file:'+path,'type':'file','name':pathlib.PurePosixPath(path).name,'filePath':path,'summary':summary,'tags':tags,'complexity':comp})
  selected[path]={}
  exports={x['name'] for x in r.get('exports',[])}
  for kind,items in [('function',r.get('functions',[])),('class',r.get('classes',[]))]:
   for item in items:
    name=item['name']; length=item['endLine']-item['startLine']+1
    significant=name in exports or (length>=10 if kind=='function' else length>=20 or len(item.get('methods',[]))>=2)
    if not significant: continue
    summ=(func_summaries if kind=='function' else class_summaries).get(name)
    if not summ: raise ValueError('Missing semantic summary '+path+':'+name)
    ident=f'{kind}:{path}:{name}'; selected[path][name]=ident
    nodes.append({'id':ident,'type':kind,'name':name,'filePath':path,'lineRange':[item['startLine'],item['endLine']],'summary':summ,'tags':tags[:3],'complexity':'complex' if name in ['claim_listing','websocket_chat_endpoint','list_listings'] else 'moderate' if length>=40 else 'simple'})
    edge('file:'+path,ident,'contains',1.0)
    if name in exports: edge('file:'+path,ident,'exports',0.8)
  for target in b['batchImportData'].get(path,[]): edge('file:'+path,'file:'+target,'imports',0.7)
 # Add explicit calls from extracted callee names only when the function identity is known.
 for r in results['results']:
  path=r['path']
  for call in r.get('callGraph',[]):
   caller=selected[path].get(call['caller']); callee=call['callee']
   if not caller or not callee.isidentifier(): continue
   if callee in selected[path]: edge(caller,selected[path][callee],'calls',0.8); continue
   choices=[]
   for target in b['batchImportData'].get(path,[]):
    rec=all_records.get(target)
    if rec:
     kind=all_symbol_types.get((target,callee))
     if kind and (target not in selected or callee in selected[target]): choices.append(f'{kind}:{target}:{callee}')
    else:
     neighbors=b['neighborMap'].get(path,[])
     # Supplied neighbor symbol surface, never source import re-resolution.
     if isinstance(neighbors,list):
      for neighbor in neighbors:
       if neighbor.get('path')!=target: continue
       symbols=neighbor.get('symbols',[])
       for sym in symbols:
        if isinstance(sym,dict) and sym.get('name')==callee:
         kind='class' if sym.get('kind',sym.get('type'))=='class' else 'function'
         choices.append(f'{kind}:{target}:{callee}')
   if len(set(choices))==1: edge(caller,choices[0],'calls',0.8)
 # Grounded file-level runtime relationships.
 runtime={
  'app/main.py':['app/core/scheduler.py','app/routers/pages.py','frontend/src/App.jsx'],
  'app/routers/pages.py':['app/templates/index.html','app/templates/auth/signup.html','app/templates/auth/login.html','app/templates/donor/dashboard.html','app/templates/browse.html','app/templates/listing_detail.html','app/templates/notifications.html'],
 }
 ownpaths={r['path'] for r in results['results']}
 for source,targets in runtime.items():
  if source in ownpaths:
   for target in targets: edge('file:'+source,'file:'+target,'depends_on',0.6)
 if batch_index==4:
  for prod in ['app/routers/listings.py','app/core/utils.py','app/core/security.py']:
   edge('file:'+prod,'file:tests/test_edge_cases.py','tested_by',0.5)
 # Explicit same-file inheritance; classes were all supplied by the extractor.
 inherits={'ClaimCreate':'ClaimBase','ClaimRead':'ClaimBase','FoodListingCreate':'FoodListingBase','FoodListingRead':'FoodListingBase','UserCreate':'UserBase','UserRead':'UserBase'}
 for path,syms in selected.items():
  for child,parent in inherits.items():
   if child in syms and parent in syms: edge(syms[child],syms[parent],'inherits',0.9)
 # Unique nodes and edges, required fields, and exact imports count.
 assert len({n['id'] for n in nodes})==len(nodes)
 unique={ (e['source'],e['target'],e['type']):e for e in edges }; edges=list(unique.values())
 expected=sum(len(b['batchImportData'].get(f['path'],[])) for f in b['files'] if f['fileCategory']=='code')
 assert sum(e['type']=='imports' for e in edges)==expected
 assert len([n for n in nodes if n['type']=='file'])==len(b['files'])
 parts=math.ceil(max(len(nodes)/60,len(edges)/120))
 paths=sorted(f['path'] for f in b['files']); chunk_size=math.ceil(len(paths)/parts)
 written=[]
 for part_no,offset in enumerate(range(0,len(paths),chunk_size),1):
  chosen=set(paths[offset:offset+chunk_size]); pn=[n for n in nodes if n['filePath'] in chosen]; ids={n['id'] for n in pn}
  pe=[e for e in edges if e['source'] in ids]
  name=f'batch-{batch_index}.json' if parts==1 else f'batch-{batch_index}-part-{part_no}.json'
  (ua/'intermediate'/name).write_text(json.dumps({'nodes':pn,'edges':pe},indent=2)+'\n')
  written.append(name)
 print(batch_index, 'files',len(b['files']),'nodes',len(nodes),'edges',len(edges),'imports',expected,'outputs',written)
