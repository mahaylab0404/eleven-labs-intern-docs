# ElevenLabs Conversational Agent — Intern Training

## What We're Building

A fully working voice agent for **ABC Insurance** — a Miami insurance agency that handles inbound calls, verifies client identities, and registers new clients.

By the end of this training you will have built and deployed this agent yourself, live, by following each step in order.

---

## How This Works

Each `step-XX` folder covers one stage of the build. Every folder has:

1. A `README.md` that explains **what** this piece of the agent is and **why** it matters
2. The **completed artifact** — ready to copy-paste directly into ElevenLabs, Cloudflare, or your terminal

You don't write any of this by hand. You use **Claude Code** to generate it. Your job is to understand what it's producing so you can verify it's correct and catch mistakes before deploying.

---

## The Pipeline

```
Step 1 — Business Brief       Gather all the info before touching anything
Step 2 — System Prompt        The brain of the agent (what it says and how)
Step 3 — Cloudflare Worker    The backend that handles tool calls (verify identity, send OTP, etc.)
Step 4 — Knowledge Base       Reference documents the agent searches during a call
Step 5 — Agent Config         Every setting in the ElevenLabs dashboard
Step 6 — Deploy & Test        Wrangler CLI deploy + connect + test checklist
```

---

## Before You Start

Make sure you have all of these installed and ready:

- [ ] Node.js — nodejs.org
- [ ] Wrangler CLI — `npm install -g wrangler`
- [ ] Wrangler authenticated — `wrangler login`
- [ ] Cloudflare account — cloudflare.com (free)
- [ ] ElevenLabs account — elevenlabs.io (free)
- [ ] Claude Code installed

---

Start with [step-01-business-brief](step-01-business-brief/README.md).
