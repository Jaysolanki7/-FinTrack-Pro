let confirmHost = null;
let activeResolver = null;

function ensureConfirmHost() {
  if (confirmHost && document.body.contains(confirmHost)) {
    return confirmHost;
  }

  confirmHost = document.getElementById("confirmHost");
  if (confirmHost) {
    return confirmHost;
  }

  confirmHost = document.createElement("div");
  confirmHost.id = "confirmHost";
  document.body.appendChild(confirmHost);
  return confirmHost;
}

function closeConfirm(result) {
  if (activeResolver) {
    activeResolver(result);
    activeResolver = null;
  }

  if (confirmHost) {
    confirmHost.innerHTML = "";
  }
}

export function showConfirmDialog({
  title = "Are you sure?",
  message = "Please confirm this action.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "warning",
} = {}) {
  const host = ensureConfirmHost();
  host.innerHTML = "";

  const overlay = document.createElement("div");
  overlay.className = "confirm-overlay";

  const dialog = document.createElement("div");
  dialog.className = `confirm-dialog confirm-dialog-${type}`;
  dialog.innerHTML = `
    <div class="confirm-header">
      <h3>${title}</h3>
      <button type="button" class="confirm-close">&times;</button>
    </div>
    <p>${message}</p>
    <div class="confirm-actions">
      <button type="button" class="confirm-cancel">${cancelText}</button>
      <button type="button" class="confirm-ok">${confirmText}</button>
    </div>
  `;

  overlay.appendChild(dialog);
  host.appendChild(overlay);

  return new Promise((resolve) => {
    activeResolver = resolve;

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        closeConfirm(false);
      }
    });

    dialog.querySelector(".confirm-close").addEventListener("click", () => {
      closeConfirm(false);
    });

    dialog.querySelector(".confirm-cancel").addEventListener("click", () => {
      closeConfirm(false);
    });

    dialog.querySelector(".confirm-ok").addEventListener("click", () => {
      closeConfirm(true);
    });

    requestAnimationFrame(() => {
      overlay.classList.add("show");
    });

    const originalResolve = resolve;
    activeResolver = (value) => {
      overlay.classList.remove("show");
      window.setTimeout(() => originalResolve(value), 180);
    };
  });
}

