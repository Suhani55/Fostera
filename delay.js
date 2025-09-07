// Delay page functionality for focus mode
let countdown = 15;
let targetUrl = '';

document.addEventListener('DOMContentLoaded', () => {
  // Get target URL from query parameters
  const urlParams = new URLSearchParams(window.location.search);
  targetUrl = urlParams.get('url') || 'https://www.google.com';
console.log("Redirecting to:", targetUrl);

  
  // Display motivational quote
  displayFocusQuote();
  
  // Start countdown
  startCountdown();
  
  // Setup event listeners
  setupEventListeners();
});

// Display a focus-related motivational quote
function displayFocusQuote() {
  const focusQuotes = [
    "Take a moment to consider if this visit aligns with your goals.",
    "Your attention is precious. Use it intentionally.",
    "Sometimes the best action is no action.",
    "Focus on what truly matters to you right now.",
    "This pause is an opportunity to choose mindfully.",
    "Your future self will thank you for this moment of restraint.",
    "What would you accomplish if you stayed focused?",
    "Progress happens when we resist immediate gratification."
  ];
  
  const randomQuote = focusQuotes[Math.floor(Math.random() * focusQuotes.length)];
  document.getElementById('focus-quote').textContent = randomQuote;
}

// Start the countdown timer
function startCountdown() {
  const countdownElement = document.getElementById('countdown');
  const countdownTextElement = document.getElementById('countdown-text');
  const continueBtn = document.getElementById('continue-btn');
  
  const timer = setInterval(() => {
    countdown--;
    countdownElement.textContent = countdown;
    countdownTextElement.textContent = countdown;
    
    if (countdown <= 0) {
      clearInterval(timer);
      continueBtn.disabled = false;
      continueBtn.textContent = 'Continue to Site';
      countdownTextElement.textContent = '0';
      
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 1000);
    }
  }, 1000);
}

// Setup event listeners
function setupEventListeners() {
  document.getElementById('continue-btn').addEventListener('click', () => {
    if (countdown <= 0) {
      window.location.href = targetUrl;
    }
  });
  document.getElementById('focus-quote').style.color = "black";

  document.getElementById('cancel-btn').addEventListener('click', () => {
    window.close();
    // Fallback: navigate to new tab page
    setTimeout(() => {
      window.location.href = 'chrome://newtab/';
    }, 100);
  });
}