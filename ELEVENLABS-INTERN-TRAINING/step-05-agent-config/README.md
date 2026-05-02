# Step 5 — Agent Configuration

## What Is This?

This is where you configure the agent in the ElevenLabs dashboard. Every field matters. The wrong setting here will break the agent even if the system prompt and Worker are perfect.

Navigate to: **Conversational AI → Agents → + Create Agent**

---

## Every Field Explained

### Agent Name
Format: `[businessname]-agent`
Example: `abc-insurance-agent`

Use lowercase with hyphens. This also becomes part of your agent's identifier in the API.

---

### First Message
The exact sentence the agent speaks the moment a call connects. This is the first impression.

**Rules:**
- Write it out loud before finalizing — if it sounds unnatural, rewrite it
- It should tell the caller who they reached and invite them to speak
- Don't make it too long — callers don't want a speech before they can talk

---

### Language
Set the primary language to **English**.

For Miami clients, also add: **Spanish**, **Portuguese (Brazil)**, **French** — the agent will auto-detect and switch.

---

### LLM Model
Always: `claude-3-7-sonnet`

This is the model that runs the conversation. Do not change it unless explicitly told to.

---

### System Prompt
Paste the full contents of [abc-insurance-system-prompt.md](../step-02-system-prompt/abc-insurance-system-prompt.md) here.

---

### Voice
Choose a voice from the ElevenLabs library that fits the tone (warm, professional). For ABC Insurance, a clear and calm female voice works well. Your supervisor will confirm the specific voice ID to use.

---

### TTS Model
Always: `eleven_v3_conversational`

**Why not Flash?** Flash is faster but sounds less human. `eleven_v3_conversational` is emotionally intelligent and adapts to context. For inbound calls this matters.

---

### Speed
Always: `0.98`

**Why not 1.0?** At 1.0 the agent sounds rushed and robotic. At 0.98 it sounds human. This is non-negotiable — check it on every agent you build.

---

### Turn Mode
Always: `patient`

**Why not fast?** Fast mode interrupts the caller mid-sentence. Patient mode waits for them to finish before responding. For inbound calls, always use patient.

---

### Tools
Add the Cloudflare Worker as a webhook tool:

1. Go to the **Tools** tab
2. Click **+ Add Tool → Webhook**
3. Enter your Worker URL: `https://abc-insurance-agent.workers.dev`
4. Set method to **POST**
5. Add each tool with its schema (name, description, parameters):
   - `verify_identity`
   - `send_verification_code`
   - `check_verification_code`
   - `create_contact`
   - `send_email`
   - `log_activity`

Also enable these standard ElevenLabs tools:
- `end_conversation`
- `detect_language`
- `skip_turn`

**Critical:** The tool name you enter in ElevenLabs must exactly match the `tool_name` string in your Worker code. One character difference = tool call fails.

---

See [agent-settings.md](agent-settings.md) for the exact copy-paste values for every field.
