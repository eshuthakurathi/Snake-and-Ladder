import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { RotateCcw, Trophy, Zap, Palette, Shuffle } from "lucide-react";

const SNAKES={98:28,95:24,92:51,83:19,73:1,64:36,58:40,46:25,32:10};
const LADDERS={2:23,8:34,20:41,27:56,36:57,51:72,71:91,80:99};
const FACES=["⚀","⚁","⚂","⚃","⚄","⚅"], COLORS=["#ff6b65","#55a7ff"];
const THEMES=["midnight","aurora","sunset","arcade","forest"];
function boardNumbers(){const a=[];for(let r=9;r>=0;r--)for(let c=0;c<10;c++)a.push(r%2===0?r*10+c+1:r*10+10-c);return a}
function point(n){const r=Math.floor((n-1)/10),o=(n-1)%10,c=r%2===0?o:9-o;return{x:c*10+5,y:95-r*10}}
function nearestSquare(x,y,exclude){
 let best=exclude,bestDistance=Infinity;
 for(let n=1;n<=100;n++){if(n===exclude)continue;const p=point(n),d=(p.x-x)**2+(p.y-y)**2;if(d<bestDistance){bestDistance=d;best=n}}
 return best;
}
function routeCheckpoints(from,to,type,index=0){
 const a=point(from),b=point(to),steps=type==="ladder"?4:6,points=[];
 for(let i=1;i<=steps;i++){
  const t=i/steps;let x,y;
  if(type==="ladder"){x=a.x+(b.x-a.x)*t;y=a.y+(b.y-a.y)*t}
  else{
   const bend=(index%2?1:-1)*(9+index%3*3);
   const x1=a.x+bend,y1=a.y+(b.y-a.y)*.28,x2=b.x-bend,y2=b.y-(b.y-a.y)*.28,u=1-t;
   x=u*u*u*a.x+3*u*u*t*x1+3*u*t*t*x2+t*t*t*b.x;
   y=u*u*u*a.y+3*u*u*t*y1+3*u*t*t*y2+t*t*t*b.y;
  }
  const square=i===steps?to:nearestSquare(x,y,points.length?points[points.length-1]:from);
  if(square!==(points.length?points[points.length-1]:from))points.push(square);
 }
 return points;
}
function Snake({from,to,index}){const a=point(from),b=point(to),bend=(index%2?1:-1)*(9+index%3*3),d="M "+a.x+" "+a.y+" C "+(a.x+bend)+" "+(a.y+(b.y-a.y)*.28)+", "+(b.x-bend)+" "+(b.y-(b.y-a.y)*.28)+", "+b.x+" "+b.y;return <g className="snake-art"><path d={d} fill="none" stroke="#9d3e48" strokeWidth="3.8" strokeLinecap="round" opacity=".2"/><path d={d} fill="none" stroke="#e75d62" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="2 1.2"/><circle cx={a.x} cy={a.y} r="2.5" fill="#ef696a" stroke="#7f2636" strokeWidth=".6"/><circle cx={a.x-.8} cy={a.y-.5} r=".38" fill="white"/><circle cx={a.x+.8} cy={a.y-.5} r=".38" fill="white"/></g>}
function Ladder({from,to}){const a=point(from),b=point(to),dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ox=-dy/len*1.2,oy=dx/len*1.2;return <g className="ladder-art"><line x1={a.x+ox} y1={a.y+oy} x2={b.x+ox} y2={b.y+oy} stroke="#477c42" strokeWidth="1.3"/><line x1={a.x-ox} y1={a.y-oy} x2={b.x-ox} y2={b.y-oy} stroke="#477c42" strokeWidth="1.3"/>{Array.from({length:7},(_,i)=>{const t=(i+1)/8;return <line key={i} x1={a.x+ox+dx*t} y1={a.y+oy+dy*t} x2={a.x-ox+dx*t} y2={a.y-oy+dy*t} stroke="#6da85a" strokeWidth=".9"/>})}</g>}
export default function App(){
 const numbers=useMemo(boardNumbers,[]);
 const [players,setPlayers]=useState([{name:"Player 1",position:0,sixes:0},{name:"Player 2",position:0,sixes:0}]);
 const [displayPositions,setDisplayPositions]=useState([0,0]);
 const [current,setCurrent]=useState(0),[lastRoll,setLastRoll]=useState(null),[rolling,setRolling]=useState(false),[winner,setWinner]=useState(null),[message,setMessage]=useState("Player 1 starts. Roll the dice!");
 const [theme,setTheme]=useState(0);
 function changeTheme(){setTheme(old=>(old+1+Math.floor(Math.random()*(THEMES.length-1)))%THEMES.length)}
 function rollDice(){
  if(winner||rolling)return;
  setRolling(true);
  const roll=Math.floor(Math.random()*6)+1;
  window.setTimeout(async()=>{
   setLastRoll(roll);
   const next=players.map(p=>({...p}));
   const p=next[current];
   p.sixes=roll===6?p.sixes+1:0;
   if(p.sixes>=3){
    p.sixes=0;setMessage("Three sixes! Turn skipped.");setCurrent(1-current);
   }else if(p.position+roll>100){
    setMessage("You need an exact roll to reach 100.");
    if(roll!==6)setCurrent(1-current);
   }else{
    const from=p.position,landed=from+roll;
    const destination=SNAKES[landed]||LADDERS[landed]||landed;
    const path=[];
    for(let square=from+1;square<=landed;square++)path.push({square,kind:"roll"});
    if(destination!==landed){
     const route=routeCheckpoints(landed,destination,SNAKES[landed]?"snake":"ladder",Object.keys(SNAKES).indexOf(String(landed)));
     for(const square of route)path.push({square,kind:SNAKES[landed]?"snake":"ladder"});
    }
    for(const step of path){
     flushSync(()=>setDisplayPositions(old=>old.map((value,index)=>index===current?step.square:value)));
     setMessage(step.kind==="ladder"?"🪜 Climbing the ladder…":step.kind==="snake"?"🐍 Sliding down the snake…":"Moving to square "+step.square+"…");
     await new Promise(resolve=>window.setTimeout(resolve,step.kind==="roll"?650:850));
    }
    p.position=destination;
    if(SNAKES[landed])setMessage("🐍 Snake bite! Slid step by step from "+landed+" to "+destination+".");
    else if(LADDERS[landed])setMessage("🪜 Ladder climb! Stepped up from "+landed+" to "+destination+".");
    else setMessage(p.name+" moved to "+destination+(roll===6?" — six! Roll again.":"."));
    if(destination===100){setWinner(p.name);setMessage(p.name+" reached 100. Victory!")}
    else if(roll!==6)setCurrent(1-current);
   }
   setPlayers(next);
   setRolling(false);
  },650);
 }
 function restart(){setPlayers([{name:"Player 1",position:0,sixes:0},{name:"Player 2",position:0,sixes:0}]);setDisplayPositions([0,0]);setCurrent(0);setLastRoll(null);setWinner(null);setRolling(false);setMessage("Player 1 starts. Roll the dice!")}
 return <main className={"game-shell theme-"+THEMES[theme]}>
 <header className="topbar"><div className="brand"><span className="brand-mark">S<span>&amp;</span>L</span><span>BOARD<br/>CLUB</span></div><div className="header-actions"><button className="theme-button" onClick={changeTheme} title="Change game background"><Palette size={15}/> <span>CHANGE VIBE</span> <Shuffle size={13}/></button><div className="live-tag"><i/> LOCAL MULTIPLAYER <span className="divider">/</span> FIRST TO 100</div></div></header>
 <section className="game-layout"><div className="board-column">
 <div className="board-heading"><div><span className="eyebrow">THE CLASSIC RACE</span><h1>Snakes <em>&amp;</em> Ladders</h1><p>Climb high. Don't get bitten.</p></div><div className="board-chip">10 × 10 <span>BOARD</span></div></div>
 <div className="board-frame"><div className="board" aria-label="Snakes and ladders board">
 {numbers.map(n=><div key={n} className={"cell "+(Object.hasOwn(SNAKES,n)?"snake-cell":Object.hasOwn(LADDERS,n)?"ladder-cell":n%2?"cell-a":"cell-b")}><span>{n}</span>{n===1&&<b className="start-flag">START</b>}{n===100&&<b className="finish-flag">FINISH</b>}</div>)}
 <svg className="board-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{Object.entries(LADDERS).map(([a,b])=><Ladder key={a} from={+a} to={b}/>)}{Object.entries(SNAKES).map(([a,b],i)=><Snake key={a} from={+a} to={b} index={i}/>)}</svg>
 {players.map((p,i)=>displayPositions[i]>0&&<div key={i} className="piece" style={{left:point(displayPositions[i]).x+"%",top:point(displayPositions[i]).y+"%",background:COLORS[i],zIndex:10+i}}><span>{i+1}</span></div>)}
 </div></div>
 <div className="board-legend"><span><i className="legend-snake"/> SNAKE <small>slides down</small></span><span><i className="legend-ladder"/> LADDER <small>climbs up</small></span><span className="legend-note">EXACT 100 TO WIN</span></div>
 </div><aside className="control-column">
 <section className="turn-card"><div className="card-top"><span className="eyebrow">NOW PLAYING</span><span className="pulse-dot"/></div>
 <div className="turn-player"><span className="turn-avatar" style={{background:COLORS[current]}}>{winner?<Trophy size={22}/>:current+1}</span><div><h2>{winner?"Game over":players[current].name}</h2><p>{winner?"Winner takes it.":"It's your turn. Make a move."}</p></div></div>
 <div className="player-list">{players.map((p,i)=><div className={"player-row "+(current===i&&!winner?"active":"")} key={i}><span className="player-dot" style={{background:COLORS[i]}}/><div className="player-meta"><b>{p.name}</b><small>{p.position===0?"At the starting line":"Square "+p.position}</small></div><strong>{String(p.position).padStart(2,"0")}</strong><span className="turn-label">{current===i&&!winner?"UP NEXT":""}</span></div>)}</div></section>
 <section className="dice-card"><div className="card-top"><span className="eyebrow">ROLL THE DICE</span><span className="dice-hint">1 — 6</span></div>
 <div className={"die-wrap "+(rolling?"is-rolling":"")}><div className="die">{lastRoll?FACES[lastRoll-1]:"⚄"}</div></div><div className="roll-result" aria-live="polite">{rolling?"Rolling...":lastRoll?"YOU ROLLED A "+lastRoll:"READY TO PLAY?"}</div>
 <button className="roll-button" onClick={rollDice} disabled={rolling||!!winner}><span>{rolling?"Rolling...":winner?"Game finished":"ROLL DICE"}</span><Zap size={17} fill="currentColor"/></button><div className="game-message">{message}</div><button className="restart-button" onClick={restart}><RotateCcw size={14}/> Restart match</button></section>
 <div className="rules-strip"><b>QUICK RULES</b><span>Roll a 6 for another turn.</span><span>Three sixes = skip turn.</span><span>Land on a snake or ladder to move.</span></div>
 </aside></section>
 {winner&&<div className="winner-banner"><Trophy size={20}/> {winner} WINS THE MATCH! <button onClick={restart}>PLAY AGAIN</button></div>}
 </main>
}