import { useMemo, useState } from "react";
import { RotateCcw, ArrowUpRight, Trophy, Circle } from "lucide-react";

const SNAKES = { 98: 28, 95: 24, 92: 51, 83: 19, 73: 1, 64: 36, 58: 40, 46: 25, 32: 10 };
const LADDERS = { 2: 23, 8: 34, 20: 41, 27: 56, 36: 57, 51: 72, 71: 91, 80: 99 };
const DICE = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

function boardNumbers() {
  const cells = [];
  for (let row = 9; row >= 0; row -= 1) {
    const line = Array.from({ length: 10 }, (_, i) => row % 2 === 0 ? row * 10 + i + 1 : row * 10 + 10 - i);
    cells.push(...line);
  }
  return cells;
}

export default function App() {
  const numbers = useMemo(boardNumbers, []);
  const [players, setPlayers] = useState([
    { name: "Player 1", position: 0, sixes: 0, color: "bg-[#ff675e]" },
    { name: "Player 2", position: 0, sixes: 0, color: "bg-[#398fe8]" },
  ]);
  const [current, setCurrent] = useState(0);
  const [lastRoll, setLastRoll] = useState(null);
  const [message, setMessage] = useState("Player 1 rolls first. Good luck!");
  const [winner, setWinner] = useState(null);
  const [rolling, setRolling] = useState(false);

  function rollDice() {
    if (winner || rolling) return;
    setRolling(true);
    window.setTimeout(() => {
      const roll = Math.floor(Math.random() * 6) + 1;
      setLastRoll(roll);
      const next = players.map((player) => ({ ...player }));
      const player = next[current];
        player.sixes = roll === 6 ? player.sixes + 1 : 0;

        if (player.sixes === 3) {
          player.sixes = 0;
          setMessage(`${player.name} rolled three sixes in a row and misses the turn.`);
          setCurrent((value) => 1 - value);
          setPlayers(next);
          setRolling(false);
          return;
        }

        const target = player.position + roll;
        if (target > 100) {
          setMessage(`${player.name} needs an exact roll to reach 100.`);
          if (roll !== 6) setCurrent((value) => 1 - value);
          setPlayers(next);
          setRolling(false);
          return;
        }

        player.position = target;
        let status = `${player.name} moved to square ${target}.`;
        if (LADDERS[target]) {
          player.position = LADDERS[target];
          status = `Ladder! ${player.name} climbed from ${target} to ${player.position}.`;
        } else if (SNAKES[target]) {
          player.position = SNAKES[target];
          status = `Snake! ${player.name} slid from ${target} to ${player.position}.`;
        }

        if (player.position === 100) {
          setWinner(player.name);
          setMessage(`🏆 ${player.name} reached square 100 and won the game!`);
        } else {
          setMessage(roll === 6 ? `${status} Rolled a 6 — roll again!` : status);
          if (roll !== 6) setCurrent((value) => 1 - value);
        }
      setPlayers(next);
      setRolling(false);
    }, 350);
  }

  function restart() {
    setPlayers([
      { name: "Player 1", position: 0, sixes: 0, color: "bg-[#ff675e]" },
      { name: "Player 2", position: 0, sixes: 0, color: "bg-[#398fe8]" },
    ]);
    setCurrent(0);
    setLastRoll(null);
    setWinner(null);
    setMessage("Player 1 rolls first. Good luck!");
    setRolling(false);
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_50%_-20%,#263a55_0,#101827_48%)] px-3 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex h-[70px] items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3 text-[9px] font-extrabold tracking-[1.5px]">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-lime/50 text-sm text-lime">S<span className="text-coral">&amp;</span>L</div>
            <span>BOARD<br />CLUB</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-slate-400"><Circle size={7} fill="#c6f36b" stroke="none" /> LOCAL MULTIPLAYER</div>
        </header>

        <section className="py-8 text-center sm:py-10">
          <p className="font-mono text-[10px] tracking-[1.5px] text-lime">THE CLASSIC RACE</p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-[-2px] sm:text-5xl">Snakes <span className="text-coral">&amp;</span> Ladders</h1>
          <p className="mt-2 text-xs text-slate-400">Roll the dice. Climb the ladders. Avoid the snakes.</p>
        </section>

        <section className="grid items-start gap-5 lg:grid-cols-[1.55fr_.8fr]">
          <div className="rounded-2xl border border-white/10 bg-panel/95 p-3 shadow-2xl sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div><p className="font-mono text-[10px] tracking-widest text-lime">GAME BOARD</p><h2 className="mt-1 text-lg font-bold">Race to 100</h2></div>
              <span className="rounded-md border border-white/10 px-3 py-2 font-mono text-[10px] text-slate-400">10 × 10</span>
            </div>
            <div className="rounded-xl bg-[#dfe8d8] p-1">
              <div className="grid aspect-square grid-cols-10 grid-rows-10 overflow-hidden rounded-lg">
                {numbers.map((number) => {
                  const snakeStart = Object.hasOwn(SNAKES, number);
                  const ladderStart = Object.hasOwn(LADDERS, number);
                  const tokens = players.filter((player) => player.position === number);
                  return (
                    <div key={number} className={`relative flex min-w-0 items-start justify-start border border-slate-900/10 p-[2px] text-[7px] font-mono text-[#29384a] sm:p-1 sm:text-[10px] ${snakeStart ? "bg-[#ffdcd5]" : ladderStart ? "bg-[#e2f3b9]" : number % 4 === 2 || number % 4 === 3 ? "bg-[#dce8d6]" : "bg-[#edf1e5]"}`}>
                      <span>{number}</span>
                      {snakeStart && <span className="absolute bottom-0 right-1 text-[9px] text-[#d6534c] sm:text-xs">↘</span>}
                      {ladderStart && <span className="absolute bottom-0 right-1 text-[9px] text-[#548b25] sm:text-xs">↗</span>}
                      {tokens.length > 0 && <div className="absolute inset-0 flex items-center justify-center gap-[2px]">
                        {tokens.map((player) => <span key={player.name} title={player.name} className={`h-2 w-2 rounded-full border border-white shadow sm:h-4 sm:w-4 ${player.color}`} />)}
                      </div>}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 px-1 pt-3 text-[9px] text-slate-400"><span><i className="mr-2 inline-block h-2 w-2 rounded-sm bg-coral" />Snake — slide down</span><span><i className="mr-2 inline-block h-2 w-2 rounded-sm bg-lime" />Ladder — climb up</span></div>
          </div>

          <aside className="grid gap-3">
            <div className="rounded-2xl border border-white/10 bg-panel p-5">
              <div className="flex items-center justify-between"><p className="font-mono text-[10px] tracking-widest text-lime">CURRENT TURN</p><span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_12px_#c6f36b]" /></div>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight">{winner ? "Game over" : players[current].name}</h2>
              <p className="mb-4 mt-1 min-h-9 text-[11px] leading-relaxed text-slate-400" aria-live="polite">{message}</p>
              <div className="grid gap-2">
                {players.map((player, index) => <div key={player.name} className={`flex items-center gap-3 rounded-xl border p-2.5 ${current === index && !winner ? "border-lime/40 bg-lime/[.07]" : "border-transparent bg-white/[.035]"}`}>
                  <span className={`grid h-8 w-8 place-items-center rounded-lg text-xs font-extrabold ${index === 0 ? "bg-coral/15 text-[#ff8b83]" : "bg-blue-400/15 text-blue-300"}`}>{index + 1}</span>
                  <span className="flex-1"><strong className="block text-[11px]">{player.name}</strong><small className="text-[9px] text-slate-400">{player.position === 0 ? "Starting square" : `Square ${player.position}`}</small></span>
                  <span className="font-mono text-sm">{player.position}</span>
                </div>)}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-panel p-5">
              <div className="flex items-center justify-between"><p className="font-mono text-[10px] tracking-widest text-lime">YOUR MOVE</p><span className="font-mono text-[10px] text-slate-400">1–6</span></div>
              <div className={`mx-auto my-4 grid h-[76px] w-[76px] place-items-center rounded-[18px] bg-[#f4f5ed] text-5xl text-[#1a293a] shadow-xl ${rolling ? "animate-bounce" : ""}`}>{lastRoll ? DICE[lastRoll - 1] : "🎲"}</div>
              <p className="mb-4 text-center text-[10px] text-slate-400">{lastRoll ? `You rolled a ${lastRoll}` : "Ready when you are"}</p>
              <button onClick={rollDice} disabled={!!winner || rolling} className="flex w-full items-center justify-between rounded-xl bg-lime px-4 py-3 text-xs font-extrabold text-[#17231b] transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"><span>{rolling ? "Rolling..." : "Roll dice"}</span><ArrowUpRight size={16} /></button>
              <button onClick={restart} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-[10px] text-slate-400 transition hover:border-white/25 hover:text-white"><RotateCcw size={13} /> Restart game</button>
            </div>
            <p className="px-1 text-[10px] leading-relaxed text-slate-400"><strong className="text-slate-200">Quick rule:</strong> Reach exactly 100 to win. Rolling a 6 gives you another turn. Three consecutive sixes make you miss that turn.</p>
          </aside>
        </section>
        {winner && <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-lime/30 bg-lime/10 p-3 text-sm font-bold text-lime"><Trophy size={18} /> {winner} wins the game!</div>}
        <footer className="py-7 text-center font-mono text-[9px] tracking-widest text-slate-500">MADE FOR TWO PLAYERS <span className="px-1 text-coral">•</span> TAKE YOUR SHOT</footer>
      </div>
    </main>
  );
}