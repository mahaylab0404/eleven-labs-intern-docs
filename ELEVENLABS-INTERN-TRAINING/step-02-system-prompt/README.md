# Step 2 — System Prompt

## What Is This?

The system prompt is the brain of the agent. It controls:
- What the agent says and how it says it
- What information it's allowed to share vs. what requires verification
- How it handles every tool, every error, and every edge case
- What it will never do

A poorly written system prompt will break the agent no matter how good the workflow or tools are.

---

## The 10-Section Structure

Always write system prompts in this exact order. Each section has a specific job:

| # | Section | What It Controls |
|---|---------|-----------------|
| 1 | ROLE | What the agent is, who it works for, what it handles |
| 2 | PERSONALITY | Tone, energy, speech patterns — sounds human or robotic |
| 3 | MAIN GOAL | One sentence: the agent's primary job |
| 4 | PUBLIC vs PROTECTED INFORMATION | What it can say freely vs. what requires verification first |
| 5 | CONVERSATION STYLE RULES | One question at a time, echo back details, no over-apologizing |
| 6 | SPEECH & NUMBER HANDLING | Phone numbers digit-by-digit, OTP codes with pauses, dollar amounts in words |
| 7 | WORKFLOW DEFINITIONS | Step-by-step call flows by name (verification flow, intake flow) |
| 8 | TOOL RULES | One subsection per tool — when to use it, inputs, success, failure |
| 9 | GUARDRAILS | "Never" rules — the hard limits the agent must never cross |
| 10 | ERROR HANDLING & CLOSING | What to say when a tool fails, how to close the call |

---

## How to Generate This With Claude Code

Once you have the business brief, open Claude Code and say:

> "Using this business brief, generate a complete ElevenLabs system prompt following the 10-section structure in this exact order: ROLE, PERSONALITY, MAIN GOAL, PUBLIC vs PROTECTED INFORMATION, CONVERSATION STYLE RULES, SPEECH & NUMBER HANDLING, WORKFLOW DEFINITIONS, TOOL RULES, GUARDRAILS, ERROR HANDLING & CLOSING. The agent speed is 0.98. The tools are: verify_identity, send_verification_code, check_verification_code, create_contact, send_email, log_activity."

Then paste the business brief after it.

---

## What to Check Before Using It

After Claude Code generates the prompt, verify:

- [ ] All 10 sections are present in the correct order
- [ ] Speed is stated as 0.98 in the ROLE section
- [ ] GUARDRAILS section has explicit "never" rules
- [ ] PROTECTED INFORMATION section exists and lists what requires verification
- [ ] Every tool has its own subsection in TOOL RULES with success + failure handling
- [ ] WORKFLOW DEFINITIONS names each call flow step by step

---

## The ABC Insurance System Prompt

Open [abc-insurance-system-prompt.md](abc-insurance-system-prompt.md) — this is the completed system prompt. Copy the entire contents and paste it into the **System Prompt** field in ElevenLabs (Step 5 will show you exactly where).
