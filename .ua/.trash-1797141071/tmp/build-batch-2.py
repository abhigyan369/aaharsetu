import json,math
from pathlib import Path
root=Path('/Users/abhigyankumar/food_waste_redistribution')
b=json.loads((root/'.ua/intermediate/batches.json').read_text())['batches'][1]
ex=json.loads((root/'.ua/tmp/ua-file-extract-results-2.json').read_text())
assert ex['filesAnalyzed']==20 and not ex['filesSkipped'] and not ex['filesUnreadable']
base='frontend/src/'
info={
'App.jsx':('Wires the React application shell, authentication provider, public pages, and donor/admin route guards. Keeps the global navigation, footer, and chat widget around every page.',['entry-point','routing','authentication','component']),
'components/Chat/UnifiedChatWidget.jsx':('Provides the floating community and direct-message interface, loading channel history through REST and sending live messages over an authenticated WebSocket. It lists accepted connections for direct-message selection and responds to open_private_chat browser events.',['component','websocket','chat','event-handler']),
'components/Connections/ConnectionsModal.jsx':('Displays incoming requests, accepted donor–receiver connections, and outgoing requests. Calls the connections API to accept or decline invitations and can open a conversation with a connected peer.',['component','connections','event-handler','api-client']),
'components/DonationMapView.jsx':('Displays donation and receiver markers on a Leaflet/OpenStreetMap map, fitting bounds to available coordinates. Rebuilds markers as listings or receiver location change and links donation popups to listing details.',['component','geolocation','map','visualization']),
'components/FaqSection.jsx':('Renders the landing-page FAQ with category filters, keyword search, and expandable answers. Its text is static guidance rather than backend validation or enforcement of food safety requirements.',['component','search','documentation','filtering']),
'components/Footer.jsx':('Renders the shared AaharSetu footer with navigation links and a current-year copyright label. Styling is imported from Footer.css.',['component','navigation','layout']),
'components/LocationPickerModal.jsx':('Lets users select a location with a draggable Leaflet marker, map clicks, address search, or browser geolocation. Calls OpenStreetMap Nominatim to resolve coordinates and addresses, then returns the selection through onSave.',['component','geolocation','map','event-handler']),
'components/Navbar.jsx':('Renders role-aware desktop/mobile navigation and login/logout controls. Polls connection requests every 15 seconds for a badge, opens the connection modal, and dispatches events to focus direct chats.',['component','navigation','authentication','connections']),
'components/ProtectedRoute.jsx':('Waits for auth initialization, redirects anonymous users to login while preserving the intended destination, and displays an access-denied message for the wrong role. This frontend guard complements the backend permission checks.',['component','routing','authentication','authorization']),
'context/AuthContext.jsx':('Shares the current user, access token, login/logout actions, and profile updates across the React tree. Persists the access token in localStorage and restores identity by calling auth/me; it does not implement automatic refresh-token renewal.',['authentication','context','hook','state-management']),
'main.jsx':('Mounts App into the HTML root with ReactDOM.createRoot and React.StrictMode. Imports the shared frontend stylesheet before bootstrapping the page.',['entry-point','react','bootstrap']),
'pages/AdminDashboardPage.jsx':('Loads administrator statistics and displays totals, food-type distribution, and a 30-day listing time series. Uses Chart.js doughnut and line charts and shows loading/error states around the API request.',['component','analytics','visualization','api-client']),
'pages/BrowsePage.jsx':('Fetches food listings using food-type, availability, location, and radius filters, with grid and map views. Provides GPS/map location selection, optionally saves the user location, and submits receiver claim actions; the backend enforces the required donor connection.',['component','food-listings','geolocation','filtering']),
'pages/CreateListingPage.jsx':('Collects donation details, expiry, pickup location, and an optional image, then submits multipart FormData to the listings API. Uses the donor profile as a location default and can geocode the entered address before redirecting to the donor dashboard.',['component','food-listings','file-upload','validation']),
'pages/DonorDashboardPage.jsx':('Fetches listings, filters the returned page to the signed-in donor, and displays totals and completion controls. Lets the donor update a saved pickup location and mark a claimed listing as picked up.',['component','food-listings','dashboard','event-handler']),
'pages/HomePage.jsx':('Introduces the food redistribution workflow with donor/receiver calls to action and a FAQ. Adapts its prominent navigation action to the authenticated user role.',['component','landing-page','navigation']),
'pages/ListingDetailPage.jsx':('Loads one food listing and its donor connection status, displaying food details and pickup information. Coordinates connection requests/acceptance, claim and pickup actions, and opening the donor–receiver chat channel.',['component','food-listings','connections','event-handler']),
'pages/LoginPage.jsx':('Collects email/password credentials, calls the shared auth login action, and routes the signed-in user to the requested page or the appropriate donor/admin/browse destination. Shows submission and authentication error feedback.',['component','authentication','form','routing']),
'pages/SignupPage.jsx':('Collects donor/receiver registration details through the shared authentication context. After account creation, signs the user in and redirects to the role-appropriate destination, surfacing validation errors.',['component','authentication','registration','form']),
'services/api.js':('Centralizes HTTP requests and feature endpoint wrappers for auth, listings, admin statistics, chat history, and connections. Attaches the localStorage Bearer token, handles JSON and multipart bodies, and turns FastAPI error details into readable messages.',['api-client','authentication','serialization','error-handling'])
}
funcinfo={
'App':'Builds the application routes and persistent shell, placing protected donor/admin screens inside role guards and all pages inside AuthProvider.',
'UnifiedChatWidget':'Manages selected chat channels, REST history, accepted-peer selection, WebSocket lifecycle, message sending, unread counts, and the floating chat controls.',
'ConnectionsModal':'Loads the current user’s relationships, separates incoming/outgoing/accepted records, and handles request responses or starting a peer conversation.',
'DonationMapView':'Creates and updates a Leaflet map, receiver marker, donation markers, popups, and viewport bounds from the supplied listing/location props.',
'FaqSection':'Applies category and text filters to static FAQ content and renders one expandable question at a time.',
'Footer':'Builds the shared footer and computes the displayed year at render time.',
'LocationPickerModal':'Coordinates location state, Leaflet marker/map events, browser GPS, address geocoding, and passing the selected location to the caller.',
'Navbar':'Builds responsive navigation for the active user role, polls pending connection counts, and controls connections/chat access and logout.',
'ProtectedRoute':'Returns a loading view during authentication, a login redirect for anonymous users, a role-denied view for mismatches, or the protected children.',
'AuthProvider':'Owns token/user/loading state, restores the stored session through auth/me, and exposes login, signup, logout, and profile updates through context.',
'useAuth':'Reads the authentication context and raises a clear error when a component calls the hook outside AuthProvider.',
'AdminDashboardPage':'Fetches admin statistics once and turns the returned summary/distribution/time-series fields into metric cards and Chart.js visualizations.',
'BrowsePage':'Combines listing filters and location controls with grid/map rendering, profile location updates, and claim request feedback.',
'CreateListingPage':'Maintains donation form fields, optionally resolves an address, submits multipart food details/image data, and redirects after creation.',
'DonorDashboardPage':'Filters the fetched listing page by donor identity, derives status counters, and handles pickup confirmation and default-location changes.',
'HomePage':'Renders the platform introduction, role-aware call to action, workflow explanation, and FAQ section.',
'ListingDetailPage':'Loads listing and relationship data, orchestrates connection/claim/completion actions, and dispatches a browser event to open the corresponding peer chat.',
'LoginPage':'Submits credentials through context, redirects according to role or the saved destination, and renders login error/loading feedback.',
'SignupPage':'Submits registration data, logs in the created account, and routes donors and receivers to their initial workspace.',
'apiFetch':'Builds request headers with the saved access token, preserves FormData boundaries, sends fetch requests, and parses JSON success/error responses.'
}
nodes=[];edges=[]
def edge(s,t,k,w):
 if s!=t: edges.append({'source':s,'target':t,'type':k,'direction':'forward','weight':w})
for r in ex['results']:
 p=r['path']; key=p[len(base):]; summary,tags=info[key]
 comp='complex' if r['nonEmptyLines']>200 else 'moderate' if r['nonEmptyLines']>=50 else 'simple'
 fid='file:'+p
 nodes.append({'id':fid,'type':'file','name':Path(p).name,'filePath':p,'summary':summary,'tags':tags,'complexity':comp})
 exported={e['name'] for e in r.get('exports',[])}
 for f in r.get('functions',[]):
  if f['endLine']-f['startLine']+1<10 and f['name'] not in exported:continue
  fnid='function:'+p+':'+f['name']
  flen=f['endLine']-f['startLine']+1
  nodes.append({'id':fnid,'type':'function','name':f['name'],'filePath':p,'lineRange':[f['startLine'],f['endLine']],'summary':funcinfo[f['name']],'tags':tags[:], 'complexity':'complex' if flen>200 else 'moderate' if flen>=50 else 'simple'})
  edge(fid,fnid,'contains',1.0)
  if f['name'] in exported:edge(fid,fnid,'exports',.8)
 for target in b['batchImportData'][p]:edge(fid,'file:'+target,'imports',.7)
 # Hook calls are grounded in extraction's call graph.
 for call in r.get('callGraph',[]):
  if call['callee']=='useAuth' and any(f['name']==call['caller'] for f in r.get('functions',[])):
   edge('function:'+p+':'+call['caller'],'function:'+base+'context/AuthContext.jsx:useAuth','calls',.8)
 if base+'context/AuthContext.jsx' in b['batchImportData'][p] and p!=base+'App.jsx':
  edge(fid,'file:'+base+'context/AuthContext.jsx','depends_on',.6)
# JSX composition and the root render are file-to-file relationships.
composition={
'App.jsx':['components/Chat/UnifiedChatWidget.jsx','components/Footer.jsx','components/Navbar.jsx','components/ProtectedRoute.jsx','context/AuthContext.jsx','pages/AdminDashboardPage.jsx','pages/BrowsePage.jsx','pages/CreateListingPage.jsx','pages/DonorDashboardPage.jsx','pages/HomePage.jsx','pages/ListingDetailPage.jsx','pages/LoginPage.jsx','pages/SignupPage.jsx'],
'components/Navbar.jsx':['components/Connections/ConnectionsModal.jsx'],
'main.jsx':['App.jsx'],
'pages/BrowsePage.jsx':['components/DonationMapView.jsx','components/LocationPickerModal.jsx'],
'pages/CreateListingPage.jsx':['components/LocationPickerModal.jsx'],
'pages/DonorDashboardPage.jsx':['components/LocationPickerModal.jsx'],
'pages/HomePage.jsx':['components/FaqSection.jsx']}
for p,children in composition.items():
 for child in children:
  assert base+child in b['batchImportData'][base+p]
  edge('file:'+base+p,'file:'+base+child,'contains',1.0)
# Validate exact import inventory, identity uniqueness, and cross-part references.
expected=sum(len(b['batchImportData'][f['path']]) for f in b['files'])
assert sum(e['type']=='imports' for e in edges)==expected
assert len({n['id'] for n in nodes})==len(nodes)
assert len({(e['source'],e['target'],e['type']) for e in edges})==len(edges)
nodeids={n['id'] for n in nodes}
external_files={'file:'+p for targets in b['batchImportData'].values() for p in targets}
assert all(e['source'] in nodeids and e['target'] in nodeids|external_files for e in edges)
parts=math.ceil(max(len(nodes)/60,len(edges)/120))
paths=sorted(f['path'] for f in b['files']); size=math.ceil(len(paths)/parts)
written=[]
for i in range(parts):
 chunk=set(paths[i*size:(i+1)*size]); ns=[n for n in nodes if n['filePath'] in chunk]; ids={n['id'] for n in ns}
 es=[e for e in edges if e['source'] in ids]
 out=root/f'.ua/intermediate/batch-2-part-{i+1}.json' if parts>1 else root/'.ua/intermediate/batch-2.json'
 out.write_text(json.dumps({'nodes':ns,'edges':es},indent=2,ensure_ascii=False)+'\n'); written.append(out.name)
print(json.dumps({'files':written,'nodes':len(nodes),'edges':len(edges),'imports':expected,'warnings':[]}))
