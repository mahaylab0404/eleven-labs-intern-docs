# ElevenLabs Agent Workflow

Every agent we build has the same 5 pieces in the same order.

---

## 1. Business Brief

Answer 9 questions before touching anything. These answers drive every decision after this.

- **Business name** — used in the agent name and prompt
- **Industry** — shapes tone, vocabulary, and guardrails
- **CRM / services** — determines which tools to build (AgencyBloc, Twilio, SendGrid, etc.)
- **Use cases** — determines the call flows (verification, intake, FAQ)
- **Target audience** — shapes how the agent communicates
- **Tone** — warm, professional, clinical, friendly
- **Compliance** — HIPAA, financial, or general — determines what's protected
- **Area code** — for Twilio phone number
- **Email domain** — for SendGrid

> Vague brief = broken agent. Don't build until all 9 are answered.

---

## 2. System Prompt

The brain of the agent. Always 10 sections, always in this order:

1. **ROLE** — who it is, who it works for, what it handles
2. **PERSONALITY** — tone, speech patterns, how it adapts to the caller
3. **MAIN GOAL** — one sentence, the agent's primary job
4. **PUBLIC vs PROTECTED** — what it can say freely vs. what requires verification first
5. **CONVERSATION STYLE** — one question at a time, echo back details, no over-apologizing
6. **SPEECH & NUMBER HANDLING** — phone numbers digit by digit, OTP with pauses, dollars in words
7. **WORKFLOW DEFINITIONS** — step-by-step call flows by name
8. **TOOL RULES** — one subsection per tool: when to use it, inputs, success, failure
9. **GUARDRAILS** — "Never" rules — hard limits the agent cannot cross
10. **ERROR HANDLING & CLOSING** — what to say when tools fail, how to end the call

**Most important sections:** 4 (what's protected), 9 (what it can never do).

---

## 3. Cloudflare Worker

Serverless function that handles tool calls. When the agent needs to act — verify identity, send an OTP, create a contact — it sends a POST request to the Worker URL. The Worker calls the CRM or Twilio or SendGrid and returns JSON.

**Two rules:**
- Never hardcode secrets — use `env.VARIABLE_NAME` via `wrangler secret put`
- Every code path returns valid JSON — success or failure, always JSON

**Tool names must match exactly** between ElevenLabs and the Worker. One character off = silent failure.

Deployed via terminal: `wrangler deploy` → live URL → paste into ElevenLabs tools.

---

## 4. Knowledge Base

Documents the agent searches during a call to answer questions accurately.

- **Reference data only** — business facts, FAQs, industry info
- **Not instructions** — those go in the system prompt
- **One topic per file**, under 500 tokens each
- Upload as separate documents in the ElevenLabs KB tab

---

## 5. Agent Config in ElevenLabs

These settings never change:

| Setting | Value |
|---------|-------|
| LLM | `claude-3-7-sonnet` |
| TTS Model | `eleven_v3_conversational` |
| Speed | `0.98` |
| Turn Mode | `patient` |

Speed 0.98 and turn mode patient are non-negotiable on every agent we build.

---

## How It Connects

```
Caller speaks → ElevenLabs → Claude reads system prompt → responds
If tool needed → POST to Cloudflare Worker → Worker hits CRM/Twilio/SendGrid → returns JSON
If question asked → searches Knowledge Base → answers from docs
```

---

Open `ELEVENLABS-CONFIG.md` and let's build it.
