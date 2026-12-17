import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const dir = '.ua/intermediate';
const read = p => JSON.parse(fs.readFileSync(`${dir}/${p}`, 'utf8'));
const scan = read('scan-result.json');
const graph = read('assembled-graph.json');
const rawLayers=read('layers.json');
const ids=new Set(graph.nodes.map(n=>n.id));
const paths=new Map(graph.nodes.filter(n=>n.filePath && !['function','class'].includes(n.type)).map(n=>[n.filePath,n.id]));
const layers=(Array.isArray(rawLayers)?rawLayers:rawLayers.layers).map((l,i)=>({
 ...l,id:l.id||`layer:${l.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`,
 nodeIds:(l.nodeIds||l.nodes||[]).map(x=>typeof x==='string'?x:x.id).map(id=>ids.has(id)?id:paths.get(id)).filter(Boolean)
}));
let labels=[];
if (fs.existsSync(`${dir}/container-labels.json`)) labels=read('container-labels.json');
for (const l of layers){
 const entry=labels.find(e=>e.layerId===l.id);
 if(entry) l.containerLabels=entry.labels.map(label=>({...label,nodeIds:label.nodeIds.filter(id=>l.nodeIds.includes(id))})).filter(label=>label.name&&label.nodeIds.length>=2);
 delete l.nodes;
}
const full={version:'1.0.0',kind:'codebase',project:{name:scan.name,languages:scan.languages,frameworks:scan.frameworks,description:scan.description,analyzedAt:new Date().toISOString(),gitCommitHash:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()},nodes:graph.nodes,edges:graph.edges,layers,tour:read('tour.normalized.json')};
fs.writeFileSync(`${dir}/assembled-graph.json`,JSON.stringify(full,null,2)+'\n');
console.log(JSON.stringify({nodes:full.nodes.length,edges:full.edges.length,layers:layers.map(x=>({name:x.name,count:x.nodeIds.length})),tour:full.tour.length},null,2));
