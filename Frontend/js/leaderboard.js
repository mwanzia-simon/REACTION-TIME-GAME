const leaderboardPodium = document.querySelector("#leaderboard-podium");
const leaderBoardContainer = document.querySelector("#leader-board-container");
const leaderboardStatus = document.querySelector("#leaderboard-status");
const leaderboardTotal = document.querySelector("#leaderboard-total");
const API_URL = "http://127.0.0.1:3000/api";

window.onload = async () => {
  try {
    const response = await fetch(`${API_URL}/user/get-scores`, {
      credentials: "include",
    });
    if (!response.ok) {
      throw new Error(`Could not load scores (${response.status}).`);
    }

    const { data } = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("The leaderboard response is invalid.");
    }
    createElements(data);
  } catch (error) {
    console.error(error);
    leaderboardStatus.textContent = "Scores are unavailable right now. Try again soon.";
    leaderboardTotal.textContent = "Unavailable";
  }
};

function createElements(data) {
  const players = data
    .filter((player) => Number.isFinite(player.score) && player.score > 0)
    .sort((a, b) => a.score - b.score);

  leaderboardPodium.replaceChildren();
  leaderBoardContainer.replaceChildren();
  leaderboardTotal.textContent = `${players.length} ${players.length === 1 ? "player" : "players"}`;

  if (players.length === 0) {
    leaderboardStatus.textContent = "No scores yet. Play a round to claim the top spot!";
    return;
  }

  leaderboardStatus.hidden = true;

  players.slice(0, 3).forEach((player, index) => {
    leaderboardPodium.append(createPodiumPlayer(player, index + 1));
  });

  players.slice(3).forEach((player, index) => {
    leaderBoardContainer.append(createPlayerRow(player, index + 4));
  });
}

function createPodiumPlayer(player, rank) {
  const card = document.createElement("article");
  card.className = `podium-player podium-rank-${rank}`;

  const avatar = createAvatar(player.username, "podium-avatar");
  const crown = document.createElement("i");
  crown.className = "fa-solid fa-crown podium-crown";
  crown.setAttribute("aria-hidden", "true");

  const name = document.createElement("p");
  name.className = "podium-name";
  name.textContent = player.username;

  const score = document.createElement("p");
  score.className = "podium-score";
  score.textContent = `${player.score} ms`;

  const base = document.createElement("div");
  base.className = "podium-base";
  base.textContent = `${rank}${getOrdinalSuffix(rank)}`;

  card.append(crown, avatar, name, score, base);
  return card;
}

function createPlayerRow(player, rank) {
  const row = document.createElement("li");
  row.className = "leaderboard-row";

  const rankLabel = document.createElement("span");
  rankLabel.className = "leaderboard-rank";
  rankLabel.textContent = rank;

  const avatar = createAvatar(player.username, "leaderboard-avatar");

  const name = document.createElement("span");
  name.className = "leaderboard-player-name";
  name.textContent = player.username;

  const score = document.createElement("span");
  score.className = "leaderboard-score";
  score.textContent = `${player.score} ms`;

  row.append(rankLabel, avatar, name, score);
  return row;
}

function createAvatar(username, className) {
  const avatar = document.createElement("span");
  avatar.className = className;
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = username.trim().charAt(0).toUpperCase() || "?";
  return avatar;
}

function getOrdinalSuffix(rank) {
  if (rank % 100 >= 11 && rank % 100 <= 13) {
    return "th";
  }

  return ["th", "st", "nd", "rd"][rank % 10] || "th";
}
