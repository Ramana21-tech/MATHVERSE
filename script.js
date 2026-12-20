// MATHVERSE v5 — unlimited whole-number multiplication + flashlight Number Hunter
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let player=store.get("mv_player",null);
const guestName=()=>"Explorer-"+(1000+Math.floor(Math.random()*9000));
function renderPlayer(){$("#player-status").textContent=player?`Playing as ${player.name}${player.kind==="guest"?" · guest explorer":""}`:"Play as a guest or choose a name to begin your adventure.";$("#nav-player").textContent=player?player.name:"New explorer";}
function setPlayer(name,kind){player={name,kind};store.set("mv_player",player);renderPlayer()}
$("#btn-guest").onclick=()=>{setPlayer(guestName(),"guest");$("#login-form").hidden=true;toast("Welcome, number explorer! 🚀")};
$("#btn-login").onclick=()=>{$("#login-form").hidden=false;$("#login-name").focus()};
$("#login-form").onsubmit=e=>{e.preventDefault();const n=$("#login-name").value.trim();if(n.length<2)return;setPlayer(n,"user");e.target.hidden=true;toast(`Welcome, ${n}! ✨`)};

const gameNames={mult:"Multiplication Playground",hunter:"Number Hunter"};
function saveScore(key,score){const all=store.get("mv_scores",{mult:[],hunter:[]});all[key]??=[];all[key].push({name:player?.name||"Explorer",score,date:Date.now()});all[key].sort((a,b)=>b.score-a.score);all[key]=all[key].slice(0,10);store.set("mv_scores",all);renderBoard()}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderBoard(){const all=store.get("mv_scores",{mult:[],hunter:[]});for(const k of Object.keys(gameNames)){const list=$("#board-"+k);list.innerHTML="";const rows=(all[k]||[]).slice(0,5);if(!rows.length){const li=document.createElement("li");li.className="empty";li.textContent="Your name could shine here. Play a game!";list.append(li)}rows.forEach((r,i)=>{const li=document.createElement("li");li.innerHTML=`<span>${["🥇","🥈","🥉","✦","✦"][i]} ${escapeHTML(r.name)}</span><b>${Number(r.score).toLocaleString()} pts</b>`;list.append(li)})}}
const overlay=$("#overlay"),root=$("#game-root");let cleanup=null;
function openGame(which){if(!player)setPlayer(guestName(),"guest");overlay.hidden=false;document.body.style.overflow="hidden";which==="mult"?multiplicationGame():hunterGame()}
function closeGame(){if(cleanup){cleanup();cleanup=null}overlay.hidden=true;document.body.style.overflow="";renderBoard()}
$("#close").onclick=closeGame;overlay.addEventListener("click",e=>{if(e.target===overlay)closeGame()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!overlay.hidden)closeGame()});
$$("[data-game]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.game)));
function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2100)}
function showResult(title,description,score,replay,emoji="🎉"){if(cleanup){cleanup();cleanup=null}root.innerHTML=`<div class="result-view"><div class="result-emoji">${emoji}</div><span class="eyebrow">ADVENTURE COMPLETE</span><h2>${title}</h2><p>${description}</p><div class="result-points">${score.toLocaleString()} <small style="font-size:14px">pts</small></div><div class="result-actions"><button class="button button-primary" id="replay">Play again ↻</button><button class="button button-light" id="finish">Back to MATHVERSE</button></div></div>`;$("#replay").onclick=replay;$("#finish").onclick=closeGame}

// BigInt helpers: accepts arbitrarily large non-negative whole numbers.
function readBigInt(value,label){const s=String(value).trim();if(!/^\d+$/.test(s))throw new Error(`${label} must be a whole number (0 or greater).`);return BigInt(s)}
function fmtBig(n){return n.toString()}
function randBigInt(min,max){if(max<min)[min,max]=[max,min];const span=max-min+1n;if(span<=1n)return min;const bits=span.toString(2).length;let x;do{let s="";for(let i=0;i<bits;i+=32)s+=(Math.floor(Math.random()*0x100000000)).toString(16).padStart(8,"0");x=BigInt("0x"+s.slice(0,Math.ceil(bits/4)))}while(x>=span);return min+x}

// MULTIPLICATION PLAYGROUND
function multiplicationGame(){
 let activeTab="explore",practiceTable=BigInt(7),question=0,score=0,streak=0,correct=0,total=10,locked=false,first=1n,second=1n,rangeMax=12n;
 root.innerHTML=`<div class="game-heading"><span class="eyebrow">🌈 THE LEARNING GARDEN</span><h2 id="game-title">Multiplication Playground</h2><p>There are no table limits here. Pick a number as big as you like!</p></div>
 <div class="game-nav"><button class="game-tab active" data-tab="explore">📚 Explore tables</button><button class="game-tab" data-tab="calculator">✖ Multiply numbers</button><button class="game-tab" data-tab="practice">⭐ Practice game</button></div><div id="mult-content"></div>`;
 $$("[data-tab]",root).forEach(b=>b.onclick=()=>{activeTab=b.dataset.tab;$$("[data-tab]",root).forEach(x=>x.classList.toggle("active",x===b));renderTab()});
 function renderTab(){if(activeTab==="explore")renderExplorer();if(activeTab==="calculator")renderCalculator();if(activeTab==="practice")renderPractice()}
 function renderExplorer(){
  $("#mult-content").innerHTML=`<div class="subpanel"><h3>🔎 Build any multiplication table</h3><div class="field-grid"><div class="field-group"><label for="table-number">YOUR TABLE NUMBER</label><input class="field-input" id="table-number" inputmode="numeric" value="${practiceTable}"></div><div class="field-group"><label for="table-start">START MULTIPLIER</label><input class="field-input" id="table-start" inputmode="numeric" value="1"></div><div class="field-group"><label for="table-end">END MULTIPLIER</label><input class="field-input" id="table-end" inputmode="numeric" value="20"></div><div class="field-group"><label for="table-step">COUNT BY</label><input class="field-input" id="table-step" inputmode="numeric" value="1"></div></div><div class="action-row"><button class="button button-primary" id="make-table">Show my table ✨</button><button class="button button-light" id="clear-table">Clear</button></div><div class="table-note">Use any whole number — 7, 25, 100, 1,000 or a much bigger number. Set your own start, end and counting step. Large tables are displayed in small pages so they stay easy to explore.</div><div id="table-output" class="table-output"></div><div class="action-row" id="table-pages"></div></div><div class="learn-callout">💡 Remember: multiplication is repeated addition. For example, 4 × 3 means 4 + 4 + 4.</div>`;
  let rows=[],page=0;
  function showPage(){const start=page*24;$("#table-output").innerHTML=rows.slice(start,start+24).map(r=>`<div class="table-row">${r.a} × ${r.b} = <strong>${r.product}</strong></div>`).join("")||'<p class="table-note">Enter a table and press “Show my table”.</p>';$("#table-pages").innerHTML=rows.length>24?`<button class="small-button" id="prev-page" ${page===0?"disabled":""}>← Previous</button><span class="table-note">Page ${page+1} of ${Math.ceil(rows.length/24)}</span><button class="small-button" id="next-page" ${start+24>=rows.length?"disabled":""}>Next →</button>`:"";if($("#prev-page"))$("#prev-page").onclick=()=>{page--;showPage()};if($("#next-page"))$("#next-page").onclick=()=>{page++;showPage()}}
  $("#make-table").onclick=()=>{try{const base=readBigInt($("#table-number").value,"Table number"),from=readBigInt($("#table-start").value,"Start multiplier"),to=readBigInt($("#table-end").value,"End multiplier"),step=readBigInt($("#table-step").value,"Count by");if(step===0n)throw Error("Count by must be greater than zero.");if(to<from)throw Error("End multiplier must be greater than or equal to the start.");const count=(to-from)/step+1n;if(count>100000n)throw Error("That range is too large to display at once. Choose a smaller range or increase the count-by step.");rows=[];for(let i=from;i<=to;i+=step)rows.push({a:fmtBig(base),b:fmtBig(i),product:fmtBig(base*i)});practiceTable=base;page=0;showPage()}catch(err){$("#table-output").innerHTML=`<p class="feedback bad">${escapeHTML(err.message)}</p>`}};
  $("#clear-table").onclick=()=>{$("#table-output").innerHTML="";$("#table-pages").innerHTML=""};
  $("#make-table").click();
 }
 function renderCalculator(){
  $("#mult-content").innerHTML=`<div class="subpanel"><h3>🧮 Big number multiplication calculator</h3><div class="field-grid" style="grid-template-columns:1fr auto 1fr"><div class="field-group"><label for="calc-a">FIRST NUMBER</label><input class="field-input" id="calc-a" inputmode="numeric" placeholder="e.g. 125"></div><div style="align-self:end;padding:12px;font-size:24px;color:var(--purple);font-weight:900">×</div><div class="field-group"><label for="calc-b">SECOND NUMBER</label><input class="field-input" id="calc-b" inputmode="numeric" placeholder="e.g. 48"></div></div><div class="action-row"><button class="button button-primary" id="calculate">Calculate answer</button><button class="button button-light" id="calc-clear">Clear</button></div><div id="calc-result" class="calculator-result" aria-live="polite">Your answer will appear here.</div><p class="table-note">Whole numbers of any size are supported. Try multiplying 123456789 × 987654321.</p></div>`;
  $("#calculate").onclick=()=>{try{const a=readBigInt($("#calc-a").value,"First number"),b=readBigInt($("#calc-b").value,"Second number");$("#calc-result").textContent=`${fmtBig(a)} × ${fmtBig(b)} = ${fmtBig(a*b)}`}catch(e){$("#calc-result").textContent=e.message}};
  $("#calc-clear").onclick=()=>{$("#calc-a").value="";$("#calc-b").value="";$("#calc-result").textContent="Your answer will appear here."};
 }
 function renderPractice(){
  $("#mult-content").innerHTML=`<div class="subpanel"><h3>⭐ Make your own practice challenge</h3><div class="field-grid"><div class="field-group"><label for="practice-table">TABLE NUMBER (ANY SIZE)</label><input class="field-input" id="practice-table" inputmode="numeric" value="${practiceTable}"></div><div class="field-group"><label for="practice-min">MIN MULTIPLIER</label><input class="field-input" id="practice-min" inputmode="numeric" value="1"></div><div class="field-group"><label for="practice-max">MAX MULTIPLIER</label><input class="field-input" id="practice-max" inputmode="numeric" value="12"></div><div class="field-group"><label for="practice-total">QUESTIONS</label><input class="field-input" id="practice-total" type="number" min="1" max="100" value="10"></div></div><div class="action-row"><button class="button button-primary" id="begin-practice">Start practising →</button></div></div><div id="practice-area"></div>`;
  $("#begin-practice").onclick=()=>{try{practiceTable=readBigInt($("#practice-table").value,"Table number");const lo=readBigInt($("#practice-min").value,"Minimum multiplier"),hi=readBigInt($("#practice-max").value,"Maximum multiplier");total=Number($("#practice-total").value);if(hi<lo)throw Error("Maximum multiplier must be at least the minimum.");if(total<1||total>100||!Number.isInteger(total))throw Error("Choose between 1 and 100 questions.");rangeMax=hi;first=lo;second=hi;question=0;score=0;streak=0;correct=0;nextQuestion(lo,hi);renderQuestion(lo,hi)}catch(e){$("#practice-area").innerHTML=`<p class="feedback bad">${escapeHTML(e.message)}</p>`}};
 }
 function nextQuestion(lo,hi){first=practiceTable;second=randBigInt(lo,hi);locked=false}
 function renderQuestion(lo,hi){
  $("#practice-area").innerHTML=`<div class="practice-stats"><span class="stat-chip">⭐ Points: <b id="p-score">0</b></span><span class="stat-chip">🔥 Streak: <b id="p-streak">0</b></span><span class="stat-chip">Question: <b id="p-count">1/${total}</b></span></div><div class="practice-card"><div class="progress-track"><span id="p-progress" style="width:0%"></span></div><div class="question-kicker">WHAT IS THE ANSWER?</div><div class="practice-question" id="p-question">${first} × ${second} = ?</div><form class="answer-form" id="p-form"><input class="field-input" id="p-answer" inputmode="numeric" placeholder="Your answer" required><button class="button button-primary">Check ✓</button></form><p class="feedback" id="p-feedback">Take your time. You can do it! 🌟</p></div>`;
  $("#p-form").onsubmit=e=>{e.preventDefault();if(locked)return;let val;try{val=readBigInt($("#p-answer").value,"Your answer")}catch(err){$("#p-feedback").textContent=err.message;return}locked=true;const fb=$("#p-feedback");if(val===first*second){correct++;streak++;score+=10+Math.min(streak-1,5)*2;fb.textContent=["Brilliant! ⭐","You nailed it! 🎉","Super brain! 🚀","Amazing work! 🌈"][Math.floor(Math.random()*4)];fb.className="feedback"}else{streak=0;fb.textContent=`Good try! ${first} × ${second} = ${first*second}. Now you know! 💛`;fb.className="feedback bad"}$("#p-score").textContent=score;$("#p-streak").textContent=streak;$("#p-count").textContent=`${question+1}/${total}`;$("#p-progress").style.width=`${(question+1)/total*100}%`;$("#p-form button").disabled=true;setTimeout(()=>{if(question+1>=total){saveScore("mult",score);showResult("Multiplication superstar!",`You answered ${correct} of ${total} questions correctly. Keep growing your number power!`,score,multiplicationGame,"🏆")}else{question++;nextQuestion(lo,hi);$("#p-question").textContent=`${first} × ${second} = ?` ;$("#p-answer").value="";$("#p-feedback").textContent="Next question! You've got this. 🌟";$("#p-feedback").className="feedback";$("#p-form button").disabled=false;$("#p-count").textContent=`${question+1}/${total}`;$("#p-progress").style.width=`${question/total*100}%`;$("#p-answer").focus()}},850)};
 }
 renderTab();
}

// NUMBER HUNTER — hidden random midpoint clues + flashlight search
function hunterGame(){
 let secret=1+Math.floor(Math.random()*100),tries=5,guesses=[],finished=false,beamMode="focused",usedRevealClue=false;
 root.innerHTML=`<div class="game-heading"><span class="eyebrow">🌙 THE MYSTERY ZONE</span><h2 id="game-title">Number Hunter</h2><p>Search the darkness. Find each hidden midpoint clue and hunt down the secret number!</p></div>
 <div class="hunter-shell"><div class="hunter-top"><span>🔦 FLASHLIGHT: ON</span><span>ATTEMPTS LEFT: <b id="h-tries">5</b></span></div>
 <div class="hunter-stage" id="hunter-stage"><div class="hunter-stars"></div><div class="hunter-clue" id="hunter-clue">?</div><div class="secret-caption" id="secret-caption">A secret clue is hiding somewhere...</div><div class="darkness" id="darkness"></div></div>
 <div class="flash-controls"><button class="active" data-beam="focused">◎ Focused beam</button><button data-beam="wide">◉ Wide beam</button><button data-beam="scan">✧ Reveal clue</button></div>
 <p class="hunter-help" id="hunter-help">Move your mouse or finger around the square. Find the hidden clue with your flashlight.</p>
 <form class="hunter-form" id="hunter-form"><input class="field-input" id="hunter-input" type="number" min="1" max="100" step="1" placeholder="1 – 100" required><button class="button button-primary">Submit guess →</button></form>
 <div class="hunter-feedback" id="hunter-feedback">Your mission: discover the hidden number.</div><div class="hunter-history" id="hunter-history">Your guesses will appear here.</div></div>`;
 const stage=$("#hunter-stage"),clue=$("#hunter-clue");
 function moveClue(){
  const x=9+Math.random()*82,y=12+Math.random()*70;
  clue.style.left=x+"%";clue.style.top=y+"%";
 }
 moveClue();
 function aim(e){const r=stage.getBoundingClientRect();const x=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));stage.style.setProperty("--beam-x",x+"%");stage.style.setProperty("--beam-y",y+"%");}
 stage.addEventListener("pointermove",aim);
 stage.addEventListener("pointerdown",aim);
 $$('[data-beam]',root).forEach(btn=>btn.onclick=()=>{
  beamMode=btn.dataset.beam;
  if(beamMode==="scan")usedRevealClue=true;
  $$('[data-beam]',root).forEach(x=>x.classList.toggle("active",x===btn));
  stage.style.setProperty("--beam-size",beamMode==="wide"?"185px":beamMode==="scan"?"150px":"115px");
  if(beamMode==="scan"){
   stage.classList.add("reveal");
   $("#hunter-help").textContent="Clue revealed! This helps you, but using Reveal clue reduces your final score by 50%.";
  }else{
   stage.classList.remove("reveal");
   $("#hunter-help").textContent=beamMode==="wide"?"Wide beam activated. Search a larger area.":"Focused beam activated. Search carefully without revealing the clue.";
  }
 });
 $("#hunter-form").onsubmit=e=>{
  e.preventDefault();if(finished)return;
  const input=$("#hunter-input"),g=Number(input.value);
  if(!Number.isInteger(g)||g<1||g>100){$("#hunter-feedback").textContent="Enter a whole number from 1 to 100.";return;}
  if(guesses.includes(g)){$("#hunter-feedback").textContent="You already tried that number. Try another!";return;}
  guesses.push(g);tries--;$("#h-tries").textContent=tries;$("#hunter-history").textContent="Guesses: "+guesses.join(" · ");input.value="";
  if(g===secret){
   finished=true;clue.textContent=secret;clue.classList.add("found");stage.classList.add("reveal");$("#secret-caption").textContent="🎉 SECRET NUMBER FOUND!";
   const rawPoints=500+tries*100,points=usedRevealClue?Math.floor(rawPoints/2):rawPoints;
   saveScore("hunter",points);
   const scoringNote=usedRevealClue?` You used Reveal clue, so your score was reduced from ${rawPoints} to ${points} points.`:` You solved it without Reveal clue and earned the full ${points} points!`;
   setTimeout(()=>showResult("You found the secret!",`You solved the mystery in ${guesses.length} ${guesses.length===1?"guess":"guesses"}.${scoringNote}`,points,hunterGame,"🔦"),550);
   return;
  }
  const midpoint=(secret+g)/2;
  clue.textContent=Number.isInteger(midpoint)?String(midpoint):midpoint.toFixed(1);
  clue.classList.remove("found");moveClue();
  const direction=g<secret?"The secret number is HIGHER ↑":"The secret number is LOWER ↓";
  $("#hunter-feedback").textContent=direction+" A new midpoint clue has appeared somewhere in the search area.";
  $("#secret-caption").textContent="Find the midpoint clue with your flashlight...";
  if(beamMode==="scan")stage.classList.add("reveal");else stage.classList.remove("reveal");
  if(tries===0){
   finished=true;clue.textContent=secret;clue.classList.add("found");stage.classList.add("reveal");
   $("#secret-caption").textContent="THE SECRET NUMBER WAS "+secret;
   setTimeout(()=>showResult("The mystery stays hidden...",`The secret number was ${secret}. You used all 5 attempts. Try another hunt!`,0,hunterGame,"🌌"),500);
  }
 };
 cleanup=()=>{stage.removeEventListener("pointermove",aim);stage.removeEventListener("pointerdown",aim)};
}
renderPlayer();renderBoard();
