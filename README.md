# QuickNote Extension

A lightweight Chrome (Manifest V3) browser extension that lets you save highlighted text from any webpage as notes, then view, search, and manage them from the extension popup.

This project is part of the **Modern Software Development Boot Camp**.

## Features

- **Save via right-click** — Highlight any text on a webpage, right-click, and select "Save to QuickNote" from the context menu.
- **Toast confirmation** — A brief on-page toast notification confirms each saved note.
- **Popup viewer** — Click the extension icon to open a clean popup listing all saved notes.
- **Search** — Filter notes in real time using the search bar.
- **Source link** — Each note displays the page title (linked back to the original URL) and the time it was saved.
- **Delete notes** — Remove individual notes with the ✕ button on each card.
- **Clear all** — Wipe all notes at once using the "Clear all notes" button in the footer.
- **Persistent storage** — Notes are saved to `chrome.storage.local` and persist across browser sessions.

## Project Structure

```
quicknote-extension/
├── manifest.json      # Extension manifest (Manifest V3)
├── background.js      # Service worker — handles context menu and note storage
├── content.js         # Content script — renders the toast notification
├── content.css        # Styles for the toast notification
├── popup.html         # Extension popup UI
├── popup.js           # Popup logic (render, search, delete, clear)
├── icon48.png         # Extension icon (48×48)
└── icon128.png        # Extension icon (128×128)
```

## Installation

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select the `quicknote-extension` folder.
5. The QuickNote icon will appear in your browser toolbar.

## Usage

1. On any webpage, highlight the text you want to save.
2. Right-click the selection and choose **Save to QuickNote**.
3. A toast message will confirm the note was saved.
4. Click the QuickNote toolbar icon to open the popup and view your notes.

## Technologies

- Chrome Extensions API (Manifest V3)
- `chrome.storage.local` for persistence
- `chrome.contextMenus` for the right-click menu
- `chrome.scripting` for on-demand content script injection
- Vanilla HTML, CSS, and JavaScript — no build tools or dependencies required
