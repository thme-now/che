"use strict";

/*
 Expected behavior:
 - Fetch ./list.csv (same dir)
 - Read ?id=... from URL. If present, auto-check.
 - Allow manual input and explicit Check button.
 - Show big Valid / Invalid result.
 - CSV parsing: simple split by newline and then comma/semicolon/tab; trim cells.
*/

const CSV_PATH = "list.csv"; // Name of the CSV file to place next to index.html

let csvCache = null; // cached CSV text
let parsedValues = null; // set of string values found

const elManual = document.getElementById("manualInput");
const btnCheck = document.getElementById("checkBtn");
const btnRefresh = document.getElementById("refreshBtn");
const resultArea = document.getElementById("resultArea");
const elError = document.getElementById("error");

btnCheck.addEventListener("click", () => {
  const v = (elManual.value || "").trim();
  if (!v) return showError("Please enter a code to check.");
  doCheck(v);
});

btnRefresh.addEventListener("click", () => {
  elError.style.display = "none";
  loadCSV(true).then(() => {
    showMessage("CSV reloaded", 1500);
  }).catch(err => showError("Failed to reload CSV: " + err.message));
});

// on load: try to fetch CSV and auto-check id param if found
(async function init(){
  try {
    await loadCSV(false);
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id") || urlParams.get("code") || urlParams.get("q");
    if (id) {
      elManual.value = id;
      doCheck(id);
    }
  } catch (err) {
    showError("Could not load CSV: " + err.message);
  }
})();

function showError(msg) {
  elError.textContent = msg;
  elError.style.display = "block";
}

function showMessage(msg, timeout = 0) {
  elError.textContent = msg;
  elError.style.display = "block";
  if (timeout) setTimeout(() => elError.style.display = "none", timeout);
}

async function loadCSV(force = false) {
  if (csvCache && !force) return;
  const resp = await fetch(CSV_PATH, {cache: "no-store"});
  if (!resp.ok) throw new Error("HTTP " + resp.status);
  csvCache = await resp.text();
  parsedValues = parseCSVToSet(csvCache);
}

function parseCSVToSet(csvText) {
  // remove BOM
  if (csvText.charCodeAt(0) === 0xFEFF) csvText = csvText.slice(1);
  const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const set = new Set();
  for (const line of lines) {
    // split on comma, semicolon, or tab
    const cells = line.split(/[,;\t]/);
    for (const c of cells) {
      const v = c.trim();
      if (v !== "") set.add(v);
    }
  }
  return set;
}

function doCheck(value) {
  // Show temporary loading status
  renderStatus("Checking...", "pending");
  // Ensure CSV is loaded then check
  loadCSV().then(() => {
    const norm = String(value).trim();
    const found = parsedValues.has(norm);
    renderResult(norm, found);
  }).catch(err => {
    showError("Error checking value: " + err.message);
    renderStatus("Error", "invalid");
  });
}

function renderStatus(text, kind) {
  // replace result area with a minimal loading/status UI
  const area = document.getElementById("resultArea");
  area.innerHTML = `
    <div style="margin-top:12px;">
      <div class="status ${kind === "valid" ? "valid" : kind === "invalid" ? "invalid" : ""}">
        ${escapeHtml(text)}
        ${kind === "pending" ? '<span class="spinner" aria-hidden="true"></span>' : ""}
      </div>
      <div style="margin-top:10px;">
        <button id="backBtn" class="ghost">Check another</button>
      </div>
    </div>
  `;
  const backBtn = document.getElementById("backBtn");
  backBtn && backBtn.addEventListener("click", () => {
    // restore initial UI
    area.innerHTML = document.getElementById("initial").outerHTML;
    // rebind elements
    location.reload(); // simple approach to restore event bindings
  });
}

function renderResult(value, valid) {
  const area = document.getElementById("resultArea");
  const statusClass = valid ? "valid" : "invalid";
  const statusText = valid ? "VALID" : "INVALID";
  area.innerHTML = `
    <div style="margin-top:12px;">
      <div class="status ${statusClass}" role="status" aria-atomic="true">${statusText}</div>
      <div style="margin-top:12px; font-weight:600;">${escapeHtml(value)}</div>
      <div class="controls" style="margin-top:14px;">
        <button id="backBtn" class="ghost">Check another</button>
        <button id="copyBtn" class="primary">Copy code</button>
      </div>
      <div style="margin-top:10px;" class="small">${valid ? "This code appears in the CSV list." : "This code was not found in the CSV list."}</div>
    </div>
  `;
  document.getElementById("copyBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(value);
      showMessage("Copied to clipboard", 1500);
    } catch (err) {
      showMessage("Copy failed", 1500);
    }
  });
  document.getElementById("backBtn").addEventListener("click", () => {
    location.href = location.pathname; // go back to the clean page
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
}
