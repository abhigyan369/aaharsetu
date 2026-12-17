import fs from 'node:fs/promises';
import path from 'node:path';

const dir = path.resolve('brag-output/composition');
await fs.mkdir(path.join(dir,'compositions'),{recursive:true});
const audio=JSON.parse(await fs.readFile(path.join(dir,'assets/music/audio-data.json'),'utf8'));
const rawMark=await fs.readFile(path.join(dir,'assets/ui/sprout.svg'),'utf8');
const mark=rawMark.replace(/\s(?:width|height|class|aria-hidden)="[^"]*"/g,'').replace('<svg','<svg aria-hidden="true"');
const variables=[
 {id:'brand-name',type:'string',label:'Product name',default:'AaharSetu'},
 {id:'color-ground',type:'color',label:'Forest',default:'#1B4332'},
 {id:'color-paper',type:'color',label:'Cream',default:'#F8F9F4'},
 {id:'color-ink',type:'color',label:'Ink',default:'#1B1B1B'},
 {id:'color-accent',type:'color',label:'Green',default:'#2D6A4F'},
 {id:'color-mint',type:'color',label:'Mint',default:'#52B788'},
 {id:'font-display',type:'string',label:'Display font',default:'Inter'},
 {id:'outro-copy',type:'string',label:'Closing line',default:'Donate surplus. Feed your community.'}
];
const baseCSS=`
@font-face{font-family:Inter;src:url('assets/fonts/Inter-400.woff2') format('woff2');font-weight:400;font-display:block}
@font-face{font-family:Inter;src:url('assets/fonts/Inter-700.woff2') format('woff2');font-weight:700 900;font-display:block}
*{box-sizing:border-box;margin:0;padding:0}
#root{position:absolute;inset:0;font-family:var(--font-display,Inter);color:var(--color-ink,#1B1B1B);overflow:hidden}
.stage{position:absolute;inset:0;background:var(--color-paper,#F8F9F4)}
.forest{background:var(--color-ground,#1B4332);color:var(--color-paper,#F8F9F4)}
.brand{display:flex;align-items:center;gap:18px;font-size:35px;letter-spacing:-1.4px;font-weight:700}
.brand svg{width:43px;height:43px;stroke:currentColor}
.topbrand{position:absolute;left:192px;top:102px;color:var(--color-accent,#2D6A4F)}
.forest .topbrand{color:#F8F9F4}
.kicker{font-size:28px;font-weight:700;letter-spacing:3px;color:var(--color-accent,#2D6A4F)}
.demo{position:absolute;right:155px;top:112px;font-size:28px;color:#48594F;letter-spacing:1.6px}
.headline{font-size:100px;line-height:1.04;font-weight:700;letter-spacing:-6px}
.copy{font-size:32px;line-height:1.45;color:#47584D}
.browser{position:absolute;left:760px;top:180px;width:1020px;height:758px;background:#FFF;border:2px solid #DDE4D9;border-radius:24px;box-shadow:0 22px 48px #1B43321A;overflow:hidden}
.browserbar{height:56px;background:#F1F4EE;border-bottom:2px solid #E3E8DF;display:flex;align-items:center;justify-content:space-between;padding:0 26px;font-size:28px;font-weight:700;color:#345842}
.windowdots{display:flex;gap:8px}.windowdots i{width:9px;height:9px;background:#A3B6A7;border-radius:50%}
.viewport{position:relative;width:100%;height:700px;overflow:hidden;background:#F8F9F4}
.screen{position:absolute;left:28px;top:0;width:960px;height:auto;display:block}
.cursor{position:absolute;left:0;top:0;width:48px;height:56px;z-index:8;filter:drop-shadow(0 3px 4px #0004)}
.cursor svg{width:100%;height:100%}
.stepfooter{position:absolute;left:192px;top:870px;display:flex;gap:12px;align-items:center;font-size:28px;color:#345842}
.stepfooter .line{height:2px;width:36px;background:#8AAE95}.stepfooter .active{font-weight:700}
.pill{display:inline-flex;gap:12px;align-items:center;font-size:28px;line-height:1;padding:18px 24px;border-radius:50px;background:#E3F3E7;color:#1B4332;font-weight:700}
.pill .dot{width:10px;height:10px;border-radius:50%;background:#2D6A4F}
`;
const brand=(id,extra='')=>`<div id="${id}" class="brand ${extra}">${mark}<span data-var-text="brand-name">AaharSetu</span></div>`;
const cursor=(id)=>`<div id="${id}" class="cursor" data-layout-ignore><svg viewBox="0 0 42 48"><path d="M4 3 L5 38 L15 29 L23 44 L30 40 L23 25 L37 24 Z" fill="#FFF" stroke="#1B4332" stroke-width="3" stroke-linejoin="round"/></svg></div>`;
const browser=(id,label,contents)=>`<div id="${id}" class="browser"><div class="browserbar"><div class="windowdots"><i></i><i></i><i></i></div><span>${label}</span><span style="font-size:28px;letter-spacing:1px">AAHARSETU</span></div><div class="viewport">${contents.replaceAll('class="screen"','class="screen" data-layout-allow-overflow')}</div></div>`;
function energyTweens(selector,offset,duration){
  const vals=[];
  for(let t=0;t<duration;t+=0.2){const f=audio.frames[Math.min(audio.frames.length-1,Math.floor((offset+t)*30))];const v=f?.rms??Math.max(...(f?.bands??[0]));vals.push({t:+t.toFixed(3),v:Math.min(1,v)});}
  return vals.map(({t,v})=>`tl.to('${selector}',{opacity:${(0.12+v*0.12).toFixed(4)},duration:0.2,ease:'none'},${t});`).join('\n');
}
async function scene(id,css,html,js){
 if(id==='discover'){
   html=html.replace('✓ Claimed. Ready to coordinate pickup.','✓ Claim confirmed');
   html=html.replace('<span class="active">DISCOVER</span>','<span id="discover-step-two" class="active">DISCOVER</span>').replace('<span>SHARE</span>','<span id="discover-step-three">SHARE</span>');
   html+='<div id="discover-flood" data-layout-ignore data-layout-allow-overflow data-layout-allow-occlusion></div>';
   js+="\ntl.to('#discover-step-two',{fontWeight:400,duration:.15},3.15);tl.to('#discover-step-three',{fontWeight:700,duration:.15},3.15);";
   js+="\ntl.fromTo('#discover-flood',{opacity:0,scaleX:.45,scaleY:.7},{opacity:1,scaleX:4,scaleY:24,x:-365,y:-335,duration:.42,ease:'power2.inOut'},8.30);";
 }
 await fs.writeFile(path.join(dir,`compositions/${id}.html`),`<template>\n<style>${baseCSS}\n${css}</style>\n<div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">${html}</div>\n<script>\nconst tl=gsap.timeline({paused:true});\n${js}\nwindow.__timelines['${id}']=tl;\n</script>\n</template>\n`);
}

await scene('hook',`
#hook-type{position:absolute;left:192px;top:300px;width:920px}
#hook-title{font-size:112px;line-height:1.04;letter-spacing:-6px;font-weight:700;color:#F8F9F4}
#hook-title span{display:block}#hook-second{color:#A2DEB4;margin-top:10px}
#hook-bottom{position:absolute;left:192px;top:880px;font-size:28px;letter-spacing:3px;color:#D0E7D6}
#hook-card{position:absolute;left:1225px;top:304px;width:500px;height:482px;border-radius:24px;background:#F8F9F4;color:#1B1B1B;padding:42px;box-shadow:0 25px 70px #071D1633}
#hook-state{color:#205C3C;background:#DDF2E3;border-radius:50px;padding:12px 18px;font-size:28px;font-weight:700;display:inline-block;letter-spacing:1px}
#hook-food{font-size:41px;line-height:1.2;letter-spacing:-1.5px;margin-top:29px;font-weight:700}
#hook-quantity{margin-top:24px;font-size:89px;line-height:1;font-weight:700;letter-spacing:-5px;color:#1B4332}
#hook-quantity small{font-size:29px;letter-spacing:-.6px;font-weight:400;margin-left:13px}
#hook-distance{font-size:29px;color:#2D6A4F;border-top:2px solid #DCE5D9;margin-top:30px;padding-top:22px;display:flex;align-items:center;gap:12px}
#hook-light{position:absolute;left:1060px;top:140px;width:830px;height:830px;background:radial-gradient(ellipse,#8FD3A4 0%,transparent 68%);opacity:.15}
`, `<div class="stage forest">${brand('hook-brand','topbrand')}<div id="hook-light" data-layout-ignore></div><div id="hook-type"><h1 id="hook-title"><span id="hook-first">Good food.</span><span id="hook-second">A better<br>destination.</span></h1></div><div id="hook-card"><span id="hook-state">AVAILABLE</span><div id="hook-food">Fresh rice &amp; curry</div><div id="hook-quantity">20<small>portions</small></div><div id="hook-distance"><span style="font-size:31px">↗</span> 1.2 km away</div></div><div id="hook-bottom">FOOD WASTE REDISTRIBUTION</div></div>`, `
tl.fromTo('#hook-first',{opacity:0,y:22},{opacity:1,y:0,duration:.4,ease:'power4.out'},0);
tl.fromTo('#hook-second',{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:.26,ease:'power3.out'},.28);
tl.fromTo('#hook-card',{x:130,rotation:5,opacity:0},{x:0,rotation:0,opacity:1,duration:.68,ease:'expo.out'},.38);
tl.fromTo('#hook-bottom',{opacity:0},{opacity:1,duration:.3},.8);
${energyTweens('#hook-light',0,3)}
tl.to('#hook-type',{x:-70,opacity:0,duration:.26,ease:'power3.in'},2.74);
tl.to('#hook-card',{x:-200,y:-80,scale:1.04,opacity:0,duration:.28,ease:'power3.in'},2.72);
`);

await scene('donate',`
#donate-words{position:absolute;left:192px;top:306px;width:495px}
#donate-head{margin-top:30px;color:#1B4332}
#donate-copy{margin-top:34px}#donate-info{margin-top:34px}
#donate-full{opacity:0}
#donate-pointer{left:1390px;top:480px}
#donate-complete{position:absolute;left:900px;top:852px;background:#1B4332;color:#F8F9F4;border-radius:16px;padding:20px 30px;font-size:28px;font-weight:700;box-shadow:0 8px 24px #153B3026;opacity:0;z-index:9}
`, `<div class="stage">${brand('donate-brand','topbrand')}<span class="demo">ILLUSTRATIVE DEMO</span><div id="donate-words"><p class="kicker">01 / DONATE</p><h2 id="donate-head" class="headline">List the<br>surplus.</h2><p id="donate-copy" class="copy">Add food, quantity<br>and pickup details.</p><div id="donate-info" class="pill"><span class="dot"></span>20 portions to share</div></div>${browser('donate-browser','Post a donation',`<img id="donate-blank" class="screen" src="assets/ui/donate-empty.png" alt="Actual AaharSetu donation form"><img id="donate-full" class="screen" src="assets/ui/donate-filled.png" alt="Donation form with illustrative meal and pickup details">`)}${cursor('donate-pointer')}<div id="donate-complete">✓ Listing available</div><div class="stepfooter"><span class="active">DONATE</span><span class="line"></span><span>DISCOVER</span><span class="line"></span><span>SHARE</span></div></div>`, `
tl.fromTo('#donate-browser',{x:130,opacity:0},{x:0,opacity:1,duration:.55,ease:'power4.out'},0);
tl.fromTo('#donate-words',{opacity:0},{opacity:1,duration:.3},.12);
tl.fromTo('#donate-info',{opacity:0,y:14},{opacity:1,y:0,duration:.35,ease:'power3.out'},1.3);
tl.to('#donate-full',{opacity:1,duration:.16},1.35);
tl.fromTo('#donate-pointer',{x:0,y:0,opacity:0},{x:-180,y:-50,opacity:1,duration:.65,ease:'power2.inOut'},.6);
tl.to('#donate-blank',{y:-560,duration:1.18,ease:'power2.inOut'},2.4);
tl.to('#donate-full',{y:-560,duration:1.18,ease:'power2.inOut'},2.4);
// beat-grid: form details hold; publish interaction approaches the 7.09s beat.
tl.to('#donate-pointer',{x:-60,y:370,duration:.8,ease:'power2.inOut'},3.2);
tl.to('#donate-pointer',{scale:.83,duration:.1},4.08);
tl.to('#donate-pointer',{scale:1,duration:.15,ease:'power2.out'},4.18);
tl.fromTo('#donate-complete',{opacity:0,y:12},{opacity:1,y:0,duration:.3,ease:'power4.out'},4.32);
tl.to('#donate-pointer',{opacity:0,duration:.18},4.55);
tl.to('#donate-browser',{x:-60,opacity:0,duration:.3,ease:'power3.in'},5.44);
tl.to('#donate-words',{opacity:0,duration:.2},5.5);
`);

await scene('discover',`
#discover-words,#claim-words{position:absolute;left:192px;top:306px;width:510px}
#discover-head,#claim-head{color:#1B4332;margin-top:30px}
#discover-copy{margin-top:34px}#claim-head{font-size:91px;line-height:1.08}
#claim-words{opacity:0}#claim-copy{margin-top:30px}
#discover-detail,#discover-claimed{opacity:0}
#discover-detail{width:960px}
#discover-pointer{left:1250px;top:750px}
#claim-status{position:absolute;left:1030px;top:850px;z-index:9;color:#F8F9F4;background:#1B4332;padding:20px 30px;border-radius:16px;font-size:30px;font-weight:700;opacity:0}
#discover-flood{position:absolute;left:970px;top:840px;width:720px;height:95px;border-radius:16px;background:#1B4332;z-index:20;opacity:0}
`, `<div class="stage">${brand('discover-brand','topbrand')}<span class="demo">ILLUSTRATIVE DEMO</span><div id="discover-words"><p class="kicker">02 / DISCOVER</p><h2 id="discover-head" class="headline">Find food<br>nearby.</h2><p id="discover-copy" class="copy">Browse by category.<br>Choose your radius.</p></div><div id="claim-words"><p class="kicker">03 / SHARE</p><h2 id="claim-head" class="headline">Connect.<br>Claim.<br>Pick up.</h2><p id="claim-copy" class="copy">Coordinate directly<br>with the donor.</p></div>${browser('discover-browser','Find food. Make a connection.',`<img id="discover-grid" class="screen" src="assets/ui/browse.png" alt="AaharSetu's actual food grid and distance filters"><img id="discover-detail" class="screen" src="assets/ui/detail.png" alt="AaharSetu's listing details and accepted donor connection"><img id="discover-claimed" class="screen" src="assets/ui/claimed.png" alt="AaharSetu's actual claim confirmation">`)}${cursor('discover-pointer')}<div id="claim-status">✓ Claimed. Ready to coordinate pickup.</div><div class="stepfooter"><span>DONATE</span><span class="line"></span><span class="active">DISCOVER</span><span class="line"></span><span>SHARE</span></div></div>`, `
// beat-locked: 8.74s, the nearby-food screen enters on a strong cue.
tl.fromTo('#discover-browser',{x:90,opacity:0},{x:0,opacity:1,duration:.5,ease:'power4.out'},0);
tl.fromTo('#discover-words',{opacity:0},{opacity:1,duration:.25},.08);
tl.fromTo('#discover-pointer',{x:80,y:25,opacity:0},{x:-397,y:88,opacity:1,duration:.75,ease:'power2.inOut'},1.6);
tl.to('#discover-pointer',{scale:.82,duration:.1},2.6);
tl.to('#discover-pointer',{scale:1,duration:.12},2.7);
tl.to('#discover-grid',{opacity:0,duration:.2},2.9);
tl.fromTo('#discover-detail',{opacity:0,scale:1.025},{opacity:1,scale:1,duration:.28,ease:'power3.out'},2.95);
tl.to('#discover-words',{opacity:0,duration:.16},2.95);
tl.to('#claim-words',{opacity:1,duration:.23},3.15);
tl.to('#discover-pointer',{opacity:0,duration:.2},2.95);
tl.to('#discover-detail',{y:-255,duration:.95,ease:'power2.inOut'},4.05);
tl.fromTo('#discover-pointer',{opacity:0,x:100,y:-80},{opacity:1,x:45,y:65,duration:.75,ease:'power2.inOut',immediateRender:false},5.15);
tl.to('#discover-pointer',{scale:.82,duration:.1},6.15);
tl.to('#discover-pointer',{scale:1,duration:.15},6.25);
tl.to('#discover-detail',{opacity:0,duration:.17},6.35);
tl.fromTo('#discover-claimed',{y:0,opacity:0},{y:0,opacity:1,duration:.25},6.4);
tl.to('#discover-pointer',{opacity:0,duration:.15},6.4);
tl.fromTo('#claim-status',{opacity:0,y:12},{opacity:1,y:0,duration:.35,ease:'power4.out'},6.65);
tl.to('#discover-browser',{scale:.96,opacity:0,duration:.3,ease:'power3.in'},8.43);
tl.to('#claim-words',{opacity:0,duration:.2},8.53);
`);

await scene('outro',`
#outro-mark{position:absolute;left:861px;top:178px;width:198px;height:198px;color:#A2DEB4}
#outro-mark svg{width:198px;height:198px;stroke-width:1.3}
#outro-name{position:absolute;left:192px;right:192px;top:412px;text-align:center;font-size:150px;line-height:1;letter-spacing:-8px;font-weight:700;color:#F8F9F4}
#outro-tag{position:absolute;left:192px;right:192px;top:608px;text-align:center;font-size:59px;line-height:1.18;letter-spacing:-2px;color:#DBEFE1;font-weight:400}
#outro-cta{position:absolute;left:192px;right:192px;top:841px;text-align:center;font-size:32px;color:#B7E6C6;letter-spacing:.1px}
#outro-light{position:absolute;left:600px;top:30px;width:720px;height:580px;background:radial-gradient(ellipse,#52B788 0%,transparent 66%);opacity:.13}
#outro-rule{position:absolute;left:820px;top:793px;width:280px;height:2px;background:#52B788}
`, `<div class="stage forest"><div id="outro-light" data-layout-ignore></div><div id="outro-mark">${mark}</div><h2 id="outro-name" data-var-text="brand-name">AaharSetu</h2><p id="outro-tag">Bridging surplus food<br>with community need.</p><div id="outro-rule"></div><p id="outro-cta" data-var-text="outro-copy">Donate surplus. Feed your community.</p></div>`, `
// beat-locked: 17.47s, final brand frame on a strong music cue.
tl.fromTo('#outro-mark',{scale:.78,opacity:0},{scale:1,opacity:1,duration:.6,ease:'expo.out'},0);
tl.fromTo('#outro-name',{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:.3},.1);
tl.fromTo('#outro-tag',{opacity:0},{opacity:1,duration:.3},.38);
tl.fromTo('#outro-rule',{scaleX:0},{scaleX:1,duration:.45,ease:'power3.out'},.7);
tl.fromTo('#outro-cta',{opacity:0},{opacity:1,duration:.35},.95);
${energyTweens('#outro-light',17.47,4.53)}
`);

const hosts=[['hook',0,3],['donate',3,5.74],['discover',8.74,8.73],['outro',17.47,4.53]].map(([id,start,duration])=>`<div id="${id}" class="clip" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${start}" data-duration="${duration}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`).join('\n');
await fs.writeFile(path.join(dir,'index.html'),`<!doctype html><html lang="en" data-composition-variables='${JSON.stringify(variables)}'><head><meta charset="UTF-8"><meta name="viewport" content="width=1920,height=1080"><title>AaharSetu — A better destination</title><script src="assets/vendor/gsap.min.js"></script><style>:root{--color-ground:#1B4332;--color-paper:#F8F9F4;--color-ink:#1B1B1B;--color-accent:#2D6A4F;--color-mint:#52B788;--font-display:Inter}*{box-sizing:border-box;margin:0}html,body{width:1920px;height:1080px;overflow:hidden;background:#1B4332}#root{position:relative;width:1920px;height:1080px}.clip{position:absolute;inset:0}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="22" data-width="1920" data-height="1080" data-fps="30">${hosts}
<audio id="music" class="clip" data-start="0" data-duration="22" data-track-index="10" data-volume=".32" data-fade-in=".35" data-fade-out="1.4" src="assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3"></audio>
<audio id="reveal-sound" class="clip" data-start=".38" data-duration=".18" data-track-index="11" data-volume=".5" src="assets/sfx/reveal.ogg"></audio>
<audio id="publish-sound" class="clip" data-start="7.08" data-duration=".04" data-track-index="11" data-volume=".65" src="assets/sfx/click.ogg"></audio>
<audio id="claim-sound" class="clip" data-start="14.89" data-duration=".04" data-track-index="11" data-volume=".65" src="assets/sfx/click.ogg"></audio>
<audio id="success-sound" class="clip" data-start="15.39" data-duration=".66" data-track-index="11" data-volume=".24" data-fade-out=".2" src="assets/sfx/success.ogg"></audio>
</div><script>window.__timelines=window.__timelines||{};window.__timelines.main=gsap.timeline({paused:true});</script></body></html>\n`);
await fs.writeFile(path.join(dir,'meta.json'),JSON.stringify({name:'AaharSetu — A better destination',description:'22-second launch film, original project UI, fictional demonstration data',width:1920,height:1080,fps:30,duration:22},null,2));
await fs.writeFile('brag-output/share-copy.txt',"I built AaharSetu to connect surplus food with the people who can use it. List a donation, find food nearby, and coordinate a pickup.\n\nMusic: Sascha Ende, ende.app (CC BY 4.0).\n");
await fs.writeFile('brag-output/CREDITS.txt','Music: “Happy Beats / Business Moves Vol. 12” by Sascha Ende, ende.app.\nSource: https://ende.app/en\nLicense: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/\nTrack excerpted and faded for this film.\n\nSound effects: Kenney, https://kenney.nl/ (CC0).\nSprout icon: Lucide, https://lucide.dev/ (ISC), from the project Navbar component.\nTypography: Inter (SIL Open Font License), bundled with Hyperframes.\nApp interface: original AaharSetu React frontend, captured with fictional demo fixtures.\nVideo authoring: Brag and Hyperframes 0.10.10.\n');
console.log('Built four editable scenes and local audio assets.');
