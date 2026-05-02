# ABC Insurance — Agent Settings

Copy-paste these values into the ElevenLabs dashboard.

---

## Basic Settings

| Field | Value |
|-------|-------|
| Agent Name | `abc-insurance-agent` |
| First Message | `Thank you for calling ABC Insurance, this is Maya. How can I help you today?` |
| Primary Language | English |
| Additional Languages | Spanish, Portuguese (Brazil), French |

---

## LLM Settings

| Field | Value |
|-------|-------|
| Model | `claude-3-7-sonnet` |
| System Prompt | *(paste full contents of step-02-system-prompt/abc-insurance-system-prompt.md)* |

---

## Voice Settings

| Field | Value |
|-------|-------|
| TTS Model | `eleven_v3_conversational` |
| Speed | `0.98` |
| Turn Mode | `patient` |
| Voice | *(confirm with supervisor — choose warm, professional female voice)* |

---

## Tools — Webhook

**Worker URL:** `https://abc-insurance-agent.workers.dev`
**Method:** POST

### Tool Definitions (enter each one separately)

**verify_identity**
```
Name: verify_identity
Description: Verifies the identity of an existing client using their name, date of birth, and last 4 digits of SSN. Must be called before sharing any protected account information.
Parameters:
  - name (string, required): Full name of the caller
  - date_of_birth (string, required): Date of birth in YYYY-MM-DD format
  - ssn_last4 (string, required): Last 4 digits of Social Security Number
```

**send_verification_code**
```
Name: send_verification_code
Description: Sends a one-time SMS verification code to the phone number on file. Requires a valid identity_token from verify_identity.
Parameters:
  - identity_token (string, required): Token returned by verify_identity
```

**check_verification_code**
```
Name: check_verification_code
Description: Checks the OTP code provided by the caller against the one sent via SMS.
Parameters:
  - identity_token (string, required): Token returned by verify_identity
  - code (string, required): The 4-digit code the caller received
```

**create_contact**
```
Name: create_contact
Description: Creates a new contact record in the CRM for a new caller who wants to be followed up with.
Parameters:
  - name (string, required): Full name
  - phone (string, required): Phone number
  - email (string, optional): Email address
  - coverage_type (string, optional): Type of coverage they're interested in
```

**send_email**
```
Name: send_email
Description: Sends a post-call summary email to the caller. Requires OTP verification to have been completed.
Parameters:
  - verified_session_token (string, required): Token returned by check_verification_code
  - to_email (string, required): Recipient email address
  - subject (string, required): Email subject line
  - body (string, required): Email body text
```

**log_activity**
```
Name: log_activity
Description: Logs the call activity for audit and record-keeping. Call at the end of every interaction where an action was taken.
Parameters:
  - caller_name (string, required): Name of the caller
  - action_taken (string, required): What was done during the call
  - outcome (string, required): Result of the call
```

---

## Standard Tools (enable these in the ElevenLabs tools panel)

- `end_conversation`
- `detect_language`
- `skip_turn`
