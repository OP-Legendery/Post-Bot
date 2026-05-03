# Post-Bot SaaS System

Audit, repair, and optimize the Post-Bot SaaS system by restructuring it into a modular Node.js architecture.

## Architecture

The system is now modularized into the following structure:

- `src/config/`: Configuration (Supabase client, env vars).
- `src/controllers/`: Route handlers.
- `src/services/`: Core business logic (AI, scoring, reports).
- `src/routes/`: API and webhook route definitions.
- `src/engine/`: The n8n workflow execution engine.
- `src/workflows/`: Store the original n8n .json exports.
- `public/`: Front-end dashboard.

## Key Features

### 1. Modular Architecture
Separation of concerns between routing, business logic, and database access.

### 2. Supabase Integration
Replaced local JSON persistence with a PostgreSQL backend via Supabase.

### 3. Workflow Engine
A custom runner to execute n8n JSON exports directly within the application.

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables in `.env`.
3. Start the server: `npm start`
