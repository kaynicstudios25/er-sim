// ════════════════════════════════════════════════════════════════════════════
// API LAYER - Claude/OpenRouter integration
// Wrapper for /.netlify/functions/claude
// ════════════════════════════════════════════════════════════════════════════

const API_ENDPOINT = "/.netlify/functions/claude";

/**
 * Call the Claude API via Netlify Functions
 * @param {string} system - System prompt
 * @param {Array} messages - Message history [{role, content}]
 * @param {number} maxTokens - Max tokens to return
 * @returns {Promise<string>} - The text response
 */
export async function callClaude(system, messages, maxTokens = 600) {
  const res = await fetch(API_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemPrompt: system, messages })
  });

  if (!res.ok) {
    let detail = "";
    try {
      const bodyText = await res.text();
      if (bodyText) {
        const parsed = JSON.parse(bodyText);
        detail = parsed.error || bodyText;
      }
    } catch (_) {
      detail = "";
    }

    if (res.status === 405 || res.status === 404) {
      throw new Error(
        "The Claude backend is not running on this host. Open the app through Netlify Dev or a deployed Netlify site so /.netlify/functions/claude can handle POST requests."
      );
    }

    throw new Error(detail || `API ${res.status}`);
  }

  const data = await res.json();
  // The Netlify function returns { patientReply, instructorFeedback }
  // We need to extract the actual response based on context
  if (data.patientReply) return data.patientReply;
  if (data.instructorFeedback) return data.instructorFeedback;
  return data.content ? data.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim() : "";
}

/**
 * Get patient response to student question
 * @param {string} systemPrompt - Patient persona
 * @param {Array} messageHistory - Conversation history
 * @returns {Promise<string>} - Patient's response
 */
export async function getPatientResponse(systemPrompt, messageHistory) {
  return callClaude(systemPrompt, messageHistory, 350);
}

/**
 * Get instructor feedback on student question
 * @param {string} instructorPrompt - Instructor system prompt
 * @param {Array} transcript - Full conversation transcript
 * @param {Set} demonstratedSet - Already-demonstrated competencies
 * @returns {Promise<Object>} - Parsed feedback JSON {feedback, newly_demonstrated, flag}
 */
export async function getInstructorFeedback(instructorPrompt, transcript, demonstratedSet) {
  const already = [...demonstratedSet].join(", ") || "none yet";
  const fbRaw = await callClaude(
    instructorPrompt,
    [{
      role: "user",
      content: `Conversation so far:\n${transcript.join("\n")}\n\nAlready demonstrated competencies: ${already}\n\nEvaluate the student's most recent question. Respond with JSON only.`
    }],
    400
  );

  let fb;
  try {
    fb = JSON.parse(fbRaw.replace(/```json|```/g, "").trim());
  } catch (_) {
    fb = { feedback: fbRaw, newly_demonstrated: [], flag: "none" };
  }

  return fb;
}

/**
 * Generate final debrief evaluation
 * @param {Object} caseObj - Case data
 * @param {Array} transcript - Full conversation
 * @param {Set} demonstratedSet - Demonstrated competencies
 * @returns {Promise<Object>} - Debrief JSON {score, summary, strengths, growth, missed, disposition}
 */
export async function generateDebrief(caseObj, transcript, demonstratedSet) {
  const rubricStr = caseObj.rubric
    .map(r => `- ${r.label} [${demonstratedSet.has(r.id) ? "DEMONSTRATED" : "not done"}]`)
    .join("\n");

  const sys = `You are a psychiatric NP preceptor writing a final debrief of a student's simulated ER interview with a patient presenting with this case. Be constructive, specific, and educational. Reference what actually happened in the transcript.

Return ONLY valid JSON (no backticks):
{
 "score": <integer 0-100 overall interview competency>,
 "summary": "2-3 sentence overall impression",
 "strengths": ["3-4 specific things the student did well"],
 "growth": ["3-4 specific, actionable improvements"],
 "missed": "1-2 sentences on the single most important clinical thing missed or nailed (e.g. the suicidal plan, the command hallucination, the panic vs cardiac distinction)",
 "disposition": "1 sentence on the appropriate ED disposition for this patient and whether the student arrived at it"
}`;

  const fbRaw = await callClaude(
    sys,
    [{
      role: "user",
      content: `CASE RUBRIC STATUS:\n${rubricStr}\n\nFULL TRANSCRIPT:\n${transcript.join("\n")}\n\nWrite the debrief JSON.`
    }],
    1000
  );

  let d;
  try {
    d = JSON.parse(fbRaw.replace(/```json|```/g, "").trim());
  } catch (_) {
    d = { score: "—", summary: fbRaw, strengths: [], growth: [], missed: "", disposition: "" };
  }

  return d;
}
