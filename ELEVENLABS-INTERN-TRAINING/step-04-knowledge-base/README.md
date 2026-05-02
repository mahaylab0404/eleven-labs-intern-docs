# Step 4 — Knowledge Base

## What Is This?

The Knowledge Base is a set of text documents the agent can search during a call. When a caller asks a question, the agent retrieves relevant chunks from these documents to answer accurately.

Think of it as the agent's reference library — facts it can look up, not instructions for how to behave (that goes in the system prompt).

---

## The Rules

**Include only reference data:**
- Business facts (hours, address, contact info, services)
- FAQs in Q&A format
- Industry knowledge (policy types, how claims work)
- Compliance rules (what's private, what's protected)

**Never include in the KB:**
- Instructions for the agent (those go in the system prompt)
- Tool descriptions (those go in the system prompt)
- Conversation patterns or personality rules (those go in the system prompt)

**Keep each file under 500 tokens (~2,000 characters).** Larger files slow down retrieval and produce worse results. One focused topic per file is better than one large combined file.

---

## How to Generate This With Claude Code

Open Claude Code and say:

> "Generate knowledge base documents for an ElevenLabs voice agent for ABC Insurance. Create 3 separate markdown files: one for business identity and contact info, one for guardrails and what must never be revealed, and one for insurance industry guide (policy types, claims, terminology). Keep each file under 500 tokens. Include only reference data — no instructions or conversation rules."

---

## How to Upload to ElevenLabs

1. Go to your agent in the ElevenLabs dashboard
2. Click the **Knowledge Base** tab
3. Click **+ Add Document**
4. Paste the content of each file (or upload the .md file directly)
5. Repeat for each document

Upload all 3 files as separate documents.

---

## The ABC Insurance KB Files

- [business-identity.md](business-identity.md) — company info, services, hours, contact
- [guardrails-and-exposure.md](guardrails-and-exposure.md) — what's protected, what never to reveal
- [insurance-guide.md](insurance-guide.md) — policy types, claims, industry terminology

Copy-paste each one and upload it as a separate document.
