import json, math
from pathlib import Path
root=Path.cwd(); ua=root/'.ua'; batches=json.load(open(ua/'intermediate/batches.json'))['batches']
# Semantic descriptions authored after inspecting source and bundled extraction.
summaries={
'.dockerignore':'Controls the Docker build context by excluding Git metadata, local secrets, Python environments, caches, and documentation.',
'Dockerfile':'Builds the React frontend and Python virtual environment in separate stages, then assembles a non-root FastAPI runtime that runs the startup script.',
'docker-compose.yml':'Starts PostgreSQL 16 with a persistent volume and health check, then builds the application and runs migrations before a reload-enabled Uvicorn server.',
'.github/workflows/tests.yml':'Defines CI tests on pushes and pull requests and a Render deploy-hook job after successful main/master pushes. The unquoted SQLite URL causes the bundled YAML parser to fall back to regex extraction.',
'.env.example':'Documents environment variable names and example values for application settings, PostgreSQL, JWT signing, SMTP email, and Cloudinary. It is a configuration template rather than the local secrets file.',
'DEPLOYMENT.md':'Explains Render Blueprint/manual deployment, environment configuration, admin seeding, and the built React/FastAPI/PostgreSQL deployment architecture.',
'INTERVIEW_QUESTIONS.md':'Provides architecture explanations, engineering tradeoffs, limitations, interview questions, and mock answers. Some descriptions and counts reflect earlier project versions.',
'README.md':'Introduces the food redistribution project, setup, backend structure, Docker, deployment, and academic testing deliverables. Several frontend and authentication descriptions predate the current implementation.',
'alembic.ini':'Configures Alembic migration locations, generated revision filenames, and logging. Database connection details are supplied by the migration environment and application settings.',
'pyproject.toml':'Declares Python 3.12 and the backend runtime/testing dependencies, including FastAPI, SQLAlchemy, Alembic, JWT utilities, SMTP, image upload, and async database drivers.',
'pytest.ini':'Enables automatic asyncio test mode, configures test discovery and project imports, and selects verbose short-traceback output with selected warning filters.',
'render.yaml':'Declares a Docker web service and PostgreSQL database for Render, wiring database credentials, a generated signing key, production flags, and the health-check path.',
'requirements.txt':'Lists the pip-installable backend, database, authentication, upload, email, scheduling, and test dependencies used by Docker and CI.',
'app/templates/base.html':'Provides the legacy Jinja layout, navigation, shared styles, template blocks, and a helper exposing the server-provided access token to JavaScript API requests.',
'app/templates/browse.html':'Renders legacy food browsing with filters and listing cards, with JavaScript posting receiver claims to the listings API.',
'app/templates/index.html':'Renders the legacy landing page with donor/receiver signup calls to action and an explanation of food redistribution.',
'app/templates/listing_detail.html':'Renders a legacy listing detail page with role/status-dependent actions for claiming, editing, cancelling, and completing pickup through API requests.',
'app/templates/notifications.html':'Displays a user notification inbox and read-state actions using the shared legacy layout.',
'docs/stqa/BLACK_BOX_TEST_DESIGN.md':'Specifies verification checklists, login test cases, equivalence partitions, boundary values, claim decision tables, and listing lifecycle scenarios for academic testing labs.',
'docs/stqa/DEFECT_REPORTING_AND_METRICS.md':'Documents a defect lifecycle, example defect reports, top-down integration testing, and quality/productivity formulas. Historical defect examples are not proof of current open defects.',
'docs/stqa/FINAL_TEST_SUMMARY_REPORT.md':'Records an academic testing evaluation, module results, defect summaries, metrics, and sign-off recommendations. Recorded counts are historical rather than a live test run.',
'docs/stqa/IEEE_829_TEST_PLAN.md':'Defines the academic IEEE 829 test plan: scope, risks, strategy, pass/fail criteria, deliverables, schedule, environment, and responsibilities.',
'docs/stqa/PRESENTATION_AND_VIVA_GUIDE.md':'Offers a 12-slide presentation script, lab demonstrations, syllabus mapping, and viva answers for explaining testing and the application architecture.',
'docs/stqa/WHITE_BOX_AND_COVERAGE_ANALYSIS.md':'Explains control-flow graphs, cyclomatic complexity, grade-calculation and Haversine examples, and coverage concepts. Coverage claims should be checked against actual instrumentation.',
'.python-version':'Selects Python 3.12 for tools that honor a project Python version file.',
'app/__init__.py':'Marks the app directory as the backend Python package.',
'app/core/__init__.py':'Marks the shared core utilities directory as a Python package.',
'app/db/__init__.py':'Marks the database infrastructure directory as a Python package.',
'app/static/css/main.css':'Defines the legacy server-rendered interface design tokens, typography, navigation, layout, forms, cards, buttons, badges, and responsive presentation.',
'app/templates/admin/dashboard.html':'Renders server-provided admin analytics and creates Chart.js food-type and time-series charts from JSON embedded by Jinja.',
'app/templates/auth/login.html':'Renders the legacy login form for the server-side login/cookie flow with status feedback.',
'app/templates/auth/signup.html':'Renders donor/receiver registration and submits validated JSON to the authentication API before guiding the user to login.',
'app/templates/donor/dashboard.html':'Renders a donor listing dashboard and a multipart creation form that can submit food details and an optional image.',
'app/templates/errors/404.html':'Provides a standalone legacy page for a missing resource.',
'frontend/index.html':'Provides the AaharSetu browser document and React mounting container, loading the frontend entry module.',
'frontend/package.json':'Declares React/Vite development and build scripts plus router, icon, map, and chart dependencies for the AaharSetu frontend.',
'frontend/src/components/Chat/UnifiedChatWidget.css':'Styles the floating chat launcher, conversation panel, message timeline, and channel controls.',
'frontend/src/components/Connections/ConnectionsModal.css':'Styles the connections modal, peer cards, pending/accepted tabs, and accept/decline/chat actions.',
'frontend/src/components/Footer.css':'Styles the React footer layout, links, and responsive presentation.',
'frontend/src/components/Navbar.css':'Styles the React navigation bar and its responsive interface.',
'frontend/src/index.css':'Defines global React design tokens, layout utilities, cards, buttons, form controls, status badges, alerts, and tables.',
'frontend/vite.config.js':'Enables React development on port 5173 and proxies HTTP/WebSocket /api requests to FastAPI on port 8000 while stripping the /api prefix.',
'main.py':'Contains a placeholder console greeting. The actual web application entry point is app.main:app.',
'migrations/README':'Empty migration-directory placeholder; migration behavior is defined by env.py and the revision scripts.',
'migrations/script.py.mako':'Templates the metadata, imports, upgrade, and downgrade functions for newly generated Alembic revision files.',
'migrations/versions/bdacd13bdd41_create_users_food_listings_claims_.py':'Introduces users, food listings, claims, and notifications with enum types, indexes, relationships, and reversible schema operations.',
'migrations/versions/c7e3f89012ab_add_chat_messages_table.py':'Adds persistent chat messages, sender references, channel identifiers, timestamps, and indexes after the initial application schema.',
'migrations/versions/d8e9012345ab_add_connections_table.py':'Adds donor/receiver connections with request status and requester tracking after the chat migration.',
'migrations/versions/e8a9012345ef_add_location_to_users_table.py':'Adds optional latitude, longitude, and address fields to user profiles, with reversible column operations.',
'scripts/__init__.py':'Marks operational scripts as a package so commands such as python -m scripts.seed_admin can run.',
'scripts/start.sh':'Waits for database readiness, applies Alembic migrations, optionally seeds an admin from environment values, and starts Uvicorn using the platform PORT.',
'scripts/stqa_labs/ieee829_test_plan.md':'Contains an academic IEEE 829 master test plan covering the food redistribution system and testing lab deliverables.',
'scripts/stqa_labs/lab1_fault_error_failure.py':'Demonstrates intentionally faulty division versus a corrected implementation and prints Basic COCOMO effort/timeline estimates for Waterfall and Agile examples.',
'scripts/stqa_labs/lab5_6_metrics_calculator.py':'Prints defect density, testing productivity, pass percentage, and other metrics for fixed syllabus and project sample datasets. It does not measure the repository automatically.',
'scripts/stqa_labs/lab8_whitebox_cyclomatic.py':'Demonstrates grade branches and a separate Haversine implementation with sample basis-path checks. Printed coverage claims are illustrative rather than instrumented coverage.',
'tests/test_health.py':'Exercises the health endpoint through the isolated API client and checks the reported application/database status.'}
fsumm={
'main':'Prints the project placeholder greeting; it does not start FastAPI.',
'faulty_divide':'Intentionally uses floor division without zero protection to demonstrate dormant faults, precision failures, and exceptions.',
'correct_divide':'Rejects a zero denominator and returns ordinary floating-point division as the corrected reference.',
'run_divide_demonstration':'Runs sample divisions and prints expected versus faulty results to distinguish a fault from an observed failure.',
'run_estimation_model':'Calculates Basic COCOMO effort, duration, and staffing from an example KLOC value, then prints sequential and sprint timelines.',
'compute_metrics':'Calculates and prints quality/productivity indicators from supplied size, defect, effort, and test counts; its project inputs are fixed examples.',
'calculate_grade':'Maps a mark to an invalid result or grade using explicit thresholds for white-box branch analysis.',
'project_haversine_distance':'Demonstrates a Haversine calculation with coordinate validation, floating-point clamping, and a maximum-radius cap separate from the application utility.',
'向':'',
' test':'',
'test_white_box_haversine':'Executes illustrative invalid-coordinate, identical-point, antipodal, and radius-cap examples against the lab distance implementation.',
'test_health_check_returns_200_ok':'Calls /health through the isolated test client and checks its success and database connectivity response.'}
filetags={
'code':['source-code','python'], 'config':['configuration','build-system'], 'docs':['documentation','learning'], 'infra':['infrastructure','deployment'], 'script':['startup','deployment'], 'markup':['interface','presentation']}
def typ(f):
 c=f['fileCategory'];p=f['path']
 if c=='config':return 'config'
 if c=='docs':return 'document'
 if c=='infra':return 'pipeline' if p.startswith('.github/') else 'service'
 return 'file'
def edge(s,t,k,w):return dict(source=s,target=t,type=k,direction='forward',weight=w)
for b in batches:
 i=b['batchIndex']
 if i<5:continue
 ext=json.load(open(ua/f'tmp/ua-file-extract-results-{i}.json'))
 extracted={f['path']:f for f in ext['results']}; nodes=[];edges=[]
 for f in b['files']:
  p=f['path']; t=typ(f); nid=f'{t}:{p}'; ex=extracted.get(p,{})
  # Read files the bundled parser could not parse. Never fabricate structure.
  if p not in extracted:(root/p).read_text()
  tags=list(filetags[f['fileCategory']])
  if p.startswith('migrations/'):tags=['migration','database','alembic']
  if p.startswith('tests/'):tags=['test','health','api-handler']
  if p.startswith('app/templates/'):tags=['template','jinja2','interface']
  if p.endswith('.css'):tags=['stylesheet','design-tokens','interface']
  if p.startswith('scripts/stqa'):tags=['learning','testing','academic']
  complexity='complex' if ex.get('nonEmptyLines',f['sizeLines'])>200 else ('moderate' if f['sizeLines']>=50 else 'simple')
  nodes.append(dict(id=nid,type=t,name=Path(p).name,filePath=p,summary=summaries[p],tags=tags,complexity=complexity))
  exported={x['name'] for x in ex.get('exports',[])}
  for fn in ex.get('functions',[]):
   if fn['endLine']-fn['startLine']+1<10 and fn['name'] not in exported:continue
   fid=f"function:{p}:{fn['name']}"
   summary=fsumm.get(fn['name'])
   if fn['name'] in ('upgrade','downgrade'):
    summary=('Applies' if fn['name']=='upgrade' else 'Reverses')+' this Alembic revision: '+summaries[p]
   assert summary,(p,fn['name'])
   nodes.append(dict(id=fid,type='function',name=fn['name'],filePath=p,lineRange=[fn['startLine'],fn['endLine']],summary=summary,tags=tags,complexity='complex' if fn['endLine']-fn['startLine']>150 else 'moderate' if fn['endLine']-fn['startLine']>40 else 'simple'))
   edges.append(edge(nid,fid,'contains',1))
   if fn['name'] in exported:edges.append(edge(nid,fid,'exports',.8))
  for svc in ex.get('services',[]):
   sid=f"service:{p}:{svc['name']}"
   detail={
    'frontend-builder':'Compiles the React frontend with Node and copies its built assets into the runtime image.',
    'py-builder':'Creates and installs the Python virtual environment that is copied into the runtime image.',
    'runner':'Runs the built frontend and Python backend as appuser through the database/migration startup script.'}.get(svc['name'], 'Defines a container stage for the application build.')
   nodes.append(dict(id=sid,type='service',name=svc['name'],filePath=p,lineRange=[svc['startLine'],min(svc['endLine'],f['sizeLines'])],summary=detail,tags=['containerization','deployment','build-stage'],complexity='simple'))
   edges.append(edge(nid,sid,'contains',1))
  for target in b['batchImportData'].get(p,[]):edges.append(edge(nid,'file:'+target,'imports',.7))
 # Targeted semantic relationships backed by source/config and verified paths.
 relationships={
 5:[('service:Dockerfile','file:app/main.py','deploys',.7),('service:Dockerfile','file:frontend/src/main.jsx','deploys',.7),('service:Dockerfile','file:scripts/start.sh','depends_on',.6),('service:docker-compose.yml','service:Dockerfile','depends_on',.6),('service:docker-compose.yml','file:app/db/database.py','configures',.6)],
 6:[('pipeline:.github/workflows/tests.yml','file:tests/conftest.py','triggers',.6),('pipeline:.github/workflows/tests.yml','service:Dockerfile','triggers',.6)],
 7:[('config:.env.example','file:app/core/config.py','configures',.6),('config:pyproject.toml','file:app/main.py','configures',.6),('config:pytest.ini','file:tests/conftest.py','configures',.6),('config:alembic.ini','file:migrations/env.py','configures',.6),('config:render.yaml','service:Dockerfile','configures',.6),('document:README.md','file:app/main.py','documents',.5),('document:INTERVIEW_QUESTIONS.md','file:app/routers/listings.py','documents',.5),('document:DEPLOYMENT.md','service:Dockerfile','documents',.5)],
 8:[('file:app/templates/'+p,'file:app/templates/base.html','depends_on',.6) for p in ['browse.html','index.html','listing_detail.html','notifications.html']]+[('file:app/templates/browse.html','file:app/routers/listings.py','depends_on',.6),('file:app/templates/listing_detail.html','file:app/routers/listings.py','depends_on',.6),('file:app/templates/notifications.html','file:app/routers/notifications.py','depends_on',.6)],
 9:[('document:docs/stqa/'+p,'file:'+t,'documents',.5) for p,t in [('BLACK_BOX_TEST_DESIGN.md','tests/test_edge_cases.py'),('DEFECT_REPORTING_AND_METRICS.md','tests/conftest.py'),('FINAL_TEST_SUMMARY_REPORT.md','tests/test_listings.py'),('IEEE_829_TEST_PLAN.md','tests/conftest.py'),('PRESENTATION_AND_VIVA_GUIDE.md','app/main.py'),('WHITE_BOX_AND_COVERAGE_ANALYSIS.md','app/core/utils.py')]],
 10:[('config:frontend/package.json','file:frontend/src/main.jsx','configures',.6),('file:frontend/index.html','file:frontend/src/main.jsx','depends_on',.6),('file:frontend/vite.config.js','file:app/main.py','routes',.6)]+[('file:migrations/versions/'+p,'file:app/models/'+t,'migrates',.7) for p,t in [('bdacd13bdd41_create_users_food_listings_claims_.py','user.py'),('bdacd13bdd41_create_users_food_listings_claims_.py','food_listing.py'),('bdacd13bdd41_create_users_food_listings_claims_.py','claim.py'),('bdacd13bdd41_create_users_food_listings_claims_.py','notification.py'),('c7e3f89012ab_add_chat_messages_table.py','chat_message.py'),('d8e9012345ab_add_connections_table.py','connection.py'),('e8a9012345ef_add_location_to_users_table.py','user.py')]]+ [('file:app/templates/'+p,'file:app/templates/base.html','depends_on',.6) for p in ['admin/dashboard.html','auth/login.html','auth/signup.html','donor/dashboard.html']],
 11:[('file:scripts/start.sh','file:migrations/env.py','depends_on',.6),('file:scripts/start.sh','file:scripts/seed_admin.py','depends_on',.6),('file:scripts/start.sh','file:app/main.py','deploys',.7),('document:scripts/stqa_labs/ieee829_test_plan.md','file:tests/conftest.py','documents',.5),('file:app/main.py','file:tests/test_health.py','tested_by',.5)]}
 edges += [edge(*r) for r in relationships.get(i,[])]
 assert len({n['id'] for n in nodes})==len(nodes)
 parts=math.ceil(max(len(nodes)/60,len(edges)/120))
 if parts<=1:
  (ua/f'intermediate/batch-{i}.json').write_text(json.dumps(dict(nodes=nodes,edges=edges),indent=2))
 else:
  paths=sorted(f['path'] for f in b['files']); chunk=math.ceil(len(paths)/parts)
  for k,start in enumerate(range(0,len(paths),chunk),1):
   group=set(paths[start:start+chunk]); ns=[n for n in nodes if n['filePath'] in group]; ids={n['id'] for n in ns}
   (ua/f'intermediate/batch-{i}-part-{k}.json').write_text(json.dumps(dict(nodes=ns,edges=[e for e in edges if e['source'] in ids]),indent=2))
 print(i,len(nodes),'nodes',len(edges),'edges',len(ext['filesSkipped']),'files without structural parser; source read for file nodes')
