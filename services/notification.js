let toastHost = null;

function ensureToastHost() {
  if (toastHost && document.body.contains(toastHost)) {
    return toastHost;
  }

  toastHost = document.getElementById("toastHost");
  if (toastHost) {
    return toastHost;
  }

  toastHost = document.createElement("div");
  toastHost.id = "toastHost";
  document.body.appendChild(toastHost);
  return toastHost;
}

export function showNotification(message, type = "success") {
  const host = ensureToastHost();
  const toast = document.createElement("div");
  toast.className = `app-toast app-toast-${type}`;
  toast.innerHTML = `
    <div class="app-toast-content">${message}</div>
    <div class="app-toast-progress"></div>
  `;

  host.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));

  window.setTimeout(() => {
    toast.classList.remove("show");
    toast.addEventListener(
      "transitionend",
      () => {
        toast.remove();
      },
      { once: true },
    );
  }, 3000);
}

export function setFlashNotification(message, type = "success") {
  sessionStorage.setItem(
    "flashNotification",
    JSON.stringify({ message, type }),
  );
}

export function consumeFlashNotification() {
  const rawValue = sessionStorage.getItem("flashNotification");
  if (!rawValue) return;

  sessionStorage.removeItem("flashNotification");

  try {
    const payload = JSON.parse(rawValue);
    if (payload?.message) {
      showNotification(payload.message, payload.type || "success");
    }
  } catch {
    sessionStorage.removeItem("flashNotification");
  }
}
