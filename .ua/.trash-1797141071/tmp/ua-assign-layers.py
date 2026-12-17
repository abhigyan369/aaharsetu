import json
from pathlib import Path
ua=Path('.ua'); inp=json.load(open(ua/'tmp/ua-arch-input.json')); signals=json.load(open(ua/'tmp/ua-arch-results.json'))
assert signals['scriptCompleted']
specs=[
('react','React Application','React pages, reusable components, map and chat interfaces, authentication context, and API client implement the current user-facing experience.'),
('api','HTTP And Workflow Handlers','FastAPI application wiring and feature routers implement signup, donation discovery, connection requests, atomic claims, pickup completion, chat, notifications, and admin operations.'),
('shared','Shared Services And Authentication','Typed runtime settings, JWT/password utilities, role dependencies, image/email helpers, expiry jobs, and location utilities support the routers.'),
('persistence','Database And Migrations','SQLAlchemy tables, async sessions, and Alembic migration files persist users, donations, claims, connections, notifications, and chat history.'),
('contracts','API Data Contracts','Pydantic schemas define validated request fields, serialized responses, nested public profiles, and pagination contracts.'),
('legacy-ui','Legacy Jinja Interface','Cookie-authenticated page handlers, Jinja templates, and their stylesheet preserve the older server-rendered interface under /pages.'),
('tests','Tests And Quality Exercises','Isolated SQLite API tests, shared fixtures, pytest configuration, and academic testing/metrics scripts describe and verify expected behavior.'),
('documentation','Project And Study Guides','Project overview, deployment and interview guides, and academic test-design documents explain the system and its evaluation.'),
('infrastructure','Build And Deployment','Dependency/runtime configuration, Vite build settings, Docker stages, Compose, CI, deployment settings, and startup/admin-seeding scripts package and launch the application.'),
]
layers={key:{'id':'layer:'+key,'name':name,'description':desc,'nodeIds':[]} for key,name,desc in specs}
for n in inp['fileNodes']:
 p=n['filePath']
 if p.startswith('tests/') or p.startswith('scripts/stqa_labs/') and n['type']!='document' or p=='pytest.ini': key='tests'
 elif p.startswith('app/templates/') or p.startswith('app/static/') or p=='app/routers/pages.py': key='legacy-ui'
 elif p.startswith('app/schemas/'): key='contracts'
 elif p.startswith('app/models/') or p.startswith('app/db/') or p.startswith('migrations/') or p=='alembic.ini': key='persistence'
 elif p.startswith('app/core/'): key='shared'
 elif p.startswith('app/routers/') or p in ['app/main.py','app/__init__.py','main.py']: key='api'
 elif n['type']=='document' and p!='requirements.txt': key='documentation'
 elif p.startswith('frontend/src/') or p=='frontend/index.html': key='react'
 else: key='infrastructure'
 layers[key]['nodeIds'].append(n['id'])
out=list(layers.values()); ids=[x for l in out for x in l['nodeIds']]
assert len(ids)==len(set(ids))==signals['fileStats']['totalFileNodes']==len(inp['fileNodes'])
assert set(ids)=={n['id'] for n in inp['fileNodes']}
assert 3<=len(out)<=10 and all(l['nodeIds'] for l in out)
for l in out:l['nodeIds'].sort()
(ua/'intermediate/layers.json').write_text(json.dumps(out,indent=2)+'\n')
for l in out: print(l['name'],len(l['nodeIds']))
