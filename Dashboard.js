const USERS_KEY = "grc_users";
const SESSION_KEY = "grc_current_user";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

const currentEmail = localStorage.getItem(SESSION_KEY);
const users = getUsers();
const user = users.find((u) => u.email === currentEmail);

if (!user) {
  // Not logged in - responsive back to main page
  window.location.href = "index.html";
} else {
  document.getElementById("dashName").textContent = user.name;
  document.getElementById("dashPosition").textContent = user.position || "Student";

  document.getElementById("rowName").textContent = user.name;
  document.getElementById("rowPosition").textContent = user.position || "Student";
  document.getElementById("rowEmail").textContent = user.email;
  document.getElementById("rowRole").textContent = user.role || "Student";

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.getElementById("avatar").textContent = initials;
}

document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
});