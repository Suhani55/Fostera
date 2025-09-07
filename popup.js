// popup.js — complete, robust, works in browser or Chrome extension popup

/* -----------------------
   Storage helpers (chrome.storage.local if available, else localStorage)
   ----------------------- */
const hasChromeStorage = typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;

function storageGet(keys) {
  return new Promise((resolve) => {
    if (hasChromeStorage) {
      chrome.storage.local.get(keys, (res) => resolve(res || {}));
    } else {
      // keys may be array, string, or undefined(null for all)
      if (!keys) {
        // return all localStorage items as JSON-parsed values where possible
        const obj = {};
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          try {
            obj[k] = JSON.parse(localStorage.getItem(k));
          } catch {
            obj[k] = localStorage.getItem(k);
          }
        }
        resolve(obj);
      } else if (Array.isArray(keys)) {
        const obj = {};
        keys.forEach((k) => {
          try {
            obj[k] = JSON.parse(localStorage.getItem(k));
          } catch {
            obj[k] = localStorage.getItem(k);
          }
        });
        resolve(obj);
      } else if (typeof keys === "string") {
        try {
          resolve({ [keys]: JSON.parse(localStorage.getItem(keys)) });
        } catch {
          resolve({ [keys]: localStorage.getItem(keys) });
        }
      } else if (typeof keys === "object") {
        // object with defaults
        const obj = {};
        Object.keys(keys).forEach((k) => {
          try {
            obj[k] = JSON.parse(localStorage.getItem(k));
            if (obj[k] === null || obj[k] === undefined) obj[k] = keys[k];
          } catch {
            obj[k] = localStorage.getItem(k) ?? keys[k];
          }
        });
        resolve(obj);
      } else {
        resolve({});
      }
    }
  });
}

function storageSet(obj) {
  return new Promise((resolve) => {
    if (hasChromeStorage) {
      chrome.storage.local.set(obj, () => resolve());
    } else {
      Object.keys(obj).forEach((k) => {
        try {
          localStorage.setItem(k, JSON.stringify(obj[k]));
        } catch {
          localStorage.setItem(k, String(obj[k]));
        }
      });
      resolve();
    }
  });
}

function storageGetAll() {
  return storageGet(null);
}

/* -----------------------
   Utility helpers
   ----------------------- */
function todayKey() {
  return new Date().toISOString().split("T")[0];
}

function hhmmFromSeconds(sec) {
  if (!sec || sec <= 0) return "0m";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/* -----------------------
   UI elements (IDs from your popup.html)
   ----------------------- */
const focusToggle = document.getElementById("focus-toggle");
const focusStatusEl = document.getElementById("focus-status");
const addSiteBtn = document.getElementById("add-site-btn");
const siteInput = document.getElementById("site-input");
const blockedSitesList = document.getElementById("blocked-sites-list");
const popupTotalTime = document.getElementById("popup-total-time");
const sitesCountEl = document.getElementById("sites-count");
const exportCsvBtn = document.getElementById("export-csv-btn");

/* -----------------------
   App state keys
   ----------------------- */
const KEY_BLOCKED = "blockedSites";
const KEY_FOCUS = "focusMode"; // boolean
const KEY_SCREENLOGS = "screenTimeLogs"; // array [{date,hours}] (fallback)
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/* -----------------------
   Blocked sites management
   ----------------------- */
async function loadBlockedSites() {
  const result = await storageGet([KEY_BLOCKED]);
  const list = result[KEY_BLOCKED] || [];
  renderBlockedSites(list);
}

function renderBlockedSites(list) {
  blockedSitesList.innerHTML = "";
  if (!list || list.length === 0) {
    blockedSitesList.innerHTML = '<p class="no-data">No blocked sites</p>';
    return;
  }

  list.forEach((site, idx) => {
    const row = document.createElement("div");
    row.className = "site-row";
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    row.style.padding = "6px 0";

    const name = document.createElement("span");
    name.textContent = site;
    name.style.wordBreak = "break-word";

    const del = document.createElement("button");
    del.textContent = "Remove";
    del.className = "btn";
    del.style.fontSize = "12px";
    del.addEventListener("click", async () => {
      await removeBlockedSite(site);
    });

    row.appendChild(name);
    row.appendChild(del);
    blockedSitesList.appendChild(row);
  });
}

async function saveBlockedSites(list) {
  await storageSet({ [KEY_BLOCKED]: list });
  renderBlockedSites(list);
}

async function addBlockedSite(site) {
  site = site.trim();
  if (!site) return;
  const r = await storageGet([KEY_BLOCKED]);
  const list = r[KEY_BLOCKED] || [];
  if (!list.includes(site)) {
    list.push(site);
    await saveBlockedSites(list);
  }
}

async function removeBlockedSite(site) {
  const r = await storageGet([KEY_BLOCKED]);
  const list = r[KEY_BLOCKED] || [];
  const filtered = list.filter((s) => s !== site);
  await saveBlockedSites(filtered);
}

/* -----------------------
   Focus mode toggle
   ----------------------- */
async function loadFocusMode() {
  const r = await storageGet([KEY_FOCUS]);
  const val = r[KEY_FOCUS] === true; // default false
  if (focusToggle) focusToggle.checked = val;
  updateFocusUI(val);
}

function updateFocusUI(enabled) {
  if (focusStatusEl) focusStatusEl.textContent = enabled ? "On" : "Off";
  // You could also add a CSS class toggle here for visual state
}

async function setFocusMode(enabled) {
  await storageSet({ [KEY_FOCUS]: !!enabled });
  updateFocusUI(enabled);
  // If you have a background script, you can message it to start/stop blocking:
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
    try {
      chrome.runtime.sendMessage({ type: "focusModeChanged", enabled });
    } catch (e) {
      // ignore in non-extension context
    }
  }
}

/* -----------------------
   Stats: read today usage (best-effort)
   - tries chrome storage date-key object (newtab.js pattern)
   - falls back to screenTimeLogs array
   ----------------------- */
async function loadTodayStats() {
  const tk = todayKey();
  const all = await storageGetAll();

  // 1) If there is a date-key entry like { "2025-09-06": { totalTime: 3600, sites: {...} } } use it
  if (all[tk] && typeof all[tk] === "object") {
    const todayData = all[tk];
    const totalSeconds = Number(todayData.totalTime || 0);
    const sites = todayData.sites || {};
    popupTotalTime.textContent = hhmmFromSeconds(totalSeconds);
    sitesCountEl.textContent = Object.keys(sites).length;
    return;
  }

  // 2) Try KEY_SCREENLOGS array in storage: [{date,hours}]
  const logsObj = all[KEY_SCREENLOGS];
  if (Array.isArray(logsObj)) {
    const todays = logsObj.filter((e) => e.date === tk);
    const totalHours = todays.reduce((s, e) => s + Number(e.hours || 0), 0);
    popupTotalTime.textContent = `${totalHours}h`;
    // sites count unknown from this structure -> fallback to 0
    sitesCountEl.textContent = "0";
    return;
  }

  // 3) No data found — reset display
  popupTotalTime.textContent = "0m";
  sitesCountEl.textContent = "0";
}

/* -----------------------
   CSV Export
   - collects screen logs from a couple of possible shapes and emits a CSV
   ----------------------- */
async function collectAllLogsForCsv() {
  const all = await storageGetAll();
  const rows = []; // {date, hours, seconds, source}

  // a) If KEY_SCREENLOGS exists as array of {date,hours}
  if (Array.isArray(all[KEY_SCREENLOGS])) {
    all[KEY_SCREENLOGS].forEach((e) => {
      rows.push({ date: e.date || "", hours: e.hours ?? "", seconds: (e.hours ? e.hours * 3600 : "") , source: "screenTimeLogs" });
    });
  }

  // b) date-keyed entries: find keys that look like dates and contain totalTime
  Object.keys(all).forEach((k) => {
    if (DATE_KEY_REGEX.test(k)) {
      const val = all[k];
      // if object with totalTime (seconds)
      if (val && typeof val === "object" && (val.totalTime || val.totalTime === 0)) {
        rows.push({ date: k, hours: (val.totalTime / 3600).toFixed(2), seconds: val.totalTime, source: "daily" });
      }
    }
  });

  // c) fallback: try localStorage if chrome storage unavailable but localStorage has date keys
  if (!hasChromeStorage && rows.length === 0) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (DATE_KEY_REGEX.test(k)) {
        try {
          const v = JSON.parse(localStorage.getItem(k));
          if (v && v.totalTime) {
            rows.push({ date: k, hours: (v.totalTime / 3600).toFixed(2), seconds: v.totalTime, source: "daily-local" });
          }
        } catch {}
      }
    }
  }

  return rows.sort((a,b)=> a.date.localeCompare(b.date));
}

async function exportCsv() {
  const rows = await collectAllLogsForCsv();
  if (!rows || rows.length === 0) {
    alert("No logs available to export.");
    return;
  }

  let csv = "Date,Hours,Seconds,Source\n";
  csv += rows.map(r => `${r.date},${r.hours},${r.seconds},${r.source}`).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `fostera-report-${todayKey()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* -----------------------
   Wire UI events
   ----------------------- */
function wireUpUI() {
  if (focusToggle) {
    focusToggle.addEventListener("change", (e) => setFocusMode(e.target.checked));
  }

  if (addSiteBtn) {
    addSiteBtn.addEventListener("click", async () => {
      const site = (siteInput && siteInput.value) || "";
      if (!site.trim()) {
        alert("Enter a domain (e.g., facebook.com)");
        return;
      }
      await addBlockedSite(site.trim());
      if (siteInput) siteInput.value = "";
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", exportCsv);
  }
}

/* -----------------------
   Init
   ----------------------- */
async function initPopup() {
  wireUpUI();
  await loadBlockedSites();
  await loadFocusMode();
  await loadTodayStats();

  // Update stats every time popup is opened (useful for extension popup)
  // If you want live updates you can poll or listen to messages.
}

/* -----------------------
   Run on load
   ----------------------- */
document.addEventListener("DOMContentLoaded", initPopup);
