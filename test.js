const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const testDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'postbot-test-'));
process.env.POSTBOT_DATA_DIR = testDataDir;

const {
  createServer,
  automationRun,
  createCampaign,
  createCustomer,
  createPayment,
  createTask,
  generatePosts,
  scoreLead,
  supportReply
} = require('./server');

function request(port, method, pathname, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : '';
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: pathname,
      method,
      headers: {
        'content-type': 'application/json',
        'content-length': Buffer.byteLength(payload)
      }
    }, res => {
      let raw = '';
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => {
        let parsed = raw || null;
        try {
          parsed = raw ? JSON.parse(raw) : null;
        } catch {}
        resolve({ status: res.statusCode, body: parsed });
      });
    });
    req.on('error', reject);
    req.end(payload);
  });
}

(async () => {
  const customer = createCustomer({
    business_name: 'Test Cafe',
    email: 'owner@testcafe.example',
    niche: 'cafe',
    tone: 'friendly',
    target_audience: 'students and remote workers',
    platforms: ['instagram', 'linkedin', 'x']
  });
  assert.equal(customer.status, 'active');
  assert.equal(customer.platforms.length, 3);
  assert.ok(customer.score >= 80);

  const defaultPlatformCustomer = createCustomer({
    business_name: 'No Platform Shop',
    email: 'owner@noplatform.example',
    niche: 'retail',
    target_audience: 'walk-in buyers',
    platforms: []
  });
  assert.deepEqual(defaultPlatformCustomer.platforms, ['instagram']);
  assert.match(defaultPlatformCustomer.brand_assets.positioning, /No Platform Shop/);

  const posts = generatePosts(customer, 2);
  assert.equal(posts.length, 6);
  assert.ok(posts.every(post => post.customer_id === customer.id));
  assert.ok(posts.find(post => post.platform === 'x').content.length <= 280);

  const dbFixture = { customers: [customer], posts: [], tasks: [], payments: [], campaigns: [] };
  const campaign = createCampaign(dbFixture, { customer_id: customer.id, days: 30, goal: 'Win local demo calls' });
  assert.equal(campaign.customer_id, customer.id);
  assert.equal(campaign.kpis.target_reports >= 4, true);

  const task = createTask({ title: 'Review campaign hooks', status: 'doing', priority: 'high' });
  assert.equal(task.status, 'doing');

  const paymentRecord = createPayment(dbFixture, { customer_id: customer.id, amount_inr: 6999 });
  assert.equal(paymentRecord.status, 'draft');
  assert.match(paymentRecord.link, /\/pay\/demo\//);

  const automationDb = { customers: [customer], posts: [], tasks: [], payments: [], campaigns: [], outreach: [], support_tickets: [], reports: [], activity: [] };
  const automation = automationRun(automationDb);
  assert.equal(automation.active_customers, 1);
  assert.ok(automation.generated_posts > 0);
  assert.ok(automationDb.tasks.length > 0);

  const lead = scoreLead({
    business_name: 'Lead Gym',
    email: 'lead@example.com',
    phone: '+91 92222 22222',
    city: 'Mumbai',
    niche: 'gym'
  });
  assert.ok(lead.score >= 70);
  assert.match(lead.pitch, /Lead Gym/);
  assert.equal(lead.status, 'needs_consent');
  assert.match(lead.next_step, /consent/);

  const ticket = supportReply({
    email: 'customer@example.com',
    subject: 'Refund needed',
    message: 'I want a refund urgently'
  });
  assert.equal(ticket.status, 'escalated');

  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  const health = await request(port, 'GET', '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);

  const onboard = await request(port, 'POST', '/api/customers', {
    business_name: 'API Salon',
    email: 'api-salon@example.com',
    niche: 'salon',
    target_audience: 'working women',
    platforms: ['instagram', 'facebook']
  });
  assert.equal(onboard.status, 201);
  assert.equal(onboard.body.starterPosts.length, 4);

  const generated = await request(port, 'POST', '/api/posts/generate', {
    customer_id: onboard.body.customer.id,
    days: 1
  });
  assert.equal(generated.status, 201);
  assert.equal(generated.body.length, 2);

  const firstPostId = generated.body[0].id;
  const publish = await request(port, 'POST', `/api/posts/${firstPostId}/publish`);
  assert.equal(publish.status, 200);
  assert.equal(publish.body.status, 'posted');

  const duplicatePublish = await request(port, 'POST', `/api/posts/${firstPostId}/publish`);
  assert.equal(duplicatePublish.status, 409);

  const dataLeak = await request(port, 'GET', '/data/postbot.json');
  assert.equal(dataLeak.status, 403);

  const dashboard = await request(port, 'GET', '/api/dashboard');
  assert.equal(dashboard.status, 200);
  assert.ok(dashboard.body.stats.customers >= 2);
  assert.ok(dashboard.body.freeStack.includes('JSON file database'));
  assert.ok(dashboard.body.analytics.by_platform.length >= 1);
  assert.ok(Array.isArray(dashboard.body.calendar));

  const strategy = await request(port, 'GET', `/api/customers/${onboard.body.customer.id}/strategy`);
  assert.equal(strategy.status, 200);
  assert.match(strategy.body.headline, /30-day free-stack growth plan/);

  const copyKit = await request(port, 'POST', '/api/copykit', {
    business_name: 'API Salon',
    niche: 'salon',
    city: 'Pune',
    target_audience: 'working women'
  });
  assert.equal(copyKit.status, 200);
  assert.match(copyKit.body.bio, /API Salon/);

  const apiCampaign = await request(port, 'POST', '/api/campaigns', {
    customer_id: onboard.body.customer.id,
    goal: 'Book demo calls',
    days: 30
  });
  assert.equal(apiCampaign.status, 201);
  assert.equal(apiCampaign.body.customer_id, onboard.body.customer.id);

  const apiTask = await request(port, 'POST', '/api/tasks', {
    title: 'Follow up with warm lead',
    status: 'open'
  });
  assert.equal(apiTask.status, 201);
  const closeTask = await request(port, 'PATCH', `/api/tasks/${apiTask.body.id}`, { status: 'done' });
  assert.equal(closeTask.status, 200);
  assert.equal(closeTask.body.status, 'done');

  const apiPayment = await request(port, 'POST', '/api/payments', {
    customer_id: onboard.body.customer.id,
    amount_inr: 6999
  });
  assert.equal(apiPayment.status, 201);
  const paidPayment = await request(port, 'PATCH', `/api/payments/${apiPayment.body.id}`, { status: 'paid' });
  assert.equal(paidPayment.status, 200);
  assert.equal(paidPayment.body.status, 'paid');

  const automationRunResponse = await request(port, 'POST', '/api/automation/run');
  assert.equal(automationRunResponse.status, 200);
  assert.ok(automationRunResponse.body.generated_posts > 0);

  await new Promise(resolve => server.close(resolve));
  fs.rmSync(testDataDir, { recursive: true, force: true });
  console.log('All PostBot free-stack tests passed.');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
