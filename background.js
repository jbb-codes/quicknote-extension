chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "save-note",
    title: "Save to QuickNote",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== "save-note") return;

  const note = {
    id: Date.now(),
    text: info.selectionText,
    url: tab.url,
    title: tab.title,
    timestamp: new Date().toISOString()
  };

  chrome.storage.local.get({ notes: [] }, (result) => {
    const notes = [note, ...result.notes];
    chrome.storage.local.set({ notes }, () => sendToast(tab.id));
  });
});

async function sendToast(tabId) {
  try {
    await chrome.tabs.sendMessage(tabId, { action: "showToast", message: "Note saved!" });
  } catch {
    // Content script not injected yet — inject on-demand and retry once.
    // This happens for tabs that were open before the extension was loaded.
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] });
      await chrome.scripting.insertCSS({ target: { tabId }, files: ["content.css"] });
      await chrome.tabs.sendMessage(tabId, { action: "showToast", message: "Note saved!" });
    } catch {
      // Restricted page (chrome://, extension pages, etc.) — note is saved, toast unavailable.
    }
  }
}
