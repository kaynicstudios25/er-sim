// netlify/functions/claude.js
// Handles three routes:
//   POST /api/chat       — sends student message, returns patient reply + instructor feedback
//   POST /api/tts        — converts patient text to speech audio (base64 wav)
//   POST /api/transcribe — converts student voice (base64 webm/wav) to text

exports.handler = async (event) => {
  console.log("CLAUDE FUNCTION INVOKED");
  console.log("Method:", event.httpMethod);
  console.log("Path:", event.path);
  // ── CORS headers (required for browser → Netlify Function calls) ──────────
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  // Preflight request
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  // ── Route by path ─────────────────────────────────────────────────────────
  const path = event.path.replace("http://localhost:8888/.netlify/functions/claude", "") || "/";

  try {
    if (path === "/tts" || path === "/api/tts") {
      return await handleTTS(event, corsHeaders);
    }
    if (path === "/transcribe" || path === "/api/transcribe") {
      return await handleTranscribe(event, corsHeaders);
    }
    // Default: chat
    return await handleChat(event, corsHeaders);
  } catch (err) {
    console.error("Function error:", err);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: err.message || "Internal server error" }),
    };
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// CHAT  — OpenRouter relay
// Expects body: { messages: [...], systemPrompt: "..." }
// Returns:      { patientReply: "...", instructorFeedback: "..." }
// ═══════════════════════════════════════════════════════════════════════════
async function handleChat(event, corsHeaders) {
  const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
  const MODEL = process.env.OPENROUTER_MODEL || "anthropic/claude-sonnet-4-5";

  if (!OPENROUTER_API_KEY) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({
        error:
          "OPENROUTER_API_KEY is not set. Add it in Netlify → Site settings → Environment variables.",
      }),
    };
  }

  const { messages, systemPrompt, instructorPrompt } = JSON.parse(
    event.body || "{}"
  );

  if (!messages || !systemPrompt) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Missing messages or systemPrompt" }),
    };
  }

  // ── 1. Patient reply ───────────────────────────────────────────────────
  const patientResponse = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": "https://er-psych-sim.netlify.app", // update to your live URL
        "X-Title": "ER Psych Sim",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 150,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
      }),
    }
  );

  if (!patientResponse.ok) {
    const errText = await patientResponse.text();
    throw new Error(`OpenRouter patient call failed: ${errText}`);
  }

  const patientData = await patientResponse.json();
  let patientReply =
    patientData.choices?.[0]?.message?.content || "(no response)";

  // Format patient reply for display
  patientReply = patientReply
    // Put action/narrative cues on their own lines
    .replace(/\s*(\*[^*]+\*)\s*/g, "\n\n$1\n\n")
    // Add spacing between narrative and dialogue blocks
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // Convert action markers into markdown-style italic paragraphs.
  patientReply = patientReply.replace(
    /^\*([^*]+)\*$/gm,
    "\n*$1*\n"
  );

  // ── 2. Instructor feedback (separate call) ─────────────────────────────
  let instructorFeedback = "";

  if (instructorPrompt) {
    // Build a short conversation snapshot for the instructor to evaluate
    const lastStudentMessage = [...messages].reverse().find(
      (m) => m.role === "user"
    );

    const instructorMessages = [
      {
        role: "user",
        content: `Student's last question/statement: "${
          lastStudentMessage?.content || ""
        }"\n\nPatient's response: "${patientReply}"\n\nProvide brief, specific feedback on this exchange (2-3 sentences max). Be direct and clinically focused.`,
      },
    ];

    const instructorResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": "https://er-psych-sim.netlify.app",
          "X-Title": "ER Psych Sim",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 75,
          messages: [
            { role: "system", content: instructorPrompt },
            ...instructorMessages,
          ],
        }),
      }
    );

    if (instructorResponse.ok) {
      const instructorData = await instructorResponse.json();
      instructorFeedback =
        instructorData.choices?.[0]?.message?.content || "";
    }
  }

  return {
    statusCode: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ patientReply, instructorFeedback }),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// TTS  — Text → spoken audio
// Uses browser Web Speech API fallback signal OR OpenAI TTS if key present.
// Expects body: { text: "...", voice: "alloy" }
// Returns:      { audio: "<base64 wav>", useBrowserTTS: true/false }
//
// If OPENAI_API_KEY is set in env → uses OpenAI TTS (best quality).
// If not → returns useBrowserTTS: true so the frontend uses the free
//           browser SpeechSynthesis API instead (no extra key needed).
// ═══════════════════════════════════════════════════════════════════════════
async function handleTTS(event, corsHeaders) {
  const { text, voice = "alloy" } = JSON.parse(event.body || "{}");

  if (!text) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Missing text" }),
    };
  }

  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  // No OpenAI key → tell frontend to use browser TTS
  if (!OPENAI_API_KEY) {
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ useBrowserTTS: true, text }),
    };
  }

  // OpenAI TTS
  const ttsResponse = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "tts-1",          // tts-1-hd for higher quality (slower)
      input: text,
      voice,                   // alloy | echo | fable | onyx | nova | shimmer
      response_format: "mp3",
    }),
  });

  if (!ttsResponse.ok) {
    // Graceful fallback to browser TTS on failure
    const errText = await ttsResponse.text();
    console.error("TTS error:", errText);
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ useBrowserTTS: true, text }),
    };
  }

  // Return audio as base64
  const arrayBuffer = await ttsResponse.arrayBuffer();
  const base64Audio = Buffer.from(arrayBuffer).toString("base64");

  return {
    statusCode: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ audio: base64Audio, format: "mp3" }),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// TRANSCRIBE  — Voice → text (student mic input)
// Expects body: { audio: "<base64>", format: "webm" | "wav" | "mp4" }
// Returns:      { transcript: "..." }
//
// Requires OPENAI_API_KEY. If absent, returns an error instructing the
// student to type instead (the frontend handles this gracefully).
// ═══════════════════════════════════════════════════════════════════════════
async function handleTranscribe(event, corsHeaders) {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

  if (!OPENAI_API_KEY) {
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: null,
        fallbackToType: true,
        message:
          "Voice input requires an OpenAI API key (OPENAI_API_KEY). Type your question instead.",
      }),
    };
  }

  const { audio, format = "webm" } = JSON.parse(event.body || "{}");

  if (!audio) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Missing audio data" }),
    };
  }

  // Decode base64 → buffer
  const audioBuffer = Buffer.from(audio, "base64");

  // Whisper expects multipart/form-data
  const formData = new FormData();
  const blob = new Blob([audioBuffer], { type: `audio/${format}` });
  formData.append("file", blob, `recording.${format}`);
  formData.append("model", "whisper-1");
  formData.append("language", "en");

  const whisperResponse = await fetch(
    "https://api.openai.com/v1/audio/transcriptions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        // Do NOT set Content-Type manually — fetch sets it with boundary for FormData
      },
      body: formData,
    }
  );

  if (!whisperResponse.ok) {
    const errText = await whisperResponse.text();
    console.error("Whisper error:", errText);
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: null,
        fallbackToType: true,
        message: "Transcription failed. Please type your question.",
      }),
    };
  }

  const whisperData = await whisperResponse.json();

  return {
    statusCode: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ transcript: whisperData.text || "" }),
  };
}