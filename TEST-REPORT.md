# PostBot UI Test Report

All planned runtime UI tests passed on the local app at `http://127.0.0.1:3000`.

Recording: `/home/ubuntu/screencasts/rec-4c2a7143-ba3f-406f-8887-d9eac66d53bf/rec-4c2a7143-ba3f-406f-8887-d9eac66d53bf-edited.mp4`

## Results

- Passed — Campaign creation displayed `Test 30 Day Growth Sprint`, `Book five demo calls`, `active`, and `40 posts`.
- Passed — Campaign creation generated milestone tasks, including `Day 1: Refresh business profile and generate the first week of posts.`
- Passed — Task `Verify free stack launch` moved from `open` to `done` and no longer showed `Mark Done`.
- Passed — Payment record displayed `₹6,999`, `Runtime test payment`, changed from `draft` to `paid`, and no longer showed `Mark Paid`.
- Passed — Automation toast reported `4 generated, 3 published`.
- Passed — Content queue showed `POSTED` items after automation.
- Passed — Task board showed `Review tomorrow's Jaipur Glow Studio posts`.
- Passed — Activity panel showed an `automation` entry with generated/published/task counts.

## Evidence

| Campaign created | Task completed |
|---|---|
| ![Campaign shows active and 40 posts](https://app.devin.ai/attachments/7b034664-bd41-479c-a343-102f043aad8c/screenshot_ae18eae4d9fc420ab9c35752c79fd52e.png) | ![Task moved to done column](https://app.devin.ai/attachments/fdc61cf1-b49b-473b-ad04-1ea5568823ff/screenshot_09c68948734e479b8f29fd5b170e0b40.png) |
| Campaign card shows custom goal, active status, and 40 posts. | Task is in Done column without a Mark Done button. |

| Payment draft-to-paid | Automation toast |
|---|---|
| ![Payment marked paid](https://app.devin.ai/attachments/7224b9ff-acf1-4522-b5ab-4dc800134328/screenshot_490c8a1fabf54c68b330728057b4d45a.png) | ![Automation toast counts](https://app.devin.ai/attachments/a4990420-4f1a-4207-83a6-bab8ce64713e/screenshot_f5360e033ebd40cb935adf100a79f417.png) |
| Runtime test payment changed to paid. | Toast reports 4 generated and 3 published. |

| Posted content | Automation task |
|---|---|
| ![Content queue posted items](https://app.devin.ai/attachments/4cbb4692-21a0-4ab1-83f4-d97d7177b91d/screenshot_bf24c511ea734b2685477c9eb2d64da1.png) | ![Task board automation review task](https://app.devin.ai/attachments/ba1b3e14-fcfe-46c6-b1e8-79fbc2902787/screenshot_c55b3a14ed9f41ab9c0894f9d33dc4c6.png) |
| Content queue shows POSTED LinkedIn/X items. | Task board shows tomorrow review task. |

| Activity entry |
|---|
| ![Activity panel automation entry](https://app.devin.ai/attachments/c8478e76-a3ec-4531-a2b9-79d5d14b93b7/screenshot_d79318a79e134152912d4f761bc2ac3c.png) |
| Activity shows automation run with generated, published, and task counts. |

## Notes

- `wmctrl` was not installed, so Chrome was put into fullscreen with F11 before recording.
- PR/CI checks were not applicable because the user provided a zip file, not a git repository.
