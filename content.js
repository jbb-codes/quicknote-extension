chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "showToast") {
    showToast(message.message);
  }
});

function showToast(message) {
  const existing = document.getElementById("quicknote-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "quicknote-toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  // Trigger fade-in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.add("quicknote-toast-visible");
    });
  });

  setTimeout(() => {
    toast.classList.remove("quicknote-toast-visible");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
  }, 2000);
}
