// Background script for tracking time and handling focus mode
let activeTabId = null;
let startTime = null;
let dailyData = {};

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  initializeData();
});

// Initialize daily data
async function initializeData() {
  const today = getToday();
  const result = await chrome.storage.local.get([today, 'focusMode', 'blockedSites']);
  
  if (!result[today]) {
    dailyData = { totalTime: 0, sites: {} };
    await chrome.storage.local.set({ [today]: dailyData });
  } else {
    dailyData = result[today];
  }
  
  if (!result.focusMode) {
    await chrome.storage.local.set({ focusMode: false });
  }
  
  if (!result.blockedSites) {
    await chrome.storage.local.set({ blockedSites: [] });
  }
}

// Track active tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await saveCurrentTime();
  startNewTracking(activeInfo.tabId);
});

// Track tab updates (URL changes)
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    await saveCurrentTime();
    startNewTracking(tabId);
    
    // Check focus mode
    const { focusMode, blockedSites } = await chrome.storage.local.get(['focusMode', 'blockedSites']);
    if (focusMode && blockedSites && tab.url) {
      const domain = extractDomain(tab.url);
      if (blockedSites.includes(domain)) {
        const delayUrl = chrome.runtime.getURL('delay.html') + '?url=' + encodeURIComponent(tab.url);
        chrome.tabs.update(tabId, { url: delayUrl });
      }
    }
  }
});

// Track window focus changes
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    await saveCurrentTime();
    activeTabId = null;
    startTime = null;
  } else {
    const tabs = await chrome.tabs.query({ active: true, windowId });
    if (tabs.length > 0) {
      startNewTracking(tabs[0].id);
    }
  }
});

// Start tracking time for new tab
async function startNewTracking(tabId) {
  activeTabId = tabId;
  startTime = Date.now();
}

// Save current tracking time
async function saveCurrentTime() {
  if (!activeTabId || !startTime) return;
  
  try {
    const tab = await chrome.tabs.get(activeTabId);
    if (!tab.url || tab.url.startsWith('chrome://')) return;
    
    const domain = extractDomain(tab.url);
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    
    if (timeSpent > 0) {
      await updateTimeData(domain, timeSpent);
    }
  } catch (error) {
    console.log('Tab no longer exists');
  }
}

// Update time data in storage
async function updateTimeData(domain, timeSpent) {
  const today = getToday();
  const result = await chrome.storage.local.get([today]);
  
  let data = result[today] || { totalTime: 0, sites: {} };
  data.totalTime += timeSpent;
  
  if (!data.sites[domain]) {
    data.sites[domain] = 0;
  }
  data.sites[domain] += timeSpent;
  
  await chrome.storage.local.set({ [today]: data });
  dailyData = data;
}

// Extract domain from URL
function extractDomain(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return 'unknown';
  }
}

// Get today's date as string
function getToday() {
  return new Date().toISOString().split('T')[0];
}

// Cleanup old data (keep last 30 days)
setInterval(async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const keys = await chrome.storage.local.get();
  const keysToRemove = [];
  
  for (const key in keys) {
    if (key.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const keyDate = new Date(key);
      if (keyDate < thirtyDaysAgo) {
        keysToRemove.push(key);
      }
    }
  }
  
  if (keysToRemove.length > 0) {
    await chrome.storage.local.remove(keysToRemove);
  }
}, 24 * 60 * 60 * 1000); // Run daily