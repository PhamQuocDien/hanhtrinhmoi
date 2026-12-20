# Hanh Trinh Moi - n8n workflows

## Learning Event Intake

Import `HTM-Learning-Event-Intake.json` into the self-hosted n8n instance.

1. Open the **Receive HTM event** Webhook node.
2. Create/select an **Header Auth** credential. Set the header name to `X-HTM-Webhook-Secret` and the value to the exact `N8N_WEBHOOK_SECRET` configured on the Hanh Trinh Moi Render service.
3. Save the workflow and activate it.
4. The production webhook URL is `https://<n8n-host>/webhook/htm/learning-events`. Do not use the `/webhook-test/` URL.
5. Set `N8N_WEBHOOK_URL` to that URL on the Hanh Trinh Moi Render service. Set the same secret in `N8N_WEBHOOK_SECRET`. Redeploy the app after saving.

The app sends only allowlisted event metadata: grade, subject code, assessment type, score band, pass/fail flag, model version and agent mode. It never sends student IDs, email addresses, names, answer text, or chat prompts. The workflow validates the event type and redacts the event again before responding.

## Suggested automations

- Notify a teacher/admin when an assessment is below the configured pass threshold (configure an email/Telegram/Slack destination credential in n8n).
- Create a weekly summary from event aggregates, not learner-level chat logs.
- Alert an administrator if HTM AI starts falling back repeatedly or the learning model is retrained.

## Safety

- Keep the webhook inactive until the Header Auth credential is configured.
- Do not connect the workflow to database delete/update tools.
- Keep execution-data retention short. Successful executions should store only redacted event metadata.
- n8n and its Postgres database are separate from the HTM learning database. Never point n8n's `DB_POSTGRESDB_*` variables at the MongoDB Atlas cluster.
