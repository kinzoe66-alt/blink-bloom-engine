/* =========================================================
   Blink Bloom — Training UI
   ---------------------------------------------------------
   - Frontend-only
   - Single render path
   - No persistence
   - Engine logic is sealed and reused as-is
   - This UI ONLY observes engine input/output
   ========================================================= */

/* =========================
   Global UI State
   ========================= */
const state = {
  signals: [10, 20, 30],
  weights: [],
  context: "",
  output: null,
  error: null
};

/* =========================
   Actions (UI only)
   ========================= */
function updateSignal(index, value) {
  if (!Number.isFinite(value)) return;
  state.signals[index] = value;
  render();
}

function updateWeight(index, value) {
  if (!Number.isFinite(value)) return;
  state.weights[index] = value;
  render();
}

function updateContext(value) {
  state.context = value;
  render();
}

function addSignal() {
  state.signals.push(0);
  state.weights.push(1);
  render();
}

function runEngine() {
  state.error = null;
  state.output = null;

  try {
    const input = {
      signals: state.signals.slice(),
      weights: state.weights.length ? state.weights.slice() : undefined,
      context: state.context || undefined
    };

    // 🔒 Sealed engine call — no modification, no wrapping
    const result = blinkBloom(input);

    state.output = result;
  } catch (e) {
    state.error = "Engine execution failed.";
  }

  render();
}

/* =========================
   Render (Single Path)
   ========================= */
function render() {
  const root = document.getElementById("app");
  const out = state.output;

  root.innerHTML = `
    <h1>Blink Bloom — Training UI</h1>
    <p class="subhead">
      This interface exposes the Blink Bloom Engine for training and observation.
      Inputs pass directly to the engine. Outputs are rendered exactly as returned.
    </p>

    <div class="panel">
      <div class="section-title">Engine Input</div>

      <div class="inputs">
        ${state.signals.map((v, i) => `
          <div class="row">
            <label>Signal ${i + 1}</label>
            <input type="number" value="${v}" data-signal="${i}" />
            <label>Weight</label>
            <input type="number" value="${state.weights[i] ?? 1}" data-weight="${i}" />
          </div>
        `).join("")}
      </div>

      <div class="row" style="margin-top:10px;">
        <button id="add-signal">Add Signal</button>
      </div>

      <div class="inputs" style="margin-top:12px;">
        <label>Context (optional)</label>
        <textarea>${state.context}</textarea>
      </div>

      <div class="row" style="margin-top:12px;">
        <button class="primary" id="run">Run Engine</button>
      </div>

      ${state.error ? `<div class="v high">${state.error}</div>` : ""}
    </div>

    <div class="panel soft">
      <div class="section-title">Engine Output</div>

      ${out ? `
        <div class="kv">
          <div class="k">Pressure</div>
          <div class="v ${out.pressure}">${out.pressure}</div>

          <div class="k">Cognitive Load</div>
          <div class="v ${out.cognitiveLoad}">${out.cognitiveLoad}</div>

          <div class="k">Clarity</div>
          <div class="v ${out.clarity}">${out.clarity}</div>

          <div class="k">Action Readiness</div>
          <div class="v ${out.actionReadiness ? "ready" : "not-ready"}">
            ${out.actionReadiness ? "Ready" : "Not Ready"}
          </div>
        </div>

        <div class="section-title" style="margin-top:16px;">
          Interpretation
        </div>

        <div class="kv">
          <div class="k">Summary</div>
          <div>${out.interpretation.summary}</div>

          <div class="k">Flags</div>
          <div>
            ${out.interpretation.flags.map(f => `
              <span class="flag blue">${f}</span>
            `).join("") || "<span class='flag'>None</span>"}
          </div>

          ${out.interpretation.notes ? `
            <div class="k">Notes</div>
            <div>${out.interpretation.notes}</div>
          ` : ""}
        </div>
      ` : `
        <div class="k">No output yet. Run the engine to observe results.</div>
      `}
    </div>
  `;

  root.querySelectorAll("[data-signal]").forEach(el => {
    el.addEventListener("input", e =>
      updateSignal(Number(e.target.dataset.signal), Number(e.target.value))
    );
  });

  root.querySelectorAll("[data-weight]").forEach(el => {
    el.addEventListener("input", e =>
      updateWeight(Number(e.target.dataset.weight), Number(e.target.value))
    );
  });

  root.querySelector("textarea").addEventListener("input", e =>
    updateContext(e.target.value)
  );

  document.getElementById("add-signal").onclick = addSignal;
  document.getElementById("run").onclick = runEngine;
}

/* =========================
   Boot
   ========================= */
render();
