const board = document.getElementById("board");

for (let i = 100; i > 0; i--) {
  const block = document.createElement("div");
  block.className = "cell";
  block.innerText = i;
  board.appendChild(block);
}