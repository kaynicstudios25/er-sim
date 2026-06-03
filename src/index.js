// ════════════════════════════════════════════════════════════════════════════
// MAIN APPLICATION - Psychiatric ER Interview Simulator
// ════════════════════════════════════════════════════════════════════════════

import { CASES, instructorSystemPrompt } from "./constants/cases.js";
import {
  getPatientResponse,
  getInstructorFeedback,
  generateDebrief
} from "./api/handlers.js";
import {
  store,
  resetStore,
  startCase,
  addToHistory,
  addToTranscript,
  markCompetency,
  setBusy,
  setError,
  clearError
} from "./state/store.js";
import {
  escapeHtml,
  addMsg,
  addTyping,
  setBusyUI,
  showErr,
  hideErr,
  show,
  buildGrid,
  buildRubric,
  markRubricDone,
  renderFeedbackMsg,
  renderDebrief,
  updateHeader,
  updateChart,
  updateTip,
  clearChat,
  getAndClearInput,
  focusInput
} from "./utils/dom.js";

// ════════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ════════════════════════════════════════════════════════════════════════════

function initApp() {
  // Build case grid
  buildGrid(CASES, goToCase);

  // Set up event listeners
  document.getElementById("input").addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!document.getElementById("sendBtn").disabled) {
        sendTurn();
      }
    }
  });

  // Register service worker for PWA
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }
}

// ════════════════════════════════════════════════════════════════════════════
// CASE SELECTION
// ════════════════════════════════════════════════════════════════════════════

function goToCase(caseKey) {
  startCase(caseKey);
  const c = CASES[caseKey];

  // Update interview header
  updateHeader(c.name, c.age, c.triage);
  updateChart(c.chart);
  updateTip(c.tip);
  buildRubric(c.rubric);

  clearChat();
  show("interview");

  // Opening line from patient
  const firstName = c.name.split(" ")[0];
  const openingMsg = c.cc.replace(/^"|"$/g, "");
  addMsg("patient", firstName, openingMsg);
  addToHistory("assistant", openingMsg);
  addToTranscript("PATIENT", openingMsg);

  focusInput();
}

function goHome() {
  show("select");
  resetStore();
}

// ════════════════════════════════════════════════════════════════════════════
// TURN LOGIC - Student question → Patient response → Instructor feedback
// ════════════════════════════════════════════════════════════════════════════

async function sendTurn() {
  const text = getAndClearInput();
  if (!text) return;

  const c = CASES[store.current];
  setBusy(true);
  setBusyUI(true);
  hideErr();

  // Display student's message
  addMsg("clinician", "You", text);
  addToHistory("user", text);
  addToTranscript("STUDENT", text);

  try {
    // 1) Get patient response
    const typingEl = addTyping("patient", c.name.split(" ")[0]);
    const patientReply = await getPatientResponse(c.persona, store.history);
    typingEl.remove();
    addMsg("patient", c.name.split(" ")[0], patientReply);
    addToHistory("assistant", patientReply);
    addToTranscript("PATIENT", patientReply);

    // 2) Get instructor feedback
    const fbTyping = addTyping("feedback", "Preceptor");
    const fb = await getInstructorFeedback(
      instructorSystemPrompt(c),
      store.transcript,
      store.demonstrated
    );
    fbTyping.remove();
    renderFeedbackMsg(fb.feedback, fb.flag);

    // Mark newly demonstrated competencies
    (fb.newly_demonstrated || []).forEach(id => {
      markCompetency(id);
      markRubricDone(id);
    });
  } catch (e) {
    showErr("Error: " + e.message);
    setError(e.message);
  }

  setBusy(false);
  setBusyUI(false);
  focusInput();
}

// ════════════════════════════════════════════════════════════════════════════
// DEBRIEF
// ════════════════════════════════════════════════════════════════════════════

async function endInterview() {
  const c = CASES[store.current];
  setBusy(true);
  setBusyUI(true);
  document.getElementById("overlay").classList.add("active");
  document.getElementById("debriefSub").textContent = "Generating preceptor evaluation…";
  document.getElementById("scoreNum").textContent = "—";
  document.getElementById("debriefBody").innerHTML = "<div class='typing'><span></span><span></span><span></span></div>";

  try {
    const debriefData = await generateDebrief(c, store.transcript, store.demonstrated);
    renderDebrief(debriefData, c);
  } catch (e) {
    document.getElementById("debriefBody").innerHTML = `<p class='err'>Could not generate debrief: ${escapeHtml(e.message)}</p>`;
  }

  setBusy(false);
  setBusyUI(false);
}

function closeDebrief() {
  document.getElementById("overlay").classList.remove("active");
  goHome();
}

// ════════════════════════════════════════════════════════════════════════════
// GLOBAL API (for HTML onclick handlers)
// ════════════════════════════════════════════════════════════════════════════

window.goHome = goHome;
window.sendTurn = sendTurn;
window.endInterview = endInterview;
window.closeDebrief = closeDebrief;

// ════════════════════════════════════════════════════════════════════════════
// START APP
// ════════════════════════════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", initApp);
