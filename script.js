// ---------- Ticker tape ----------
const tickers = [
  ["SPY", "+0.42%", "up"], ["QQQ", "+0.61%", "up"], ["AAPL", "-0.18%", "down"],
  ["MSFT", "+0.35%", "up"], ["GLD", "+0.90%", "up"], ["USO", "-1.12%", "down"],
  ["DIA", "+0.21%", "up"], ["NVDA", "+1.75%", "up"], ["TLT", "-0.30%", "down"],
];
const track = document.getElementById("tapeTrack");
if (track) {
  const seq = [...tickers, ...tickers, ...tickers];
  track.innerHTML = seq.map(([t, v, d]) =>
    `<span>${t} <span class="${d}">${v}</span></span>`
  ).join("");
}

// ---------- Mobile menu ----------
const side = document.getElementById("side");
const menuBtn = document.getElementById("menuBtn");
if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    const isOpen = side.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
  document.querySelectorAll(".side-nav a").forEach(a => {
    a.addEventListener("click", () => {
      side.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

// ---------- Scroll spy ----------
const navLinks = Array.from(document.querySelectorAll(".side-nav a"));
const sections = navLinks
  .map(a => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

const spy = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = "#" + entry.target.id;
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === id));
    }
  });
}, { rootMargin: "-30% 0px -60% 0px" });

sections.forEach(s => spy.observe(s));

// ---------- Hero candles decoration ----------
const heroCandles = document.getElementById("heroCandles");
if (heroCandles) {
  const heights = [30, 55, 40, 70, 45, 60, 35, 65, 50, 42, 58, 48];
  heroCandles.innerHTML = heights.map((h, i) => {
    const up = i % 3 !== 0;
    const color = up ? "#3FA796" : "#C1443D";
    return `<i style="height:${h}px; background:${color}; opacity:${0.35 + (i % 4) * 0.15}"></i>`;
  }).join("");
}

// ---------- Candlestick pattern quiz ----------
const patterns = [
  { name: "Martillo",
    draw: g => candle(g, 130, 90, 105, 100, 150, "up"),
    options: ["Martillo", "Estrella fugaz", "Doji", "Envolvente alcista"] },
  { name: "Estrella fugaz",
    draw: g => candle(g, 130, 60, 75, 40, 90, "down"),
    options: ["Estrella fugaz", "Martillo", "Hombre colgado", "Doji"] },
  { name: "Doji",
    draw: g => candle(g, 130, 99, 101, 50, 150, "flat"),
    options: ["Doji", "Spinning top", "Martillo", "Envolvente bajista"] },
  { name: "Envolvente alcista",
    draw: g => { candle(g, 100, 85, 100, 82, 103, "down", true); candle(g, 160, 60, 130, 55, 135, "up"); },
    options: ["Envolvente alcista", "Envolvente bajista", "Estrella de la mañana", "Doji"] },
  { name: "Envolvente bajista",
    draw: g => { candle(g, 100, 100, 60, 55, 103, "up", true); candle(g, 160, 130, 45, 40, 135, "down"); },
    options: ["Envolvente bajista", "Envolvente alcista", "Martillo", "Estrella vespertina"] },
  { name: "Hombre colgado",
    draw: g => candle(g, 130, 60, 75, 40, 130, "down"),
    options: ["Hombre colgado", "Martillo", "Estrella fugaz", "Doji"] },
];

let current = null, score = 0, total = 0;
const svg = document.getElementById("candleSvg");
const ns = "http://www.w3.org/2000/svg";

function candle(g, x, open, close, high, low, dir, faint) {
  const bodyTop = Math.min(open, close);
  const bodyBottom = Math.max(open, close);
  const color = faint ? "#4A5865" : (dir === "up" ? "#3FA796" : dir === "down" ? "#C1443D" : "#8A8F94");
  const line = document.createElementNS(ns, "line");
  line.setAttribute("x1", x); line.setAttribute("x2", x);
  line.setAttribute("y1", high); line.setAttribute("y2", low);
  line.setAttribute("stroke", color); line.setAttribute("stroke-width", "2");
  g.appendChild(line);
  const rect = document.createElementNS(ns, "rect");
  rect.setAttribute("x", x - 18); rect.setAttribute("y", bodyTop);
  rect.setAttribute("width", 36); rect.setAttribute("height", Math.max(bodyBottom - bodyTop, 3));
  rect.setAttribute("fill", color);
  rect.setAttribute("rx", 2);
  g.appendChild(rect);
}

function renderQuiz() {
  if (!svg) return;
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  const g = document.createElementNS(ns, "g");
  svg.appendChild(g);
  current.draw(g);

  const optsDiv = document.getElementById("options");
  optsDiv.innerHTML = "";
  const shuffled = [...current.options].sort(() => Math.random() - 0.5);
  shuffled.forEach(opt => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.addEventListener("click", () => checkAnswer(opt, btn));
    optsDiv.appendChild(btn);
  });
  document.getElementById("feedback").textContent = "";
}

function checkAnswer(choice, btn) {
  if (btn.disabled) return;
  total++;
  const fb = document.getElementById("feedback");
  const allBtns = document.querySelectorAll("#options button");
  allBtns.forEach(b => {
    b.disabled = true;
    if (b.textContent === current.name) b.classList.add("correct");
  });
  if (choice === current.name) {
    score++;
    fb.textContent = "Correcto: " + current.name;
    fb.style.color = "#3FA796";
  } else {
    btn.classList.add("wrong");
    fb.textContent = "No exactamente. Era: " + current.name;
    fb.style.color = "#C1443D";
  }
  document.getElementById("score").textContent = "Aciertos: " + score + "/" + total;
}

function nextQuestion() {
  current = patterns[Math.floor(Math.random() * patterns.length)];
  renderQuiz();
}

const nextBtn = document.getElementById("nextBtn");
if (nextBtn) {
  nextBtn.addEventListener("click", nextQuestion);
  nextQuestion();
}
