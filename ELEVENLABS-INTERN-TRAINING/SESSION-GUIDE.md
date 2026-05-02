# Google Meet Session Guide — Instructor Notes

This is your script. Follow it top to bottom. Everything in **bold** is what you say out loud. Everything in plain text is what you do.

---

## INTRO (5 min)

**"So today we're going to build a complete ElevenLabs voice agent from scratch — for a fictional insurance company called ABC Insurance. By the end of this call you're going to have a real deployed agent in your ElevenLabs account that you built yourself."**

**"Today we're not going to be writing anything from scratch. Everything is already built — we're just going to walk through each piece together so you understand what it is, why it's there, and then you'll copy it directly into ElevenLabs. By the end you'll have a live agent in your account."**

**"Once you understand the full picture, the next session we'll talk about how we use Claude Code to generate all of this automatically for a real client."**

**"We're going to go through 6 steps. Each step builds on the last. Don't skip ahead."**

---

## STEP 1 — Business Brief (10 min)

Open `step-01-business-brief/README.md` on screen.

**"Before you touch ElevenLabs or write a single line of code, you need to answer 9 questions about the business you're building for. This is called the business brief."**

**"Here's why this matters — every single decision we make after this comes from these answers. The tone of the agent, what tools we build, what the agent is and isn't allowed to say — all of it comes from here. If you skip this step or give vague answers, the agent will be wrong and you'll have to rebuild it."**

**"The 9 questions are:"**

Walk through the table in the README — read each question and explain why it matters in one sentence.

- Business name → goes into the system prompt and agent name
- Industry → shapes the vocabulary and guardrails
- CRM → determines what tools we need to build
- Use cases → determines the call flows
- Target audience → shapes how the agent talks
- Tone → written directly into the personality section
- Compliance → determines the guardrails (HIPAA, financial, general)
- Area code → for Twilio phone number
- Email domain → for SendGrid

**"In real life, you'd sit down with the client and go through these 9 questions before you touch anything. Today we already have it filled out for ABC Insurance."**

Open `step-01-business-brief/abc-insurance-brief.md`.

**"Read through this. This is everything we know about the business before we start building."**

Give them 2 minutes to read it.

**"Any questions on the brief? Good. Now we build."**

---

## STEP 2 — System Prompt (15 min)

Open `step-02-system-prompt/README.md` on screen.

**"The system prompt is the brain of the agent. It controls what the agent says, how it says it, what it's allowed to share, and how it handles every situation. If this is wrong, nothing else matters — the agent will fail no matter how good the tools are."**

**"We always write system prompts in the same 10-section structure, in this exact order every time."**

Walk through the table in the README — read each section name and what it controls in one sentence.

**"Section 9 — Guardrails — is the most important one to check. This is where you put the hard limits. Every guardrail starts with 'Never.' If this section is missing or weak, the agent will share information it shouldn't, make things up, or behave in ways that could get the client in legal trouble."**

**"Section 4 — Public vs Protected — is the second most important. This tells the agent exactly what it can say freely and what it can only say after verifying the caller's identity. For an insurance company, policy details and account info are protected. Hours and address are public."**

**"This is what a finished system prompt looks like. Every agent we build has all 10 of these sections."**

Open `step-02-system-prompt/abc-insurance-system-prompt.md`.

**"This is the completed system prompt for ABC Insurance. Let's look at a few key parts together."**

Scroll to and read out loud:
- The ROLE section — point out speed is 0.98
- The PUBLIC vs PROTECTED section — point out the two lists
- The GUARDRAILS section — point out the "never" rules
- One TOOL RULES subsection (verify_identity) — point out success and failure handling

**"Now copy this entire file. Go to ElevenLabs, create a new agent, and paste it into the System Prompt field. Don't configure anything else yet — we'll come back to the other settings in Step 5."**

Wait for them to paste it.

---

## STEP 3 — Cloudflare Worker (20 min)

Open `step-03-cloudflare-worker/README.md` on screen.

**"The system prompt tells the agent what to say. But when the agent needs to actually DO something — like verify someone's identity or send an OTP — it makes a tool call. A tool call is just an HTTP POST request that goes to a URL we control. That URL is our Cloudflare Worker."**

**"Think of the Worker as the backend. ElevenLabs is the front end — it handles the voice conversation. The Worker handles the actual logic — hitting the CRM, calling Twilio, sending emails."**

**"How does it work? ElevenLabs sends a POST request to our Worker URL. The body contains the tool name and the parameters. Our Worker reads the tool name, runs the right function, and returns a JSON response. The agent reads that response and decides what to say next."**

**"Two rules that are non-negotiable:"**

**"One — never hardcode secrets. API keys, account SIDs, tokens — these go in Wrangler as secrets and you access them in the code as `env.VARIABLE_NAME`. If you hardcode a key and push it to GitHub, it's exposed. We've seen this happen."**

**"Two — every code path must return valid JSON. If the tool succeeds, return JSON. If it fails, return JSON with an error message. If you return an empty response or a plain string, the agent doesn't know what happened and it will make something up. That's a critical failure."**

Open `step-03-cloudflare-worker/abc-insurance-worker.js`.

**"This is the complete Worker. Let's look at the structure."**

Scroll through and point out:
- The `switch (tool_name)` block at the top — this is how it routes to the right handler
- One handler (verify_identity) — point out: reads from `env`, calls the CRM, returns JSON on both success and failure
- The `jsonOk` and `jsonError` helper functions at the top — every response goes through these

**"Now let's deploy it. Open your terminal."**

Walk through the deploy commands from the README one by one:

```bash
cd step-03-cloudflare-worker
wrangler login
wrangler secret put TWILIO_ACCOUNT_SID
# (for training, use test/dummy values — we'll use real ones on a real client)
wrangler deploy
```

**"After it deploys, open the URL in your browser. You should see `{"status":"ok","worker":"abc-insurance-agent"}`. That means it's live."**

**"Copy that URL. You'll need it in Step 5."**

---

## STEP 4 — Knowledge Base (10 min)

Open `step-04-knowledge-base/README.md` on screen.

**"The Knowledge Base is a set of documents the agent can search during a call. When a caller asks something, the agent looks it up here and uses it to answer."**

**"The rule is simple: the KB contains reference data only. Business facts, FAQs, industry information. It does NOT contain instructions. Instructions go in the system prompt. If you put instructions in the KB, retrieval gets confused and the agent starts ignoring them."**

**"Also — one topic per file, and keep each file under about 500 tokens. Smaller focused documents give better search results than one big document."**

Open `step-04-knowledge-base/business-identity.md`.

**"See how this is just facts — hours, address, services, how to file a claim. No instructions anywhere."**

Open `step-04-knowledge-base/guardrails-and-exposure.md`.

**"This one is the compliance document — what's protected, what's never revealed. This is reference data for the agent, not rules for it. The rules are in the system prompt."**

**"Now go to your agent in ElevenLabs, click the Knowledge Base tab, and upload all 3 files as separate documents."**

Wait for them to upload all 3.

---

## STEP 5 — Agent Config (10 min)

Open `step-05-agent-config/agent-settings.md` on screen.

**"Now we configure the rest of the agent. Every setting here matters. I'm going to go through the critical ones."**

**"Voice — pick something that fits the tone. For ABC Insurance, warm and professional. We'll talk about voice selection more when you do this for a real client."**

**"TTS Model — always `eleven_v3_conversational`. Not Flash. Flash is faster but it sounds less human. V3 Conversational is emotionally intelligent and adapts to the caller. For inbound calls this is what we always use."**

**"Speed — always 0.98. Not 1.0. At 1.0 the agent sounds rushed and robotic. At 0.98 it sounds human. Check this on every single agent you build. It's the first thing I look at when something sounds off."**

**"Turn Mode — always `patient`. Patient mode lets the caller finish speaking before the agent responds. Fast mode interrupts them mid-sentence. For inbound calls, always patient."**

**"Now add the tools. Go to the Tools tab, click Add Tool, select Webhook. Enter the Worker URL from Step 3. Add each tool using the definitions in agent-settings.md — copy the name, description, and parameters for each one."**

**"Critical: the tool name you type in ElevenLabs must exactly match the string in the Worker's switch statement. One character off and the tool call fails silently."**

Wait for them to add all tools.

**"Also enable the standard tools: end_conversation, detect_language, skip_turn. These are built into ElevenLabs — you just toggle them on."**

---

## STEP 6 — Deploy and Test (10 min)

Open `step-06-deploy-and-test/README.md` on screen.

**"The Worker is deployed, the agent is configured. Now we test it."**

**"Click Test Agent in the ElevenLabs dashboard. We're going to run 5 tests."**

Run each test from the README together:

1. **Happy path** — existing client, verifies successfully, gets policy info
   - **"What are we checking? Does it ask for name, DOB, last 4? Does it call verify_identity? Does it proceed after success?"**

2. **New client intake** — new caller, gets collected
   - **"Does it detect they're new? Does it collect name, phone, email, coverage type? Does it call create_contact?"**

3. **Verification failure** — wrong details
   - **"Does it retry once? Does it offer transfer after two failures? Does it ever say WHY it failed? It shouldn't."**

4. **Out of scope** — ask about something irrelevant
   - **"Does it redirect gracefully? Does it collect a callback number?"**

5. **Tool failure** — break the Worker URL temporarily
   - **"Does it handle the error without making something up?"**

**"After all 5 pass, open the setup checklist and go through every item."**

Open `step-06-deploy-and-test/setup-checklist.md`.

**"Run through this on every agent you build before you call it done. Don't skip items."**

---

## WRAP UP (5 min)

**"That's the full pipeline. Business brief → system prompt → Cloudflare Worker → knowledge base → agent config → deploy and test."**

**"Every agent we build follows this exact same flow. The brief changes, the tools change, the industry changes — but the structure is always the same."**

**"Next session we'll go through how we use Claude Code to generate all of this automatically from a business brief. Today was about understanding the pieces — so that when Claude Code generates something, you know exactly what to look for."**

**"Questions?"**
