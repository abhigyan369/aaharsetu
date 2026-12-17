import fs from 'node:fs';
const layers=JSON.parse(fs.readFileSync('.ua/intermediate/layers.json','utf8'));
const specs={
'layer:react':[
 ['Application shell',['file:frontend/index.html','file:frontend/src/App.jsx','file:frontend/src/main.jsx','file:frontend/src/index.css','file:frontend/src/components/Navbar.jsx','file:frontend/src/components/Navbar.css','file:frontend/src/components/Footer.jsx','file:frontend/src/components/Footer.css']],
 ['Authentication and requests',['file:frontend/src/context/AuthContext.jsx','file:frontend/src/services/api.js','file:frontend/src/components/ProtectedRoute.jsx','file:frontend/src/pages/LoginPage.jsx','file:frontend/src/pages/SignupPage.jsx']],
 ['Donation discovery',['file:frontend/src/pages/BrowsePage.jsx','file:frontend/src/components/DonationMapView.jsx','file:frontend/src/components/LocationPickerModal.jsx']],
 ['Donation handoff',['file:frontend/src/pages/CreateListingPage.jsx','file:frontend/src/pages/ListingDetailPage.jsx']],
 ['Activity dashboards',['file:frontend/src/pages/DonorDashboardPage.jsx','file:frontend/src/pages/AdminDashboardPage.jsx']],
 ['Chat and connections',['file:frontend/src/components/Chat/UnifiedChatWidget.jsx','file:frontend/src/components/Chat/UnifiedChatWidget.css','file:frontend/src/components/Connections/ConnectionsModal.jsx','file:frontend/src/components/Connections/ConnectionsModal.css']],
 ['Public introduction',['file:frontend/src/pages/HomePage.jsx','file:frontend/src/components/FaqSection.jsx']]
],
'layer:api':[
 ['Application wiring',['file:app/__init__.py','file:app/main.py','file:app/routers/__init__.py','file:main.py']],
 ['Donation coordination',['file:app/routers/listings.py','file:app/routers/connections.py']],
 ['Messaging and alerts',['file:app/routers/chat.py','file:app/routers/notifications.py']],
 ['Accounts and analytics',['file:app/routers/auth.py','file:app/routers/admin.py']]
],
'layer:shared':[
 ['Identity and permissions',['file:app/core/security.py','file:app/core/dependencies.py']],
 ['Notification delivery',['file:app/core/email_service.py','file:app/core/notification_service.py','file:app/core/scheduler.py']],
 ['Settings and utilities',['file:app/core/__init__.py','file:app/core/config.py','file:app/core/cloudinary_service.py','file:app/core/utils.py']]
],
'layer:persistence':[
 ['Database wiring',['file:app/db/__init__.py','file:app/db/base.py','file:app/db/database.py','file:app/models/__init__.py']],
 ['Donation records',['file:app/models/user.py','file:app/models/food_listing.py','file:app/models/claim.py']],
 ['Collaboration records',['file:app/models/chat_message.py','file:app/models/connection.py','file:app/models/notification.py']],
 ['Migration machinery',['config:alembic.ini','file:migrations/env.py','file:migrations/README','file:migrations/script.py.mako']],
 ['Schema evolution',['file:migrations/versions/bdacd13bdd41_create_users_food_listings_claims_.py','file:migrations/versions/c7e3f89012ab_add_chat_messages_table.py','file:migrations/versions/d8e9012345ab_add_connections_table.py','file:migrations/versions/e8a9012345ef_add_location_to_users_table.py']]
],
'layer:contracts':[
 ['Identity contracts',['file:app/schemas/user.py','file:app/schemas/token.py']],
 ['Donation contracts',['file:app/schemas/food_listing.py','file:app/schemas/claim.py']],
 ['Communication contracts',['file:app/schemas/chat.py','file:app/schemas/connection.py','file:app/schemas/notification.py','file:app/schemas/__init__.py']]
],
'layer:legacy-ui':[
 ['Page assembly',['file:app/routers/pages.py','file:app/static/css/main.css','file:app/templates/base.html','file:app/templates/index.html']],
 ['Account forms',['file:app/templates/auth/login.html','file:app/templates/auth/signup.html']],
 ['Donation screens',['file:app/templates/browse.html','file:app/templates/listing_detail.html','file:app/templates/donor/dashboard.html']],
 ['Status and administration',['file:app/templates/admin/dashboard.html','file:app/templates/notifications.html','file:app/templates/errors/404.html']]
],
'layer:tests':[
 ['Test infrastructure',['config:pytest.ini','file:tests/conftest.py','file:tests/test_health.py']],
 ['Donation workflow checks',['file:tests/test_listings.py','file:tests/test_connections.py','file:tests/test_edge_cases.py']],
 ['Account and communication checks',['file:tests/test_admin.py','file:tests/test_auth.py','file:tests/test_chat.py','file:tests/test_notifications.py']],
 ['Quality exercises',['file:scripts/stqa_labs/lab1_fault_error_failure.py','file:scripts/stqa_labs/lab5_6_metrics_calculator.py','file:scripts/stqa_labs/lab8_whitebox_cyclomatic.py']]
],
'layer:documentation':[
 ['Project orientation',['document:README.md','document:DEPLOYMENT.md','document:INTERVIEW_QUESTIONS.md']],
 ['Test planning',['document:docs/stqa/IEEE_829_TEST_PLAN.md','document:scripts/stqa_labs/ieee829_test_plan.md','document:docs/stqa/BLACK_BOX_TEST_DESIGN.md','document:docs/stqa/WHITE_BOX_AND_COVERAGE_ANALYSIS.md']],
 ['Evaluation and presentation',['document:docs/stqa/DEFECT_REPORTING_AND_METRICS.md','document:docs/stqa/FINAL_TEST_SUMMARY_REPORT.md','document:docs/stqa/PRESENTATION_AND_VIVA_GUIDE.md']]
],
'layer:infrastructure':[
 ['Backend dependencies',['config:pyproject.toml','document:requirements.txt','file:.python-version']],
 ['Frontend tooling',['config:frontend/package.json','file:frontend/vite.config.js']],
 ['Container packaging',['service:.dockerignore','service:Dockerfile','service:Dockerfile:frontend-builder','service:Dockerfile:py-builder','service:Dockerfile:runner','service:docker-compose.yml']],
 ['Runtime bootstrap',['config:.env.example','file:scripts/__init__.py','file:scripts/start.sh','file:scripts/seed_admin.py']],
 ['Hosted delivery',['pipeline:.github/workflows/tests.yml','config:render.yaml']]
]
};
const out=layers.map(layer=>{
 const labels=layer.nodeIds.length<8?[]:(specs[layer.id]??[]).map(([name,nodeIds])=>({name,nodeIds}));
 const allowed=new Set(layer.nodeIds),seen=new Set();
 for(const label of labels){if(label.nodeIds.length<2||label.name.split(' ').length>4||/cluster|group|misc/i.test(label.name))throw Error('Invalid label '+label.name);for(const id of label.nodeIds){if(!allowed.has(id)||seen.has(id))throw Error('Invalid/duplicate node '+id);seen.add(id);}}
 if(labels.length&& (labels.length<2||labels.length>8))throw Error('Label count '+layer.id);
 return {layerId:layer.id,labels};
});
fs.writeFileSync('.ua/intermediate/container-labels.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({layers:out.length,groups:out.reduce((s,l)=>s+l.labels.length,0),coveredNodes:out.reduce((s,l)=>s+l.labels.reduce((a,g)=>a+g.nodeIds.length,0),0)}));
