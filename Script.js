/* ===================== Storage helpers ===================== */
const USERS_KEY = "grc_users";
const SESSION_KEY = "grc_current_user";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setSession(email) {
  localStorage.setItem(SESSION_KEY, email);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/* Seed one demo account the first time the site is opened, so the login
   form has something to log in with even before anyone signs up. */
function seedDemoAccount() {
  const users = getUsers();
  const alreadySeeded = users.some((u) => u.email === "jayiscotton@gmail.com");
  if (!alreadySeeded) {
    users.push({
      name: "Jay Masamayor Escoton",
      email: "jayiscotton@gmail.com",
      password: "password123",
      position: "IT302 Class Representative",
      role: "SYSARCH Leader",
    });
    saveUsers(users);
  }
}
seedDemoAccount();

/* Strong password rule: 8+ characters, at least one capital letter.
   Any characters are allowed, including special characters. */
function isStrongPassword(password) {
  return /^(?=.*[A-Z]).{8,}$/.test(password);
}
const PASSWORD_RULE_MESSAGE =
  "Password must be at least 8 characters and include at least one capital letter.";

/* ===================== In-page dashboard (shown on index.html after login) ===================== */
function renderHomeDashboard(user) {
  document.getElementById("homeDashName").textContent = user.name;
  document.getElementById("homeDashPosition").textContent = user.position || "Student";
  document.getElementById("homeRowName").textContent = user.name;
  document.getElementById("homeRowPosition").textContent = user.position || "Student";
  document.getElementById("homeRowEmail").textContent = user.email;
  document.getElementById("homeRowRole").textContent = user.role || "Student";

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.getElementById("homeAvatar").textContent = initials;
}

function refreshLoggedInView() {
  const dash = document.getElementById("homeDashboard");
  const hero = document.querySelector(".hero");
  if (!dash || !hero) return; // this page has no in-page dashboard (e.g. dashboard.html)

  const actions = document.querySelector(".page-actions");
  const email = localStorage.getItem(SESSION_KEY);
  const users = getUsers();
  const user = users.find((u) => u.email === email);

  if (user) {
    hero.style.display = "none";
    if (actions) actions.style.display = "none";
    dash.style.display = "flex";
    renderHomeDashboard(user);
  } else {
    hero.style.display = "";
    if (actions) actions.style.display = "";
    dash.style.display = "none";
  }
}

document.getElementById("homeLogoutBtn")?.addEventListener("click", () => {
  clearSession();
  refreshLoggedInView();
  showToast("You've been logged out.");
});

refreshLoggedInView();

/* ===================== Toast ===================== */
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

/* ===================== Mobile nav toggle ===================== */
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}

/* ===================== Dropdowns (Academics / Student Services) ===================== */
function setupDropdown(itemId, btnId) {
  const item = document.getElementById(itemId);
  const btn = document.getElementById(btnId);
  if (!item || !btn) return;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = item.classList.contains("open");
    document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
    if (!isOpen) item.classList.add("open");
  });
}

setupDropdown("academicsItem", "academicsBtn");
setupDropdown("studentServicesItem", "studentServicesBtn");

document.addEventListener("click", () => {
  document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
});

/* ===================== Password show/hide toggle ===================== */
document.querySelectorAll(".toggle-password").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    const input = document.getElementById(targetId);
    if (!input) return;

    const slash = btn.querySelector(".eye-slash");
    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";
    slash.style.display = isHidden ? "block" : "none";
    btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
});

/* ===================== Live password strength checklist ===================== */
function evaluatePasswordRules(password) {
  return {
    length: password.length >= 8,
    capital: /[A-Z]/.test(password),
  };
}

document.querySelectorAll(".password-checklist").forEach((list) => {
  const inputId = list.getAttribute("data-for");
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener("input", () => {
    const rules = evaluatePasswordRules(input.value);
    list.querySelectorAll("li").forEach((li) => {
      const rule = li.getAttribute("data-rule");
      li.classList.toggle("met", !!rules[rule]);
    });
  });
});

/* ===================== Modal open/close helpers ===================== */
function openModal(id) {
  document.getElementById(id).classList.add("active");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("active");
}

const loginOverlay = document.getElementById("loginOverlay");
const signupOverlay = document.getElementById("signupOverlay");
const forgotOverlay = document.getElementById("forgotOverlay");
const examOverlay = document.getElementById("examOverlay");

document.getElementById("openLoginBtn")?.addEventListener("click", () => openModal("loginOverlay"));
document.getElementById("closeLoginBtn")?.addEventListener("click", () => closeModal("loginOverlay"));
document.getElementById("closeSignupBtn")?.addEventListener("click", () => closeModal("signupOverlay"));
document.getElementById("closeForgotBtn")?.addEventListener("click", () => closeModal("forgotOverlay"));
document.getElementById("closeExamBtn")?.addEventListener("click", () => closeModal("examOverlay"));

document.getElementById("openExamBtn")?.addEventListener("click", () => {
  document.querySelectorAll(".nav-item.open").forEach((el) => el.classList.remove("open"));
  openModal("examOverlay");
});

document.getElementById("goToSignupBtn")?.addEventListener("click", () => {
  closeModal("loginOverlay");
  openModal("signupOverlay");
});

document.getElementById("goToLoginBtn")?.addEventListener("click", () => {
  closeModal("signupOverlay");
  openModal("loginOverlay");
});

/* ===================== Forgot password (verification code flow) ===================== */
const RESET_CODE_KEY = "grc_reset_code";

function generateResetCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function goToForgotStep(step) {
  document.getElementById("forgotStep1Form").style.display = step === 1 ? "block" : "none";
  document.getElementById("forgotStep2Form").style.display = step === 2 ? "block" : "none";
  document.getElementById("forgotStep3Form").style.display = step === 3 ? "block" : "none";
}

function resetForgotFlow() {
  goToForgotStep(1);
  ["forgotStep1Error", "forgotStep2Error", "forgotStep3Error"].forEach((id) => {
    document.getElementById(id)?.classList.remove("show");
  });
  document.getElementById("forgotStep1Form")?.reset();
  document.getElementById("forgotStep2Form")?.reset();
  document.getElementById("forgotStep3Form")?.reset();
}

document.getElementById("forgotPasswordBtn")?.addEventListener("click", () => {
  closeModal("loginOverlay");
  resetForgotFlow();
  openModal("forgotOverlay");
});

document.getElementById("closeForgotBtn")?.addEventListener("click", resetForgotFlow);

// Step 1: request a code for the given email
document.getElementById("forgotStep1Form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("forgotEmail").value.trim().toLowerCase();
  const errorEl = document.getElementById("forgotStep1Error");

  const users = getUsers();
  const user = users.find((u) => u.email === email);

  if (!user) {
    errorEl.textContent = "No account found with that email.";
    errorEl.classList.add("show");
    return;
  }

  errorEl.classList.remove("show");
  const code = generateResetCode();
  localStorage.setItem(RESET_CODE_KEY, JSON.stringify({ email, code, createdAt: Date.now() }));

  document.getElementById("forgotCodeEmailLabel").textContent = email;
  // No real email service is wired up in this demo, so the code is shown here
  // instead of actually being emailed.
  showToast(`Demo mode: your verification code is ${code}`);
  goToForgotStep(2);
});

// Step 2: verify the entered code
document.getElementById("forgotStep2Form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const enteredCode = document.getElementById("forgotCode").value.trim();
  const errorEl = document.getElementById("forgotStep2Error");

  const stored = JSON.parse(localStorage.getItem(RESET_CODE_KEY) || "null");
  const expired = stored && Date.now() - stored.createdAt > 10 * 60 * 1000; // 10 minute expiry

  if (!stored || expired || enteredCode !== stored.code) {
    errorEl.textContent = expired ? "Code expired. Please request a new one." : "Incorrect or expired code.";
    errorEl.classList.add("show");
    return;
  }

  errorEl.classList.remove("show");
  goToForgotStep(3);
});

document.getElementById("resendCodeBtn")?.addEventListener("click", () => {
  const stored = JSON.parse(localStorage.getItem(RESET_CODE_KEY) || "null");
  if (!stored) return;
  const code = generateResetCode();
  localStorage.setItem(RESET_CODE_KEY, JSON.stringify({ ...stored, code, createdAt: Date.now() }));
  showToast(`Demo mode: your new verification code is ${code}`);
});

// Step 3: set the new password
document.getElementById("forgotStep3Form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const newPassword = document.getElementById("forgotNewPassword").value;
  const errorEl = document.getElementById("forgotStep3Error");

  const stored = JSON.parse(localStorage.getItem(RESET_CODE_KEY) || "null");
  if (!stored) {
    errorEl.textContent = "Something went wrong. Please start over.";
    errorEl.classList.add("show");
    return;
  }

  if (!isStrongPassword(newPassword)) {
    errorEl.textContent = PASSWORD_RULE_MESSAGE;
    errorEl.classList.add("show");
    return;
  }

  const users = getUsers();
  const user = users.find((u) => u.email === stored.email);
  if (!user) {
    errorEl.textContent = "Something went wrong. Please start over.";
    errorEl.classList.add("show");
    return;
  }

  user.password = newPassword;
  saveUsers(users);
  localStorage.removeItem(RESET_CODE_KEY);
  errorEl.classList.remove("show");

  closeModal("forgotOverlay");
  resetForgotFlow();
  showToast("Password reset. You can log in now.");
  openModal("loginOverlay");
});

[loginOverlay, signupOverlay, forgotOverlay, examOverlay].forEach((overlay) => {
  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.remove("active");
  });
});

/* ===================== Sign up ===================== */
document.getElementById("signupForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const errorEl = document.getElementById("signupError");

  if (!name || !email || !password) {
    errorEl.textContent = "Please fill out all fields correctly.";
    errorEl.classList.add("show");
    return;
  }

  if (!isStrongPassword(password)) {
    errorEl.textContent = PASSWORD_RULE_MESSAGE;
    errorEl.classList.add("show");
    return;
  }

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    errorEl.textContent = "An account with that email already exists.";
    errorEl.classList.add("show");
    return;
  }

  users.push({
    name,
    email,
    password,
    position: "Student",
    role: "Student",
  });
  saveUsers(users);
  errorEl.classList.remove("show");

  setSession(email);
  closeModal("signupOverlay");
  refreshLoggedInView();
  showToast(`Welcome, ${name}!`);
  e.target.reset();
});

/* ===================== Log in ===================== */
document.getElementById("loginForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const errorEl = document.getElementById("loginError");

  const users = getUsers();
  const match = users.find((u) => u.email === email && u.password === password);

  if (!match) {
    errorEl.textContent = "Incorrect email or password.";
    errorEl.classList.add("show");
    return;
  }

  errorEl.classList.remove("show");
  setSession(email);
  closeModal("loginOverlay");
  refreshLoggedInView();
  showToast(`Welcome back, ${match.name}!`);
  e.target.reset();
});



/* ===================== Entrance exam application ===================== */
document.getElementById("examForm")?.addEventListener("submit", function (e) {
  e.preventDefault();
  closeModal("examOverlay");
  showToast("Application submitted! We'll email you the exam details.");
  this.reset();
});

/* ===================== Invisible reset-account button ===================== */
document.getElementById("resetAccountBtn")?.addEventListener("click", () => {
  localStorage.removeItem(USERS_KEY);
  clearSession();
  seedDemoAccount();
  showToast("Account data has been reset.");
});