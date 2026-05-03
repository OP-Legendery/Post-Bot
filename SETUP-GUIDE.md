# 🤖 PostBot AI India — Complete Setup Guide
## ₹6,999/month · Fully Automated · Zero Daily Work

> Read top to bottom. Every step matters. Total time: 3–5 hours of setup. After that, everything runs itself forever.

---

## 💰 REVENUE POTENTIAL

| Customers | Monthly Revenue |
|-----------|----------------|
| 10        | ₹69,990        |
| 50        | ₹3,49,950      |
| 100       | ₹6,99,900      |
| 500       | ₹34,99,500     |

**Running cost at 100 customers: ₹800–1,500/month**
**Running cost at 500 customers: ₹3,000–5,000/month**

---

## ✅ WHAT THIS SYSTEM DOES AUTOMATICALLY

| What | When | How |
|------|------|-----|
| Collects business info from new customers | When they visit your website | Typebot chatbot |
| Sends payment link via Email + WhatsApp | Immediately after signup | Razorpay + Resend |
| Activates account when payment received | Within seconds | Razorpay webhook |
| Emails YOU when someone pays | Immediately | Resend |
| Generates AI social media posts | Daily 7am | Groq AI (free) |
| Publishes posts to all platforms | Daily | Buffer |
| Emails weekly report to customers | Every Sunday | Resend |
| Auto-replies to customer support emails | Within minutes | Groq AI (free) |
| Sends cold outreach (WhatsApp + email) | Mon & Wed | Razorpay + WhatsApp |
| Pauses accounts on failed payments | Auto | Razorpay webhook |
| Sends dunning emails for failed payments | Auto | Resend |

---

## STEP 1 — Set Up Database (Supabase) — FREE
**Time: 10 minutes**

1. Go to **supabase.com** → Sign up free → New Project
2. Name: `postbot-ai`, pick nearest region (Singapore for India)
3. Wait 2 min → Left sidebar → **SQL Editor**
4. Copy all of `supabase-schema.sql` → Paste → Click **Run**
5. Go to **Settings → API** → Copy:
   - **Project URL** (like `https://xxxxx.supabase.co`)
   - **service_role key** (the LONG one — not the anon key)

---

## STEP 2 — Get Free API Keys

### 🤖 Groq (AI Content — FREE forever)
1. **console.groq.com** → Sign up → API Keys → Create
2. Save key (starts with `gsk_`)
3. Free tier: 30 requests/min, more than enough

### 📧 Resend (Emails — FREE 3,000/month)
1. **resend.com** → Sign up → API Keys → Create
2. Save key (starts with `re_`)
3. Add your domain OR use their test domain to start

### 📱 Buffer (Social Scheduling — FREE)
1. **buffer.com** → Sign up → Connect Instagram, Facebook, LinkedIn
2. **buffer.com/developers** → Create App → Get Access Token
3. Get Profile IDs: `GET https://api.bufferapp.com/1/profiles.json?access_token=YOUR_TOKEN`

### 💳 Razorpay (Payments — FREE to set up, 2% per transaction)
1. **razorpay.com** → Sign up → Complete KYC (Aadhaar/PAN required)
2. **Settings → API Keys** → Generate Key Pair
3. Copy `Key ID` (rzp_live_...) and `Key Secret`
4. **Settings → Webhooks** → Add endpoint:
   - URL: `https://YOUR-N8N-URL/webhook/razorpay-webhook`
   - Events: `payment_link.paid`, `subscription.activated`, `subscription.halted`, `subscription.cancelled`
5. **Products → Subscriptions** → Create Plan:
   - Name: PostBot AI Pro
   - Amount: ₹6,999
   - Interval: monthly
   - Copy the `plan_id`

### 📞 WhatsApp Business API (FREE via Meta — for outreach)
1. **business.facebook.com** → Create Business Account
2. **Meta for Developers** → Create App → WhatsApp product
3. Get Phone Number ID and permanent Access Token
4. Create message template called `payment_reminder` (needs Meta approval — 24hr)
5. For outreach: you can only message numbers that have opted in OR use conversational messages

> **Note on WhatsApp:** For cold outreach, WhatsApp has rules. Only send to numbers who have interacted with your business before, OR use a service like **Interakt** (₹999/month) or **WATI** which are official BSPs. For simplest start, just use email outreach (workflow 05) and add WhatsApp later.

---

## STEP 3 — Deploy n8n (FREE on Render)
**Time: 15 minutes**

1. **render.com** → Sign up → New → Web Service
2. Use Docker image: `n8nio/n8n`
3. Set environment variables:
   ```
   N8N_BASIC_AUTH_ACTIVE=true
   N8N_BASIC_AUTH_USER=admin
   N8N_BASIC_AUTH_PASSWORD=CHOOSE_STRONG_PASSWORD
   N8N_HOST=your-app.onrender.com
   N8N_PORT=5678
   N8N_PROTOCOL=https
   WEBHOOK_URL=https://your-app.onrender.com
   N8N_METRICS=false
   ```
4. Once live, go to `https://your-app.onrender.com` and log in
5. **Tip:** Set up **UptimeRobot** (free) to ping your n8n URL every 5 min so Render doesn't sleep it

---

## STEP 4 — Set Up n8n Credentials
**Time: 10 minutes**

In n8n → **Credentials** → Create these:

### Supabase
- Type: Supabase API
- Host: Your Supabase URL
- Service Role Secret: Your service_role key

### Razorpay (HTTP Basic Auth)
- Type: Basic Auth
- Name: `Razorpay API`
- Username: `rzp_live_YOUR_KEY_ID`
- Password: `YOUR_KEY_SECRET`

### Groq (HTTP Header Auth)
- Header Name: `Authorization`
- Header Value: `Bearer gsk_YOUR_GROQ_KEY`

### Resend (HTTP Header Auth)
- Header Name: `Authorization`
- Header Value: `Bearer re_YOUR_RESEND_KEY`

### Buffer (HTTP Header Auth)
- Header Name: `Authorization`
- Header Value: `Bearer YOUR_BUFFER_TOKEN`

### WhatsApp Business API (HTTP Header Auth)
- Header Name: `Authorization`
- Header Value: `Bearer YOUR_META_ACCESS_TOKEN`

---

## STEP 5 — Import n8n Workflows
**Time: 10 minutes**

n8n → **Workflows** → **Import from file** — import in this order:

1. `01-onboarding-payment.json` → **ACTIVATE**
2. `02-razorpay-webhook.json` → **ACTIVATE**
3. `03-daily-content.json` → **ACTIVATE**
4. `04-weekly-reports.json` → **ACTIVATE**
5. `05-cold-outreach.json` → activate later
6. `06-auto-support-reply.json` → **ACTIVATE**
7. `07-whatsapp-outreach.json` → activate later

**After importing each workflow:**
- Open it → click each node → select your credentials from dropdown
- Toggle **Active** (top right)

**Replace these in the workflows:**
- `YOUR-DOMAIN.com` → your actual domain
- `YOUR-OWN-EMAIL@gmail.com` → your email (to get payment alerts)
- `YOUR_PHONE_NUMBER_ID` → your WhatsApp Business phone number ID
- `YOUR-RAZORPAY-PORTAL-LINK` → your Razorpay customer portal link

---

## STEP 6 — Set Up Typebot (FREE Chatbot for Onboarding)
**Time: 20 minutes**

1. **typebot.io** → Sign up free
2. New bot → Build these questions:
   - "Aapka business ka naam kya hai?" (Business name)
   - "Aapka naam?" (Owner name)
   - "Aapka email address?" ← make required
   - "WhatsApp number?" ← make required
   - "Kis type ka business hai?" (salon/restaurant/gym/clinic/boutique/other)
   - "Tone kaisi chahiye?" (professional/casual/fun/energetic)
   - "Aapke target customers kaun hain?"
   - "Kin platforms pe post karna hai?" (Instagram/Facebook/LinkedIn/X — multi-select)
3. At the END → Add **Webhook** block:
   - Method: POST
   - URL: `https://YOUR-N8N-URL/webhook/postbot-onboarding`
   - Map all variables in the body
4. **Share** → Copy embed script → paste into `index.html`

---

## STEP 7 — Deploy Landing Page (FREE on Vercel)
**Time: 5 minutes**

1. **vercel.com** → Sign up → New Project → Upload `index.html`
2. Paste Typebot embed code where marked in the HTML
3. Deploy → free `yourproject.vercel.app` URL
4. Optional: connect a custom `.in` domain (₹600/year on GoDaddy/Namecheap)

---

## STEP 8 — Test Everything End-to-End

Run through this checklist before going live:

- [ ] Open landing page → complete Typebot chat as test customer
- [ ] Check Supabase `customers` table → new row with `status: pending`
- [ ] Check email → Razorpay payment link email should arrive
- [ ] Check WhatsApp → payment link message should arrive
- [ ] Click the Razorpay link → test payment with Razorpay test cards
- [ ] Check Supabase → `status` should change to `active`
- [ ] Welcome email should arrive in inbox
- [ ] YOU should receive payment alert email
- [ ] Manually run `03-daily-content` → check `posts` table and Buffer queue
- [ ] Manually run `04-weekly-reports` → check your email
- [ ] Send test support email → check auto-reply arrives within 60 seconds

---

## STEP 9 — Get Your First Indian Customers

### Free outreach sources:
- **Justdial** — scrape local business phone numbers and emails
- **Google Maps** — search "salon in [your city]" → get contact info
- **IndiaMART** → local business listings with email + WhatsApp
- **Instagram** → search `#[city]salon`, `#[city]restaurant` etc → DM them

### Add to outreach table:
In Supabase → Table Editor → `outreach` table → Add rows (or import CSV):
```
business_name, email, phone, city, niche
"Sharma Salon", "sharma@gmail.com", "9876543210", "Delhi", "salon"
```

### Then activate:
- Workflow `07-whatsapp-outreach` → runs Mon & Wed, 15 businesses/session
- Workflow `05-cold-outreach` → runs Mon, 20 emails/session

### Manual channels:
- Post in local Facebook business groups
- DM businesses: *"Aapke liye social media automate karta hoon — ₹6,999/month. Free demo?"*
- List on Fiverr/Internshala as "AI Social Media Manager"
- Post in LinkedIn groups for Indian SMBs

---

## TROUBLESHOOTING

**"Typebot webhook not firing"**
→ Webhook URL in Typebot must exactly match the n8n webhook node URL

**"Razorpay webhook not working"**
→ Razorpay Dashboard → Webhooks → check event log → verify URL is correct

**"Groq not generating posts"**
→ Check API key, model name should be `llama3-70b-8192`

**"Buffer not posting"**
→ Reconnect Buffer account, verify Profile IDs are correct in customer record

**"n8n on Render sleeping"**
→ UptimeRobot (free) → ping n8n URL every 5 minutes

**"WhatsApp messages not sending"**
→ Your message templates need Meta approval first. Until approved, use email outreach only.

---

## FILES IN THIS PACKAGE

```
postbot-india/
├── index.html                        ← Landing page (₹6,999 pricing)
├── supabase-schema.sql               ← Database schema (run in Supabase)
├── SETUP-GUIDE.md                    ← This file
├── 01-onboarding-payment.json        ← Typebot → Razorpay → Email + WhatsApp
├── 02-razorpay-webhook.json          ← Payment confirmed → activate account
├── 03-daily-content.json             ← AI generates + publishes posts daily
├── 04-weekly-reports.json            ← Sunday report emails to all customers
├── 05-cold-outreach.json             ← Cold email to businesses (activate later)
├── 06-auto-support-reply.json        ← AI auto-replies to support emails ← NEW
└── 07-whatsapp-outreach.json         ← WhatsApp + email outreach ← NEW
```

---

*Free stack: Supabase · Groq · n8n (Render free) · Buffer (free) · Resend (free) · Razorpay (2% fee) · Vercel (free) · Typebot (free)*

*Running cost until ₹1 lakh/month revenue: essentially ₹0. After that, maybe ₹1,000–2,000/month.*

*You set it up once. Then you get paid.*
