const http = require('node:http');
const assert = require('node:assert/strict');

async function main() {
  let remoteState = null;
  const fakeSupabase = http.createServer(async (req, res) => {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(remoteState ? [{ state: remoteState }] : []));
      return;
    }
    if (req.method === 'POST') {
      const body = JSON.parse(raw || '{}');
      remoteState = body.state;
      res.writeHead(201);
      res.end();
      return;
    }
    res.writeHead(405); res.end();
  });
  await new Promise(resolve => fakeSupabase.listen(0, '127.0.0.1', resolve));

  process.env.VERCEL = '1';
  process.env.SUPABASE_URL = `http://127.0.0.1:${fakeSupabase.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
  process.env.SESSION_SECRET = 'this-is-a-test-secret-with-more-than-32-characters';
  process.env.ADMIN_EMAIL = 'admin@petpaw.id';
  process.env.ADMIN_PASSWORD = 'TestingPetpawAdmin#2026';
  process.env.CRON_SECRET = 'test-cron-secret';

  const handler = require('../server');
  const app = http.createServer(handler);
  await new Promise(resolve => app.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.address().port}`;
  try {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).app, 'Petpaw');
    assert.equal(remoteState.users[0].email, 'admin@petpaw.id', 'first-boot admin should be seeded to persistent DB');

    // Vercel pre-parses JSON into req.body; make sure that path is supported as well as Node streams.
    const preParsedReq = { method: 'POST', url: '/api/auth/login', headers: { 'content-type': 'application/json', cookie: '' }, body: { email: 'admin@petpaw.id', password: 'TestingPetpawAdmin#2026', role: 'admin' } };
    const preParsedRes = {
      headersSent: false, writableEnded: false, statusCode: 200, headers: {}, body: '',
      writeHead(status, headers) { this.statusCode = status; this.headers = headers; this.headersSent = true; },
      end(body) { this.body = body || ''; this.writableEnded = true; }
    };
    await handler(preParsedReq, preParsedRes);
    assert.equal(preParsedRes.statusCode, 200, 'Vercel parsed req.body should be accepted');

    const login = await fetch(`${base}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@petpaw.id', password: 'TestingPetpawAdmin#2026', role: 'admin' })
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie').split(';')[0];
    const state = await fetch(`${base}/api/state`, { headers: { Cookie: cookie } });
    assert.equal(state.status, 200);
    const stateBody = await state.json();
    assert.equal(stateBody.user.role, 'admin', 'signed cookie must work between independent HTTP requests');
    assert.equal(stateBody.products.length, 23);

    const customer = await fetch(`${base}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Pelanggan Uji', email: 'uji@example.test', password: 'TestingPassword#123' })
    });
    assert.equal(customer.status, 201);
    const customerCookie = customer.headers.get('set-cookie').split(';')[0];
    const customerState = await fetch(`${base}/api/state`, { headers: { Cookie: customerCookie } });
    assert.equal((await customerState.json()).user.role, 'customer');

    const protectedAdmin = await fetch(`${base}/api/providers`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: customerCookie },
      body: JSON.stringify({ name: 'Unauthorized', role: 'Groomer' })
    });
    assert.equal(protectedAdmin.status, 403, 'customer must not access admin routes');

    const cronWrong = await fetch(`${base}/api/cron`);
    assert.equal(cronWrong.status, 401);
    const cronGood = await fetch(`${base}/api/cron`, { headers: { Authorization: 'Bearer test-cron-secret' } });
    assert.equal(cronGood.status, 200);

    const latestState = await fetch(`${base}/api/state`);
    assert.equal(latestState.status, 200);
    assert.equal(remoteState.users.some(user => user.email === 'uji@example.test'), true, 'writes should persist to Supabase store');
    console.log('Vercel-mode smoke test passed: health, remote DB initialization, signed sessions, register, role protection, cron auth, and persistence.');
  } finally {
    await new Promise(resolve => app.close(resolve));
    await new Promise(resolve => fakeSupabase.close(resolve));
  }
}

main().catch(error => { console.error(error); process.exit(1); });
