const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = __dirname;
const DATA_DIR = process.env.POSTBOT_DATA_DIR || path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'postbot.json');
const PORT = Number(process.env.PORT || 3000);

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const platformLimits = {
  instagram: 2200,
  facebook: 63206,
  linkedin: 3000,
  x: 280
};

const allowedStatuses = new Set(['active', 'paused', 'cancelled']);
const allowedPostStatuses = new Set(['queued', 'posted', 'failed']);
const allowedLeadStatuses = new Set(['pending', 'needs_consent', 'ready', 'contacted', 'converted', 'closed']);
const allowedTaskStatuses = new Set(['open', 'doing', 'done', 'blocked']);
const allowedPaymentStatuses = new Set(['draft', 'sent', 'paid', 'overdue', 'cancelled']);

const freeStack = [
  'Node.js HTTP server',
  'JSON file database',
  'Local AI-style content engine',
  'n8n workflow exports',
  'Supabase schema export',
  'CSV/JSON export',
  'Consent-first outreach CRM',
  'Local strategy and copy-kit generator',
  'Campaign planner and task board',
  'Local payment-link simulator',
  'One-click automation runner',
  'Optional free Groq, Resend, Buffer, Razorpay, Supabase accounts'
];

const tones = {
  professional: ['credible', 'clear', 'practical'],
  friendly: ['warm', 'simple', 'human'],
  luxury: ['premium', 'confident', 'aspirational'],
  funny: ['playful', 'punchy', 'memorable'],
  bold: ['direct', 'high-energy', 'action-first']
};

const hooks = [
  'Most businesses post randomly. The winners post with a system.',
  'Your customers do not need more noise. They need one useful reason to trust you today.',
  'Here is the simple habit that keeps a brand visible without living online.',
  'If your social media feels hard, the problem is usually the workflow, not the business.',
  'A better post starts with one clear customer problem.'
];

function defaultSettings() {
  return {
    mode: 'free-local',
    freeStack,
    competitors: [
      { name: 'Buffer', cost: 'Free limited / paid upgrades', gap: 'Scheduling only; PostBot adds onboarding, reports, support, CRM, and local strategy.' },
      { name: 'Hootsuite', cost: 'Paid', gap: 'Enterprise scheduling; PostBot focuses on free SMB operating workflows.' },
      { name: 'Jasper', cost: 'Paid', gap: 'Copywriting only; PostBot turns copy into an operating workflow.' },
      { name: 'Zapier', cost: 'Free limited / paid upgrades', gap: 'Automation glue; PostBot ships a ready vertical product.' },
      { name: 'Canva planners', cost: 'Free limited / paid upgrades', gap: 'Creative planning only; PostBot connects customer data, captions, calendar, and reports.' }
    ],
    growthExperiments: [
      'Turn one weekly customer question into three educational posts.',
      'Post one proof asset every week: testimonial, before/after, case study, or owner story.',
      'Ask every warm lead for permission before WhatsApp follow-up; use email/manual contact first.',
      'Repurpose each top post into a Reel script, LinkedIn post, and WhatsApp status.',
      'Review escalated support weekly and turn repeated issues into onboarding copy.'
    ],
    complianceChecklist: [
      'No paid service is required for the local product loop.',
      'Do not send WhatsApp outreach unless the lead has opted in.',
      'Keep payment/API keys outside source code and load them from environment variables.',
      'Use exports for backups before deploying or changing hosting.',
      'Review generated copy before real publishing.'
    ]
  };
}

function newId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function nowIso() {
  return new Date().toISOString();
}

function todayAt(hour, dayOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

function nextScheduledAt(time = '09:00', dayOffset = 1) {
  const [hour, minute] = parseTime(time);
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function parseTime(value) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(value || '09:00').trim());
  if (!match) return [9, 0];
  return [Number(match[1]), Number(match[2])];
}

function ensureDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    writeDb(seedDb());
  }
}

function seedDb() {
  const customerId = newId('cus');
  const posts = generatePosts({
    id: customerId,
    business_name: 'Jaipur Glow Studio',
    owner_name: 'Aarav',
    email: 'demo@postbot.local',
    niche: 'beauty salon',
    tone: 'friendly',
    target_audience: 'busy professionals in Jaipur',
    platforms: ['instagram', 'facebook', 'linkedin', 'x'],
    status: 'active',
    plan: 'free-stack'
  }, 3);

  return {
    version: 1,
    created_at: nowIso(),
    settings: defaultSettings(),
    customers: [{
      id: customerId,
      created_at: nowIso(),
      business_name: 'Jaipur Glow Studio',
      owner_name: 'Aarav',
      email: 'demo@postbot.local',
      phone: '+91 90000 00000',
      niche: 'beauty salon',
      tone: 'friendly',
      target_audience: 'busy professionals in Jaipur',
      platforms: ['instagram', 'facebook', 'linkedin', 'x'],
      posting_frequency: 'daily',
      posting_time: '09:00',
      status: 'active',
      plan: 'free-stack',
      score: 94,
      notes: 'Seed customer for demo mode',
      last_post_at: null,
      next_post_at: todayAt(9, 1)
    }],
    posts,
    reports: [],
    outreach: [
      scoreLead({
        business_name: 'Pune Fit Club',
        email: 'hello@punefit.example',
        phone: '+91 91111 11111',
        city: 'Pune',
        niche: 'fitness studio',
        instagram: '@punefitclub'
      })
    ],
    support_tickets: [],
    activity: [{
      id: newId('act'),
      created_at: nowIso(),
      type: 'system',
      message: 'PostBot free full-stack demo database created.'
    }]
  };
}

function readDb() {
  ensureDb();
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  return migrateDb(db);
}

function migrateDb(db) {
  db.version = Math.max(Number(db.version || 1), 3);
  db.settings = {
    ...defaultSettings(),
    ...(db.settings || {})
  };
  db.settings.freeStack = freeStack;
  db.settings.competitors = [
    ...defaultSettings().competitors,
    ...((db.settings && db.settings.competitors) || [])
  ].reduce((items, item) => {
    if (!items.some(existing => existing.name === item.name)) items.push(item);
    return items;
  }, []);
  db.settings.growthExperiments = db.settings.growthExperiments || defaultSettings().growthExperiments;
  db.settings.complianceChecklist = db.settings.complianceChecklist || defaultSettings().complianceChecklist;
  db.customers = db.customers || [];
  db.posts = db.posts || [];
  db.reports = db.reports || [];
  db.outreach = db.outreach || [];
  db.support_tickets = db.support_tickets || [];
  db.campaigns = db.campaigns || [];
  db.tasks = db.tasks || [];
  db.payments = db.payments || [];
  db.activity = db.activity || [];
  return db;
}

function writeDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function activity(db, type, message) {
  db.activity.unshift({ id: newId('act'), created_at: nowIso(), type, message });
  db.activity = db.activity.slice(0, 80);
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function json(res, status, body) {
  send(res, status, JSON.stringify(body, null, 2), { 'content-type': 'application/json; charset=utf-8' });
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function normalizePlatforms(platforms) {
  const raw = Array.isArray(platforms) ? platforms : String(platforms || 'instagram').split(',');
  const clean = raw.map(p => String(p).trim().toLowerCase()).filter(Boolean);
  const normalized = [...new Set(clean)].filter(p => platformLimits[p]).slice(0, 4);
  return normalized.length ? normalized : ['instagram'];
}

function cleanString(value, fallback = '', maxLength = 500) {
  return String(value || fallback).trim().slice(0, maxLength);
}

function normalizeTone(value) {
  const tone = cleanString(value, 'friendly').toLowerCase();
  return tones[tone] ? tone : 'friendly';
}

function normalizeCustomerStatus(value) {
  const status = cleanString(value, 'active').toLowerCase();
  return allowedStatuses.has(status) ? status : 'active';
}

function normalizePostStatus(value, fallback = 'queued') {
  const status = cleanString(value, fallback).toLowerCase();
  return allowedPostStatuses.has(status) ? status : fallback;
}

function normalizeLeadStatus(value, fallback = 'pending') {
  const status = cleanString(value, fallback).toLowerCase();
  return allowedLeadStatuses.has(status) ? status : fallback;
}

function normalizeTaskStatus(value, fallback = 'open') {
  const status = cleanString(value, fallback).toLowerCase();
  return allowedTaskStatuses.has(status) ? status : fallback;
}

function normalizePaymentStatus(value, fallback = 'draft') {
  const status = cleanString(value, fallback).toLowerCase();
  return allowedPaymentStatuses.has(status) ? status : fallback;
}

function normalizePrice(value, fallback = 6999) {
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) return fallback;
  return Math.round(price);
}

function inferCity(input) {
  return cleanString(input.city || input.location || input.area || 'India', 'India', 80);
}

function createCustomer(input) {
  const business = cleanString(input.business_name || input.businessName);
  const email = cleanString(input.email).toLowerCase();
  if (!business) throw new Error('Business name is required');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid email is required');

  const customer = {
    id: newId('cus'),
    created_at: nowIso(),
    business_name: business,
    owner_name: cleanString(input.owner_name || input.ownerName),
    email,
    phone: cleanString(input.phone),
    city: inferCity(input),
    niche: cleanString(input.niche, 'local business'),
    tone: normalizeTone(input.tone),
    target_audience: cleanString(input.target_audience || input.targetAudience, 'local customers'),
    platforms: normalizePlatforms(input.platforms),
    posting_frequency: cleanString(input.posting_frequency || input.postingFrequency, 'daily'),
    posting_time: cleanString(input.posting_time || input.postingTime, '09:00'),
    status: 'active',
    plan: 'free-stack',
    score: 0,
    notes: cleanString(input.notes),
    brand_assets: createBrandKit(input),
    last_post_at: null,
    next_post_at: nextScheduledAt(input.posting_time || input.postingTime, 1)
  };
  customer.score = scoreCustomer(customer);
  return customer;
}

function scoreCustomer(customer) {
  let score = 40;
  if (customer.niche.length > 3) score += 12;
  if (customer.target_audience.length > 8) score += 16;
  if (customer.platforms.length >= 2) score += 12;
  if (customer.platforms.length >= 4) score += 8;
  if (customer.phone) score += 6;
  if (customer.tone && tones[customer.tone]) score += 6;
  return Math.min(100, score);
}

function createBrandKit(input) {
  const business = cleanString(input.business_name || input.businessName, 'your business');
  const niche = cleanString(input.niche, 'local business');
  const city = inferCity(input);
  const audience = cleanString(input.target_audience || input.targetAudience, 'local customers');
  const tone = normalizeTone(input.tone);
  return {
    positioning: `${business} helps ${audience} in ${city} choose better ${niche} solutions with a ${tone} voice.`,
    content_pillars: [
      `Education for ${audience}`,
      `Proof and trust signals for ${business}`,
      `Behind-the-scenes ${niche} stories`,
      `Local ${city} offers and reminders`
    ],
    offer_ideas: [
      'Free consultation or audit',
      'Limited weekly starter package',
      'Referral reward for existing customers'
    ],
    posting_rule: 'Create one useful post, one proof post, and one conversion post every week.'
  };
}

function scoreLead(input) {
  let score = 35;
  const channels = ['email', 'phone', 'instagram'].filter(k => input[k]);
  score += channels.length * 12;
  if (input.niche) score += 10;
  if (input.city) score += 8;
  if (input.business_name) score += 7;
  if (input.consent === true || input.consent === 'on' || input.consent === 'true') score += 8;
  score = Math.min(100, score);
  const consent = input.consent === true || input.consent === 'on' || input.consent === 'true';
  const status = consent ? normalizeLeadStatus(input.status, 'ready') : normalizeLeadStatus(input.status, 'needs_consent');
  return {
    id: input.id || newId('lead'),
    created_at: input.created_at || nowIso(),
    business_name: cleanString(input.business_name || input.businessName, 'Unnamed lead'),
    email: cleanString(input.email).toLowerCase(),
    phone: cleanString(input.phone),
    whatsapp: cleanString(input.whatsapp || input.phone),
    instagram: cleanString(input.instagram),
    city: inferCity(input),
    state: cleanString(input.state),
    niche: cleanString(input.niche, 'local business'),
    status,
    channel: channels.includes('email') && channels.includes('phone') ? 'email+whatsapp' : channels[0] || 'manual',
    consent,
    score,
    pitch: buildLeadPitch(input, score),
    next_step: consent ? 'Send a helpful audit email and ask if they want a demo.' : 'Ask for outreach consent before WhatsApp or repeated follow-up.',
    sent_at: input.sent_at || null,
    reply_at: input.reply_at || null,
    converted_at: input.converted_at || null,
    customer_id: input.customer_id || null
  };
}

function buildLeadPitch(input, score) {
  const name = cleanString(input.business_name || input.businessName, 'your business');
  const niche = cleanString(input.niche, 'local business');
  const city = inferCity(input);
  const urgency = score >= 75 ? 'high-fit' : score >= 55 ? 'good-fit' : 'early-fit';
  return `${name} looks like a ${urgency} ${niche} lead in ${city}. Pitch: "We can set up a free local content engine that plans posts, tracks leads, and sends weekly reports without adding paid software. Want a 10-minute audit?"`;
}

function generateStrategy(db, customerId) {
  const customer = db.customers.find(c => c.id === customerId);
  if (!customer) throw new Error('Customer not found');
  const posts = db.posts.filter(p => p.customer_id === customerId);
  const posted = posts.filter(p => p.status === 'posted');
  const queued = posts.filter(p => p.status === 'queued');
  const reach = posted.reduce((sum, p) => sum + (p.metrics?.reach || 0), 0);
  const bestPlatform = posted.reduce((best, post) => {
    const reachValue = post.metrics?.reach || 0;
    if (!best || reachValue > best.reach) return { platform: post.platform, reach: reachValue };
    return best;
  }, null);
  const contentMix = {
    education: Math.max(2, Math.ceil(customer.platforms.length * 1.5)),
    proof: Math.max(1, customer.platforms.length),
    offer: Math.max(1, Math.ceil(customer.platforms.length / 2)),
    community: 1
  };
  return {
    customer_id: customerId,
    business_name: customer.business_name,
    created_at: nowIso(),
    headline: `${customer.business_name} 30-day free-stack growth plan`,
    positioning: customer.brand_assets?.positioning || createBrandKit(customer).positioning,
    best_platform: bestPlatform?.platform || customer.platforms[0] || 'instagram',
    metrics_snapshot: {
      planned_posts: posts.length,
      queued_posts: queued.length,
      posted_posts: posted.length,
      simulated_reach: reach
    },
    content_mix: contentMix,
    weekly_actions: [
      `Publish ${contentMix.education} educational posts for ${customer.target_audience}.`,
      `Show one proof asset for ${customer.niche}: testimonial, transformation, or owner note.`,
      'Score five new local leads and ask for opt-in before WhatsApp follow-up.',
      'Generate a weekly report and reuse the best post as a short-form video script.'
    ],
    free_tool_stack: [
      'This Node app for CRM, content, reports, support, and exports',
      'JSON backup for database portability',
      'Optional free Supabase project when remote database sync is needed',
      'Optional free Buffer account for manual/scheduled publishing bridge'
    ]
  };
}

function createCampaign(db, input) {
  const customer = db.customers.find(c => c.id === input.customer_id || c.id === input.customerId);
  if (!customer) throw new Error('Customer not found');
  const goal = cleanString(input.goal, 'Generate qualified local enquiries', 160);
  const days = Math.max(7, Math.min(Number(input.days) || 30, 90));
  const offer = cleanString(input.offer, 'Free 10-minute social growth audit', 180);
  const channels = normalizePlatforms(input.channels || customer.platforms);
  const started = new Date();
  const ends = new Date(started);
  ends.setDate(ends.getDate() + days);
  const campaign = {
    id: newId('camp'),
    created_at: nowIso(),
    customer_id: customer.id,
    business_name: customer.business_name,
    name: cleanString(input.name, `${customer.business_name} ${days}-day growth sprint`, 180),
    goal,
    offer,
    channels,
    status: 'active',
    starts_at: started.toISOString(),
    ends_at: ends.toISOString(),
    budget: '₹0 software budget',
    kpis: {
      target_posts: channels.length * Math.ceil(days / 3),
      target_leads: Math.max(5, Math.ceil(days / 5)),
      target_reports: Math.max(1, Math.ceil(days / 7))
    },
    playbook: [
      `Open with the offer: ${offer}.`,
      `Publish education, proof, and offer posts for ${customer.target_audience}.`,
      'Score every reply as a lead and ask for opt-in before WhatsApp follow-up.',
      'Generate a weekly report, then turn the best post into the next hook.'
    ],
    milestones: [
      { day: 1, action: 'Refresh business profile and generate the first week of posts.' },
      { day: 7, action: 'Publish top queued content and create the first weekly report.' },
      { day: 14, action: 'Review leads, consent, and support patterns.' },
      { day: days, action: 'Export data and choose the next campaign angle.' }
    ]
  };
  return campaign;
}

function createTask(input) {
  const title = cleanString(input.title, '', 180);
  if (!title) throw new Error('Task title is required');
  return {
    id: input.id || newId('task'),
    created_at: input.created_at || nowIso(),
    customer_id: cleanString(input.customer_id || input.customerId),
    campaign_id: cleanString(input.campaign_id || input.campaignId),
    title,
    owner: cleanString(input.owner, 'founder', 80),
    status: normalizeTaskStatus(input.status),
    priority: cleanString(input.priority, 'medium', 40).toLowerCase(),
    due_at: cleanString(input.due_at || input.dueAt),
    notes: cleanString(input.notes, '', 600)
  };
}

function createPayment(db, input) {
  const customer = db.customers.find(c => c.id === input.customer_id || c.id === input.customerId);
  if (!customer) throw new Error('Customer not found');
  const amount = normalizePrice(input.amount || input.amount_inr || input.amountInr);
  const due = new Date();
  due.setDate(due.getDate() + Math.max(1, Math.min(Number(input.due_days || input.dueDays) || 7, 45)));
  const payment = {
    id: newId('pay'),
    created_at: nowIso(),
    customer_id: customer.id,
    business_name: customer.business_name,
    email: customer.email,
    amount_inr: amount,
    status: normalizePaymentStatus(input.status),
    due_at: due.toISOString(),
    link: `/pay/demo/${customer.id}/${amount}`,
    note: cleanString(input.note, `PostBot AI monthly plan for ${customer.business_name}`, 220)
  };
  return payment;
}

function automationRun(db) {
  const active = db.customers.filter(c => c.status === 'active');
  const generatedPosts = [];
  const createdTasks = [];
  active.forEach(customer => {
    const freshPosts = generatePosts(customer, 1);
    generatedPosts.push(...freshPosts);
    const task = createTask({
      customer_id: customer.id,
      title: `Review tomorrow's ${customer.business_name} posts`,
      priority: 'high',
      due_at: nextScheduledAt(customer.posting_time, 1)
    });
    createdTasks.push(task);
    customer.next_post_at = freshPosts[0]?.scheduled_at || customer.next_post_at;
  });
  db.posts.unshift(...generatedPosts);
  db.tasks.unshift(...createdTasks);
  const queued = db.posts.filter(p => p.status === 'queued');
  const autoPublished = queued.slice(-Math.min(3, queued.length));
  autoPublished.forEach(post => {
    publishPost(post);
    const customer = db.customers.find(c => c.id === post.customer_id);
    if (customer) customer.last_post_at = post.posted_at;
  });
  const result = {
    generated_posts: generatedPosts.length,
    published_posts: autoPublished.length,
    created_tasks: createdTasks.length,
    active_customers: active.length,
    ran_at: nowIso()
  };
  return result;
}

function createCopyKit(input) {
  const business = cleanString(input.business_name || input.businessName, 'your business');
  const niche = cleanString(input.niche, 'local business');
  const audience = cleanString(input.target_audience || input.targetAudience, 'local customers');
  const city = inferCity(input);
  const tone = normalizeTone(input.tone);
  const toneWords = tones[tone] || tones.friendly;
  return {
    bio: `${business} helps ${audience} in ${city} with ${toneWords[0]} ${niche} support. Follow for tips, proof, and simple ways to get better results.`,
    headline: `${business}: ${titleCase(niche)} support for ${audience}`,
    dm_opener: `Hi, thanks for checking out ${business}. Want a quick suggestion for your ${niche} goals?`,
    email_subjects: [
      `${business}: a simple ${niche} idea for this week`,
      `Free ${city} growth check for ${business}`,
      `How ${audience} can get more from ${niche}`
    ],
    reel_scripts: [
      `Hook: One ${niche} mistake ${audience} make in ${city}. Value: explain the fix in 3 steps. CTA: DM "START".`,
      `Hook: Behind the scenes at ${business}. Value: show process and proof. CTA: Save this before your next decision.`
    ],
    hashtags: buildHashtags({ niche, city }, 'instagram').map(tag => `#${tag}`).join(' ')
  };
}

function generatePosts(customer, days = 7) {
  const platforms = normalizePlatforms(customer.platforms);
  const totalDays = Math.max(1, Math.min(Number(days) || 7, 30));
  const posts = [];
  for (let day = 0; day < totalDays; day += 1) {
    platforms.forEach((platform, index) => {
      posts.push(generatePost(customer, platform, day, index));
    });
  }
  return posts;
}

function generatePost(customer, platform, dayIndex = 0, contentIndex = 0) {
  const toneWords = tones[customer.tone] || tones.friendly;
  const hook = hooks[(dayIndex + contentIndex) % hooks.length];
  const niche = customer.niche || 'local business';
  const audience = customer.target_audience || 'customers';
  const business = customer.business_name;
  const angle = [
    `show one before/after result for ${audience}`,
    `answer the most common ${niche} buying question`,
    `share a behind-the-scenes proof point`,
    `turn a customer objection into a helpful checklist`,
    `offer a quick win people can use today`
  ][(dayIndex + contentIndex) % 5];
  const cta = platform === 'x'
    ? 'Reply "POSTBOT" for the free calendar.'
    : 'DM "POSTBOT" and we will send a free 7-day content calendar.';
  const base = `${hook}\n\n${business} helps ${audience} with ${niche} solutions that feel ${toneWords.join(', ')}. Today, ${angle}.\n\n${cta}`;
  const limit = platformLimits[platform] || platformLimits.instagram;
  const hashtags = buildHashtags(customer, platform);
  const suffix = platform === 'x' ? `\n\n${hashtags.slice(0, 2).map(tag => `#${tag}`).join(' ')}` : '';
  const caption = trimToLimit(`${base}${suffix}`, limit);
  return {
    id: newId('post'),
    customer_id: customer.id,
    created_at: nowIso(),
    platform,
    content: caption,
    hashtags: hashtags.join(', '),
    image_prompt: `${business} ${niche} social media image, ${toneWords.join(' ')} brand style, clean Indian SMB marketing creative`,
    image_url: '',
    status: 'queued',
    scheduled_at: scheduledAt(customer.posting_time, dayIndex, contentIndex),
    posted_at: null,
    metrics: { reach: 0, likes: 0, comments: 0, shares: 0 },
    error_message: ''
  };
}

function buildHashtags(customer, platform) {
  const niche = cleanString(customer.niche, 'business').replace(/[^\w ]/g, '').split(/\s+/).filter(Boolean);
  const city = cleanString(customer.city || 'India').replace(/[^\w]/g, '');
  const base = ['SmallBusinessIndia', 'LocalBusiness', 'GrowthMarketing', 'SocialMediaTips', 'AIForBusiness'];
  if (platform === 'linkedin') base.push('FounderLife', 'MarketingStrategy');
  if (platform === 'instagram') base.push('InstaBusiness', 'ContentCreator');
  return [...new Set([...niche.map(w => titleCase(w)), city, ...base])].slice(0, 12);
}

function scheduledAt(time, dayIndex, contentIndex) {
  const [hour, minute] = parseTime(time);
  const offsets = [0, 2, 5, 8];
  const d = new Date();
  d.setDate(d.getDate() + dayIndex + 1);
  d.setHours(Math.min(23, hour + offsets[contentIndex % offsets.length]), minute, 0, 0);
  return d.toISOString();
}

function trimToLimit(value, limit) {
  const text = String(value);
  if (text.length <= limit) return text;
  if (limit <= 1) return text.slice(0, limit);
  return `${text.slice(0, limit - 1).trimEnd()}…`;
}

function titleCase(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : value;
}

function generateReport(db, customerId) {
  const customer = db.customers.find(c => c.id === customerId);
  if (!customer) throw new Error('Customer not found');
  const posts = db.posts.filter(p => p.customer_id === customerId);
  const posted = posts.filter(p => p.status === 'posted');
  const reach = posted.reduce((sum, p) => sum + (p.metrics?.reach || 0), 0);
  const likes = posted.reduce((sum, p) => sum + (p.metrics?.likes || 0), 0);
  const comments = posted.reduce((sum, p) => sum + (p.metrics?.comments || 0), 0);
  const queued = posts.filter(p => p.status === 'queued').length;
  const top = posted.sort((a, b) => (b.metrics?.reach || 0) - (a.metrics?.reach || 0))[0] || posts[0];
  const report = {
    id: newId('rep'),
    customer_id: customerId,
    created_at: nowIso(),
    report_date: new Date().toISOString().slice(0, 10),
    email_sent: false,
    email_sent_at: null,
    metrics: { posts: posts.length, posted: posted.length, queued, reach, likes, comments },
    summary: `${customer.business_name} has ${posts.length} planned posts, ${queued} queued posts, and ${reach.toLocaleString('en-IN')} total simulated reach.`,
    recommendations: [
      `Keep ${customer.tone || 'friendly'} hooks focused on ${customer.target_audience || 'your audience'}.`,
      'Turn the best post into a short reel and reuse it on all platforms.',
      'Ask every new lead to comment or DM one keyword to create trackable intent.'
    ],
    top_post_id: top?.id || null
  };
  db.reports.unshift(report);
  return report;
}

function buildCalendar(db, days = 14) {
  const limit = Math.max(1, Math.min(Number(days) || 14, 60));
  const until = new Date();
  until.setDate(until.getDate() + limit);
  return db.posts
    .filter(post => post.status === 'queued' && new Date(post.scheduled_at) <= until)
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at))
    .map(post => {
      const customer = db.customers.find(c => c.id === post.customer_id);
      return {
        id: post.id,
        customer_id: post.customer_id,
        business_name: customer?.business_name || 'Unknown customer',
        platform: post.platform,
        status: post.status,
        scheduled_at: post.scheduled_at,
        preview: trimToLimit(post.content.replace(/\s+/g, ' '), 120)
      };
    });
}

function supportReply(input) {
  const subject = cleanString(input.subject, 'Support request');
  const message = cleanString(input.message, 'Customer asked for help.');
  const email = cleanString(input.customer_email || input.email).toLowerCase();
  const urgent = /refund|cancel|angry|urgent|broken|fraud|charge/i.test(`${subject} ${message}`);
  const ai_reply = urgent
    ? `Thanks for writing in. I understand this is important, so I have escalated it to a human owner. We will review your account and reply with the next step shortly.`
    : `Thanks for reaching out. PostBot has received your message about "${subject}". The fastest next step is to check your dashboard content queue and confirm your business profile, posting platforms, and preferred tone. If anything looks off, reply here and we will update it.`;
  return {
    id: newId('ticket'),
    created_at: nowIso(),
    customer_email: email,
    subject,
    message,
    ai_reply,
    status: urgent ? 'escalated' : 'auto_replied',
    escalated_at: urgent ? nowIso() : null,
    resolved_at: null
  };
}

function dashboard(db) {
  const active = db.customers.filter(c => c.status === 'active');
  const queued = db.posts.filter(p => p.status === 'queued');
  const posted = db.posts.filter(p => p.status === 'posted');
  const leads = db.outreach || [];
  const tasks = db.tasks || [];
  const payments = db.payments || [];
  const totalReach = posted.reduce((sum, p) => sum + (p.metrics?.reach || 0), 0);
  const totalLikes = posted.reduce((sum, p) => sum + (p.metrics?.likes || 0), 0);
  const platformMap = {};
  db.posts.forEach(post => {
    platformMap[post.platform] = platformMap[post.platform] || { platform: post.platform, queued: 0, posted: 0, reach: 0 };
    platformMap[post.platform][post.status] = (platformMap[post.platform][post.status] || 0) + 1;
    platformMap[post.platform].reach += post.metrics?.reach || 0;
  });
  const score = Math.round((
    Math.min(100, active.length * 20) +
    Math.min(100, queued.length * 3) +
    Math.min(100, leads.reduce((sum, l) => sum + (l.score || 0), 0) / Math.max(1, leads.length)) +
    100
  ) / 4);
  return {
    stats: {
      customers: db.customers.length,
      active: active.length,
      queued_posts: queued.length,
      posted_posts: posted.length,
      leads: leads.length,
      open_tasks: tasks.filter(t => t.status !== 'done').length,
      revenue_pipeline: payments.filter(p => p.status !== 'paid' && p.status !== 'cancelled').reduce((sum, p) => sum + (p.amount_inr || 0), 0),
      support_escalations: db.support_tickets.filter(t => t.status === 'escalated').length,
      simulated_reach: totalReach,
      simulated_likes: totalLikes,
      automation_score: score,
      monthly_cost: '₹0 software cost in local/free mode'
    },
    analytics: {
      total_reach: totalReach,
      total_likes: totalLikes,
      engagement_rate: totalReach ? Number((((totalLikes + posted.reduce((sum, p) => sum + (p.metrics?.comments || 0) + (p.metrics?.shares || 0), 0)) / totalReach) * 100).toFixed(2)) : 0,
      by_platform: Object.values(platformMap)
    },
    freeStack,
    customers: db.customers,
    posts: db.posts.slice(0, 80),
    calendar: buildCalendar(db, 21).slice(0, 80),
    reports: db.reports.slice(0, 20),
    outreach: leads.slice(0, 40),
    support_tickets: db.support_tickets.slice(0, 20),
    campaigns: (db.campaigns || []).slice(0, 20),
    tasks: tasks.slice(0, 40),
    payments: payments.slice(0, 30),
    competitors: db.settings.competitors,
    growthExperiments: db.settings.growthExperiments,
    complianceChecklist: db.settings.complianceChecklist,
    activity: db.activity.slice(0, 30)
  };
}

function publishPost(post) {
  const seed = post.content.length + post.platform.length + new Date().getDate();
  post.status = 'posted';
  post.posted_at = nowIso();
  post.metrics = {
    reach: 250 + seed * 11,
    likes: 20 + seed,
    comments: Math.max(1, Math.round(seed / 5)),
    shares: Math.max(1, Math.round(seed / 7))
  };
  return post;
}

async function api(req, res, pathname) {
  const db = readDb();
  const parts = pathname.split('/').filter(Boolean);
  const method = req.method;

  try {
    if (method === 'GET' && pathname === '/api/health') {
      return json(res, 200, { ok: true, mode: 'free-local', time: nowIso(), data_file: DB_FILE });
    }

    if (method === 'GET' && pathname === '/api/dashboard') {
      return json(res, 200, dashboard(db));
    }

    if (method === 'GET' && pathname === '/api/analytics') {
      return json(res, 200, dashboard(db).analytics);
    }

    if (method === 'POST' && pathname === '/api/automation/run') {
      const result = automationRun(db);
      activity(db, 'automation', `Automation run: ${result.generated_posts} generated, ${result.published_posts} published, ${result.created_tasks} tasks.`);
      writeDb(db);
      return json(res, 200, result);
    }

    if (method === 'GET' && pathname === '/api/customers') {
      return json(res, 200, db.customers);
    }

    if (method === 'GET' && parts[0] === 'api' && parts[1] === 'customers' && parts[2] && parts[3] === 'strategy') {
      return json(res, 200, generateStrategy(db, parts[2]));
    }

    if (method === 'POST' && pathname === '/api/customers') {
      const input = await parseBody(req);
      if (db.customers.some(c => c.email === cleanString(input.email).toLowerCase())) {
        return json(res, 409, { error: 'A customer with this email already exists' });
      }
      const customer = createCustomer(input);
      db.customers.unshift(customer);
      const starterPosts = generatePosts(customer, 2);
      db.posts.unshift(...starterPosts);
      activity(db, 'customer', `${customer.business_name} onboarded with ${starterPosts.length} starter posts.`);
      writeDb(db);
      return json(res, 201, { customer, starterPosts });
    }

    if (method === 'PATCH' && parts[0] === 'api' && parts[1] === 'customers' && parts[2]) {
      const input = await parseBody(req);
      const customer = db.customers.find(c => c.id === parts[2]);
      if (!customer) return json(res, 404, { error: 'Customer not found' });
      ['business_name', 'owner_name', 'phone', 'niche', 'target_audience', 'posting_frequency', 'posting_time', 'notes'].forEach(key => {
        if (input[key] !== undefined) customer[key] = cleanString(input[key]);
      });
      if (input.city !== undefined) customer.city = inferCity(input);
      if (input.tone !== undefined) customer.tone = normalizeTone(input.tone);
      if (input.status !== undefined) customer.status = normalizeCustomerStatus(input.status);
      if (input.platforms !== undefined) customer.platforms = normalizePlatforms(input.platforms);
      customer.brand_assets = createBrandKit(customer);
      customer.next_post_at = nextScheduledAt(customer.posting_time, 1);
      customer.score = scoreCustomer(customer);
      activity(db, 'customer', `${customer.business_name} profile updated.`);
      writeDb(db);
      return json(res, 200, customer);
    }

    if (method === 'GET' && pathname === '/api/posts') {
      return json(res, 200, db.posts);
    }

    if (method === 'GET' && pathname === '/api/calendar') {
      return json(res, 200, buildCalendar(db, 30));
    }

    if (method === 'POST' && pathname === '/api/posts/generate') {
      const input = await parseBody(req);
      const customer = db.customers.find(c => c.id === input.customer_id || c.id === input.customerId);
      if (!customer) return json(res, 404, { error: 'Customer not found' });
      const posts = generatePosts(customer, input.days || 7);
      db.posts.unshift(...posts);
      customer.next_post_at = posts[0]?.scheduled_at || customer.next_post_at;
      activity(db, 'content', `Generated ${posts.length} posts for ${customer.business_name}.`);
      writeDb(db);
      return json(res, 201, posts);
    }

    if (method === 'PATCH' && parts[0] === 'api' && parts[1] === 'posts' && parts[2]) {
      const input = await parseBody(req);
      const post = db.posts.find(p => p.id === parts[2]);
      if (!post) return json(res, 404, { error: 'Post not found' });
      ['content', 'hashtags', 'image_prompt', 'scheduled_at'].forEach(key => {
        if (input[key] !== undefined) post[key] = cleanString(input[key]);
      });
      if (input.status !== undefined) post.status = normalizePostStatus(input.status, post.status);
      activity(db, 'content', `Updated ${post.platform} post.`);
      writeDb(db);
      return json(res, 200, post);
    }

    if (method === 'POST' && parts[0] === 'api' && parts[1] === 'posts' && parts[2] && parts[3] === 'publish') {
      const post = db.posts.find(p => p.id === parts[2]);
      if (!post) return json(res, 404, { error: 'Post not found' });
      if (post.status === 'posted') return json(res, 409, { error: 'Post is already published' });
      publishPost(post);
      const customer = db.customers.find(c => c.id === post.customer_id);
      if (customer) customer.last_post_at = post.posted_at;
      activity(db, 'publish', `Published ${post.platform} post in free simulation mode.`);
      writeDb(db);
      return json(res, 200, post);
    }

    if (method === 'POST' && pathname === '/api/calendar/generate') {
      const input = await parseBody(req);
      const days = input.days || 7;
      const customers = db.customers.filter(c => c.status === 'active');
      const posts = customers.flatMap(c => generatePosts(c, days));
      db.posts.unshift(...posts);
      activity(db, 'content', `Generated ${posts.length} posts across ${customers.length} active customers.`);
      writeDb(db);
      return json(res, 201, { customers: customers.length, posts });
    }

    if (method === 'GET' && pathname === '/api/campaigns') {
      return json(res, 200, db.campaigns);
    }

    if (method === 'POST' && pathname === '/api/campaigns') {
      const input = await parseBody(req);
      const campaign = createCampaign(db, input);
      db.campaigns.unshift(campaign);
      campaign.milestones.forEach(milestone => {
        db.tasks.unshift(createTask({
          customer_id: campaign.customer_id,
          campaign_id: campaign.id,
          title: `Day ${milestone.day}: ${milestone.action}`,
          priority: milestone.day <= 7 ? 'high' : 'medium'
        }));
      });
      activity(db, 'campaign', `${campaign.name} campaign created.`);
      writeDb(db);
      return json(res, 201, campaign);
    }

    if (method === 'GET' && pathname === '/api/tasks') {
      return json(res, 200, db.tasks);
    }

    if (method === 'POST' && pathname === '/api/tasks') {
      const input = await parseBody(req);
      const task = createTask(input);
      db.tasks.unshift(task);
      activity(db, 'task', `Task created: ${task.title}.`);
      writeDb(db);
      return json(res, 201, task);
    }

    if (method === 'PATCH' && parts[0] === 'api' && parts[1] === 'tasks' && parts[2]) {
      const input = await parseBody(req);
      const task = db.tasks.find(t => t.id === parts[2]);
      if (!task) return json(res, 404, { error: 'Task not found' });
      ['title', 'owner', 'priority', 'due_at', 'notes', 'customer_id', 'campaign_id'].forEach(key => {
        if (input[key] !== undefined) task[key] = cleanString(input[key]);
      });
      if (input.status !== undefined) task.status = normalizeTaskStatus(input.status, task.status);
      task.updated_at = nowIso();
      activity(db, 'task', `Task updated: ${task.title}.`);
      writeDb(db);
      return json(res, 200, task);
    }

    if (method === 'GET' && pathname === '/api/payments') {
      return json(res, 200, db.payments);
    }

    if (method === 'POST' && pathname === '/api/payments') {
      const input = await parseBody(req);
      const payment = createPayment(db, input);
      db.payments.unshift(payment);
      activity(db, 'payment', `Payment link drafted for ${payment.business_name}.`);
      writeDb(db);
      return json(res, 201, payment);
    }

    if (method === 'PATCH' && parts[0] === 'api' && parts[1] === 'payments' && parts[2]) {
      const input = await parseBody(req);
      const payment = db.payments.find(p => p.id === parts[2]);
      if (!payment) return json(res, 404, { error: 'Payment not found' });
      if (input.status !== undefined) payment.status = normalizePaymentStatus(input.status, payment.status);
      if (input.amount_inr !== undefined || input.amountInr !== undefined) payment.amount_inr = normalizePrice(input.amount_inr || input.amountInr, payment.amount_inr);
      payment.updated_at = nowIso();
      activity(db, 'payment', `Payment ${payment.status} for ${payment.business_name}.`);
      writeDb(db);
      return json(res, 200, payment);
    }

    if (method === 'POST' && pathname === '/api/copykit') {
      const input = await parseBody(req);
      return json(res, 200, createCopyKit(input));
    }

    if (method === 'GET' && parts[0] === 'api' && parts[1] === 'reports' && parts[2] === 'weekly' && parts[3]) {
      const report = generateReport(db, parts[3]);
      activity(db, 'report', `Weekly report generated for ${parts[3]}.`);
      writeDb(db);
      return json(res, 200, report);
    }

    if (method === 'POST' && pathname === '/api/support/reply') {
      const input = await parseBody(req);
      const ticket = supportReply(input);
      db.support_tickets.unshift(ticket);
      activity(db, 'support', `Support ticket ${ticket.status}.`);
      writeDb(db);
      return json(res, 201, ticket);
    }

    if (method === 'GET' && pathname === '/api/outreach') {
      return json(res, 200, db.outreach);
    }

    if (method === 'POST' && pathname === '/api/outreach') {
      const input = await parseBody(req);
      const lead = scoreLead(input);
      db.outreach.unshift(lead);
      activity(db, 'outreach', `${lead.business_name} scored ${lead.score}/100.`);
      writeDb(db);
      return json(res, 201, lead);
    }

    if (method === 'POST' && pathname === '/api/competitor/audit') {
      const input = await parseBody(req);
      const customer = createCustomer({ ...input, email: input.email || `audit-${Date.now()}@postbot.local` });
      const recommendations = [
        'Use PostBot for onboarding, content, reports, support, and CRM in one free local workflow.',
        'Keep Buffer only as an optional free publishing bridge when social APIs are connected.',
        'Use Groq free tier only when you want external LLM copy; local templates keep the app usable without keys.',
        'Export every post and lead as JSON so there is no vendor lock-in.'
      ];
      return json(res, 200, { score: scoreCustomer(customer), freeStack, recommendations });
    }

    if (method === 'GET' && pathname === '/api/export') {
      return json(res, 200, db);
    }

    return json(res, 404, { error: 'Not found' });
  } catch (error) {
    return json(res, 400, { error: error.message });
  }
}

function serveStatic(req, res, pathname) {
  const requested = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const filePath = path.normalize(path.join(ROOT, requested));
  const relativePath = path.relative(ROOT, filePath);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return send(res, 403, 'Forbidden', { 'content-type': 'text/plain' });
  }
  if (relativePath.split(path.sep).includes('data')) {
    return send(res, 403, 'Forbidden', { 'content-type': 'text/plain' });
  }
  fs.readFile(filePath, (error, data) => {
    if (error) return send(res, 404, 'Not found', { 'content-type': 'text/plain' });
    const ext = path.extname(filePath).toLowerCase();
    send(res, 200, data, { 'content-type': contentTypes[ext] || 'application/octet-stream' });
  });
}

function createServer() {
  ensureDb();
  return http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      api(req, res, url.pathname);
      return;
    }
    serveStatic(req, res, url.pathname);
  });
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`PostBot AI free full-stack app running at http://localhost:${PORT}`);
    console.log(`Data file: ${DB_FILE}`);
  });
}

module.exports = {
  createServer,
  createCustomer,
  generatePosts,
  generateReport,
  scoreLead,
  supportReply,
  scoreCustomer,
  createCampaign,
  createTask,
  createPayment,
  automationRun
};
