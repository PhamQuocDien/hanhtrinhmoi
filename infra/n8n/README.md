# Run n8n locally for HTM

This Compose stack is for local development and workflow testing. It is not an always-on public n8n host.

## Start

1. Copy `.env.example` to `.env`.
2. Generate two different random secrets with `openssl rand -hex 32`; put one in `N8N_POSTGRES_PASSWORD` and the other in `N8N_ENCRYPTION_KEY`. Do not commit `.env`.
3. From this directory, run `docker compose up -d`.
4. Open `http://localhost:5678` and create the n8n owner account.
5. Import `n8n-workflows/HTM-Learning-Event-Intake.json` into n8n.
6. Create a Header Auth credential with header name `X-HTM-Webhook-Secret` and a random secret at least 24 characters long, then select it on the Webhook node and activate the workflow.
7. For the local app, set `N8N_WEBHOOK_URL=http://localhost:5678/webhook/htm/learning-events` only when the API and n8n run on the same host/network. For Render production, the webhook needs a public HTTPS address; localhost will not work.

To stop: `docker compose down`. To remove all local data, including Postgres and n8n credentials: `docker compose down -v` (destructive).

## Render Free limitation

The connected Render workspace currently has 25/25 service slots. Creating a new n8n web service or its PostgreSQL database is blocked until a slot is deliberately freed. Also, Render Free Postgres expires after 30 days and Free web services sleep after 15 minutes idle. Do not use this free setup as long-term storage for production n8n workflows.
