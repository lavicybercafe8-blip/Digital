import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const form = document.querySelector("#authForm");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const message = document.querySelector("#message");
const submitBtn = document.querySelector("#submitBtn");
const loginTab = document.querySelector("#loginTab");
const signupTab = document.querySelector("#signupTab");
const authArea = document.querySelector("#authArea");
const userArea = document.querySelector("#userArea");
const userEmail = document.querySelector("#userEmail");
const logoutBtn = document.querySelector("#logoutBtn");

let mode = "login";

function setMode(nextMode) {
  mode = nextMode;
  loginTab.classList.toggle("active", mode === "login");
  signupTab.classList.toggle("active", mode === "signup");
  submitBtn.textContent = mode === "login" ? "Login" : "Create account";
  passwordInput.autocomplete = mode === "login" ? "current-password" : "new-password";
  message.textContent = "";
}
loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  submitBtn.disabled = true;
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    if (mode === "signup") {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", result.user.uid), {
        email: result.user.email,
        createdAt: serverTimestamp()
      });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (error) {
    const messages = {
      "auth/email-already-in-use": "ਇਸ Email ਨਾਲ ਪਹਿਲਾਂ ਹੀ ਖਾਤਾ ਬਣਿਆ ਹੋਇਆ ਹੈ।",
      "auth/invalid-email": "Email ਸਹੀ ਨਹੀਂ ਹੈ।",
      "auth/weak-password": "Password ਘੱਟੋ-ਘੱਟ 6 ਅੱਖਰਾਂ ਦਾ ਰੱਖੋ।",
      "auth/invalid-credential": "Email ਜਾਂ Password ਗਲਤ ਹੈ।",
      "auth/network-request-failed": "Internet connection ਚੈੱਕ ਕਰੋ।"
    };
    message.textContent = messages[error.code] || `Error: ${error.message}`;
  } finally {
    submitBtn.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    authArea.hidden = true;
    userArea.hidden = false;
    userEmail.textContent = user.email || "";
  } else {
    authArea.hidden = false;
    userArea.hidden = true;
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
});
