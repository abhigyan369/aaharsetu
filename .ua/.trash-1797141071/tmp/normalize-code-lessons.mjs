import fs from 'node:fs';
const dir='.ua/intermediate';
const graph=JSON.parse(fs.readFileSync(`${dir}/assembled-graph.json`,'utf8'));
const tour=JSON.parse(fs.readFileSync(`${dir}/tour.normalized.json`,'utf8'));
const orders=new Set(tour.map(s=>s.order));
const fileNodes=new Map();
for(const n of graph.nodes){
 if(n.filePath&&!['function','class','module','concept'].includes(n.type)&&!fileNodes.has(n.filePath))fileNodes.set(n.filePath,n);
}
const files={};const warnings=[];
const shards=fs.readdirSync(dir).filter(p=>/^code-lessons\.detailed\.\d+\.json$/.test(p)||p==='code-lessons.json').sort();
for(const path of shards){
 const raw=JSON.parse(fs.readFileSync(`${dir}/${path}`,'utf8'));
 for(const [file,item] of Object.entries(raw.files||raw)){
  if(!fileNodes.has(file))continue;
  if(files[file]){warnings.push(`Duplicate lesson ${file}`);continue;}
  let previousEnd=0;
  const sections=(item.sections||[]).filter(s=>{
   const r=s.lineRange;
   if(!Array.isArray(r)||r.length!==2||!r.every(Number.isInteger)||r[0]<1||r[0]>r[1]||r[0]<=previousEnd){warnings.push(`Invalid lesson range ${file}`);return false;}
   previousEnd=r[1];return true;
  }).slice(0,10).map(s=>{
   if(!orders.has(s.tourOrder))delete s.tourOrder;
   return s;
  });
  files[file]={overview:item.overview||fileNodes.get(file).summary,sections};
 }
}
const expected=new Set(tour.flatMap(s=>s.nodeIds).map(id=>graph.nodes.find(n=>n.id===id)?.filePath).filter(Boolean));
for(const file of expected){
 if(!files[file]||!files[file].sections.length)throw new Error(`Missing detailed lesson for tour file ${file}`);
 const maxLine=fs.readFileSync(file,'utf8').split('\n').length;
 if(files[file].sections.some(s=>s.lineRange[1]>maxLine))throw new Error(`Lesson beyond file length ${file}`);
}
const detailed=Object.values(files).filter(f=>f.sections.length>0).length;
for(const [p,n] of fileNodes)if(!files[p])files[p]={overview:n.summary,sections:[]};
const result={version:1,generatedAt:new Date().toISOString(),files};
fs.writeFileSync(`${dir}/code-lessons.normalized.json`,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({detailed,overviewOnly:Object.keys(files).length-detailed,warnings},null,2));
