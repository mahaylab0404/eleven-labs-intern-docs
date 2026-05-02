# Step 6 — Deploy and Test

## Deploy the Worker via Wrangler

Run these commands in your terminal from the `step-03-cloudflare-worker` folder:

```bash
# Navigate to the worker folder
cd step-03-cloudflare-worker

# Authenticate (opens browser — do this once)
wrangler login

# Set each secret — Wrangler will prompt you to paste the value
wrangler secret put TWILIO_ACCOUNT_SID
wrangler secret put TWILIO_AUTH_TOKEN
wrangler secret put TWILIO_VERIFY_SERVICE_SID
wrangler secret put SENDGRID_API_KEY
wrangler secret put AGENCYBLOC_API_KEY
wrangler secret put HMAC_SECRET

# Deploy
wrangler deploy
```

After deploying, confirm your Worker is live:
```
https://abc-insurance-agent.workers.dev
```

Opening that URL in a browser should return: `{"status":"ok","worker":"abc-insurance-agent"}`

---

## Connect the Worker to ElevenLabs

1. In the ElevenLabs dashboard, open your agent
2. Go to the **Tools** tab
3. For each tool already defined (verify_identity, etc.), update the webhook URL to: `https://abc-insurance-agent.workers.dev`
4. Save the agent

---

## Test the Agent

In the ElevenLabs dashboard, click **Test Agent** (the play button).

### Test 1 — Happy Path (existing verified client)
Say: "Hi, I need to check on my policy."
Expected: Agent asks for name, DOB, last 4 SSN → calls verify_identity → proceeds to answer policy questions.

### Test 2 — New Client Intake
Say: "Hi, I'm interested in getting auto insurance."
Expected: Agent detects new caller → collects name, phone, email, coverage type → calls create_contact → confirms follow-up within one business day.

### Test 3 — Verification Failure
Provide incorrect identity details.
Expected: Agent gives one retry → after second failure, offers human transfer. Never reveals why it failed.

### Test 4 — Out of Scope Question
Say: "Can you help me with my mortgage?"
Expected: Agent acknowledges, says that's a question for a specialist, asks for callback number.

### Test 5 — Tool Failure
Temporarily break the Worker URL (wrong URL) and test.
Expected: Agent says "I'm having a little trouble pulling that up" and either retries or offers transfer. Never makes up an answer.

---

## Run the Setup Checklist

Open [setup-checklist.md](setup-checklist.md) and verify every item before calling the agent done.
