// options.js

// ----------------------------
// Load saved settings on page load
// ----------------------------
window.onload = function () {
  loadBlockedSites();
  loadPreferences();
};

// ----------------------------
// Blocked Sites Management
// ----------------------------
let blockedSites = JSON.parse(localStorage.getItem("blockedSites")) || [];

function loadBlockedSites() {
  const list = document.getElementById("blockedSitesList");
  list.innerHTML = "";

  if (blockedSites.length === 0) {
    list.innerHTML = "<li>No blocked sites yet</li>";
    return;
  }

  blockedSites.forEach((site, index) => {
    const li = document.createElement("li");
    li.textContent = site;

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent = "❌";
    delBtn.style.marginLeft = "10px";
    delBtn.onclick = () => {
      blockedSites.splice(index, 1);
      saveBlockedSites();
      loadBlockedSites();
    };

    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

function saveBlockedSites() {
  localStorage.setItem("blockedSites", JSON.stringify(blockedSites));
}

// Add site
document.getElementById("addSiteBtn").addEventListener("click", () => {
  const input = document.getElementById("siteInput");
  const site = input.value.trim();

  if (site && !blockedSites.includes(site)) {
    blockedSites.push(site);
    saveBlockedSites();
    loadBlockedSites();
  }

  input.value = "";
});

// ----------------------------
// Preferences
// ----------------------------
function loadPreferences() {
  const focusMode = localStorage.getItem("focusMode") === "true";
  const screenLimit = localStorage.getItem("screenLimit") || 4;

  document.getElementById("enableFocusMode").checked = focusMode;
  document.getElementById("screenLimit").value = screenLimit;
}

document.getElementById("savePreferencesBtn").addEventListener("click", () => {
  const focusMode = document.getElementById("enableFocusMode").checked;
  const screenLimit = document.getElementById("screenLimit").value;

  localStorage.setItem("focusMode", focusMode);
  localStorage.setItem("screenLimit", screenLimit);

  alert("✅ Preferences saved!");
});
