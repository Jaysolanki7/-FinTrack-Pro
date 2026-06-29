import { register } from "./auth.js";
import { setFlashNotification, showNotification } from "./notification.js";

let loginForm = document.querySelector("#login-form");
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let username = e.target[0].value;
  let password = e.target[1].value;
  let attempt = register({ username, password });
  if (attempt.isSuccess) {
    setFlashNotification(attempt.message, "success");
    window.location.href = "./login.html";
  } else {
    showNotification(attempt.message, "update");
  }
});
