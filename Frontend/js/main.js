const userBtn = document.querySelector("#user");
const startBtn = document.querySelector("#get-started-btn");
const user = document.querySelector("#user");
const gameContainer = document.querySelector("#game-container");
const loggedUser = document.querySelector("#logged-user");
const loggedInFooter = document.querySelector("#loggedInFooter");
//Signin details
const signinForm = document.querySelector("#signinForm");

//signup details
const signupForm = document.querySelector("#signupForm");

//Api endpoint url
const API_URL = "http://localhost:3000/api";

window.onload = () => {
  if (loggedInFooter) {
    const user = JSON.parse(localStorage.getItem("USER"));
    loggedInFooter.textContent = `Logged In as ${user.username}`;
  }
};

if (loggedUser) {
  const user = JSON.parse(localStorage.getItem("USER"));
  loggedUser.textContent = `Logged In as ${user.username}`;
}

//To keep track of the game state
let state = "idle";
let startTime;
let timeOutId;
let trials = 0;
let finalReactionTime;
let reactionTimes = [];

//function to update user score in the local storage
function updateUserScore(score) {
  const user = JSON.parse(localStorage.getItem("USER"));
  user.score = score;
  localStorage.setItem("USER", JSON.stringify(user));
}

//function to save the user score to ocal storage
async function saveUserScore(score) {
  //locally updating the user score
  updateUserScore(score);
  const userID = JSON.parse(localStorage.getItem("USER")).id;

  //updating the user score in the database
  try {
    const res = await fetch(`${API_URL}/updateuserscore`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        Id: userID,
        newScore: score,
      }),
    });

    const data = await res.json();
    alert(data.message);
  } catch (error) {
    console.log(error);
  }
}

if (userBtn) {
  userBtn.addEventListener("click", () => {
    window.open("../auth/signup.html", "_self");
  });
}

if (startBtn) {
  const user = JSON.parse(localStorage.getItem("USER"));
  if (user) {
    startBtn.addEventListener("click", () => {
      window.open("game.html", "_self");
    });
  } else {
    window.open("../auth/signup.html", "_self");
  }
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
        <button class="saveBtn" onclick="saveUserScore(${finalReactionTime})">Save score</button>
        </div>
        <p>click anywhere to try again!</p>
    `;
  }
}

if (signupForm) {
  //signup form
  signupForm.addEventListener("submit", async (e) => {
    //preventing reloadig of the page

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
  //signin form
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
      //saving the user data to local storage
      localStorage.setItem("USER", JSON.stringify(data.user));

      //alerting the user that the process was succesiful
      alert(`Welcome ${data.user.username}`);

      //redirect the user to the game page
      window.open("../pages/game.html", "_self");
    } catch (error) {
      console.log(error.message);
      alert(`Server Error: ${error.message}`);
    }
  });
}
