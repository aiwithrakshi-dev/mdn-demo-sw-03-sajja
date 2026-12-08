/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const base = process.env.AUDIT_URL || 'http://localhost:3000';
const quick = process.argv.includes('--quick');
const recheck = process.argv.includes('--recheck');
const out = path.resolve('docs/evidence/ui'); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const routes = ['/', '/login', '/guides', '/privacy', '/terms', '/app', '/app/catalog', '/app/grid', '/app/issues', '/app/stores', '/app/feeds', '/app/agent-tests', '/app/declarations', '/app/exports', '/app/reports', '/app/activity', '/app/settings', '/app/team', '/app/about', '/app/design-system', '/app/onboarding'];
const sizes = quick ? [[390,844],[1440,900]] : [[360,740],[390,844],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js','utf8');
const previous = recheck && fs.existsSync(path.join(out,'results.json')) ? JSON.parse(fs.readFileSync(path.join(out,'results.json'),'utf8')) : null;
const rows=previous?.rows ?? []; const errors=[];
for (const theme of ['light','dark']) {
 for (const [width,height] of sizes) {
  const ctx = await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  await ctx.addInitScript(t=>{ localStorage.setItem('sajja-theme',t); document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.toggle('dark',t==='dark')); },theme);
  const login=await ctx.request.post(base+'/api/v1/auth/login',{data:{email:'owner@nandi.demo',password:'Demo@12345'}});
  if(!login.ok())throw new Error('Audit login '+login.status());
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push({theme,width,error:e.message}));
  const wanted = previous ? routes.filter(route => {const r=rows.find(r=>r.route===route&&r.width===width&&r.theme===theme);return !r || r.error || r.overflow || !r.credit || !r.contact || r.violations?.length;}) : routes;
  for (const route of wanted) {
   const id=route==='/'?'landing':route.replaceAll('/','_').slice(1);
   try {
    if (page.url().startsWith(base)) { await page.evaluate(r=>{history.pushState({},'',r);dispatchEvent(new PopStateEvent('popstate'));},route); }
    else await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:30000});
    await page.waitForTimeout(route === "/" ? 4000 : 350);
    await page.waitForFunction(()=>!document.querySelector('.loading-state'),{timeout:20000});
    await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
    await page.waitForTimeout(500);
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForTimeout(150);
    await page.addScriptTag({content:axe});
    const result=await page.evaluate(async()=>{
     const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});
     return {overflow:document.documentElement.scrollWidth>innerWidth+1,scrollWidth:document.documentElement.scrollWidth,credit:document.body.textContent.includes('Design & developed by mydesignnexus'),contact:document.body.textContent.includes('+91 8861 241984'),violations:a.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))};
    });
    const filename=`${id}-${width}-${theme}.png`;
    await page.screenshot({path:path.join(out,filename),fullPage:true,animations:'disabled'});
    const existing=rows.findIndex(r=>r.route===route&&r.width===width&&r.theme===theme); if(existing>=0)rows.splice(existing,1);
    rows.push({route,width,height,theme,screenshot:filename,...result});
    console.log(`${theme} ${width} ${route} overflow=${result.overflow} axe=${result.violations.length}`);
   }catch(e){rows.push({route,width,height,theme,error:e.message});console.log('ERROR',route,e.message);}
  }
  await ctx.close();
 }
}
await browser.close();
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({date:new Date().toISOString(),scope:'Page routes, populated owner states only. Not all dialogs or stress cases.',rows,errors},null,2));
const failures=rows.filter(r=>r.error||r.overflow||!r.credit||!r.contact||r.violations?.some(v=>['critical','serious'].includes(v.impact)));
fs.writeFileSync(path.join(out,'SUMMARY.md'),`<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->\n# Automated UI evidence\n\n${rows.length} captures, ${failures.length} rows with detected issues. ${errors.length} browser errors. This is not a full WCAG conformance or Section 15 acceptance claim.\n\n|Route|Width|Theme|Overflow|Axe|Credit|Contact|\n|---|---:|---|---|---:|---|---|\n`+rows.map(r=>`|${r.route}|${r.width}|${r.theme}|${r.overflow??'error'}|${r.violations?.length??'error'}|${r.credit}|${r.contact}|`).join('\n')+'\n');
if(failures.length||errors.length)process.exitCode=1;
