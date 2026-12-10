const API_URL = "http://127.0.0.1:3000/api";

const profileCard = document.querySelector(".profile-card");
const profileStatus = document.querySelector("#profile-status");
const profileDetails = document.querySelector("#profile-details");
const profileSigninLink = document.querySelector("#profile-signin-link");
const profileLogoutButton = document.querySelector("#profile-logout-button");
const profileLogoutStatus = document.querySelector("#profile-logout-status");

async function loadProfile() {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      credentials: "include",
    });

    if (response.status === 401) {
      profileStatus.textContent = "Sign in to view your player profile.";
      profileSigninLink.hidden = false;
      profileCard.setAttribute("aria-busy", "false");
      return;
    }

    if (!response.ok) {
      throw new Error(`Profile request failed (${response.status}).`);
    }

    const { user } = await response.json();
    if (!user || typeof user.username !== "string" || typeof user.email !== "string") {
      throw new Error("The profile response is invalid.");
    }

    const score = Number(user.score);
    const hasScore = Number.isFinite(score) && score > 0;
    const username = user.username.trim();

    document.querySelector("#profile-title").textContent = username;
    document.querySelector("#profile-email").textContent = user.email;
    document.querySelector("#profile-avatar-initial").textContent =
      username.charAt(0).toUpperCase() || "?";
    document.querySelector("#profile-score").textContent = hasScore
      ? `${score} ms`
      : "Not set yet";
    document.querySelector("#profile-score-caption").textContent = hasScore
      ? "Your fastest average reaction time"
      : "Complete a game to set your first score";

    profileStatus.hidden = true;
    profileSigninLink.hidden = true;
    profileDetails.hidden = false;
    profileCard.setAttribute("aria-busy", "false");
  } catch (error) {
    console.error(error);
    profileStatus.textContent =
      "We couldn't load your profile. Check your connection and try again.";
    profileCard.setAttribute("aria-busy", "false");
  }
}

profileLogoutButton.addEventListener("click", async () => {
  profileLogoutButton.disabled = true;
  profileLogoutStatus.hidden = false;
  profileLogoutStatus.textContent = "Signing you out...";

  try {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || `Logout failed (${response.status}).`);
    }

    localStorage.removeItem("USER");
    window.location.assign("index.html");
  } catch (error) {
    console.error(error);
    profileLogoutStatus.textContent = "Couldn't log out. Please try again.";
    profileLogoutButton.disabled = false;
  }
});

loadProfile();
