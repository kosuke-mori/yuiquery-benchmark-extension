// Background service worker for YuiQuery Benchmark Extension

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Set up side panel behavior
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// Message handler for communication between content script and side panel
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('[Background] Received message:', message.type);

  switch (message.type) {
    case 'PROMPT_CAPTURED':
    case 'RESPONSE_CAPTURED':
      // Forward to side panel (will be implemented in Phase 2)
      chrome.runtime.sendMessage(message).catch(() => {
        // Side panel might not be open, ignore error
      });
      break;

    case 'GET_ACTIVE_TAB':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        sendResponse({ tab: tabs[0] });
      });
      return true; // Will respond asynchronously

    default:
      console.log('[Background] Unknown message type:', message.type);
  }
});

// Log when extension is installed or updated
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Background] Extension installed/updated:', details.reason);

  if (details.reason === 'install') {
    // First time install - could show onboarding
    console.log('[Background] First time install');
  }
});

export {};
