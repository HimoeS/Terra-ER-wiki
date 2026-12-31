// TerraER Wiki interactive calculators
function statCurve(stat) {
  const s = Math.max(10, Math.min(99, stat));
  if (s <= 40) return ((s - 10) / 30) * 0.6;
  if (s <= 60) return 0.6 + ((s - 40) / 20) * 0.25;
  return 0.85 + ((s - 60) / 39) * 0.15;
}

function getRuneCost(level) {
  const l = Math.max(1, level);
  return Math.floor(25 * Math.pow(l, 1.75) + 75 * l);
}

function getDodgeCooldown(dex) {
  const cd = Math.round(54 * (1 - 0.2 * statCurve(dex)));
  return Math.max(43, Math.min(54, cd));
}

function getRangedMult(tiles) {
  if (tiles <= 30) return { mult: 1.08, label: "Point-Blank Bonus", cls: "gold" };
  if (tiles <= 45) return { mult: 1.0, label: "Optimal Range", cls: "glint" };
  if (tiles >= 80) return { mult: 0.4, label: "Max Falloff (-60%)", cls: "crimson" };
  const t = (tiles - 45) / (80 - 45);
  return { mult: 1 + (0.4 - 1) * t, label: "Damage Falloff", cls: "crimson" };
}

// Mobile drawer toggle
const sidebar = document.getElementById("sidebar");
const mobileToggle = document.getElementById("mobileToggle");
if (mobileToggle && sidebar) {
  mobileToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
}

// Active nav highlight on click + scroll
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
    if (sidebar) sidebar.classList.remove("open");
  });
});

// Live search filter across wiki sections
const searchInput = document.getElementById("wikiSearch");
const sections = Array.from(document.querySelectorAll(".wiki-section"));
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    sections.forEach((sec) => {
      if (!q) {
        sec.classList.remove("hidden");
        return;
      }
      const hay = ((sec.dataset.keywords || "") + " " + sec.textContent).toLowerCase();
      sec.classList.toggle("hidden", !hay.includes(q));
    });
  });
}

// Ranged Falloff slider
const distanceSlider = document.getElementById("distanceSlider");
const distanceVal = document.getElementById("distanceVal");
const rangeBar = document.getElementById("rangeBar");
const rangeMult = document.getElementById("rangeMult");
const rangeZone = document.getElementById("rangeZone");

function updateRange() {
  const tiles = Number(distanceSlider.value);
  const { mult, label, cls } = getRangedMult(tiles);
  const pct = Math.round((mult - 1) * 100);
  distanceVal.textContent = String(tiles);
  rangeMult.textContent = `${mult.toFixed(2)}× (${pct >= 0 ? "+" : ""}${pct}%)`;
  rangeBar.style.width = `${Math.round((mult / 1.08) * 100)}%`;
  rangeBar.style.background = cls === "crimson" ? "var(--crimson)" : cls === "glint" ? "var(--glint)" : "var(--gold)";
  rangeZone.textContent = label;
  rangeZone.className = `badge ${cls === "gold" ? "" : cls}`;
}
if (distanceSlider) {
  distanceSlider.addEventListener("input", updateRange);
  updateRange();
}

// Stat Curve & Rune calculator
const statSlider = document.getElementById("statSlider");
const gradeSelect = document.getElementById("gradeSelect");
const levelSlider = document.getElementById("levelSlider");
const statVal = document.getElementById("statVal");
const levelVal = document.getElementById("levelVal");
const curveOut = document.getElementById("curveOut");
const bonusOut = document.getElementById("bonusOut");
const dodgeOut = document.getElementById("dodgeOut");
const runeOut = document.getElementById("runeOut");

function updateCalc() {
  const stat = Number(statSlider.value);
  const coeff = Number(gradeSelect.value);
  const level = Number(levelSlider.value);
  const curve = statCurve(stat);
  const bonus = curve * coeff * 100;
  statVal.textContent = String(stat);
  levelVal.textContent = String(level);
  curveOut.textContent = curve.toFixed(3);
  bonusOut.textContent = `+${bonus.toFixed(1)}%`;
  dodgeOut.textContent = `${getDodgeCooldown(stat)} ticks`;
  runeOut.textContent = getRuneCost(level).toLocaleString("en-US");
}
if (statSlider && gradeSelect && levelSlider) {
  statSlider.addEventListener("input", updateCalc);
  gradeSelect.addEventListener("change", updateCalc);
  levelSlider.addEventListener("input", updateCalc);
  updateCalc();
}

// ERElement Wet/Rain interactive matrix
const wetToggle = document.getElementById("wetToggle");
const resistSelect = document.getElementById("resistSelect");
const elemBoxes = Array.from(document.querySelectorAll(".elem-box"));

function updateElements() {
  const wet = wetToggle.checked;
  const base = Number(resistSelect.value);
  elemBoxes.forEach((box) => {
    const elem = box.dataset.elem;
    let m = base;
    if (wet && elem === "Lightning") m *= 1.1;
    if (wet && elem === "Fire") m *= 0.9;
    m = Math.max(0.65, Math.min(1.2, m));
    const el = box.querySelector("strong");
    el.textContent = `${m.toFixed(2)}×`;
    el.style.color = m > 1.01 ? "var(--glint)" : m < 0.99 ? "var(--crimson)" : "var(--text)";
  });
}
if (wetToggle && resistSelect) {
  wetToggle.addEventListener("change", updateElements);
  resistSelect.addEventListener("change", updateElements);
  updateElements();
}

// Render Mermaid mechanics diagrams in matching dark-fantasy palette
if (window.mermaid) {
  window.mermaid.initialize({
    startOnLoad: true,
    theme: "dark",
    securityLevel: "loose",
    flowchart: { curve: "basis", htmlLabels: true, nodeSpacing: 36, rankSpacing: 44 },
    themeVariables: {
      darkMode: true,
      background: "#0a0a0d",
      mainBkg: "#1b1b24",
      nodeBorder: "#c9a45c",
      clusterBkg: "#141419",
      clusterBorder: "#8a6e39",
      primaryColor: "#1b1b24",
      primaryTextColor: "#f0e8d8",
      primaryBorderColor: "#c9a45c",
      secondaryColor: "#141419",
      secondaryBorderColor: "#8a6e39",
      tertiaryColor: "#141419",
      textColor: "#f0e8d8",
      lineColor: "#b99752",
      edgeLabelBackground: "#121217",
      fontFamily: "Inter, system-ui, sans-serif",
      fontSize: "13px"
    }
  });
}
