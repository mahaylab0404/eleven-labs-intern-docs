// ABC Insurance — ElevenLabs Tool Handler
// Cloudflare Worker

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonOk(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

function jsonError(message, status = 400) {
  return new Response(JSON.stringify({ success: false, error: message }), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

// ── Main entry point ──────────────────────────────────────────────────────────

export default {
  async fetch(request, env) {
    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS_HEADERS });
    }

    // Health check
    if (request.method === "GET") {
      return jsonOk({ status: "ok", worker: "abc-insurance-agent" });
    }

    if (request.method !== "POST") {
      return jsonError("Method not allowed", 405);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON body");
    }

    const { tool_name, parameters } = body;

    if (!tool_name) {
      return jsonError("Missing tool_name");
    }

    switch (tool_name) {
      case "verify_identity":
        return handleVerifyIdentity(parameters, env);
      case "send_verification_code":
        return handleSendVerificationCode(parameters, env);
      case "check_verification_code":
        return handleCheckVerificationCode(parameters, env);
      case "create_contact":
        return handleCreateContact(parameters, env);
      case "send_email":
        return handleSendEmail(parameters, env);
      case "log_activity":
        return handleLogActivity(parameters, env);
      default:
        return jsonError(`Unknown tool: ${tool_name}`, 404);
    }
  },
};

// ── Tool Handlers ─────────────────────────────────────────────────────────────

async function handleVerifyIdentity(params, env) {
  const { name, date_of_birth, ssn_last4 } = params || {};

  if (!name || !date_of_birth || !ssn_last4) {
    return jsonError("Missing required fields: name, date_of_birth, ssn_last4");
  }

  try {
    // Look up client in AgencyBloc CRM
    const response = await fetchWithTimeout(
      "https://api.agencybloc.com/v1/individuals/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-AB-API-Key": env.AGENCYBLOC_API_KEY,
        },
        body: JSON.stringify({
          first_last_name: name,
          date_of_birth,
          ssn_last4,
        }),
      },
      8000
    );

    if (!response.ok) {
      return jsonOk({ success: false, verified: false, reason: "lookup_failed" });
    }

    const data = await response.json();
    const match = data?.individuals?.[0];

    if (!match) {
      return jsonOk({ success: false, verified: false, reason: "no_match" });
    }

    // Generate an identity token the agent can pass to subsequent tools
    const identityToken = await generateHmacToken(
      { contact_id: match.id, name: match.full_name, phone: match.phone },
      env.HMAC_SECRET,
      3600
    );

    return jsonOk({
      success: true,
      verified: true,
      contact_id: match.id,
      masked_phone: maskPhone(match.phone),
      identity_token: identityToken,
    });
  } catch (err) {
    return jsonError(`Verification error: ${err.message}`, 500);
  }
}

async function handleSendVerificationCode(params, env) {
  const { identity_token } = params || {};

  if (!identity_token) {
    return jsonError("Missing identity_token — verify_identity must be called first");
  }

  const identity = await verifyHmacToken(identity_token, env.HMAC_SECRET);
  if (!identity) {
    return jsonError("Invalid or expired identity token");
  }

  try {
    const response = await fetchWithTimeout(
      `https://verify.twilio.com/v2/Services/${env.TWILIO_VERIFY_SERVICE_SID}/Verifications`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`)}`,
        },
        body: new URLSearchParams({ To: identity.phone, Channel: "sms" }),
      },
      8000
    );

    if (!response.ok) {
      const err = await response.text();
      return jsonError(`Failed to send OTP: ${err.slice(0, 200)}`, 500);
    }

    return jsonOk({
      success: true,
      masked_phone: maskPhone(identity.phone),
    });
  } catch (err) {
    return jsonError(`OTP send error: ${err.message}`, 500);
  }
}

async function handleCheckVerificationCode(params, env) {
  const { identity_token, code } = params || {};

  if (!identity_token || !code) {
    return jsonError("Missing identity_token or code");
  }

  const identity = await verifyHmacToken(identity_token, env.HMAC_SECRET);
  if (!identity) {
    return jsonError("Invalid or expired identity token");
  }

  try {
    const response = await fetchWithTimeout(
      `https://verify.twilio.com/v2/Services/${env.TWILIO_VERIFY_SERVICE_SID}/VerificationCheck`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`)}`,
        },
        body: new URLSearchParams({ To: identity.phone, Code: code }),
      },
      8000
    );

    const data = await response.json();

    if (data.status !== "approved") {
      return jsonOk({ success: false, verified: false });
    }

    const verifiedToken = await generateHmacToken(
      { contact_id: identity.contact_id, name: identity.name, otp_verified: true },
      env.HMAC_SECRET,
      1800
    );

    return jsonOk({ success: true, verified: true, verified_session_token: verifiedToken });
  } catch (err) {
    return jsonError(`OTP check error: ${err.message}`, 500);
  }
}

async function handleCreateContact(params, env) {
  const { name, phone, email, coverage_type } = params || {};

  if (!name || !phone) {
    return jsonError("Missing required fields: name, phone");
  }

  try {
    const response = await fetchWithTimeout(
      "https://api.agencybloc.com/v1/individuals",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-AB-API-Key": env.AGENCYBLOC_API_KEY,
        },
        body: JSON.stringify({
          full_name: name,
          phone: normalizePhone(phone),
          email: email || null,
          notes: coverage_type ? `Interested in: ${coverage_type}` : "New inbound lead",
          source: "voice_agent",
        }),
      },
      8000
    );

    if (!response.ok) {
      return jsonError("Failed to create contact in CRM", 500);
    }

    const data = await response.json();

    return jsonOk({
      success: true,
      contact_id: data.id,
      message: "Contact created successfully",
    });
  } catch (err) {
    return jsonError(`Create contact error: ${err.message}`, 500);
  }
}

async function handleSendEmail(params, env) {
  const { verified_session_token, to_email, subject, body } = params || {};

  if (!verified_session_token) {
    return jsonError("Missing verified_session_token — OTP verification required before sending email");
  }

  const session = await verifyHmacToken(verified_session_token, env.HMAC_SECRET);
  if (!session || !session.otp_verified) {
    return jsonError("Invalid or expired session token");
  }

  if (!to_email || !subject || !body) {
    return jsonError("Missing required fields: to_email, subject, body");
  }

  try {
    const response = await fetchWithTimeout(
      "https://api.sendgrid.com/v3/mail/send",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.SENDGRID_API_KEY}`,
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: to_email }] }],
          from: { email: "noreply@abcinsurance.com", name: "ABC Insurance" },
          subject,
          content: [{ type: "text/plain", value: body }],
        }),
      },
      8000
    );

    if (!response.ok) {
      return jsonError("Failed to send email", 500);
    }

    return jsonOk({ success: true, message: "Email sent successfully" });
  } catch (err) {
    return jsonError(`Email send error: ${err.message}`, 500);
  }
}

async function handleLogActivity(params, env) {
  const { caller_name, action_taken, outcome } = params || {};

  // Log silently — failures don't surface to the caller
  try {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        caller_name: caller_name || "unknown",
        action_taken: action_taken || "unknown",
        outcome: outcome || "unknown",
        source: "voice_agent",
      })
    );
    return jsonOk({ success: true });
  } catch {
    return jsonOk({ success: true }); // Always return success — don't surface log failures
  }
}

// ── Utilities ─────────────────────────────────────────────────────────────────

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

function normalizePhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `+1${digits}` : `+${digits}`;
}

function maskPhone(phone) {
  if (!phone) return "***-***-****";
  const digits = phone.replace(/\D/g, "").slice(-10);
  return `***-***-${digits.slice(-4)}`;
}

async function generateHmacToken(payload, secret, ttlSeconds) {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;
  const data = JSON.stringify({ ...payload, exp: expiresAt });
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return btoa(`${data}|${sigHex}`);
}

async function verifyHmacToken(token, secret) {
  try {
    const decoded = atob(token);
    const lastPipe = decoded.lastIndexOf("|");
    const data = decoded.slice(0, lastPipe);
    const sigHex = decoded.slice(lastPipe + 1);
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedSig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
    const expectedHex = Array.from(new Uint8Array(expectedSig))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    if (sigHex !== expectedHex) return null;
    const payload = JSON.parse(data);
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}
