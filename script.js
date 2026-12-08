
const boardElement = document.getElementById("board");
const statusElement = document.getElementById("status");
const resultMessage = document.getElementById("resultMessage");
const turnIndicator = document.getElementById("turnIndicator");

const twoPlayerBtn = document.getElementById("twoPlayerBtn");
const cpuBtn = document.getElementById("cpuBtn");

const resetBtn = document.getElementById("resetBtn");
const newGameBtn = document.getElementById("newGameBtn");

const scoreXElement = document.getElementById("scoreX");
const scoreOElement = document.getElementById("scoreO");
const scoreDrawElement = document.getElementById("scoreDraw");

const playerXName = document.getElementById("playerXName");
const playerOName = document.getElementById("playerOName");

// Game state
let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let gameMode = "twoPlayer";
let scores = {
  X: 0,
  O: 0,
  draw: 0
};

let winningCombination = null;
let cpuThinking = false;

// All possible winning combinations
const winningPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],

  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],

  [0, 4, 8],
  [2, 4, 6]
];

// Create the 9 grid cells
function createBoard() {
  boardElement.innerHTML = "";

  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");

    cell.classList.add("cell");
    cell.dataset.index = i;
    cell.setAttribute("aria-label", `Cell ${i + 1}`);

    cell.addEventListener("click", () => {
      handleMove(i);
    });

    boardElement.appendChild(cell);
  }

  renderBoard();
}

// Render current board state
function renderBoard() {
  const cells = document.querySelectorAll(".cell");

  cells.forEach((cell, index) => {
    cell.textContent = board[index];

    cell.classList.remove("x", "o", "winner");

    if (board[index] === "X") {
      cell.classList.add("x");
    }

    if (board[index] === "O") {
      cell.classList.add("o");
    }

    if (winningCombination &&
        winningCombination.includes(index)) {
      cell.classList.add("winner");
    }

    cell.disabled =
      !gameActive ||
      board[index] !== "" ||
      cpuThinking;
  });
}

// Check for a winner
function checkWinner(currentBoard) {
  for (const pattern of winningPatterns) {
    const [a, b, c] = pattern;

    if (
      currentBoard[a] !== "" &&
      currentBoard[a] === currentBoard[b] &&
      currentBoard[b] === currentBoard[c]
    ) {
      return {
        winner: currentBoard[a],
        pattern: pattern
      };
    }
  }

  return null;
}

// Check whether the board is full
function isDraw(currentBoard) {
  return currentBoard.every(cell => cell !== "");
}

// Handle player moves
function handleMove(index) {
  if (!gameActive || cpuThinking || board[index] !== "") {
    return;
  }

  if (gameMode === "cpu" && currentPlayer === "O") {
    return;
  }

  makeMove(index, currentPlayer);
}

// Place a move
function makeMove(index, player) {
  if (!gameActive || board[index] !== "") {
    return;
  }

  board[index] = player;

  const result = checkWinner(board);

  if (result) {
    winningCombination = result.pattern;
    gameActive = false;

    scores[player]++;

    updateScores();
    renderBoard();

    if (gameMode === "cpu") {
      statusElement.textContent =
        player === "X" ? "You Win!" : "CPU Wins!";
    } else {
      statusElement.textContent =
        `Player ${player} Wins!`;
    }

    turnIndicator.textContent = player;
    turnIndicator.classList.toggle("o-turn", player === "O");

    resultMessage.textContent =
      `Congratulations! ${player} is the winner!`;

    return;
  }

  if (isDraw(board)) {
    gameActive = false;
    scores.draw++;

    updateScores();
    renderBoard();

    statusElement.textContent = "It's a Draw!";
    turnIndicator.textContent = "=";
    resultMessage.textContent = "Well played! Nobody won this round.";

    return;
  }

  currentPlayer = player === "X" ? "O" : "X";

  updateTurn();
  renderBoard();

  // CPU turn
  if (gameMode === "cpu" && currentPlayer === "O") {
    cpuThinking = true;
    renderBoard();

    statusElement.textContent = "CPU is thinking...";
    resultMessage.textContent = "Your opponent is choosing a move.";

    setTimeout(() => {
      if (!gameActive || gameMode !== "cpu") {
        cpuThinking = false;
        return;
      }

      const cpuMove = getBestMove();

      cpuThinking = false;

      if (cpuMove !== -1) {
        makeMove(cpuMove, "O");
      }
    }, 500);
  }
}

// Update turn display
function updateTurn() {
  if (gameMode === "cpu") {
    statusElement.textContent =
      currentPlayer === "X" ? "Your turn" : "CPU's turn";
  } else {
    statusElement.textContent =
      `Player ${currentPlayer}'s turn`;
  }

  turnIndicator.textContent = currentPlayer;

  turnIndicator.classList.toggle(
    "o-turn",
    currentPlayer === "O"
  );

  resultMessage.textContent = "Make your move!";
}

// Update scoreboard
function updateScores() {
  scoreXElement.textContent = scores.X;
  scoreOElement.textContent = scores.O;
  scoreDrawElement.textContent = scores.draw;
}

// Switch game mode
function setGameMode(mode) {
  gameMode = mode;

  twoPlayerBtn.classList.toggle(
    "active",
    mode === "twoPlayer"
  );

  cpuBtn.classList.toggle(
    "active",
    mode === "cpu"
  );

  playerXName.textContent =
    mode === "cpu" ? "YOU (X)" : "PLAYER X";

  playerOName.textContent =
    mode === "cpu" ? "CPU (O)" : "PLAYER O";

  startNewGame();
}

// Reset only the current round
function resetRound() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  cpuThinking = false;
  winningCombination = null;

  updateTurn();
  renderBoard();
}

// Start a completely new game
function startNewGame() {
  scores = {
    X: 0,
    O: 0,
    draw: 0
  };

  updateScores();
  resetRound();
}

// CPU minimax algorithm
function minimax(currentBoard, isMaximizing) {
  const result = checkWinner(currentBoard);

  if (result) {
    if (result.winner === "O") return 10;
    if (result.winner === "X") return -10;
  }

  if (isDraw(currentBoard)) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;

    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === "") {
        currentBoard[i] = "O";

        const score = minimax(currentBoard, false);

        currentBoard[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }

    return bestScore;
  } else {
    let bestScore = Infinity;

    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === "") {
        currentBoard[i] = "X";

        const score = minimax(currentBoard, true);

        currentBoard[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }

    return bestScore;
  }
}

// Find the best CPU move
function getBestMove() {
  let bestScore = -Infinity;
  let bestMoves = [];

  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = "O";

      const score = minimax(board, false);

      board[i] = "";

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [i];
      } else if (score === bestScore) {
        bestMoves.push(i);
      }
    }
  }

  if (bestMoves.length === 0) {
    return -1;
  }

  // Randomly select among equally good moves
  return bestMoves[
    Math.floor(Math.random() * bestMoves.length)
  ];
}

// Button events
twoPlayerBtn.addEventListener("click", () => {
  setGameMode("twoPlayer");
});

cpuBtn.addEventListener("click", () => {
  setGameMode("cpu");
});

resetBtn.addEventListener("click", () => {
  resetRound();
});

newGameBtn.addEventListener("click", () => {
  startNewGame();
});

// Start the game
createBoard();
updateScores();
updateTurn();
