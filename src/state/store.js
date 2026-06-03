// ════════════════════════════════════════════════════════════════════════════
// STATE MANAGEMENT
// Centralized store for app state
// ════════════════════════════════════════════════════════════════════════════

export const store = {
  current: null,           // current case key (mdd, gad, scz, mania)
  history: [],             // [{role, content}] for patient model
  demonstrated: new Set(), // competency ids already shown
  transcript: [],          // readable log for instructor
  uiState: {
    isBusy: false,
    errorMsg: null
  }
};

/**
 * Reset store for a new case
 */
export function resetStore() {
  store.current = null;
  store.history = [];
  store.demonstrated = new Set();
  store.transcript = [];
  store.uiState = { isBusy: false, errorMsg: null };
}

/**
 * Start a case - initialize state
 */
export function startCase(caseKey) {
  store.current = caseKey;
  store.history = [];
  store.demonstrated = new Set();
  store.transcript = [];
  store.uiState = { isBusy: false, errorMsg: null };
}

/**
 * Add a message to history
 */
export function addToHistory(role, content) {
  store.history.push({ role, content });
}

/**
 * Add to transcript log
 */
export function addToTranscript(prefix, text) {
  store.transcript.push(`${prefix}: ${text}`);
}

/**
 * Mark competency as demonstrated
 */
export function markCompetency(competencyId) {
  store.demonstrated.add(competencyId);
}

/**
 * Set UI state
 */
export function setBusy(busy) {
  store.uiState.isBusy = busy;
}

export function setError(msg) {
  store.uiState.errorMsg = msg;
}

export function clearError() {
  store.uiState.errorMsg = null;
}
