/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
const base = process.env.AUDIT_URL || 'http://localhost:3000';
const scratch = '/tmp/sajja-restart-audit-private.json';
const mode = process.argv[2];
async function request(path, cookie, body) {
  const response = await fetch(base + '/api/v1' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(cookie ? { Cookie: cookie } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error(`Restart audit ${path}: ${response.status}`);
  return { data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
}
async function snapshot(cookie) {
  const me = (await request('/auth/me', cookie)).data;
  const stores = (await request('/stores', cookie)).data.stores;
  const products = (await request('/products?storeId=store_nandi_hampi', cookie)).data.products;
  const product = products[0];
  if (!product?.id) throw new Error('No product available');
  const detail = (await request('/products/' + product.id, cookie)).data.product;
  return { email: me.user.email, storeIds: stores.map(s => s.id).sort(), product: { id: detail.id, title: detail.title, material: detail.material, score: detail.score } };
}
if (mode === 'before') {
  const login = await request('/auth/login', '', { email: 'owner@nandi.demo', password: 'Demo@12345' });
  const before = await snapshot(login.cookie);
  fs.writeFileSync(scratch, JSON.stringify({ cookie: login.cookie, before }), { mode: 0o600 });
  console.log('Restart baseline recorded privately; no credentials in evidence.');
} else if (mode === 'after') {
  const saved = JSON.parse(fs.readFileSync(scratch, 'utf8'));
  const after = await snapshot(saved.cookie);
  const pass = isDeepStrictEqual(saved.before, after);
  const evidence = { date: new Date().toISOString(), scope: 'One owner session, store scope and existing product readback across one managed server restart. Not every workflow or all downloads.', pass, before: saved.before, after };
  fs.writeFileSync('docs/evidence/persistence-restart.json', JSON.stringify(evidence, null, 2) + '\n');
  fs.unlinkSync(scratch);
  console.log(pass ? 'PASS: session, store scope and product survived managed restart.' : 'FAIL: snapshot changed across restart.');
  if (!pass) process.exitCode = 1;
} else {
  throw new Error('Use before, restart the managed runtime, then use after.');
}
