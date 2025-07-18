const board = document.getElementById("board");
let turn = true;
let pos1 =0;
let pos2 =0;
let sixCount1 =0;
let sixCount2 =0;

for (let i = 100; i > 0; i--) {
  const block = document.createElement("div");
  block.className = "cell";
  block.innerText = i;
  board.appendChild(block);
}

function rollDice(){
  let roll = Math.floor(Math.random() * 6) + 1;
  const op = document.querySelector('#dice');
  op.innerHTML= `Dice: ${roll}`;
  if(checkSix(roll)){
    turn = !turn;
    playerTurn();
    return;
  }
  playerMove(roll)
  if(roll !==6){
    turn = !turn  
  }
  playerTurn()
}

function playerTurn(){
  const player = document.querySelector('#turn');
  if(turn === true){
    player.innerHTML= `Turn: Player 1`
  }else{
    player.innerHTML= `Turn: Player 2`
  }
}

function checkSix(roll){
  if(turn === true){
    if(roll === 6){
      sixCount1++;
    }else{
      sixCount1=0;
    }
    if(sixCount1 ===3){
      sixCount1=0;
      return true;
    }
  }else{
    if(roll === 6){
      sixCount2++;
    }else{
      sixCount2=0;
    }
    if(sixCount2 ===3){
      sixCount2=0;
      return true;
    }
  }
  return false
}

function playerMove(roll){
  if(turn === true ){
    pos1+=roll;
    console.log(`pos1: ${pos1}`)
  }else{
    pos2+=roll;
    console.log(`pos2: ${pos2}`)
  }
}