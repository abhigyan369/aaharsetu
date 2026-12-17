import json,sys,math
from pathlib import Path
from collections import defaultdict,deque
try:
 g=json.loads(Path(sys.argv[1]).read_text()); nodes=g['nodes']; ids={n['id'] for n in nodes}; index={n['id']:n for n in nodes}
 edges=[e for e in g['edges'] if e['source'] in ids and e['target'] in ids]
 incoming={i:set() for i in ids}; outgoing={i:set() for i in ids}
 for e in edges:incoming[e['target']].add(e['source']);outgoing[e['source']].add(e['target'])
 fanin=sorted([{'id':i,'name':index[i]['name'],'fanIn':len(incoming[i])} for i in ids],key=lambda n:(-n['fanIn'],n['id']))
 fanout=sorted([{'id':i,'name':index[i]['name'],'fanOut':len(outgoing[i])} for i in ids],key=lambda n:(-n['fanOut'],n['id']))
 highout={n['id'] for n in fanout[:math.ceil(len(nodes)*.1)]}; lowin={n['id'] for n in sorted(fanin,key=lambda n:(n['fanIn'],n['id']))[:math.ceil(len(nodes)*.25)]}
 entrynames={'index.ts','index.js','main.ts','main.js','app.ts','app.js','server.ts','server.js','mod.rs','main.go','main.py','main.rs','manage.py','app.py','wsgi.py','asgi.py','run.py','__main__.py','Application.java','Main.java','Program.cs','config.ru','index.php','App.swift','Application.kt','main.cpp','main.c'}
 candidates=[]
 for n in nodes:
  p=Path(n.get('filePath',''));score=0
  if n['type']=='document':score=5 if str(p)=='README.md' else 2 if len(p.parts)==1 and p.suffix=='.md' else 0
  elif n['type']=='file':
   score+=3 if p.name in entrynames else 0
   score+=1 if len(p.parts)<=2 else 0
   score+=1 if n['id'] in highout else 0
   score+=1 if n['id'] in lowin else 0
  if score:candidates.append({'id':n['id'],'name':n['name'],'score':score,'summary':n['summary']})
 candidates.sort(key=lambda n:(-n['score'],-len(outgoing[n['id']]),n['id']))
 start=next((n['id'] for n in candidates if index[n['id']]['type']=='file'),None)
 deps={i:set() for i in ids}
 for e in edges:
  if e['type'] in {'imports','calls'}:deps[e['source']].add(e['target'])
 depth={};order=[]
 if start:
  depth[start]=0;q=deque([start])
  while q:
   i=q.popleft();order.append(i)
   for target in sorted(deps[i]):
    if target not in depth:depth[target]=depth[i]+1;q.append(target)
 bydepth=defaultdict(list)
 for i in order:bydepth[str(depth[i])].append(i)
 noncode={'documentation':[],'infrastructure':[],'data':[],'config':[]}
 for n in nodes:
  cat='documentation' if n['type']=='document' else 'infrastructure' if n['type'] in {'service','pipeline','resource'} else 'data' if n['type'] in {'table','schema','endpoint'} else 'config' if n['type']=='config' else None
  if cat:noncode[cat].append({k:n[k] for k in ['id','name','type','summary']})
 undirected={i:set() for i in ids}
 for e in edges:undirected[e['source']].add(e['target']);undirected[e['target']].add(e['source'])
 raw=[]
 for a in sorted(ids):
  for b in sorted(deps[a]):
   if a>=b or a not in deps[b]:continue
   cluster={a,b}
   while len(cluster)<5:
    candidates2=[(len(undirected[c]&cluster),c) for c in ids-cluster if len(undirected[c]&cluster)>=2]
    if not candidates2:break
    candidates2.sort(key=lambda x:(-x[0],x[1]));cluster.add(candidates2[0][1])
   raw.append({'nodes':sorted(cluster),'edgeCount':sum(e['source'] in cluster and e['target'] in cluster for e in edges)})
 unique={tuple(c['nodes']):c for c in raw};clusters=sorted(unique.values(),key=lambda c:(-c['edgeCount'],c['nodes']))[:10]
 layers=[{k:l[k] for k in ['id','name','description']} for l in g['layers']]
 result={'scriptCompleted':True,'entryPointCandidates':candidates[:5],'fanInRanking':fanin[:20],'fanOutRanking':fanout[:20],'bfsTraversal':{'startNode':start,'order':order,'depthMap':depth,'byDepth':dict(bydepth)},'nonCodeFiles':noncode,'clusters':clusters,'layers':{'count':len(layers),'list':layers},'nodeSummaryIndex':{n['id']:{k:n[k] for k in ['summary','type','name']} for n in nodes},'totalNodes':len(nodes),'totalEdges':len(edges)}
 Path(sys.argv[2]).write_text(json.dumps(result,indent=2)+'\n')
 print(json.dumps({k:result[k] for k in ['entryPointCandidates','fanInRanking','fanOutRanking','clusters','layers']},indent=2))
except Exception as exc:
 print(str(exc),file=sys.stderr);sys.exit(1)
