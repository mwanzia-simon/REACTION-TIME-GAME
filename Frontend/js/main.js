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
let reactionTimes = [];

async function saveUserScore(score, previousBest) {
  const personalBestElement = gameContainer.querySelector("#personal-best-score");
  const feedbackElement = gameContainer.querySelector("#score-feedback");

  if (!loggedInUser) {
    personalBestElement.textContent = "Unavailable";
    feedbackElement.className = "score-feedback score-feedback--error";
    feedbackElement.textContent = "Sign in to save your score and personal best.";
    return;
  }

  feedbackElement.className = "score-feedback score-feedback--pending";
  feedbackElement.textContent = "Saving your score...";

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
    const bestScore = Number(data.score);
    if (!res.ok || !data.success || !Number.isFinite(bestScore)) {
      throw new Error(data.message || "Could not save your score.");
    }

    loggedInUser.score = bestScore;
    personalBestElement.textContent = `${bestScore} ms`;

    if (bestScore === score && (previousBest === 0 || score < previousBest)) {
      feedbackElement.className = "score-feedback score-feedback--new-best";
      feedbackElement.textContent =
        previousBest === 0
          ? "New personal best! Your first time is on the board."
          : `New personal best! You beat your old time by ${previousBest - score} ms.`;
    } else if (bestScore === score) {
      feedbackElement.className = "score-feedback score-feedback--matched";
      feedbackElement.textContent =
        "You matched your personal best. Try again to beat it!";
    } else {
      feedbackElement.className = "score-feedback score-feedback--try-again";
      feedbackElement.textContent =
        `Your best is ${bestScore} ms. You were ${score - bestScore} ms off. Try again to beat it!`;
    }
  } catch (error) {
    console.error(error);
    personalBestElement.textContent =
      previousBest > 0 ? `${previousBest} ms` : "Not set";
    feedbackElement.className = "score-feedback score-feedback--error";
    feedbackElement.textContent =
      "Your time is shown, but it couldn't be saved. Please try again.";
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
    trials++;
    if (trials === 4) {
      finishGame();
    } else {
      gameContainer.style.background = "var(--color-primary)";
      gameContainer.innerHTML = `
        <h1><i class="fa-solid fa-clock"></i></h1>
        <h1>${reactionTime} ms</h1>
        <h3>Click to keep going!</h3>
      `;
    }
  }
}

function finishGame() {
  const score = Math.floor(
    reactionTimes.reduce((total, time) => total + time, 0) / reactionTimes.length,
  );
  const previousBest = Number(loggedInUser?.score) || 0;
  const displayedBest = previousBest > 0 ? `${previousBest} ms` : "No score yet";

  state = "idle";
  trials = 0;
  reactionTimes = [];
  gameContainer.style.background = "var(--color-primary)";
  gameContainer.innerHTML = `
    <h1><i class="fa-solid fa-bolt-lightning"></i></h1>
    <p class="game-result-label">YOUR FOUR-ROUND AVERAGE</p>
    <h2 class="game-result-score">${score} ms</h2>
    <p class="game-result-best">
      Personal best <strong id="personal-best-score">${displayedBest}</strong>
    </p>
    <p id="score-feedback" class="score-feedback score-feedback--pending" role="status" aria-live="polite">
      ${loggedInUser ? "Saving your score..." : "Sign in to save your score."}
    </p>
    <p class="game-replay-hint">Press space or click the background to play again.</p>
  `;

  void saveUserScore(score, previousBest);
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
