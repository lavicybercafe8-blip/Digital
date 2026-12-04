import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDrLfZ4xJyBN_r66R6CjHtE2wNu-w5qytM",
  authDomain: "lavi-digital-2ed16.firebaseapp.com",
  projectId: "lavi-digital-2ed16",
  storageBucket: "lavi-digital-2ed16.firebasestorage.app",
  messagingSenderId: "223554004150",
  appId: "1:223554004150:web:b3d31d33160c593361b217"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const status = document.getElementById("status");
const usersBox = document.getElementById("users");
const logout = document.getElementById("logout");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    status.textContent = "Please login first.";
    usersBox.innerHTML = '<a href="login.html">Login</a>';
    return;
  }

  logout.hidden = false;

  try {
    const adminDoc = await getDoc(doc(db, "admins", user.uid));

    if (!adminDoc.exists() || adminDoc.data().role !== "admin") {
      status.textContent = "Access denied. You are not an admin.";
      return;
    }

    status.textContent = "Welcome Admin!";

    const snapshot = await getDocs(collection(db, "users"));

    usersBox.innerHTML = "<h3>Registered Users</h3>";

    snapshot.forEach((item) => {
      const p = document.createElement("p");
      p.textContent = item.data().email || item.id;
      usersBox.appendChild(p);
    });

  } catch (error) {
    status.textContent = "Error: " + error.message;
  }
});

logout.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "login.html";
});
