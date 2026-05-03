# PostBot Runtime Test Plan

## Setup/access confirmation

- Local environment is available: Node `v22.12.0`, npm `10.8.3`.
- The app is reachable locally at `http://127.0.0.1:3000`.
- No login, API keys, or paid services are required for this test because the core app runs on Node built-ins and JSON storage.
- No configured secrets are available or needed.
- PR CI/comments are not applicable: the user provided an uploaded zip, and `/home/ubuntu/work/postbot-unpacked` is not a git repository.

## Code evidence used to build the plan

- Hero entry point includes **Run Automation**: `/home/ubuntu/work/postbot-unpacked/index.html:158-162`.
- Sidebar exposes **Campaigns**, **Tasks**, and **Payments** tabs: `/home/ubuntu/work/postbot-unpacked/index.html:216-227`.
- New user-visible feature cards describe campaign planner, task board, and payment simulator: `/home/ubuntu/work/postbot-unpacked/index.html:196-203`.
- Campaign, task, and payment UI renderers show exact expected text/status values: `/home/ubuntu/work/postbot-unpacked/index.html:420-440`.
- Dashboard reload renders campaigns, tasks, and payments from `/api/dashboard`: `/home/ubuntu/work/postbot-unpacked/index.html:456-460`.
- Backend creates campaign defaults, KPIs, milestones, task records, payment records, and automation work: `/home/ubuntu/work/postbot-unpacked/server.js:476-566`.
- Backend persists automation, campaigns, tasks, and payments through API routes: `/home/ubuntu/work/postbot-unpacked/server.js:858-862` and `/home/ubuntu/work/postbot-unpacked/server.js:962-1026`.

## Primary flow: prove the new free full-stack operating workflow works end-to-end

### Test 1 — Campaign creation creates visible campaign + milestone tasks

1. Open `http://127.0.0.1:3000` in the browser and click **Open Dashboard**.
2. Click the **Campaigns** tab.
3. In the **Launch Campaign** form, leave the demo customer selected and enter:
   - Name: `Test 30 Day Growth Sprint`
   - Goal: `Book five demo calls`
   - Offer: `Free local growth audit`
   - Days: `30`
4. Click **Create Campaign + Tasks**.

Pass/fail criteria:

- The **Campaigns** list must show `Test 30 Day Growth Sprint`.
- The campaign card must show `Book five demo calls`.
- The campaign tags must include `active`.
- The campaign tags must include `40 posts` for the seeded demo customer's four platforms over 30 days.
- After switching to **Tasks**, the board must include milestone task text starting with `Day 1: Refresh business profile and generate the first week of posts.`

### Test 2 — Task board status update visibly moves a task to Done

1. In the **Tasks** tab, add a task with:
   - Title: `Verify free stack launch`
   - Owner: `founder`
   - Priority: `high`
   - Status: `open`
2. Click **Add Task**.
3. In the **open** column, click **Mark Done** on `Verify free stack launch`.

Pass/fail criteria:

- Before clicking **Mark Done**, the `open` column must contain `Verify free stack launch`.
- After clicking **Mark Done**, the `done` column must contain `Verify free stack launch`.
- The same task should no longer show a **Mark Done** button after it is in the `done` column.

### Test 3 — Payment simulator creates and closes a local payment record

1. Click the **Payments** tab.
2. In the **Draft Payment Link** form, leave the demo customer selected and enter:
   - Amount INR: `6999`
   - Due in days: `7`
   - Note: `Runtime test payment`
3. Click **Create Payment Record**.
4. Click **Mark Paid** on the new payment card.

Pass/fail criteria:

- Before marking paid, the payment card must show `₹6,999`.
- Before marking paid, the payment card must show `Runtime test payment`.
- Before marking paid, the payment card status tag must be `draft`.
- After clicking **Mark Paid**, the same card status tag must be `paid`.
- After marking paid, the card must no longer show a **Mark Paid** button.

### Test 4 — Automation runner creates visible automated work

1. Return to the top hero area.
2. Click **Run Automation**.
3. Click **Content**.
4. Click **Tasks**.
5. Click **Overview** and inspect **Activity**.

Pass/fail criteria:

- A toast must report automation output in the format `Automation ran: <number> generated, <number> published.`
- The **Content** tab must show at least one post with status `POSTED`.
- The **Tasks** tab must show a task containing `Review tomorrow's Jaipur Glow Studio posts`.
- The **Activity** panel must contain an `automation` entry mentioning generated, published, and task counts.
