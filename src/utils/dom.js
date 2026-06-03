// ════════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS - DOM Helpers
// ════════════════════════════════════════════════════════════════════════════

export function escapeHtml(s) {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Add a message to the chat display
 */
export function addMsg(role, label, text, isHtml = false) {
  const box = document.getElementById("messages");
  const el = document.createElement("div");
  el.className = "msg " + role;
  el.innerHTML = `<div class="label">${label}</div><div class="bubble">${isHtml ? text : escapeHtml(text)}</div>`;
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  return el;
}

/**
 * Add a typing indicator
 */
export function addTyping(role, label) {
  const box = document.getElementById("messages");
  const el = document.createElement("div");
  el.className = "msg " + role;
  el.innerHTML = `<div class="label">${label}</div><div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
  box.appendChild(el);
  box.scrollTop = box.scrollHeight;
  return el;
}

/**
 * Set button busy state
 */
export function setBusyUI(isBusy) {
  document.getElementById("sendBtn").disabled = isBusy;
  document.getElementById("endBtn").disabled = isBusy;
}

/**
 * Show/hide error message
 */
export function showErr(msg) {
  const e = document.getElementById("errBox");
  e.textContent = msg;
  e.style.display = "block";
}

export function hideErr() {
  document.getElementById("errBox").style.display = "none";
}

/**
 * Switch between screens
 */
export function show(screenId) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(screenId).classList.add("active");
}

/**
 * Build case grid on home screen
 */
export function buildGrid(cases, onCaseSelect) {
  const grid = document.getElementById("caseGrid");
  grid.innerHTML = "";
  Object.entries(cases).forEach(([key, c]) => {
    const el = document.createElement("div");
    el.className = "case-card";
    el.style.setProperty("--tag", c.tag);
    el.innerHTML = `
      <span class="triage" style="--tag:${c.tag}">${c.triage}</span>
      <h2>${c.name}</h2>
      <div class="age">${c.age}</div>
      <div class="cc">${c.cc}</div>
      <div class="go">Begin interview →</div>`;
    el.onclick = () => onCaseSelect(key);
    grid.appendChild(el);
  });
}

/**
 * Build interview rubric checklist
 */
export function buildRubric(rubricArray) {
  const list = document.getElementById("rubricList");
  list.innerHTML = "";
  rubricArray.forEach(r => {
    const row = document.createElement("div");
    row.className = "rubric-item";
    row.id = "rub_" + r.id;
    row.innerHTML = `<span class="dot"></span><span>${r.label}</span>`;
    list.appendChild(row);
  });
}

/**
 * Mark a rubric item as demonstrated
 */
export function markRubricDone(competencyId) {
  const row = document.getElementById("rub_" + competencyId);
  if (row) {
    row.classList.add("done");
    row.querySelector(".dot").classList.add("hit");
  }
}

/**
 * Render feedback message
 */
export function renderFeedbackMsg(feedback, flag) {
  let prefix = "";
  if (flag === "safety") prefix = "<strong>⚠ SAFETY:</strong> ";
  else if (flag === "rapport") prefix = "<strong>◆ RAPPORT:</strong> ";
  addMsg("feedback", "Preceptor", prefix + escapeHtml(feedback), true);
}

/**
 * Render debrief modal
 */
export function renderDebrief(debriefData, caseObj) {
  document.getElementById("debriefSub").textContent = `${caseObj.name} · ${caseObj.triage}`;
  document.getElementById("scoreNum").textContent = debriefData.score ?? "—";

  const html = `
    <p>${escapeHtml(debriefData.summary || "")}</p>
    ${debriefData.strengths && debriefData.strengths.length ? `<h4>What you did well</h4><ul>${debriefData.strengths.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ul>` : ""}
    ${debriefData.growth && debriefData.growth.length ? `<h4>Growth areas</h4><ul>${debriefData.growth.map(s => `<li>${escapeHtml(s)}</li>`).join("")}</ul>` : ""}
    ${debriefData.missed ? `<h4>Key clinical moment</h4><p>${escapeHtml(debriefData.missed)}</p>` : ""}
    ${debriefData.disposition ? `<h4>Disposition</h4><p>${escapeHtml(debriefData.disposition)}</p>` : ""}`;

  document.getElementById("debriefBody").innerHTML = html;
}

/**
 * Update interview screen header
 */
export function updateHeader(patientName, patientAge, patientTriage) {
  document.getElementById("ptName").textContent = `${patientName} · ${patientAge}`;
  document.getElementById("ptTriage").textContent = patientTriage;
}

/**
 * Update chart display
 */
export function updateChart(chartHtml) {
  document.getElementById("chartBox").innerHTML = chartHtml;
}

/**
 * Update preceptor tip
 */
export function updateTip(tipText) {
  document.getElementById("tipBox").innerHTML = `<strong style='color:var(--instructor);font-family:var(--mono);font-size:10px;letter-spacing:1px;'>PRECEPTOR NOTE</strong><br>${tipText}`;
}

/**
 * Clear messages and prepare for new case
 */
export function clearChat() {
  document.getElementById("messages").innerHTML = "";
  hideErr();
}

/**
 * Get input textarea value and clear it
 */
export function getAndClearInput() {
  const input = document.getElementById("input");
  const text = input.value.trim();
  input.value = "";
  return text;
}

export function focusInput() {
  document.getElementById("input").focus();
}
