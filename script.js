const GRID_SIZE = 21;
const CELL_SIZE = 20;
const TICK_MS = 110;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");

const state = {
  snake: [],
  direction: { x: 1, y: 0 },
  pendingDirection: { x: 1, y: 0 },
  food: { x: 0, y: 0 },
  score: 0,
  highScore: Number(localStorage.getItem("snake-high-score") || "0"),
  running: false,
  paused: false,
  gameOver: false,
};

highScoreEl.textContent = String(state.highScore);

function initGame() {
  const mid = Math.floor(GRID_SIZE / 2);
  state.snake = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];
  state.direction = { x: 1, y: 0 };
  state.pendingDirection = { x: 1, y: 0 };
  state.score = 0;
  state.running = false;
  state.paused = false;
  state.gameOver = false;
  placeFood();
  updateScore();
  setStatus("按下任意方向鍵開始", false);
  render();
}

function updateScore() {
  scoreEl.textContent = String(state.score);
  if (state.score > state.highScore) {
    state.highScore = state.score;
    highScoreEl.textContent = String(state.highScore);
    localStorage.setItem("snake-high-score", String(state.highScore));
  }
}

function placeFood() {
  while (true) {
    const candidate = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const overlap = state.snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y);
    if (!overlap) {
      state.food = candidate;
      return;
    }
  }
}

function setStatus(message, dead) {
  statusEl.textContent = message;
  statusEl.classList.toggle("dead", dead);
}

function setDirection(x, y) {
  if (state.gameOver) {
    return;
  }
  const opposite = state.direction.x + x === 0 && state.direction.y + y === 0;
  if (!opposite) {
    state.pendingDirection = { x, y };
    if (!state.running) {
      state.running = true;
      setStatus("遊戲進行中", false);
    }
  }
}

function tick() {
  if (!state.running || state.paused || state.gameOver) {
    return;
  }

  state.direction = { ...state.pendingDirection };
  const head = state.snake[0];
  const next = {
    x: head.x + state.direction.x,
    y: head.y + state.direction.y,
  };

  const hitWall = next.x < 0 || next.x >= GRID_SIZE || next.y < 0 || next.y >= GRID_SIZE;
  const hitBody = state.snake.some((segment) => segment.x === next.x && segment.y === next.y);

  if (hitWall || hitBody) {
    state.gameOver = true;
    state.running = false;
    setStatus("遊戲結束！按「重新開始」再玩一次", true);
    render();
    return;
  }

  state.snake.unshift(next);

  const ateFood = next.x === state.food.x && next.y === state.food.y;
  if (ateFood) {
    state.score += 10;
    updateScore();
    placeFood();
  } else {
    state.snake.pop();
  }

  render();
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCell(state.food.x, state.food.y, "#f97316");

  state.snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? "#22c55e" : "#16a34a");
  });
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (key === " ") {
    if (state.gameOver) {
      return;
    }
    state.paused = !state.paused;
    setStatus(state.paused ? "已暫停（按空白鍵繼續）" : "遊戲進行中", false);
    return;
  }

  if (["arrowup", "w"].includes(key)) setDirection(0, -1);
  if (["arrowdown", "s"].includes(key)) setDirection(0, 1);
  if (["arrowleft", "a"].includes(key)) setDirection(-1, 0);
  if (["arrowright", "d"].includes(key)) setDirection(1, 0);
});

restartBtn.addEventListener("click", initGame);

initGame();
setInterval(tick, TICK_MS);
