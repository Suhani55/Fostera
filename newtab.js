// ==========================
// New Tab Functionality
// ==========================

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", async () => {
  await loadMotivationalQuote();
  await loadDashboardData();
  await applyThemeBasedOnUsage();
});

// ==========================
// Motivational Quotes
// ==========================
async function loadMotivationalQuote() {
  if (!window.motivationalQuotes || motivationalQuotes.length === 0) {
    console.warn("No motivational quotes available.");
    return;
  }
  const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
  document.getElementById("motivational-quote").textContent =
    motivationalQuotes[randomIndex];
}

// ==========================
// Dashboard Data
// ==========================
async function loadDashboardData() {
  const today = getToday();
  const result = await chrome.storage.local.get([today]);
  const todayData = result[today] || { totalTime: 0, sites: {} };

  // Update total time
  const totalMinutes = Math.floor(todayData.totalTime / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  document.getElementById("total-time").textContent =
    hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  // Update usage bar
  const usageFill = document.getElementById("usage-fill");
  const maxHours = 12;
  const currentHours = todayData.totalTime / 3600;
  const percentage = Math.min((currentHours / maxHours) * 100, 100);
  usageFill.style.width = percentage + "%";

  // Update time category
  const category = getTimeCategory(currentHours);
  document.getElementById("time-category").textContent = category.text;

  // Update top sites
  updateTopSites(todayData.sites);

  // Update weekly stats
  await updateWeeklyStats();
}

// ==========================
// Top Sites
// ==========================
function updateTopSites(sites) {
  const topSitesElement = document.getElementById("top-sites");

  const sortedSites = Object.entries(sites)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  if (sortedSites.length === 0) {
    topSitesElement.innerHTML =
      '<p class="no-data">No browsing data yet</p>';
    return;
  }

  topSitesElement.innerHTML = sortedSites
    .map(([domain, time]) => {
      const minutes = Math.floor(time / 60);
      const hours = Math.floor(minutes / 60);
      const displayTime =
        hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;

      return `
        <div class="site-item">
          <span class="site-name">${domain}</span>
          <span class="site-time">${displayTime}</span>
        </div>
      `;
    })
    .join("");
}

// ==========================
// Weekly Statistics
// ==========================
async function updateWeeklyStats() {
  const weekData = await getWeekData();

  const weeklyTotal = weekData.reduce(
    (sum, day) => sum + (day?.totalTime || 0),
    0
  );
  const dailyAverage = weeklyTotal / 7;

  // Weekly total
  const weeklyHours = Math.floor(weeklyTotal / 3600);
  const weeklyMinutes = Math.floor((weeklyTotal % 3600) / 60);
  document.getElementById(
    "weekly-total"
  ).textContent = `${weeklyHours}h ${weeklyMinutes}m`;

  // Daily average
  const avgHours = Math.floor(dailyAverage / 3600);
  const avgMinutes = Math.floor((dailyAverage % 3600) / 60);
  document.getElementById(
    "daily-average"
  ).textContent = `${avgHours}h ${avgMinutes}m`;

  // Placeholder: focus sessions
  document.getElementById("focus-sessions").textContent = "0";
}

// ==========================
// Week Data Helper
// ==========================
async function getWeekData() {
  const weekDates = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    weekDates.push(date.toISOString().split("T")[0]);
  }

  const result = await chrome.storage.local.get(weekDates);
  return weekDates.map((date) => result[date]);
}

// ==========================
// Theme Logic
// ==========================
async function applyThemeBasedOnUsage() {
  const today = getToday();
  const result = await chrome.storage.local.get([today]);
  const todayData = result[today] || { totalTime: 0, sites: {} };

  const currentHours = todayData.totalTime / 3600;
  const category = getTimeCategory(currentHours);

  document.body.style.setProperty("--theme-color", category.color);
  document.body.style.setProperty("--theme-color-light", category.lightColor);
  document.body.classList.add(`theme-${category.name}`);
}

// ==========================
// Categories
// ==========================
function getTimeCategory(hours) {
  if (hours < 2)
    return {
      name: "green",
      color: "#10b981",
      lightColor: "#d1fae5",
      text: "Excellent digital balance!",
    };
  if (hours < 3)
    return {
      name: "blue",
      color: "#3b82f6",
      lightColor: "#dbeafe",
      text: "Good browsing habits",
    };
  if (hours < 4)
    return {
      name: "yellow",
      color: "#f59e0b",
      lightColor: "#fef3c7",
      text: "Moderate usage today",
    };
  if (hours < 6)
    return {
      name: "purple",
      color: "#8b5cf6",
      lightColor: "#ede9fe",
      text: "Consider taking breaks",
    };
  if (hours < 8)
    return {
      name: "red",
      color: "#ef4444",
      lightColor: "#fee2e2",
      text: "High screen time today",
    };
  if (hours < 10)
    return {
      name: "brown",
      color: "#a16207",
      lightColor: "#fef3c7",
      text: "Very high usage - time to disconnect",
    };
  return {
    name: "black",
    color: "#374151",
    lightColor: "#f3f4f6",
    text: "Excessive screen time - please take care",
  };
}

// ==========================
// Utility
// ==========================
function getToday() {
  return new Date().toISOString().split("T")[0];
}
