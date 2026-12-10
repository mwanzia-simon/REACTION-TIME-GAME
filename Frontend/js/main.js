const userBtn = document.querySelector("#user");
const startBtn = document.querySelector("#get-started-btn");
const leaderboardLink = document.querySelector("#leader-board a");
const user = document.querySelector("#user");
const soundToggle = document.querySelector("#sound-toggle");
const gameContainer = document.querySelector("#game-container");
const loggedUser = document.querySelector("#logged-user");
const loggedInFooter = document.querySelector("#loggedInFooter");
const signinForm = document.querySelector("#signinForm");
const signupForm = document.querySelector("#signupForm");

import { getCurrentUser } from "./auth.js";
import { setFormLoading, showModal } from "./notifications.js";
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
let audioContext;
let soundsEnabled = true;

const gameSounds = {
  start: [[392, 0, 0.09], [523, 0.09, 0.12]],
  ready: [[659, 0, 0.1], [988, 0.1, 0.2]],
  tooSoon: [[330, 0, 0.1, "sawtooth"], [196, 0.1, 0.2, "sawtooth"]],
  hit: [[587, 0, 0.08]],
  result: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.28]],
  newBest: [[784, 0, 0.1], [988, 0.1, 0.1], [1175, 0.2, 0.24]],
};

function getAudioContext() {
  const AudioContextConstructor =
    window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextConstructor();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.error("Could not resume game audio.", error);
    });
  }

  return audioContext;
}

function playSound(name) {
  if (!soundsEnabled) {
    return;
  }

  const context = getAudioContext();
  if (!context) {
    return;
  }

  for (const [
    frequency,
    delay,
    duration,
    type = "triangle",
  ] of gameSounds[name]) {
    const startAt = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const volume = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    volume.gain.setValueAtTime(0.0001, startAt);
    volume.gain.exponentialRampToValueAtTime(0.045, startAt + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(volume);
    volume.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration);
  }
}

if (soundToggle) {
  if (!window.AudioContext && !window.webkitAudioContext) {
    soundToggle.disabled = true;
    soundToggle.setAttribute("aria-label", "Game audio is not supported");
    soundToggle.setAttribute("aria-pressed", "false");
  } else {
    soundToggle.addEventListener("click", () => {
      soundsEnabled = !soundsEnabled;
      soundToggle.setAttribute("aria-pressed", String(soundsEnabled));
      soundToggle.setAttribute(
        "aria-label",
        soundsEnabled ? "Mute game sounds" : "Enable game sounds",
      );
      soundToggle.innerHTML = soundsEnabled
        ? '<i class="fa-solid fa-volume-high" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-volume-xmark" aria-hidden="true"></i>';

      if (soundsEnabled) {
        playSound("start");
      }
    });
  }
}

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
      playSound("newBest");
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

if (leaderboardLink && !loggedInUser) {
  leaderboardLink.addEventListener("click", (event) => {
    event.preventDefault();
    window.location.assign("../auth/signup.html");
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
  if (e.code === "Space" && e.target === soundToggle) {
    return;
  }

  if (e.code === "Space") {
    e.preventDefault();
    startGame();
  }
});

//Main game function
function startGame() {
  if (state == "idle") {
    state = "waiting";
    playSound("start");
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
    playSound("ready");
    }, delay);
  } else if (state == "waiting") {
    clearTimeout(timeOutId);
    state = "idle";
    playSound("tooSoon");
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
      playSound("hit");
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
  playSound("result");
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
    if (signupForm.getAttribute("aria-busy") === "true") {
      return;
    }

    const username = document.querySelector("#username").value;
    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    setFormLoading(signupForm, true, "Creating your player...");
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
        await showModal(
          "Couldn't create your account",
          data.message || "Please check your details and try again.",
          "error",
        );
        return;
      }

      await showModal(
        "Player created!",
        "Your account is ready. Sign in to enter the reaction arena.",
        "success",
        "Go to sign in",
      );
      window.location.assign("login.html");
    } catch (error) {
      console.error("Sign-up request failed.", error);
      await showModal(
        "Connection problem",
        "We couldn't reach the game server. Please try again.",
        "error",
      );
    } finally {
      setFormLoading(signupForm, false);
    }
  });
}

if (signinForm) {
  signinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (signinForm.getAttribute("aria-busy") === "true") {
      return;
    }
    const signinEmail = document.querySelector("#signinEmail").value;
    const signinPassword = document.querySelector("#signinPassword").value;

    setFormLoading(signinForm, true, "Signing you in...");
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
        await showModal(
          "Couldn't sign you in",
          data.message || "Check your email and password, then try again.",
          "error",
        );
        return;
      }

      await showModal(
        `Welcome, ${data.user.username}!`,
        "Your next high score is waiting. Ready to play?",
        "success",
        "Let's play",
      );
      window.location.assign("../pages/game.html");
    } catch (error) {
      console.error("Login request failed.", error);
      await showModal(
        "Connection problem",
        "We couldn't reach the game server. Please try again.",
        "error",
      );
    } finally {
      setFormLoading(signinForm, false);
    }
  });
}
