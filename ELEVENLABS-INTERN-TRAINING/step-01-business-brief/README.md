# Step 1 — Business Brief

## What Is This?

Before you touch ElevenLabs, Cloudflare, or Claude Code, you need to know exactly what you're building. The business brief is the answer to 9 specific questions about the client. Every decision downstream — the system prompt, the tools, the workflow, the guardrails — comes from these answers.

**A vague brief = a broken agent.** This is the #1 reason agents get built incorrectly the first time.

---

## The 9 Questions

| # | Question | Why It Matters |
|---|----------|----------------|
| 1 | Business name | Used in the agent name and system prompt |
| 2 | Industry | Shapes tone, guardrails, and vocabulary |
| 3 | CRM / connected services | Determines which tools you need to build |
| 4 | Main use case(s) | Determines the call flows in the workflow |
| 5 | Target audience | Shapes personality and language complexity |
| 6 | Tone and personality | Written into the system prompt |
| 7 | Compliance requirements | Shapes the guardrails section |
| 8 | Preferred area code | For Twilio phone number provisioning |
| 9 | Email domain | For SendGrid provisioning |

---

## How to Do This With Claude Code

For a real client, open Claude Code and say:

> "I need to build an ElevenLabs voice agent for a new client. Ask me the 9 business interview questions one at a time and wait for my answer before asking the next one. When you have all 9 answers, output a completed business brief in markdown."

Claude Code will walk you through the interview conversationally — same way you'd interview a real client.

---

## The ABC Insurance Brief

Open [abc-insurance-brief.md](abc-insurance-brief.md) — this is the completed brief for the agent we're building today. Read through it before moving to Step 2.
