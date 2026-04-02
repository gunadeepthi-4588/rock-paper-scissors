const moves = ["rock", "paper", "scissors"];
const emojiMap = {
  rock: "✊",
  paper: "✋",
  scissors: "✌️",
};

const beats = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};

const state = {
  score: {
    player: 0,
    ai: 0,
    draw: 0,
  },
  history: [],
  isAnimating: false,
};

const elements = {
  difficulty: document.getElementById("difficulty"),
  resetBtn: document.getElementById("resetBtn"),
  moveButtons: [...document.querySelectorAll(".move")],
  playerChoice: document.getElementById("playerChoice"),
  aiChoice: document.getElementById("aiChoice"),
  versus: document.getElementById("versus"),
  resultText: document.getElementById("resultText"),
  playerScore: document.getElementById("playerScore"),
  aiScore: document.getElementById("aiScore"),
  drawScore: document.getElementById("drawScore"),
};

const resultLines = {
  win: [
    "Nice read. You outplayed the AI.",
    "Clean win. That timing was perfect.",
    "Great move. You took that round.",
  ],
  lose: [
    "The AI got that one. Try switching your pattern.",
    "Close one. The AI predicted your move.",
    "Round to AI. You can bounce back next play.",
  ],
  draw: [
    "Dead even. Great minds think alike.",
    "Draw. Both of you had the same read.",
    "Tie round. Stay sharp for the next one.",
  ],
};

const randomMove = () => moves[Math.floor(Math.random() * moves.length)];

const getCounterMove = (move) =>
  Object.keys(beats).find((candidate) => beats[candidate] === move);

function getAiMove(playerMove, difficulty) {
  // Easy: mostly random, sometimes intentionally weak.
  if (difficulty === "easy") {
    const roll = Math.random();
    if (roll < 0.65) return randomMove();
    return beats[playerMove]; // move that loses to player
  }

  // Medium: mixed behavior with some prediction from history.
  if (difficulty === "medium") {
    const roll = Math.random();
    if (roll < 0.4) return randomMove();

    const lastMove = state.history.at(-1);
    if (lastMove) {
      // Predict repeat and counter it
      return getCounterMove(lastMove);
    }
    return getCounterMove(playerMove);
  }

  // Hard: strong prediction using frequency + occasional randomness.
  const roll = Math.random();
  if (roll < 0.15) return randomMove();

  if (!state.history.length) {
    return getCounterMove(playerMove);
  }

  const freq = state.history.reduce(
    (acc, move) => {
      acc[move] += 1;
      return acc;
    },
    { rock: 0, paper: 0, scissors: 0 },
  );

  const predicted = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
  return getCounterMove(predicted);
}

function judgeRound(player, ai) {
  if (player === ai) return "draw";
  return beats[player] === ai ? "win" : "lose";
}

function animateChoices() {
  elements.playerChoice.classList.remove("shake");
  elements.aiChoice.classList.remove("shake");

  // Force reflow so animation can replay
  void elements.playerChoice.offsetWidth;

  elements.playerChoice.classList.add("shake");
  elements.aiChoice.classList.add("shake");
}

function animateReveal() {
  elements.playerChoice.classList.remove("reveal");
  elements.aiChoice.classList.remove("reveal");

  void elements.aiChoice.offsetWidth;

  elements.playerChoice.classList.add("reveal");
  elements.aiChoice.classList.add("reveal");
}

function clearOutcomeStyles() {
  elements.playerChoice.classList.remove("win-pop", "lose-pop", "draw-pop");
  elements.aiChoice.classList.remove("win-pop", "lose-pop", "draw-pop");
}

function showOutcomeHighlight(result) {
  clearOutcomeStyles();

  if (result === "win") {
    elements.playerChoice.classList.add("win-pop");
    elements.aiChoice.classList.add("lose-pop");
    return;
  }

  if (result === "lose") {
    elements.playerChoice.classList.add("lose-pop");
    elements.aiChoice.classList.add("win-pop");
    return;
  }

  elements.playerChoice.classList.add("draw-pop");
  elements.aiChoice.classList.add("draw-pop");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runCountdown() {
  for (const count of ["3", "2", "1", "SHOOT!"]) {
    elements.versus.classList.remove("counting");
    void elements.versus.offsetWidth;
    elements.versus.classList.add("counting");
    elements.versus.textContent = count;
    await sleep(count === "SHOOT!" ? 230 : 180);
  }
  elements.versus.textContent = "VS";
}

function setButtonsDisabled(isDisabled) {
  elements.moveButtons.forEach((button) => {
    button.disabled = isDisabled;
  });
}

function markSelectedButton(move) {
  elements.moveButtons.forEach((button) => {
    button.classList.toggle("selected", button.dataset.move === move);
  });
}

function render() {
  elements.playerScore.textContent = String(state.score.player);
  elements.aiScore.textContent = String(state.score.ai);
  elements.drawScore.textContent = String(state.score.draw);
}

function setResultText(result, playerMove, aiMove) {
  elements.resultText.classList.remove("win", "lose", "draw");
  elements.resultText.classList.add(result);
  const flavor =
    resultLines[result][Math.floor(Math.random() * resultLines[result].length)];

  if (result === "win") {
    elements.resultText.textContent = `You win! ${playerMove} beats ${aiMove}. ${flavor}`;
  } else if (result === "lose") {
    elements.resultText.textContent = `You lose! ${aiMove} beats ${playerMove}. ${flavor}`;
  } else {
    elements.resultText.textContent = `It's a draw. Both picked ${playerMove}. ${flavor}`;
  }
}

async function playRound(playerMove) {
  if (state.isAnimating) return;
  state.isAnimating = true;
  setButtonsDisabled(true);
  markSelectedButton(playerMove);

  const difficulty = elements.difficulty.value;
  const aiMove = getAiMove(playerMove, difficulty);
  const result = judgeRound(playerMove, aiMove);

  state.history.push(playerMove);
  if (state.history.length > 12) state.history.shift();

  elements.playerChoice.textContent = "✊";
  elements.aiChoice.textContent = "✊";

  clearOutcomeStyles();
  animateChoices();
  elements.resultText.classList.remove("win", "lose", "draw");
  elements.resultText.textContent = "Rock... Paper... Scissors...";

  await runCountdown();
  await sleep(80);

  elements.playerChoice.textContent = emojiMap[playerMove];
  elements.aiChoice.textContent = emojiMap[aiMove];
  animateReveal();
  showOutcomeHighlight(result);

  if (result === "win") state.score.player += 1;
  else if (result === "lose") state.score.ai += 1;
  else state.score.draw += 1;

  setResultText(result, playerMove, aiMove);
  render();

  await sleep(120);
  state.isAnimating = false;
  setButtonsDisabled(false);
}

function resetGame() {
  state.score = { player: 0, ai: 0, draw: 0 };
  state.history = [];

  elements.playerChoice.textContent = "❔";
  elements.aiChoice.textContent = "❔";
  elements.versus.textContent = "VS";
  markSelectedButton("");
  clearOutcomeStyles();

  elements.resultText.classList.remove("win", "lose", "draw");
  elements.resultText.textContent = "Choose your move";

  render();
}

elements.moveButtons.forEach((button) => {
  button.addEventListener("click", () => {
    void playRound(button.dataset.move);
  });
});

elements.resetBtn.addEventListener("click", resetGame);

render();
