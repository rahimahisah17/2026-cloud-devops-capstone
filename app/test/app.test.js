const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, estimate } = require('../server');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const postEstimate = (body) =>
  fetch(`${baseUrl}/api/estimate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

test('estimate adds up compute, storage and transfer costs', () => {
  const result = estimate({ vmHours: 730, storageGb: 100, transferGb: 50 });
  assert.deepEqual(result.breakdown, { vmHours: 36.5, storageGb: 2, transferGb: 4 });
  assert.equal(result.monthlyTotal, 42.5);
});

test('GET /health returns 200 and status ok', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('GET /version returns the running version', async () => {
  const response = await fetch(`${baseUrl}/version`);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), process.env.APP_VERSION || 'local');
});

test('GET / serves the estimator page', async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Cloud Cost Estimator/);
});

test('POST /api/estimate returns the monthly total', async () => {
  const response = await postEstimate({ vmHours: 730, storageGb: 100, transferGb: 50 });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).monthlyTotal, 42.5);
});

test('POST /api/estimate rejects a negative value', async () => {
  const response = await postEstimate({ vmHours: -1, storageGb: 100, transferGb: 50 });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /vmHours/);
});
