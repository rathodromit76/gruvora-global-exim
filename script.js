// --- Session Guard: Block Dashboard if Logged Out ---
if (window.location.pathname.includes("dashboard.html")) {
  if (sessionStorage.getItem("gruvoraLoggedIn") !== "true") {
    window.location.replace("login.html");
  }
}

// --- Toggle Password Visibility (Eye Icon) ---
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "🙈";
  } else {
    input.type = "password";
    btn.textContent = "👁️";
  }
}

// --- Registration Page Logic ---
const registerForm = document.getElementById("registerForm");
const popupModal = document.getElementById("popupModal");
const welcomeText = document.getElementById("welcomeText");
const continueBtn = document.getElementById("continueBtn");

const captchaQuestion = document.getElementById("captchaQuestion");
const captchaInput = document.getElementById("captchaInput");
const captchaError = document.getElementById("captchaError");
const passwordError = document.getElementById("passwordError");
const refreshCaptcha = document.getElementById("refreshCaptcha");

let correctAnswer = 0;

function generateCaptcha() {
  if (!captchaQuestion) return;
  const num1 = Math.floor(Math.random() * 10) + 1;
  const num2 = Math.floor(Math.random() * 10) + 1;
  correctAnswer = num1 + num2;
  captchaQuestion.textContent = `${num1} + ${num2} = ?`;
  captchaInput.value = "";
}

if (registerForm) {
  generateCaptcha();

  refreshCaptcha.addEventListener("click", function () {
    captchaError.textContent = "";
    generateCaptcha();
  });

  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    passwordError.textContent = "";
    captchaError.textContent = "";

    const name = document.getElementById("fullname").value.trim();
    const pass = document.getElementById("password").value;
    const confirmPass = document.getElementById("confirmPassword").value;

    if (pass !== confirmPass) {
      passwordError.textContent = "Passwords do not match! Please re-enter.";
      return;
    }

    if (parseInt(captchaInput.value, 10) !== correctAnswer) {
      captchaError.textContent = "Wrong CAPTCHA entered! Please calculate the correct sum.";
      captchaInput.classList.add("input-error");
      generateCaptcha();
      return;
    }

    captchaInput.classList.remove("input-error");

    // Save registered user & start active session
    localStorage.setItem("gruvoraUser", JSON.stringify({ name: name, password: pass }));
    sessionStorage.setItem("gruvoraLoggedIn", "true");

    welcomeText.textContent = `Welcome, ${name}! You have registered successfully.`;
    popupModal.style.display = "flex";
  });

  continueBtn.addEventListener("click", function () {
    window.location.href = "dashboard.html";
  });
}

// --- Strict Login Page Logic ---
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const loginError = document.getElementById("loginError");
    loginError.textContent = "";

    const enteredName = document.getElementById("loginName").value.trim();
    const enteredPass = document.getElementById("loginPassword").value;
    const savedUser = JSON.parse(localStorage.getItem("gruvoraUser"));

    if (!savedUser) {
      loginError.textContent = "No registered account found! Please register first.";
      return;
    }

    if (
      enteredName.toLowerCase() === savedUser.name.toLowerCase() &&
      enteredPass === savedUser.password
    ) {
      sessionStorage.setItem("gruvoraLoggedIn", "true");
      window.location.href = "dashboard.html";
    } else {
      loginError.textContent = "Wrong User Name or Password! Please try again.";
    }
  });
}

// --- Proper Log Out Function (Clears Session & Replaces History) ---
function logoutUser() {
  sessionStorage.removeItem("gruvoraLoggedIn");
  window.location.replace("thank-you.html");
}

// --- Dashboard Initialization & Personalized Greeting ---
const dashUserGreeting = document.getElementById("dashUserGreeting");
if (dashUserGreeting) {
  const savedUser = JSON.parse(localStorage.getItem("gruvoraUser"));
  if (savedUser && savedUser.name) {
    dashUserGreeting.textContent = `Welcome, ${savedUser.name}!`;
  }
  loadSavedFriends();
}

// --- Dashboard Left Sidebar Logic ---
function toggleBookingMenu() {
  const submenu = document.getElementById("bookingSubmenu");
  submenu.style.display = submenu.style.display === "block" ? "none" : "block";
}

function setActiveLink(element) {
  document.querySelectorAll(".sidebar-menu a").forEach((link) => {
    link.classList.remove("active");
  });
  if (element) element.classList.add("active");
}

function showUnderProcess(sectionName, element) {
  setActiveLink(element);
  document.getElementById("welcomeBox").style.display = "none";
  document.getElementById("addFriendsBox").style.display = "none";

  const underProcessBox = document.getElementById("underProcessBox");
  document.getElementById("sectionBadge").textContent = sectionName;
  underProcessBox.style.display = "block";
}

function showAddFriends(element) {
  setActiveLink(element);
  document.getElementById("welcomeBox").style.display = "none";
  document.getElementById("underProcessBox").style.display = "none";
  document.getElementById("addFriendsBox").style.display = "block";
}

// --- Add Multiple Friends Logic (Saved Permanently) ---
function loadSavedFriends() {
  const savedFriends = JSON.parse(localStorage.getItem("gruvoraFriends")) || [];
  const list = document.getElementById("savedFriendsList");
  const savedSection = document.getElementById("savedFriendsSection");

  if (savedFriends.length > 0 && list && savedSection) {
    list.innerHTML = "";
    savedFriends.forEach((friend) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${friend.name}</strong> — ${friend.mobile}`;
      list.appendChild(li);
    });
    savedSection.style.display = "block";
  }
}

const addMoreFriendBtn = document.getElementById("addMoreFriendBtn");
const friendsForm = document.getElementById("friendsForm");

if (addMoreFriendBtn && friendsForm) {
  addMoreFriendBtn.addEventListener("click", function () {
    const container = document.getElementById("friendsInputsContainer");
    const row = document.createElement("div");
    row.className = "friend-row";
    row.innerHTML = `
      <input type="text" class="friend-name" placeholder="Friend's Full Name" required>
      <input type="tel" class="friend-mobile" placeholder="10-digit Mobile Number" pattern="[0-9]{10}" title="Enter a valid 10-digit mobile number" required>
      <button type="button" class="remove-row-btn" onclick="this.parentElement.remove()" title="Remove">✕</button>
    `;
    container.appendChild(row);
  });

  friendsForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const names = document.querySelectorAll(".friend-name");
    const mobiles = document.querySelectorAll(".friend-mobile");
    const successMsg = document.getElementById("friendsSuccessMsg");
    const savedFriends = JSON.parse(localStorage.getItem("gruvoraFriends")) || [];

    names.forEach((nameInput, index) => {
      savedFriends.push({
        name: nameInput.value.trim(),
        mobile: mobiles[index].value.trim()
      });
    });

    localStorage.setItem("gruvoraFriends", JSON.stringify(savedFriends));
    loadSavedFriends();
    successMsg.textContent = "Friends added successfully!";

    document.getElementById("friendsInputsContainer").innerHTML = `
      <div class="friend-row">
        <input type="text" class="friend-name" placeholder="Friend's Full Name" required>
        <input type="tel" class="friend-mobile" placeholder="10-digit Mobile Number" pattern="[0-9]{10}" title="Enter a valid 10-digit mobile number" required>
      </div>
    `;
  });
}