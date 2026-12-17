import puppeteer from '/Users/abhigyankumar/.npm/_npx/702923228c2ce1e6/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
import fs from 'node:fs/promises';
import path from 'node:path';

const output = path.resolve('brag-output/composition/assets/ui');
await fs.mkdir(output, {recursive: true});
const browser = await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page = await browser.newPage();
await page.setViewport({width:1200,height:1200,deviceScaleFactor:2});
let role = 'donor';
let claimed = false;
const donor = {id:9001,name:'Demo Community Kitchen',email:'kitchen@example.com',role:'donor',address:'Community Kitchen, Demo Town',latitude:28.615,longitude:77.211};
const receiver = {id:9002,name:'Demo Food Bank',email:'receiver@example.com',role:'receiver',address:'Demo Town community centre',latitude:28.6139,longitude:77.209};
const baseListing = {id:901,donor_id:9001,donor,title:'Fresh rice & curry',description:'Freshly prepared vegetarian meals, packed and ready for collection. Please coordinate pickup with the kitchen.',food_type:'cooked',quantity:20,quantity_unit:'portions',address:'Community Kitchen, Demo Town',latitude:28.615,longitude:77.211,distance_km:1.2,status:'available',created_at:'2026-12-03T09:30:00Z',expiry_time:'2026-12-03T17:30:00Z'};
const listing = () => ({...baseListing,status:claimed?'claimed':'available'});
await page.setRequestInterception(true);
page.on('request', req => {
  const u = new URL(req.url());
  if(u.pathname.startsWith('/api/')) {
    let body={};
    const p=u.pathname.replace('/api','');
    if(p==='/auth/me') body=role==='donor'?donor:receiver;
    else if(p.includes('/connections/status/')) body={status:'accepted',connection_id:9901};
    else if(p.startsWith('/connections')) body=[];
    else if(p.includes('/claim')) {claimed=true;body={id:991,listing_id:901,status:'confirmed'};}
    else if(p==='/listings/901') body=listing();
    else if(p.startsWith('/listings')) body=[listing(),{...baseListing,id:902,title:'Fresh bakery selection',description:'Bread and rolls, baked today and ready for collection.',food_type:'bakery',quantity:12,quantity_unit:'pieces',distance_km:2.4,address:'Demo Bakery, Demo Town'},{...baseListing,id:903,title:'Seasonal vegetables',description:'A selection of surplus fresh vegetables for community cooking.',food_type:'produce',quantity:8,quantity_unit:'kg',distance_km:3.1,address:'Demo Grocery, Demo Town'}];
    else if(p.startsWith('/chat')) body=[];
    req.respond({status:200,contentType:'application/json',body:JSON.stringify(body)}).catch(()=>{});
  } else if(u.protocol==='ws:') req.abort().catch(()=>{});
  else req.continue().catch(()=>{});
});
await page.evaluateOnNewDocument(()=>{localStorage.setItem('access_token','illustrative-video-fixture');});
async function ready(url) {
  await page.goto('http://127.0.0.1:5173'+url,{waitUntil:'networkidle0',timeout:60000});
  await page.evaluate(async()=>{await document.fonts.ready;});
  await page.waitForFunction(()=>document.querySelector('header')?.offsetHeight>30);
  await page.addStyleTag({content:'header, footer, .chat-trigger-btn { display:none !important; }'});
}
async function shot(name) {
  await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
  const selector=name.startsWith('donate')?'main .main-content > .card':name==='home'?'main':'main .main-content';
  const element=await page.$(selector);
  await element.screenshot({path:path.join(output,name+'.png')});
  console.log('Captured '+name);
}
await ready('/');
await shot('home');
const mark=await page.$eval('header a svg',el=>el.outerHTML);
await fs.writeFile(path.join(output,'sprout.svg'),mark.replace('class="w-5 h-5 text-[#2D6A4F]"','').replace('<svg ','<svg width="100" height="100" '));
await ready('/listings/new');
await page.evaluate(()=>window.scrollTo(0,74));
await shot('donate-empty');
await page.type('#title','Fresh rice & curry');
await page.type('#quantity','20');
await page.type('#description','Freshly prepared vegetarian meals, packed and ready for collection.');
await page.$eval('#address',el=>{el.focus();el.select();});
await page.type('#address','Community Kitchen, Demo Town');
await page.$eval('#expiryTime',el=>{el.value='2026-12-03T23:00';el.dispatchEvent(new Event('input',{bubbles:true}));});
await shot('donate-filled');
role='receiver';
await ready('/browse');
await page.evaluate(()=>window.scrollTo(0,78));
await shot('browse');
await ready('/listings/901');
await page.evaluate(()=>window.scrollTo(0,92));
await shot('detail');
await page.evaluate(()=>Array.from(document.querySelectorAll('button')).find(el=>el.textContent.includes('Claim Surplus Food')).click());
await page.waitForFunction(()=>document.body.innerText.includes('Listing successfully claimed!'));
await shot('claimed');
await fs.writeFile(path.join(output,'capture-manifest.json'),JSON.stringify({source:'Original project React frontend',data:'Isolated fictional API fixtures; no project database accessed',screens:['home','donate-empty','donate-filled','browse','detail','claimed']},null,2));
await browser.close();
