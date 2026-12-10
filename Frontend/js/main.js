const userBtn = document.querySelector("#user");
const startBtn = document.querySelector("#get-started-btn");
const user = document.querySelector("#user");
const gameContainer = document.querySelector("#game-container");
const loggedUser = document.querySelector("#logged-user");
const loggedInFooter = document.querySelector("#loggedInFooter");
const signinForm = document.querySelector("#signinForm");
const signupForm = document.querySelector("#signupForm");

import { getCurrentUser } from "./auth.js";
const loggedInUser = await getCurrentUser();

const API_URL = "http://127.0.0.1:3000/api";

if (loggedInFooter && loggedInUser) {
  loggedInFooter.textContent = `Logged In as ${loggedInUser.username}`;
}

if (loggedUser && loggedInUser) {
  loggedUser.textContent = `Logged In as ${loggedInUser.username}`;
}

let state = "idle";
let startTime;
let timeOutId;
let trials = 0;
let finalReactionTime;
let reactionTimes = [];

async function saveUserScore(score) {
  try {
    const res = await fetch(`${API_URL}/user/update-score`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        score,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Could not save your score.");
    }
    alert(data.message);
  } catch (error) {
    console.error(error);
    alert("Could not save your score. Please try again.");
  }
}

if (userBtn) {
  userBtn.setAttribute(
    "aria-label",
    loggedInUser ? "Open your profile" : "Create an account",
  );
  userBtn.addEventListener("click", () => {
    window.location.assign(
      loggedInUser ? "profile.html" : "../auth/signup.html",
    );
  });
}

if (startBtn) {
  startBtn.addEventListener("click", () => {
    window.location.assign(
      loggedInUser ? "game.html" : "../auth/signup.html",
    );
  });
}

if (gameContainer) {
  gameContainer.addEventListener("click", (e) => {
    if (e.target == gameContainer) {
      startGame();
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.keyCode == 32) {
    e.preventDefault();
    startGame();
  }
});

//Main game function
function startGame() {
  if (state == "idle") {
    state = "waiting";
    gameContainer.innerHTML = `
    <h1><i class="fa-solid fa-ellipsis"></i></h1>
    <h2>Waiting for green</h2>
    `;

    const delay = Math.random() * 3000 + 2000;

    timeOutId = setTimeout(() => {
      state = "ready";
      gameContainer.style.background = "var(--color-success)";
      gameContainer.innerHTML = `
        <h1><i class="fa-solid fa-ellipsis"></i></h1>
        <h2>Click!</h2>
    `;
      startTime = performance.now();
    }, delay);
  } else if (state == "waiting") {
    clearTimeout(timeOutId);
    state = "idle";
    gameContainer.style.background = "var(--color-primary)";
    gameContainer.innerHTML = `
        <h1><i class="fa-solid fa-circle-exclamation"></i></h1>
        <h1>Too soon!</h1>
        <h2>Click to try again!</h2>
    `;
  } else if (state == "ready") {
    const reactionTime = Math.round(performance.now() - startTime);
    reactionTimes.push(reactionTime);
    state = "idle";
    gameContainer.style.background = "var(--color-primary)";
    gameContainer.innerHTML = `
        <h1><i class="fa-solid fa-clock"></i></h1>
        <h1>${reactionTime} ms</h1>
        <h3>Click to keep going!</h3>
    `;
    trials++;
    if (trials == 4) {
      state = "completed";
    }
  } else if (state == "completed") {
    finalReactionTime = Math.floor(
      reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length,
    );
    state = "idle";
    reactionTimes = [];
    trials = 0;

    gameContainer.style.background = "var(--color-primary)";
    gameContainer.innerHTML = `
        <h1><i class="fa-solid fa-bolt-lightning"></i></h1>
        <h3>Your reaction time is</h3>
        <h1>${finalReactionTime} ms</h1>
        <div class="buttons">
          <button class="saveBtn" id="save-score-button" type="button">Save score</button>
        </div>
        <p>click anywhere to try again!</p>
    `;
    gameContainer
      .querySelector("#save-score-button")
      .addEventListener("click", () => saveUserScore(finalReactionTime));
  }
}

if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.querySelector("#username").value;
    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message);
        return;
      }

      alert("Account created succesifully proceed to login!");
      window.open("login.html", "_self");
    } catch (error) {
      console.log(error);
      alert("server error!");
    }
  });
}

if (signinForm) {
  signinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const signinEmail = document.querySelector("#signinEmail").value;
    const signinPassword = document.querySelector("#signinPassword").value;
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: signinEmail,
          password: signinPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.message);
        return;
      }
      alert(`Welcome ${data.user.username}`);
      window.open("../pages/game.html", "_self");
    } catch (error) {
      console.log(error.message);
      alert(`Server Error: ${error.message}`);
    }
  });
}
