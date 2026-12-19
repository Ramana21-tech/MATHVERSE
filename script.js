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

// Placeholder buttons: wire these to the FastAPI endpoints in Phase 2
document.getElementById("btn-guest").addEventListener("click", () => {
  console.log("TODO: POST /api/guest-sessions");
});
document.getElementById("btn-login").addEventListener("click", () => {
  console.log("TODO: show login form, POST /api/auth/login");
});
