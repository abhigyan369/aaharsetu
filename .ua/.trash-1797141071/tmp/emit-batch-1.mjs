import fs from 'node:fs';
import path from 'node:path';
const input=JSON.parse(fs.readFileSync('.ua/tmp/ua-file-analyzer-input-1.json','utf8'));
const extracted=JSON.parse(fs.readFileSync('.ua/tmp/ua-file-extract-results-1.json','utf8'));
const files={
 'app/core/email_service.py':['Builds plain-text claim and expiry messages and sends mail asynchronously through configurable SMTP. Disabled email and SMTP/network failures return false instead of undoing food workflows.',['service','email','notifications']],
 'app/core/notification_service.py':['Adds and flushes in-app notification records without committing, so the caller controls transaction boundaries independently of email delivery.',['service','notifications','database']],
 'app/core/scheduler.py':['Uses APScheduler to warn donors about available listings expiring within an hour. Each job opens its own database session and deduplicates warnings with a listing-specific marker.',['scheduler','notifications','expiry']],
 'app/db/base.py':['Defines the shared SQLAlchemy DeclarativeBase whose metadata collects every mapped application table for persistence and Alembic migrations.',['database','data-model','schema-definition']],
 'app/models/__init__.py':['Imports all six ORM models so SQLAlchemy relationships and Alembic metadata can discover users, food listings, claims, notifications, chat messages, and connections.',['barrel','data-model','database']],
 'app/models/chat_message.py':['Maps persisted chat messages to a sender, conversation channel, message text, and creation timestamp. Live socket connections are managed separately by the chat router.',['data-model','chat','database']],
 'app/models/claim.py':['Maps receiver reservations to food listings and tracks pending, confirmed, completed, or cancelled pickup status, optional notes, and claim time.',['data-model','claims','database']],
 'app/models/connection.py':['Stores donor–receiver relationship requests, separating sender/recipient from the pair’s donor/receiver identities. A unique constraint permits one connection per donor–receiver pair.',['data-model','connections','database']],
 'app/models/notification.py':['Stores a user-owned notification message with read state and creation time. Its user/read index supports efficient unread notification queries.',['data-model','notifications','database']],
 'app/models/user.py':['Defines donor, receiver, and admin identities with unique email, password hash, profile/location fields, and relationships to listings, claims, and notifications.',['data-model','authentication','roles']],
 'app/routers/admin.py':['Provides admin-only JSON analytics and an HTML dashboard endpoint. Aggregates listing counts, completed pickups, user roles, food categories, and a zero-filled 30-day activity series.',['api-handler','analytics','authorization']],
 'app/routers/connections.py':['Implements donor–receiver connection requests, reciprocal-request auto-acceptance, accept/decline actions, participant-specific lists, and peer status. Connection events create in-app notifications.',['api-handler','connections','authorization']],
 'app/schemas/connection.py':['Defines validated connection request/status payloads and ORM-readable responses containing relationship IDs, timestamps, status, and optional public user profiles.',['validation','serialization','connections']],
 'migrations/env.py':['Connects Alembic to typed application settings and registered SQLAlchemy metadata. Supports offline SQL generation and async online migrations through a synchronous Alembic bridge.',['migration','database','configuration']],
 'tests/test_admin.py':['Checks admin analytics access and dashboard responses for admins, donors, receivers, and unauthenticated clients.',['test','analytics','authorization']],
 'tests/test_auth.py':['Exercises donor/receiver registration, duplicate email and admin-signup rejection, password login, and authenticated profile retrieval using valid and invalid tokens.',['test','authentication','validation']],
 'tests/test_chat.py':['Checks REST chat history for empty channels and persisted messages with sender profile information. These tests do not validate WebSocket behavior or private-channel authorization.',['test','chat','serialization']],
 'tests/test_connections.py':['Tests the connection request, perspective-specific pending status, and acceptance flow; also verifies that claiming without an accepted donor connection returns 403.',['test','connections','claims']],
 'tests/test_listings.py':['Exercises food creation, filtering, geographic lookup, claims, ownership guards, soft cancellation, and pickup completion. Its duplicate-claim scenario sends successive requests rather than proving concurrent PostgreSQL row-lock behavior.',['test','listings','claims']],
 'tests/test_notifications.py':['Checks user-scoped notification lists, unread filtering, marking notifications read, and rejection when another user attempts to read a notification.',['test','notifications','authorization']]
};
const symbolSummary={
 render_claim_notification:'Formats the plain-text subject and body telling a donor who claimed their food and the pickup window.',
 render_expiry_warning:'Formats a donor reminder naming the food listing, expiry time, and suggested actions before the food expires.',
 send_email:'Sends a plain-text EmailMessage with aiosmtplib when email is enabled and credentials exist; logs SMTP/network errors and returns success as a boolean.',
 create_notification:'Constructs a user-owned Notification, flushes and refreshes it, and returns it without committing the caller’s transaction.',
 check_expiring_listings:'Queries available listings expiring between now and one hour from now, then processes a warning for each using a dedicated async session.',
 _warn_donor_for_listing:'Deduplicates a warning by listing ID, finds the donor, commits an in-app notification, and sends an expiry email; rolls back unexpected per-listing database failures.',
 Base:'Shared SQLAlchemy declarative superclass whose metadata tracks the application’s mapped database tables.',
 ChatMessage:'Persisted chat record containing sender identity, channel identifier, message text, timestamp, and sender relationship.',
 ClaimStatus:'Defines the stored reservation states: pending, confirmed, completed, and cancelled.',
 Claim:'Links one receiver to a food listing with claim time, reservation state, optional notes, and relationships used during pickup completion.',
 ConnectionStatus:'Defines the stored relationship request states: pending, accepted, and declined.',
 Connection:'Represents a unique donor–receiver pair with directional requester/addressee identities, state, timestamps, and eager-loaded user relationships.',
 Notification:'Stores a message for one user with unread/read state and creation time; indexes user and read state for listing notifications.',
 UserRole:'Defines the donor, receiver, and admin roles used by API permissions and frontend navigation.',
 User:'Stores account/profile/location data, unique email, hashed password, and role; owns listings, claims, and notifications through ORM relationships.',
 _gather_stats:'Executes SQL aggregate queries for platform totals, food type distribution, and daily listing counts, then fills missing dates with zero for charting.',
 get_admin_stats:'Returns aggregate platform statistics as JSON after the AdminUser dependency verifies the caller’s role.',
 admin_dashboard:'Serves the built React entry page for an authorized admin when available, otherwise renders legacy Jinja analytics with the shared statistics helper.',
 send_connection_request:'Validates a donor–receiver pair, rejects duplicates, auto-accepts a reciprocal pending request, reopens declined requests, or creates a new request and recipient notification.',
 accept_connection:'Allows only a request’s addressee to mark the connection accepted, then stores a notification for its requester.',
 decline_connection:'Allows either connection participant to mark the relationship declined, rejecting missing records and unrelated callers.',
 list_connections:'Returns the current user’s sent and received connections with eager-loaded users, optional status filtering, and latest-update ordering.',
 get_connection_status_with_peer:'Reports none, accepted, declined, pending_sent, or pending_received for a peer pair from the current user’s perspective.',
 ConnectionCreate:'Validates a new connection request containing the target peer user ID.',
 ConnectionUpdate:'Validates a connection state value using the ConnectionStatus enum.',
 ConnectionRead:'Serializes a connection’s identities, state, timestamps, and optional public profiles directly from ORM attributes.',
 ConnectionStatusResponse:'Returns a peer connection status string and optional connection ID for client-side action selection.',
 run_migrations_offline:'Configures Alembic to generate SQL with literal binds from the configured database URL without opening a database connection.',
 do_run_migrations:'Configures Alembic against an existing synchronous connection and executes pending migration operations within a transaction.',
 run_async_migrations:'Creates an async migration engine without pooling, opens a connection, runs the synchronous Alembic bridge, and disposes the engine.',
 run_migrations_online:'Runs the async migration entry point from Alembic’s synchronous environment.',
 _create_accepted_connection:'Creates and commits an accepted donor–receiver connection so listing lifecycle tests satisfy the claim prerequisite.',
 _create_sample_listing:'Posts multipart sample donation data through the test client and returns the created listing JSON for lifecycle scenarios.',
 test_admin_stats_as_admin:'Verifies an authenticated admin can retrieve platform metric keys and chart arrays.',
 test_admin_stats_as_donor_forbidden:'Verifies a donor receives 403 when requesting admin-only platform statistics.',
 test_admin_stats_unauthenticated:'Verifies an unauthenticated statistics request receives 401.',
 test_admin_dashboard_html_as_admin:'Verifies an authenticated admin can load the analytics dashboard response.',
 test_admin_dashboard_html_as_receiver_forbidden:'Verifies a receiver cannot load the admin dashboard.',
 test_signup_donor_success:'Registers a donor and checks the returned public profile and persisted password hash.',
 test_signup_receiver_success:'Registers a receiver and verifies the returned account role and identity.',
 test_signup_duplicate_email:'Checks that registering an existing email address is rejected.',
 test_signup_admin_blocked:'Checks that public signup cannot create an admin account.',
 test_signup_validation_error:'Checks invalid signup input produces a validation error response.',
 test_login_success:'Posts valid form credentials and checks that login returns access and refresh tokens.',
 test_login_wrong_password:'Checks that a known email with an incorrect password receives 401.',
 test_login_nonexistent_user:'Checks login for an unknown email receives the same unauthorized status.',
 test_get_me_unauthenticated:'Checks profile retrieval without credentials receives 401.',
 test_get_me_invalid_token:'Checks profile retrieval with a malformed access token receives 401.',
 test_get_me_success:'Checks a valid token returns the matching donor’s public profile without the password hash.',
 test_get_chat_history_empty:'Checks an empty chat history request succeeds with an empty message array.',
 test_get_chat_history_with_messages:'Persists a chat message and checks history includes its sender profile and message content.',
 test_connection_workflow_success:'Exercises receiver request creation, pending status from both perspectives, donor acceptance, and accepted status retrieval.',
 test_claim_food_without_connection_returns_403:'Creates food and verifies a receiver without an accepted donor connection cannot claim it.',
 test_create_listing_donor_success:'Checks an authenticated donor creates a donation with an available state and matching fields.',
 test_create_listing_rejected_for_receiver:'Checks that a receiver cannot publish a donor-only food listing.',
 test_create_listing_unauthenticated:'Checks anonymous creation is rejected before a listing is created.',
 test_list_listings_public:'Creates sample food and checks unauthenticated listing discovery returns paginated records.',
 test_list_listings_filter_food_type_and_status:'Checks food category and listing state filters return matching donations.',
 test_list_listings_proximity_filter:'Creates donations at different locations and checks geographic radius lookup returns the nearby item.',
 test_get_listing_by_id_success:'Checks a created listing can be retrieved with matching donation details.',
 test_get_listing_not_found:'Checks requesting an absent listing ID returns 404.',
 test_claim_listing_receiver_success:'Creates an accepted connection, claims available food, checks the listing state change, and verifies a donor notification.',
 test_claim_listing_prevent_double_claim:'Issues successive claims from two connected receivers and checks the second request receives 409 after the first succeeds.',
 test_claim_listing_rejected_for_donor:'Checks donors cannot invoke the receiver-only claim endpoint.',
 test_update_listing_owner_donor_success:'Checks a donor can update their own available listing.',
 test_update_listing_forbidden_for_other_donor:'Checks another donor cannot edit a listing they do not own.',
 test_update_listing_forbidden_when_claimed:'Claims food and checks subsequent editing is rejected by its state guard.',
 test_cancel_listing_soft_delete:'Checks cancellation preserves the listing record while changing its status to cancelled.',
 test_cancel_listing_forbidden_for_other_donor:'Checks cancellation rejects a donor who does not own the listing.',
 test_complete_listing_by_donor:'Claims food then checks its owning donor can mark the reservation completed and listing picked_up.',
 test_complete_listing_by_receiver:'Claims food then checks its claiming receiver can complete pickup.',
 test_complete_listing_unauthorized_user:'Checks an unrelated donor cannot complete another donor’s claimed listing.',
 test_list_notifications_empty:'Checks an authenticated user with no notifications receives an empty result.',
 test_list_notifications_returns_rows:'Creates notifications for a donor and checks the endpoint returns the saved rows.',
 test_list_notifications_unread_only:'Creates read and unread notifications and checks unread filtering excludes read messages.',
 test_mark_notification_read_success:'Checks the owning user can mark a notification as read.',
 test_mark_notification_read_other_user_404:'Checks a different user cannot mark another user’s notification read and receives 404.'
};
const nodes=[], edges=[];
const weights={imports:.7,contains:1,exports:.8,calls:.8,inherits:.9,tested_by:.5,reads_from:.5,writes_to:.5,depends_on:.6};
function edge(source,target,type){if(source!==target)edges.push({source,target,type,direction:'forward',weight:weights[type]??.5});}
for(const r of extracted.results){
 const [summary,tags]=files[r.path]??[]; if(!summary)throw Error('Missing file summary: '+r.path);
 const fileId='file:'+r.path;
 nodes.push({id:fileId,type:'file',name:path.basename(r.path),filePath:r.path,summary,tags,complexity:r.nonEmptyLines>200?'complex':r.nonEmptyLines>=50?'moderate':'simple'});
 for(const target of input.batchImportData[r.path]??[]) edge(fileId,'file:'+target,'imports');
 const exports=new Set((r.exports??[]).map(e=>e.name));
 for(const [type,syms] of [['function',r.functions??[]],['class',r.classes??[]]])for(const s of syms){
  if(!exports.has(s.name) && (type==='function'?s.endLine-s.startLine+1<10:((s.methods??[]).length<2&&s.endLine-s.startLine+1<20))) continue;
  const summary=symbolSummary[s.name]; if(!summary)throw Error('Missing symbol summary: '+r.path+':'+s.name);
  const id=type+':'+r.path+':'+s.name;
  nodes.push({id,type,name:s.name,filePath:r.path,lineRange:[s.startLine,s.endLine],summary,tags,complexity:s.endLine-s.startLine+1>100?'complex':s.endLine-s.startLine+1>=35?'moderate':'simple'});
  edge(fileId,id,'contains'); if(exports.has(s.name))edge(fileId,id,'exports');
 }
}
const allIds=new Set(nodes.map(n=>n.id));
const symbolMap=new Map();
for(const n of nodes)if(n.type==='function'||n.type==='class'){const a=symbolMap.get(n.name)??[];a.push(n);symbolMap.set(n.name,a);}
for(const r of extracted.results)for(const c of r.callGraph??[]){
 const caller=symbolMap.get(c.caller)?.find(n=>n.filePath===r.path); if(!caller)continue;
 const local=(symbolMap.get(c.callee)??[]).find(n=>n.filePath===r.path);
 let target=local?.id;
 if(!target){const matches=(symbolMap.get(c.callee)??[]).filter(n=>(input.batchImportData[r.path]??[]).includes(n.filePath));if(matches.length===1)target=matches[0].id;}
 if(!target){const neighbors=(input.neighborMap[r.path]??[]).filter(n=>n.symbols.includes(c.callee)); if(neighbors.length===1){const kind=/^[A-Z]/.test(c.callee)?'class':'function';target=kind+':'+neighbors[0].path+':'+c.callee;}}
 if(target)edge(caller.id,target,'calls');
}
for(const p of ['chat_message','claim','connection','notification','user']){
 const r=extracted.results.find(r=>r.path==='app/models/'+p+'.py');
 for(const s of r.classes??[])if(!s.name.endsWith('Status')&&s.name!=='UserRole')edge('class:'+r.path+':'+s.name,'class:app/db/base.py:Base','inherits');
}
const tests={
 'tests/test_admin.py':['app/routers/admin.py'],
 'tests/test_auth.py':['app/routers/auth.py','app/core/security.py','app/core/dependencies.py'],
 'tests/test_chat.py':['app/routers/chat.py','app/models/chat_message.py'],
 'tests/test_connections.py':['app/routers/connections.py','app/routers/listings.py'],
 'tests/test_listings.py':['app/routers/listings.py','app/core/notification_service.py'],
 'tests/test_notifications.py':['app/routers/notifications.py','app/core/notification_service.py']
};
for(const [test,prods]of Object.entries(tests))for(const prod of prods)edge('file:'+prod,'file:'+test,'tested_by');
const dedup=[...new Map(edges.map(e=>[e.source+'|'+e.target+'|'+e.type,e])).values()];
const importExpected=Object.values(input.batchImportData).reduce((sum,v)=>sum+v.length,0);
if(dedup.filter(e=>e.type==='imports').length!==importExpected)throw Error('Import edge count differs');
const count=Math.ceil(Math.max(nodes.length/60,dedup.length/120));
const sorted=input.batchFiles.map(f=>f.path).sort();
const groupSize=Math.ceil(sorted.length/count);
for(let i=0;i<count;i++){
 const pset=new Set(sorted.slice(i*groupSize,(i+1)*groupSize));
 const partNodes=nodes.filter(n=>pset.has(n.filePath));const ids=new Set(partNodes.map(n=>n.id));
 const partEdges=dedup.filter(e=>ids.has(e.source));
 const name=count===1?'.ua/intermediate/batch-1.json':'.ua/intermediate/batch-1-part-'+(i+1)+'.json';
 fs.writeFileSync(name,JSON.stringify({nodes:partNodes,edges:partEdges},null,2));
 console.log(name,partNodes.length,'nodes',partEdges.length,'edges');
}
// tested_by edges originating outside this batch must be kept in an extra source owner's partition.
const externalEdges=dedup.filter(e=>!allIds.has(e.source));
if(externalEdges.length){
 const first=count===1?'.ua/intermediate/batch-1.json':'.ua/intermediate/batch-1-part-1.json';
 const frag=JSON.parse(fs.readFileSync(first,'utf8'));frag.edges.push(...externalEdges);fs.writeFileSync(first,JSON.stringify(frag,null,2));
}
const inventory=new Set(JSON.parse(fs.readFileSync('.ua/intermediate/scan-result.json','utf8')).files.map(f=>'file:'+f.path));
const neighbors=new Set(Object.values(input.neighborMap).flatMap(v=>v.flatMap(n=>n.symbols.flatMap(s=>['function:'+n.path+':'+s,'class:'+n.path+':'+s]))));
for(const e of dedup)for(const id of [e.source,e.target])if(!allIds.has(id)&&!inventory.has(id)&&!neighbors.has(id))throw Error('Unknown edge endpoint '+id);
console.log(JSON.stringify({nodes:nodes.length,edges:dedup.length,imports:importExpected,parts:count,skipped:extracted.filesSkipped,externalTestEdges:externalEdges.length}));
