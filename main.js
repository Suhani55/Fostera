// main.js
// -------------------------
// Screen Time Tracker App
// -------------------------

// Track screen time
let screenTimeLogs = [];
let currentHours = 0;

// Elements
const logTimeBtn = document.getElementById("logTimeBtn");
const reportBtn = document.getElementById("reportBtn");
const progressBar = document.getElementById("progressBar");
const screenFlag = document.getElementById("screenFlag");
const timeReport = document.getElementById("timeReport");

// Feedback Modal
const feedbackModal = document.getElementById("feedbackModal");
const feedbackText = document.getElementById("feedbackText");
const closeModalBtn = document.getElementById("closeModalBtn");

// Focus Mode
const startFocus = document.getElementById("startFocus");
const stopFocus = document.getElementById("stopFocus");
const focusStatus = document.getElementById("focusStatus");

// Quotes
const quoteText = document.getElementById("quoteText");
const newQuoteBtn = document.getElementById("newQuote");

// Motivational quotes
const quotes = [
  "Technology should improve your life, not become your life.",
  "The best time to disconnect is when you feel you can't.",
  "Your attention is your most valuable asset. Invest it wisely.",
  "Quality time offline leads to quality time online.",
  "Focus on what matters. Everything else is just noise.",
  "Digital minimalism: Less but better.",
  "True productivity comes from intentional choices, not constant connectivity.",
  "Take breaks from technology to reconnect with yourself.",
  "Mindful browsing creates meaningful experiences.",
  "Your phone is a tool, not a master.",
  "Present moments are more important than digital ones.",
  "Curate your digital life like you would curate your physical space.",
  "Connection should enhance, not replace, human interaction.",
  "The goal is not to do more, but to do what matters.",
  "Digital wellness is about balance, not perfection.",
  "Choose depth over breadth in your online activities.",
  "Your time is limited. Use it consciously.",
  "Small breaks from screens can lead to big breakthroughs.",
  "The most connected people are often the most disconnected from themselves.",
  "Technology serves us best when we use it intentionally.",
  "Stay focused, stay strong 💪",
  "Discipline is the key to success 🔑",
  "Every minute counts ⏳",
  "Small steps build big results 🌱"
];

// -------------------------
// Screen Time Functions
// -------------------------
function getColorFlag(hours) {
  if (hours > 12) return "black";
  if (hours > 10) return "red";
  if (hours > 8) return "purple";
  if (hours > 6) return "orange";
  if (hours > 4) return "yellow";
  if (hours > 2) return "blue";
  return "green";
}

function updateScreenTime(hours) {
  hours = Number(hours);
  if (isNaN(hours) || hours < 0) {
    alert("Please enter a valid number of hours.");
    return;
  }
  currentHours = hours;
  screenTimeLogs.push(hours);

  const flagColor = getColorFlag(hours);
  screenFlag.style.backgroundColor = flagColor;
  updateProgressBar(hours);
  timeReport.innerText = `You spent ${hours} hrs today. Flag: ${flagColor.toUpperCase()}`;
}

function logScreenTime() {
  let hours = document.getElementById("hoursInput")?.value;
  if (!hours) hours = prompt("Enter today’s screen time in hours:");
  updateScreenTime(hours);
  alert("Screen time logged!");
}

function getReport() {
  if (screenTimeLogs.length === 0) {
    timeReport.innerText = "No data logged yet.";
    return;
  }
  const avg = (screenTimeLogs.reduce((a, b) => a + b, 0) / screenTimeLogs.length).toFixed(2);
  timeReport.innerText = `📊 You logged ${screenTimeLogs.length} days. Avg Screen Time = ${avg} hrs/day.`;
}

function updateProgressBar(hours) {
  const percent = Math.min((hours / 12) * 100, 100);
  progressBar.style.width = percent + "%";
}

// -------------------------
// Feedback
// -------------------------
function giveFeedback() {
  let feedback = "";
  if (currentHours > 12) feedback = "🚨 Danger zone! Reduce screen time immediately. Try digital detox breaks.";
  else if (currentHours > 8) feedback = "⚠️ High usage. Take 10-min walks, meditate, and block distracting apps.";
  else if (currentHours > 4) feedback = "🙂 Moderate usage. Use Pomodoro technique to improve focus.";
  else feedback = "✅ Great balance! Keep tracking daily to maintain control.";

  feedbackText.innerText = feedback;
  feedbackModal.style.display = "block";
}

function closeModal() {
  feedbackModal.style.display = "none";
}

// -------------------------
// Focus Mode
// -------------------------
function startFocusMode() {
  focusStatus.innerText = "Focus mode is ON 🟢";
}

function stopFocusMode() {
  focusStatus.innerText = "Focus mode is OFF 🔴";
}

// -------------------------
// Quotes
// -------------------------
function loadNewQuote() {
  const random = Math.floor(Math.random() * quotes.length);
  quoteText.innerText = quotes[random];
}

// -------------------------
// Trigger Sites
// -------------------------
const triggerSites = ["facebook.com", "instagram.com", "tiktok.com", "youtube.com", "bet365.com", "pubgmobile.com"];
function checkTriggerSite() {
  const site = window.location.hostname;
  if (triggerSites.some(s => site.includes(s))) {
    alert("⚠️ You are spending time on a trigger site. Take a break!");
  }
}

// -------------------------
// Event Listeners
// -------------------------
if (logTimeBtn) logTimeBtn.addEventListener("click", logScreenTime);
if (reportBtn) reportBtn.addEventListener("click", getReport);
if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (startFocus) startFocus.addEventListener("click", startFocusMode);
if (stopFocus) stopFocus.addEventListener("click", stopFocusMode);
if (newQuoteBtn) newQuoteBtn.addEventListener("click", loadNewQuote);

// Initial actions
loadNewQuote();
checkTriggerSite();
