/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import fs from 'node:fs';
const line='/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */\n';
for(const file of fs.readdirSync('dist/public/assets').filter(p=>/\.(js|css)$/.test(p))){const p='dist/public/assets/'+file;const content=fs.readFileSync(p,'utf8');if(!content.startsWith(line))fs.writeFileSync(p,line+content);}
