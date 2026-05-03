# PostBot AI India — Free Full-Stack App

This package is now a runnable full-stack app, not just a landing page plus n8n exports.

## What is included

- Free local backend using Node.js built-in modules only.
- JSON-file persistence in `data/postbot.json`.
- Onboarding form that creates customers and starter content.
- Admin dashboard with customers, queued posts, outreach leads, campaigns, tasks, payments, support replies, reports, and activity.
- Local content-generation engine that works without paid AI APIs.
- Brand kit, copy kit, and 30-day strategy generation without paid AI APIs.
- Dashboard analytics with simulated reach, engagement, platform breakdowns, upcoming calendar, task count, and payment pipeline.
- Weekly report generation and simulated publishing metrics.
- Lead scoring and outreach pitch generator.
- Consent-first outreach status so WhatsApp follow-up is not encouraged without opt-in.
- Campaign planner that creates free 30/60/90-day growth sprints, milestones, and execution tasks.
- Kanban-style task board for founder/content/sales/support execution without a paid PM tool.
- Local payment-link simulator for Razorpay/UPI-ready records without needing a paid gateway during demos.
- One-click local automation runner that generates posts, simulates publishing, and creates review tasks.
- Support auto-reply/escalation endpoint.
- Safer local static serving that blocks direct access to the runtime `data/` database.
- Cleaner UI states with loading feedback, safer rendering, better error messages, and disabled buttons during actions.
- Export endpoint for full JSON portability.
- Existing n8n workflow JSON files and Supabase SQL schema remain available for optional external automation.

## Requirements

- Node.js 20+
- No npm package install is required.

## Run

```bash
npm start
```

Open `http://localhost:3000`.

## Verify

```bash
npm run lint
npm test
npm run build
```

This runs syntax checks and the backend integration tests.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Runtime status |
| `GET` | `/api/dashboard` | Dashboard data |
| `GET` | `/api/customers` | List customers |
| `POST` | `/api/customers` | Onboard customer and generate starter posts |
| `PATCH` | `/api/customers/:id` | Update customer |
| `GET` | `/api/posts` | List posts |
| `POST` | `/api/posts/generate` | Generate posts for one customer |
| `PATCH` | `/api/posts/:id` | Edit a post |
| `POST` | `/api/posts/:id/publish` | Simulate publishing and metrics |
| `GET` | `/api/calendar` | View the queued publishing calendar |
| `POST` | `/api/calendar/generate` | Generate posts for all active customers |
| `GET` | `/api/reports/weekly/:customerId` | Generate weekly report |
| `GET` | `/api/customers/:id/strategy` | Generate a free-stack 30-day growth strategy |
| `POST` | `/api/copykit` | Generate local bios, DMs, subjects, scripts, and hashtags |
| `POST` | `/api/support/reply` | Create AI-style support reply |
| `GET` | `/api/outreach` | List outreach leads |
| `POST` | `/api/outreach` | Score an outreach lead |
| `GET` | `/api/analytics` | Dashboard analytics summary |
| `POST` | `/api/automation/run` | Run the local automation simulator |
| `GET` | `/api/campaigns` | List campaigns |
| `POST` | `/api/campaigns` | Create campaign and milestone tasks |
| `GET` | `/api/tasks` | List execution tasks |
| `POST` | `/api/tasks` | Create task |
| `PATCH` | `/api/tasks/:id` | Update task |
| `GET` | `/api/payments` | List payment records |
| `POST` | `/api/payments` | Draft local payment link record |
| `PATCH` | `/api/payments/:id` | Update payment status |
| `POST` | `/api/competitor/audit` | Audit free-stack readiness |
| `GET` | `/api/export` | Export all data |

## Free-mode philosophy

The app is designed to run at ₹0 software cost locally or on a free Node host. Optional free-tier services from the original package can still be connected later: Supabase, Groq, Resend, Buffer, Razorpay, Meta WhatsApp, and n8n.

No secrets are committed. Put any real API keys in `.env` or your hosting provider’s secret manager.

For real outreach, get permission before WhatsApp or repeated follow-up. The local app marks leads without opt-in as `needs_consent`.
