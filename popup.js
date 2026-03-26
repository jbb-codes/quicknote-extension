let allNotes = [];

function relativeTime(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds} seconds ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function truncate(text, max = 150) {
  return text.length > max ? text.slice(0, max) + "…" : text;
}

function render(notes) {
  const list = document.getElementById("notes-list");
  const empty = document.getElementById("empty-state");
  const footer = document.getElementById("footer");
  const badge = document.getElementById("note-count");

  badge.textContent = allNotes.length;

  if (notes.length === 0) {
    list.innerHTML = "";
    empty.classList.add("visible");
    footer.classList.add("hidden");
    return;
  }

  empty.classList.remove("visible");
  footer.classList.toggle("hidden", allNotes.length === 0);

  list.innerHTML = notes.map(note => `
    <div class="note-card" data-id="${note.id}">
      <p class="note-text">${escapeHtml(truncate(note.text))}</p>
      <div class="note-meta">
        <a class="note-title-link" href="${escapeAttr(note.url)}" target="_blank" title="${escapeAttr(note.title)}">
          ${escapeHtml(note.title || note.url)}
        </a>
        <span class="note-dot">·</span>
        <span class="note-time">${relativeTime(note.timestamp)}</span>
      </div>
      <button class="delete-btn" data-id="${note.id}" title="Delete note">✕</button>
    </div>
  `).join("");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str || "").replace(/"/g, "&quot;");
}

function deleteNote(id) {
  allNotes = allNotes.filter(n => n.id !== id);
  chrome.storage.local.set({ notes: allNotes }, () => {
    applySearch();
  });
}

function applySearch() {
  const query = document.getElementById("search").value.trim().toLowerCase();
  if (!query) {
    render(allNotes);
    return;
  }
  const filtered = allNotes.filter(n =>
    n.text.toLowerCase().includes(query) ||
    (n.title || "").toLowerCase().includes(query) ||
    (n.url || "").toLowerCase().includes(query)
  );
  render(filtered);
}

// Load notes on open
chrome.storage.local.get({ notes: [] }, (result) => {
  allNotes = result.notes;
  applySearch();
});

// Search input
document.getElementById("search").addEventListener("input", applySearch);

// Delete / clear via event delegation
document.getElementById("notes-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-btn");
  if (btn) {
    deleteNote(Number(btn.dataset.id));
  }
});

document.getElementById("clear-all").addEventListener("click", () => {
  allNotes = [];
  chrome.storage.local.set({ notes: [] }, () => {
    applySearch();
  });
});
