/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import fs from 'node:fs';
import path from 'node:path';
const line='Design & developed by mydesignnexus — https://www.mydesignnexus.in/';
const targets=['client/src/pages','client/src/components/SajjaUI.tsx','client/src/components/AppShell.tsx','client/src/lib/api.ts','client/src/styles','client/src/App.tsx','client/src/main.tsx','client/src/index.css','server/sajja','shared/credits.ts','scripts','film','docs'];
const files=[];function walk(p){if(!fs.existsSync(p))return;const stat=fs.statSync(p);if(stat.isDirectory()){if(p.includes('/evidence'))return;for(const f of fs.readdirSync(p))walk(path.join(p,f));}else if(/\.(tsx?|m?js|css|md)$/.test(p))files.push(p);}
for(const p of targets)walk(p);const missing=files.filter(p=>!fs.readFileSync(p,'utf8').slice(0,600).includes(line));
const bundleFiles=fs.existsSync('dist/public/assets')?fs.readdirSync('dist/public/assets').filter(p=>/\.(js|css)$/.test(p)):[];
for(const f of bundleFiles)if(!fs.readFileSync('dist/public/assets/'+f,'utf8').includes(line))missing.push('dist/public/assets/'+f);
const pkg=JSON.parse(fs.readFileSync('package.json'));if(pkg.author!=='mydesignnexus (https://www.mydesignnexus.in/)')missing.push('package.json author');
console.log(`Static source/bundle check: ${files.length} source files, ${bundleFiles.length} chunks. This does not check route rendering, frames or all third-party starter sources.`);
if(missing.length){console.error('Missing credits:',missing.join('\n'));process.exitCode=1;}else console.log('PASS static attribution scope');
