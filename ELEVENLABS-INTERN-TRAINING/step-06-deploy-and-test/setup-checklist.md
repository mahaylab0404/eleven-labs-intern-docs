# Setup Checklist — ABC Insurance Agent

Run through every item before calling the agent done. Check each box.

---

## Pre-Build

- [ ] Business brief complete — all 9 questions answered
- [ ] All tools identified
- [ ] Call flows mapped before touching the dashboard

---

## System Prompt

- [ ] All 10 sections present in the correct order
- [ ] Speed stated as 0.98 in ROLE section
- [ ] GUARDRAILS section has explicit "never" rules
- [ ] PUBLIC vs PROTECTED section defines what requires verification
- [ ] Every tool has its own subsection in TOOL RULES
- [ ] Each tool subsection covers: when to use, required inputs, on success, on failure
- [ ] WORKFLOW DEFINITIONS names each flow step by step

---

## ElevenLabs Agent

- [ ] Agent name follows format: `abc-insurance-agent`
- [ ] First message written out loud — sounds natural
- [ ] System prompt pasted in full
- [ ] Voice selected
- [ ] Speed = `0.98`
- [ ] Turn mode = `patient`
- [ ] LLM = `claude-3-7-sonnet`
- [ ] TTS model = `eleven_v3_conversational`
- [ ] Primary language = English
- [ ] Additional languages = Spanish, Portuguese (Brazil), French

---

## Cloudflare Worker

- [ ] `wrangler.toml` has correct worker name
- [ ] All secrets set via `wrangler secret put` — nothing hardcoded in the JS file
- [ ] Worker deployed and URL is live (`https://abc-insurance-agent.workers.dev` returns 200)
- [ ] All 6 tool handlers present: verify_identity, send_verification_code, check_verification_code, create_contact, send_email, log_activity
- [ ] Every code path returns valid JSON
- [ ] Worker URL connected to ElevenLabs agent as webhook

---

## Tools in ElevenLabs

- [ ] All 6 custom tools defined with correct names (must match exactly what Worker checks)
- [ ] Standard tools enabled: end_conversation, detect_language, skip_turn
- [ ] Webhook URL set to Worker URL on each tool

---

## Knowledge Base

- [ ] `business-identity.md` uploaded as separate document
- [ ] `guardrails-and-exposure.md` uploaded as separate document
- [ ] `insurance-guide.md` uploaded as separate document
- [ ] All 3 documents show as searchable in agent KB tab

---

## Testing

- [ ] Happy path: verified caller, standard policy question — works end to end
- [ ] New client intake — contact created, follow-up confirmed
- [ ] Verification failure — retry once, then offers transfer, never reveals why it failed
- [ ] Out-of-scope question — redirected gracefully, callback number collected
- [ ] Tool failure — agent handles without making up an answer
- [ ] Agent sounds natural at speed 0.98 — not rushed, not robotic
- [ ] Language detection works — test with Spanish input
