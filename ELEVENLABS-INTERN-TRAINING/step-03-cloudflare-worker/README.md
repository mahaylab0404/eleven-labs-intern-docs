# Step 3 — Cloudflare Worker

## What Is This?

When the ElevenLabs agent calls a tool (like `verify_identity`), it sends an HTTP POST request to a URL. That URL is your **Cloudflare Worker** — a lightweight serverless function running on Cloudflare's network.

The Worker receives the tool call, runs the logic (checking the CRM, sending an OTP via Twilio, logging activity), and returns a JSON response. The agent reads that response and decides what to say next.

**Without a Worker, tools don't work.** The agent would have nothing to call.

---

## How to Generate This With Claude Code

Once you have the business brief, open Claude Code and say:

> "Generate a Cloudflare Worker for an ElevenLabs voice agent. The worker needs to handle these tools: verify_identity, send_verification_code, check_verification_code, create_contact, send_email, log_activity. The CRM is AgencyBloc. Use Twilio Verify for OTP. Use SendGrid for email. All secrets must come from environment variables — nothing hardcoded. Every code path must return valid JSON. Include a wrangler.toml."

Then paste the business brief after it.

---

## Critical Rules — Check These Before Deploying

- **No hardcoded secrets** — API keys, account SIDs, tokens must all use `env.VARIABLE_NAME`
- **Every path returns JSON** — even errors must return `{ "error": "message" }`, never a plain string or empty response
- **Tool names must match exactly** — if ElevenLabs sends `tool_name: "verify_identity"`, your Worker must check for exactly `"verify_identity"` (not `"verifyIdentity"`, not `"VerifyIdentity"`)
- **Always handle failures gracefully** — if the CRM is down, return `{ "success": false, "error": "CRM unavailable" }` so the agent knows what to tell the caller

---

## How to Deploy With Wrangler

Run these commands in your terminal in order:

```bash
# 1. Navigate into the worker folder
cd step-03-cloudflare-worker

# 2. Authenticate with Cloudflare (opens browser)
wrangler login

# 3. Set your secrets — run one command per secret, Wrangler will prompt you to paste the value
wrangler secret put TWILIO_ACCOUNT_SID
wrangler secret put TWILIO_AUTH_TOKEN
wrangler secret put TWILIO_VERIFY_SERVICE_SID
wrangler secret put SENDGRID_API_KEY
wrangler secret put AGENCYBLOC_API_KEY
wrangler secret put HMAC_SECRET

# 4. Deploy
wrangler deploy
```

After deploying, your Worker is live at:
```
https://abc-insurance-agent.workers.dev
```

Copy that URL — you'll need it in Step 5 when connecting the Worker to the ElevenLabs agent.

---

## The ABC Insurance Worker

Open [abc-insurance-worker.js](abc-insurance-worker.js) — this is the complete Worker. Copy the entire contents and paste it into a new Cloudflare Worker (Workers & Pages → Create → Worker → paste code). Then follow the deploy steps above.
