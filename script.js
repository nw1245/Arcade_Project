const games = [
  {
    id: "shield-strike",
    title: "Shield Strike",
    type: "Defense cabinet",
    description: "Block villain blasts before they crack the city forcefield.",
    cost: 1,
    baseTickets: 18,
    pointsPerHit: 12,
    accent: "#2de2e6",
    symbol: "shield"
  },
  {
    id: "bolt-battle",
    title: "Bolt Battle",
    type: "Speed cabinet",
    description: "Chase the supervillain signal through a neon rooftop maze.",
    cost: 2,
    baseTickets: 32,
    pointsPerHit: 16,
    accent: "#ff8c42",
    symbol: "bolt"
  },
  {
    id: "star-rescue",
    title: "Star Rescue",
    type: "Rescue cabinet",
    description: "Collect power stars and rescue trapped sidekicks.",
    cost: 1,
    baseTickets: 20,
    pointsPerHit: 10,
    accent: "#ffe347",
    symbol: "star"
  },
  {
    id: "portal-punch",
    title: "Portal Punch",
    type: "Boss cabinet",
    description: "Punch portal rings shut before villains escape the vault.",
    cost: 3,
    baseTickets: 48,
    pointsPerHit: 20,
    accent: "#68ff9f",
    symbol: "ring"
  }
];

const prizes = [
  {
    id: "sticker-pack",
    title: "Hero Sticker Pack",
    description: "Retro logo decals for backpacks, notebooks, and lockers.",
    cost: 75,
    accent: "#2de2e6"
  },
  {
    id: "mask",
    title: "Neon Hero Mask",
    description: "A glowing costume mask for your next arcade mission.",
    cost: 140,
    accent: "#ff2bd6"
  },
  {
    id: "mini-figure",
    title: "Villain Mini Figure",
    description: "Collectible desk-sized boss from the arcade universe.",
    cost: 220,
    accent: "#ff8c42"
  },
  {
    id: "hoodie",
    title: "Arcade Champion Hoodie",
    description: "Soft prize-counter hoodie with the TB hero badge.",
    cost: 420,
    accent: "#68ff9f"
  }
];

const missions = [
  {
    id: "play3",
    title: "Play 3 Games",
    target: 3,
    metric: "gamesPlayed",
    reward: 40
  },
  {
    id: "score500",
    title: "Score 500 Points",
    target: 500,
    metric: "points",
    reward: 70
  },
  {
    id: "earn250",
    title: "Earn 250 Tickets",
    target: 250,
    metric: "ticketsEarned",
    reward: 80
  }
];

const state = {
  coins: 12,
  tokens: 4,
  tickets: 80,
  points: 0,
  ticketsEarned: 0,
  gamesPlayed: 0,
  redeemed: [],
  completedMissions: [],
  scoreboard: [
    { name: "PixelPaladin", score: 1180 },
    { name: "LaserLegend", score: 920 },
    { name: "CaptainCombo", score: 780 }
  ]
};

let activeGame = null;
let round = {
  running: false,
  timeLeft: 20,
  hits: 0,
  timer: null
};

const coinCount = document.querySelector("#coinCount");
const tokenCount = document.querySelector("#tokenCount");
const ticketCount = document.querySelector("#ticketCount");
const pointCount = document.querySelector("#pointCount");
const gameGrid = document.querySelector("#gameGrid");
const prizeGrid = document.querySelector("#prizeGrid");
const missionList = document.querySelector("#missionList");
const scoreboard = document.querySelector("#scoreboard");
const toast = document.querySelector("#toast");
const gameModal = document.querySelector("#gameModal");
const modalTitle = document.querySelector("#modalTitle");
const modalType = document.querySelector("#modalType");
const gameTime = document.querySelector("#gameTime");
const gameHits = document.querySelector("#gameHits");
const gameReward = document.querySelector("#gameReward");
const playfield = document.querySelector("#playfield");
const target = document.querySelector("#target");
const startRound = document.querySelector("#startRound");
const closeModal = document.querySelector("#closeModal");
const gameHint = document.querySelector("#gameHint");

function render() {
  coinCount.textContent = state.coins;
  tokenCount.textContent = state.tokens;
  ticketCount.textContent = state.tickets;
  pointCount.textContent = state.points;
  renderGames();
  renderPrizes();
  renderMissions();
  renderScoreboard();
}

function renderGames() {
  gameGrid.innerHTML = games.map((game) => {
    const disabled = state.tokens < game.cost ? "disabled" : "";
    return `
      <article class="game-card" style="--accent: ${game.accent}">
        <div class="game-art" aria-hidden="true">
          <span class="game-symbol ${game.symbol}"></span>
        </div>
        <h3>${game.title}</h3>
        <p>${game.description}</p>
        <div class="card-meta">
          <span>${game.cost} token${game.cost > 1 ? "s" : ""}</span>
          <span>${game.baseTickets}+ tickets</span>
        </div>
        <button data-game="${game.id}" ${disabled}>Start Game</button>
      </article>
    `;
  }).join("");
}

function renderPrizes() {
  prizeGrid.innerHTML = prizes.map((prize) => {
    const owned = state.redeemed.includes(prize.id);
    const disabled = state.tickets < prize.cost || owned ? "disabled" : "";
    const label = owned ? "Redeemed" : `Redeem ${prize.cost}`;
    return `
      <article class="prize-card" style="--accent: ${prize.accent}">
        <div class="prize-art" aria-hidden="true">
          <span class="prize-symbol"></span>
        </div>
        <h3>${prize.title}</h3>
        <p>${prize.description}</p>
        <div class="card-meta">
          <span>${prize.cost} tickets</span>
          <span>${owned ? "Claimed" : "Available"}</span>
        </div>
        <button data-prize="${prize.id}" ${disabled}>${label}</button>
      </article>
    `;
  }).join("");
}

function renderMissions() {
  missionList.innerHTML = missions.map((mission) => {
    const value = Math.min(state[mission.metric], mission.target);
    const percent = Math.round((value / mission.target) * 100);
    const complete = state.completedMissions.includes(mission.id);
    return `
      <article class="mission">
        <div>
          <strong>${mission.title}</strong>
          <div class="progress-track" aria-label="${mission.title} progress">
            <div class="progress-fill" style="--progress: ${percent}%"></div>
          </div>
        </div>
        <span class="mission-reward">${complete ? "Claimed" : `${value}/${mission.target} +${mission.reward}`}</span>
      </article>
    `;
  }).join("");
}

function renderScoreboard() {
  const scores = [
    ...state.scoreboard,
    { name: "You", score: state.points }
  ].sort((a, b) => b.score - a.score);

  scoreboard.innerHTML = scores.slice(0, 4).map((entry) => (
    `<li><strong>${entry.name}</strong> ${entry.score} pts</li>`
  )).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function buyCoins(amount) {
  state.coins += amount;
  showToast(`Added ${amount} coins to your arcade wallet.`);
  render();
}

function convertCoins() {
  if (state.coins < 3) {
    showToast("You need 3 coins to make 1 token.");
    return;
  }

  const tokens = Math.floor(state.coins / 3);
  state.coins -= tokens * 3;
  state.tokens += tokens;
  showToast(`Converted coins into ${tokens} token${tokens > 1 ? "s" : ""}.`);
  render();
}

function openGame(gameId) {
  const game = games.find((item) => item.id === gameId);
  if (!game || state.tokens < game.cost) {
    showToast("Not enough tokens. Convert coins or buy another coin pack.");
    return;
  }

  activeGame = game;
  resetRound();
  modalTitle.textContent = game.title;
  modalType.textContent = game.type;
  gameHint.textContent = "Click the villain signal as many times as you can before time runs out.";
  startRound.disabled = false;
  startRound.textContent = "Start Round";
  target.classList.add("hidden");
  gameModal.showModal();
  render();
}

function resetRound() {
  window.clearInterval(round.timer);
  round = {
    running: false,
    timeLeft: 20,
    hits: 0,
    timer: null
  };
  updateRoundStats();
}

function startGameRound() {
  if (!activeGame || round.running) {
    return;
  }

  if (state.tokens < activeGame.cost) {
    showToast("Not enough tokens to start another round.");
    gameModal.close();
    render();
    return;
  }

  if (round.timeLeft <= 0) {
    resetRound();
  }

  state.tokens -= activeGame.cost;
  round.running = true;
  startRound.disabled = true;
  gameHint.textContent = `${activeGame.cost} token${activeGame.cost > 1 ? "s" : ""} spent. Go! Keep hitting the moving villain signal.`;
  moveTarget();
  target.classList.remove("hidden");
  render();

  round.timer = window.setInterval(() => {
    round.timeLeft -= 1;
    updateRoundStats();

    if (round.timeLeft <= 0) {
      finishRound();
    }
  }, 1000);
}

function updateRoundStats() {
  gameTime.textContent = round.timeLeft;
  gameHits.textContent = round.hits;
  gameReward.textContent = estimateReward();
}

function estimateReward() {
  if (!activeGame) {
    return 0;
  }
  return activeGame.baseTickets + (round.hits * 3);
}

function moveTarget() {
  const field = playfield.getBoundingClientRect();
  const targetSize = target.offsetWidth || 72;
  const maxX = Math.max(0, field.width - targetSize);
  const maxY = Math.max(0, field.height - targetSize);
  const x = Math.random() * maxX;
  const y = Math.random() * maxY;
  target.style.left = `${x + targetSize / 2}px`;
  target.style.top = `${y + targetSize / 2}px`;
}

function hitTarget() {
  if (!round.running) {
    return;
  }

  round.hits += 1;
  updateRoundStats();
  moveTarget();
}

function finishRound() {
  window.clearInterval(round.timer);
  round.running = false;
  target.classList.add("hidden");
  startRound.disabled = false;
  startRound.textContent = "Play Again";

  const points = round.hits * activeGame.pointsPerHit;
  const tickets = estimateReward();
  state.points += points;
  state.tickets += tickets;
  state.ticketsEarned += tickets;
  state.gamesPlayed += 1;
  gameHint.textContent = `Round complete: ${points} points and ${tickets} tickets added.`;
  checkMissions();
  render();
}

function checkMissions() {
  missions.forEach((mission) => {
    if (state.completedMissions.includes(mission.id)) {
      return;
    }

    if (state[mission.metric] >= mission.target) {
      state.completedMissions.push(mission.id);
      state.tickets += mission.reward;
      state.ticketsEarned += mission.reward;
      showToast(`Mission complete: ${mission.title}. Bonus ${mission.reward} tickets!`);
    }
  });
}

function redeemPrize(prizeId) {
  const prize = prizes.find((item) => item.id === prizeId);
  if (!prize || state.redeemed.includes(prizeId)) {
    return;
  }

  if (state.tickets < prize.cost) {
    showToast("You need more tickets for that prize.");
    return;
  }

  state.tickets -= prize.cost;
  state.redeemed.push(prize.id);
  showToast(`${prize.title} redeemed at the prize wall.`);
  render();
}

document.querySelectorAll("[data-coins]").forEach((button) => {
  button.addEventListener("click", () => buyCoins(Number(button.dataset.coins)));
});

gameGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-game]");
  if (!button || button.disabled) {
    return;
  }

  openGame(button.dataset.game);
});

prizeGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-prize]");
  if (!button || button.disabled) {
    return;
  }

  redeemPrize(button.dataset.prize);
});

document.querySelector("#convertCoins").addEventListener("click", convertCoins);
startRound.addEventListener("click", startGameRound);
target.addEventListener("click", hitTarget);
closeModal.addEventListener("click", () => {
  resetRound();
  gameModal.close();
});

gameModal.addEventListener("cancel", () => {
  resetRound();
});

render();
