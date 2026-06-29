import { login } from "./auth.js";
import {
  consumeFlashNotification,
  setFlashNotification,
  showNotification,
} from "./notification.js";

let loginForm = document.querySelector("#login-form");
consumeFlashNotification();
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let username = e.target[0].value;
  let password = e.target[1].value;
  let attempt = login({ username, password });
  if (attempt.isSuccess) {
    setFlashNotification(attempt.message, "success");
    window.location.href = "./index.html";
  } else {
    showNotification(attempt.message, "delete");
  }
});
