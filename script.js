window.addEventListener("error", (e) => {
  const b = document.getElementById("build");
  if (b) { b.className = "build err"; b.textContent = "JS error: " + e.message; }
});

// MATHVERSE prototype: sunset scroll driver
const root = document.documentElement;

// Colour stops by scroll progress (0 = top of page, 1 = bottom)
const STOPS = [
  { p: 0.0,  top: "#4aa3df", bot: "#bfe6ff", sun: "#fff3b0" }, // day
  { p: 0.35, top: "#3b6fb6", bot: "#f9d27d", sun: "#ffd15c" }, // golden hour
  { p: 0.6,  top: "#5b2a86", bot: "#ff7a59", sun: "#ff6a3d" }, // sunset
  { p: 0.8,  top: "#1d1b4b", bot: "#8a3b6b", sun: "#e04b3a" }, // dusk
  { p: 1.0,  top: "#070b24", bot: "#1b1f4a", sun: "#b8302e" }, // night
];

const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) =>
  "rgb(" + hexToRgb(c1).map((v, i) => Math.round(lerp(v, hexToRgb(c2)[i], t))).join(",") + ")";

function paint(progress) {
  let i = 0;
  while (i < STOPS.length - 2 && progress > STOPS[i + 1].p) i++;
  const a = STOPS[i], b = STOPS[i + 1];
  const t = Math.min(1, Math.max(0, (progress - a.p) / (b.p - a.p)));

  root.style.setProperty("--sky-top", mix(a.top, b.top, t));
  root.style.setProperty("--sky-bot", mix(a.bot, b.bot, t));
  root.style.setProperty("--sun-color", mix(a.sun, b.sun, t));

  // Sun sinks from 18vh to 82vh (behind the hills)
  root.style.setProperty("--sun-y", lerp(18, 82, progress) + "vh");

  // Stars fade in during the last 35% of the scroll
  root.style.setProperty("--stars", Math.min(1, Math.max(0, (progress - 0.65) / 0.3)));
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    paint(max > 0 ? window.scrollY / max : 0);
    ticking = false;
  });
}

// Stars
const starBox = document.getElementById("stars");
for (let n = 0; n < 90; n++) {
  const s = document.createElement("span");
  s.className = "star";
  s.style.left = Math.random() * 100 + "%";
  s.style.top = Math.random() * 65 + "%";
  s.style.animationDelay = Math.random() * 3 + "s";
  starBox.appendChild(s);
}

// Reveal panels as they enter the viewport
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("visible")),
  { threshold: 0.25 }
);
document.querySelectorAll(".panel").forEach((p) => io.observe(p));

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
paint(0);


// ================= Players, scores, games =================
const $ = (s) => document.querySelector(s);
const mem = {}; // fallback when localStorage is blocked (privacy mode, some file:// setups)
const store = {
  get(k, d) {
    if (k in mem) return mem[k];
    try {
      const v = JSON.parse(localStorage.getItem(k));
      if (v !== null) { mem[k] = v; return v; }
    } catch {}
    return d;
  },
  set(k, v) {
    mem[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  },
};

let player = store.get("mv_player", null);

function renderPlayer() {
  $("#player-status").textContent = player
    ? "Playing as " + player.name + (player.kind === "guest" ? " (guest)" : "")
    : "Not signed in";
  $("#nav-player").textContent = player ? player.name : "";
}
function setPlayer(name, kind) {
  player = { name, kind };
  store.set("mv_player", player);
  renderPlayer();
}
const guestName = () => "Guest-" + (1000 + Math.floor(Math.random() * 9000));

$("#btn-guest").addEventListener("click", () => {
  setPlayer(guestName(), "guest");
  $("#login-form").hidden = true;
});
$("#btn-login").addEventListener("click", () => {
  $("#login-form").hidden = false;
  $("#login-name").focus();
});
$("#login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#login-name").value.trim();
  if (name.length < 2) return;
  setPlayer(name, "user");
  e.target.hidden = true;
});

// ---- Scores ----
const GAMES = { mult: "Multiplication Lab", hunter: "Number Hunter" };

function saveScore(key, score) {
  const all = store.get("mv_scores", { mult: [], hunter: [] });
  all[key].push({ name: player.name, score, date: Date.now() });
  all[key].sort((a, b) => b.score - a.score);
  all[key] = all[key].slice(0, 10);
  store.set("mv_scores", all);
  renderBoard();
}

function renderBoard() {
  const all = store.get("mv_scores", { mult: [], hunter: [] });
  for (const key of Object.keys(GAMES)) {
    const ol = $("#board-" + key);
    ol.innerHTML = "";
    const rows = (all[key] || []).slice(0, 5);
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "No scores yet. Be the first!";
      ol.appendChild(li);
    }
    rows.forEach((r) => {
      const li = document.createElement("li");
      const n = document.createElement("span");
      const s = document.createElement("b");
      n.textContent = r.name;
      s.textContent = r.score;
      li.append(n, s);
      ol.appendChild(li);
    });
  }
}

// ---- Modal ----
const overlay = $("#overlay");
const gameRoot = $("#game-root");
let cleanup = null;

function openGame(startFn) {
  if (!player) setPlayer(guestName(), "guest");
  overlay.hidden = false;
  document.body.style.overflow = "hidden";
  startFn();
}
function closeGame() {
  if (cleanup) { cleanup(); cleanup = null; }
  overlay.hidden = true;
  document.body.style.overflow = "";
  renderBoard();
}
$("#close").addEventListener("click", closeGame);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeGame(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) closeGame(); });

function showResult(title, line, score, again) {
  gameRoot.innerHTML =
    '<h2>' + title + '</h2><p class="big">' + score + '</p><p>' + line + '</p>' +
    '<div class="row"><button class="btn" id="again">Play again</button>' +
    '<button class="btn ghost" id="done">Close</button></div>';
  $("#again").addEventListener("click", again);
  $("#done").addEventListener("click", closeGame);
}

// ---- Multiplication Lab: 60s, streak bonus ----
function multiplicationGame() {
  let score = 0, streak = 0, time = 60, a = 0, b = 0;
  gameRoot.innerHTML =
    '<h2>Multiplication Lab</h2>' +
    '<div class="hud"><span>Time <b id="m-time">60</b>s</span><span>Score <b id="m-score">0</b></span><span>Streak <b id="m-streak">0</b></span></div>' +
    '<p class="q" id="m-q"></p>' +
    '<form id="m-form"><input id="m-in" type="number" inputmode="numeric" autocomplete="off" required><button class="btn">Go</button></form>' +
    '<p class="fb" id="m-fb"></p>';

  const roll = () => 2 + Math.floor(Math.random() * 11);
  const next = () => {
    a = roll(); b = roll();
    $("#m-q").textContent = a + " \u00d7 " + b + " = ?";
    $("#m-in").value = "";
    $("#m-in").focus();
  };
  const hud = () => {
    $("#m-time").textContent = time;
    $("#m-score").textContent = score;
    $("#m-streak").textContent = streak;
  };
  const end = () => {
    clearInterval(timer);
    cleanup = null;
    saveScore("mult", score);
    showResult("Time's up!", "Score saved for " + player.name + ".", score, multiplicationGame);
  };

  const timer = setInterval(() => { time--; hud(); if (time <= 0) end(); }, 1000);
  cleanup = () => clearInterval(timer);

  $("#m-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = Number($("#m-in").value);
    if (v === a * b) {
      streak++;
      score += 10 + Math.min(streak - 1, 10) * 2;
      $("#m-fb").textContent = "Correct!";
    } else {
      streak = 0;
      $("#m-fb").textContent = "Nope: " + a + " \u00d7 " + b + " = " + a * b;
    }
    hud();
    next();
  });
  next();
}

// ---- Number Hunter: 1-100, 7 tries ----
function hunterGame() {
  const secret = 1 + Math.floor(Math.random() * 100);
  let left = 7;
  const tried = [];
  gameRoot.innerHTML =
    '<h2>Number Hunter</h2>' +
    '<p>I\'m thinking of a number from 1 to 100.</p>' +
    '<div class="hud"><span>Tries left <b id="h-left">7</b></span></div>' +
    '<form id="h-form"><input id="h-in" type="number" min="1" max="100" inputmode="numeric" autocomplete="off" required><button class="btn">Guess</button></form>' +
    '<p class="fb" id="h-fb"></p><p id="h-hist"></p>';
  $("#h-in").focus();

  $("#h-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const g = Number($("#h-in").value);
    if (!Number.isInteger(g) || g < 1 || g > 100) { $("#h-fb").textContent = "Enter 1 to 100."; return; }
    left--;
    tried.push(g);
    if (g === secret) {
      const score = (left + 1) * 100;
      saveScore("hunter", score);
      showResult("You got it!", "The number was " + secret + ". Score saved for " + player.name + ".", score, hunterGame);
      return;
    }
    if (left === 0) {
      showResult("Out of tries", "The number was " + secret + ".", 0, hunterGame);
      return;
    }
    $("#h-left").textContent = left;
    $("#h-fb").textContent = g < secret ? "Higher \u2191" : "Lower \u2193";
    $("#h-hist").textContent = "Tried: " + tried.join(", ");
    $("#h-in").value = "";
    $("#h-in").focus();
  });
}

document.querySelectorAll("[data-game]").forEach((btn) =>
  btn.addEventListener("click", () =>
    openGame(btn.dataset.game === "mult" ? multiplicationGame : hunterGame)
  )
);

renderPlayer();
renderBoard();

document.getElementById("build").textContent = "MATHVERSE v4 - scripts loaded";
