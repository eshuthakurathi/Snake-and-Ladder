const board = document.getElementById("board");
const rollButton = document.getElementById("rollBtn");
const restartButton = document.getElementById("restartBtn");
const diceElement = document.getElementById("dice");
const diceResult = document.getElementById("diceResult");
const turnElement = document.getElementById("turn");
const messageElement = document.getElementById("message");

const snakes = { 98: 28, 95: 24, 92: 51, 83: 19, 73: 1, 64: 36, 58: 40, 46: 25, 32: 10 };
const ladders = { 2: 23, 8: 34, 20: 41, 27: 56, 36: 57, 51: 72, 71: 91, 80: 99 };
const players = [
  { name: "Player 1", position: 0, sixes: 0, tokenClass: "token-one" },
  { name: "Player 2", position: 0, sixes: 0, tokenClass: "token-two" }
];
let currentPlayer = 0;
let gameOver = false;
let rolling = false;

function cellCoordinates(number) {
  const rowFromBottom = Math.floor((number - 1) / 10);
  const offset = (number - 1) % 10;
  const column = rowFromBottom % 2 === 0 ? offset + 1 : 10 - offset;
  return { row: 10 - rowFromBottom, column };
}

function createBoard() {
  board.innerHTML = "";
  for (let number = 1; number <= 100; number += 1) {
    const cell = document.createElement("div");
    const { row, column } = cellCoordinates(number);
    cell.className = "cell";
    cell.style.gridRow = String(row);
    cell.style.gridColumn = String(column);
    cell.dataset.number = String(number);

    if (Object.hasOwn(snakes, number)) cell.classList.add("snake-start");
    if (Object.values(snakes).includes(number)) cell.classList.add("snake-end");
    if (Object.hasOwn(ladders, number)) cell.classList.add("ladder-start");
    if (Object.values(ladders).includes(number)) cell.classList.add("ladder-end");

    const label = document.createElement("span");
    label.className = "cell-number";
    label.textContent = String(number);
    cell.appendChild(label);

    const tokenLayer = document.createElement("div");
    tokenLayer.className = "tokens";
    tokenLayer.id = `tokens-${number}`;
    cell.appendChild(tokenLayer);
    board.appendChild(cell);
  }
  renderTokens();
}

function renderTokens() {
  document.querySelectorAll(".tokens").forEach((layer) => { layer.innerHTML = ""; });
  players.forEach((player, index) => {
    if (player.position < 1) return;
    const layer = document.getElementById(`tokens-${player.position}`);
    if (!layer) return;
    const token = document.createElement("span");
    token.className = `token ${player.tokenClass}`;
    token.setAttribute("aria-label", `${player.name} on square ${player.position}`);
    layer.appendChild(token);
  });
  updatePlayerCards();
}

function updatePlayerCards() {
  players.forEach((player, index) => {
    const number = index + 1;
    document.getElementById(`score${number}`).textContent = player.position;
    document.getElementById(`position${number}`).textContent =
      player.position === 0 ? "Starting square" : `Square ${player.position}`;
    document.getElementById(`player${number}Card`).classList.toggle("active", index === currentPlayer && !gameOver);
  });
}

function updateTurn() {
  turnElement.textContent = gameOver ? "Game over" : players[currentPlayer].name;
  updatePlayerCards();
}

function switchTurn() {
  currentPlayer = currentPlayer === 0 ? 1 : 0;
  updateTurn();
}

function rollDice() {
  if (gameOver || rolling) return;
  rolling = true;
  rollButton.disabled = true;
  diceElement.classList.remove("rolling");
  void diceElement.offsetWidth;
  diceElement.classList.add("rolling");

  window.setTimeout(() => {
    const roll = Math.floor(Math.random() * 6) + 1;
    diceElement.textContent = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][roll - 1];
    diceElement.setAttribute("aria-label", `Dice shows ${roll}`);
    diceResult.textContent = `You rolled a ${roll}`;
    takeTurn(roll);
    rolling = false;
    rollButton.disabled = gameOver;
  }, 350);
}

function takeTurn(roll) {
  const player = players[currentPlayer];
  if (roll === 6) player.sixes += 1;
  else player.sixes = 0;

  if (player.sixes === 3) {
    player.sixes = 0;
    messageElement.textContent = `${player.name} rolled three sixes in a row and misses the turn.`;
    diceResult.textContent = "Three sixes — turn skipped";
    switchTurn();
    return;
  }

  const nextPosition = player.position + roll;
  if (nextPosition > 100) {
    messageElement.textContent = `${player.name} needs an exact roll to reach 100.`;
    if (roll !== 6) switchTurn();
    return;
  }

  player.position = nextPosition;
  let eventMessage = `${player.name} moved to square ${player.position}.`;

  if (Object.hasOwn(ladders, player.position)) {
    const destination = ladders[player.position];
    eventMessage = `Ladder! ${player.name} climbed from ${player.position} to ${destination}.`;
    player.position = destination;
  } else if (Object.hasOwn(snakes, player.position)) {
    const destination = snakes[player.position];
    eventMessage = `Snake! ${player.name} slid from ${player.position} to ${destination}.`;
    player.position = destination;
  }

  renderTokens();
  messageElement.textContent = eventMessage;

  if (player.position === 100) {
    gameOver = true;
    turnElement.textContent = `${player.name} wins!`;
    messageElement.textContent = `🏆 ${player.name} reached square 100 and won the game!`;
    diceResult.textContent = "Winner!";
    rollButton.disabled = true;
    updatePlayerCards();
    return;
  }

  if (roll !== 6) switchTurn();
  else {
    turnElement.textContent = player.name;
    messageElement.textContent += " Rolled a 6 — roll again!";
    updatePlayerCards();
  }
}

function restartGame() {
  players.forEach((player) => {
    player.position = 0;
    player.sixes = 0;
  });
  currentPlayer = 0;
  gameOver = false;
  rolling = false;
  rollButton.disabled = false;
  diceElement.textContent = "🎲";
  diceElement.setAttribute("aria-label", "Dice not rolled");
  diceResult.textContent = "Ready when you are";
  messageElement.textContent = "Player 1 rolls first. Good luck!";
  updateTurn();
  renderTokens();
}

rollButton.addEventListener("click", rollDice);
restartButton.addEventListener("click", restartGame);
createBoard();
updateTurn();
