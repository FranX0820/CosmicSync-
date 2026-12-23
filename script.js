// ===== 1. Dynamic Space Background =====
const canvas = document.getElementById("spaceCanvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let stars = [];
let planets = [];
let shootingStars = [];

const pointer = {
  x: null,
  y: null,
  active: false,
  connectRadius: 155,
  maxLinks: 6
};

const PLANET_PRESETS = [
  {
    radiusRatio: 0.045,
    minR: 26,
    maxR: 62,
    core: "rgba(92, 178, 255, 0.34)",
    shadow: "rgba(6, 15, 42, 0.92)",
    halo: "rgba(86, 180, 255, 0.14)",
    ring: true,
    ringTilt: -0.34
  },
  {
    radiusRatio: 0.03,
    minR: 18,
    maxR: 40,
    core: "rgba(130, 148, 255, 0.30)",
    shadow: "rgba(10, 12, 36, 0.94)",
    halo: "rgba(116, 140, 255, 0.12)",
    ring: false,
    ringTilt: 0.2
  },
  {
    radiusRatio: 0.022,
    minR: 14,
    maxR: 28,
    core: "rgba(69, 230, 176, 0.24)",
    shadow: "rgba(5, 22, 34, 0.94)",
    halo: "rgba(69, 230, 176, 0.10)",
    ring: false,
    ringTilt: 0
  }
];

function createStars() {
  stars = [];
  const count = Math.min(220, Math.max(90, Math.floor((width * height) / 6800)));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.14,
      vy: Math.random() * 0.22 + 0.04,
      r: Math.random() * 1.65 + 0.45,
      alpha: Math.random() * 0.65 + 0.3,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.0022 + 0.0008
    });
  }
}

function createPlanets() {
  const anchors = [
    { x: 0.14, y: 0.26 },
    { x: 0.86, y: 0.68 },
    { x: 0.74, y: 0.20 }
  ];

  planets = PLANET_PRESETS.map((preset, idx) => {
    const base = Math.min(width, height) * preset.radiusRatio;
    const radius = Math.max(preset.minR, Math.min(preset.maxR, base));
    const anchor = anchors[idx % anchors.length];

    return {
      ...preset,
      radius,
      x: width * anchor.x,
      y: height * anchor.y,
      driftAngle: Math.random() * Math.PI * 2,
      driftSpeed: 0.00025 + idx * 0.00008,
      driftX: 18 + idx * 8,
      driftY: 12 + idx * 6,
      parallax: 0.012 + idx * 0.006
    };
  });
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createStars();
  createPlanets();
}

function drawNebula() {
  const g1 = ctx.createRadialGradient(
    width * 0.2,
    height * 0.25,
    16,
    width * 0.2,
    height * 0.25,
    width * 0.46
  );
  g1.addColorStop(0, "rgba(32, 95, 210, 0.15)");
  g1.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(
    width * 0.82,
    height * 0.72,
    16,
    width * 0.82,
    height * 0.72,
    width * 0.42
  );
  g2.addColorStop(0, "rgba(86, 180, 255, 0.10)");
  g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);
}

function drawPlanets(now) {
  const pxOffset = pointer.active && pointer.x !== null ? (pointer.x - width / 2) : 0;
  const pyOffset = pointer.active && pointer.y !== null ? (pointer.y - height / 2) : 0;

  for (const p of planets) {
    const x = p.x + Math.cos(now * p.driftSpeed + p.driftAngle) * p.driftX - pxOffset * p.parallax;
    const y = p.y + Math.sin(now * p.driftSpeed * 0.85 + p.driftAngle) * p.driftY - pyOffset * p.parallax;

    // Outer atmosphere halo
    const halo = ctx.createRadialGradient(x, y, p.radius * 0.75, x, y, p.radius * 1.9);
    halo.addColorStop(0, p.halo);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Planet sphere
    const sphere = ctx.createRadialGradient(
      x - p.radius * 0.35,
      y - p.radius * 0.35,
      p.radius * 0.12,
      x,
      y,
      p.radius
    );
    sphere.addColorStop(0, p.core);
    sphere.addColorStop(0.68, "rgba(14, 29, 68, 0.78)");
    sphere.addColorStop(1, p.shadow);

    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(x, y, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle orbital ring
    if (p.ring) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.ringTilt);
      ctx.strokeStyle = "rgba(138, 208, 255, 0.24)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.72, p.radius * 0.42, 0, Math.PI * 0.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawConstellations() {
  if (!pointer.active || pointer.x === null || pointer.y === null) return;

  const nearby = [];
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const dx = s.x - pointer.x;
    const dy = s.y - pointer.y;
    const dist = Math.hypot(dx, dy);
    if (dist < pointer.connectRadius) {
      nearby.push({ star: s, dist });
    }
  }

  nearby.sort((a, b) => a.dist - b.dist);
  const activeNodes = nearby.slice(0, pointer.maxLinks);

  // Connect cursor to nearest stars
  for (const item of activeNodes) {
    const strength = 1 - item.dist / pointer.connectRadius;
    ctx.strokeStyle = `rgba(138, 208, 255, ${(strength * 0.36).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(pointer.x, pointer.y);
    ctx.lineTo(item.star.x, item.star.y);
    ctx.stroke();
  }

  // Weave constellation lines between neighboring stars near the cursor
  for (let i = 0; i < activeNodes.length; i++) {
    for (let j = i + 1; j < activeNodes.length; j++) {
      const a = activeNodes[i].star;
      const b = activeNodes[j].star;
      const segDist = Math.hypot(a.x - b.x, a.y - b.y);
      if (segDist < 115) {
        const alpha = (1 - segDist / 115) * 0.22;
        ctx.strokeStyle = `rgba(86, 180, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
}

function spawnShootingStar() {
  if (Math.random() < 0.012 && shootingStars.length < 2) {
    shootingStars.push({
      x: Math.random() * width * 0.8,
      y: Math.random() * height * 0.35,
      len: Math.random() * 80 + 50,
      speed: Math.random() * 7 + 6,
      alpha: 1
    });
  }
}

function animateSpace(now = 0) {
  ctx.clearRect(0, 0, width, height);

  drawNebula();
  drawPlanets(now);

  // Stars
  for (const s of stars) {
    s.x += s.vx;
    s.y += s.vy;
    if (s.y > height + 4) {
      s.y = -4;
      s.x = Math.random() * width;
    }
    if (s.x < -4) s.x = width + 4;
    if (s.x > width + 4) s.x = -4;

    const twinkle = Math.sin(now * s.twinkleSpeed + s.phase) * 0.22;
    const clampedAlpha = Math.max(0.18, Math.min(1, s.alpha + twinkle));

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(210, 232, 255, ${clampedAlpha.toFixed(3)})`;
    ctx.fill();
  }

  drawConstellations();

  // Shooting stars
  spawnShootingStar();
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const st = shootingStars[i];
    st.x += st.speed;
    st.y += st.speed * 0.55;
    st.alpha -= 0.018;

    const grad = ctx.createLinearGradient(
      st.x,
      st.y,
      st.x - st.len,
      st.y - st.len * 0.55
    );
    grad.addColorStop(0, `rgba(180, 228, 255, ${st.alpha})`);
    grad.addColorStop(1, "rgba(180, 228, 255, 0)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(st.x - st.len, st.y - st.len * 0.55);
    ctx.stroke();

    if (st.alpha <= 0) shootingStars.splice(i, 1);
  }

  requestAnimationFrame(animateSpace);
}

window.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") return;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;
}, { passive: true });

document.addEventListener("pointerleave", () => {
  pointer.active = false;
});

window.addEventListener("blur", () => {
  pointer.active = false;
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(animateSpace);

// ===== 2. Astrology Data =====
const MONTH_THEMES = {
  1: { label: "Winter Frost", img: "assets/months/01-jan.jpg" },
  2: { label: "Late Thaw", img: "assets/months/02-feb.jpg" },
  3: { label: "Spring Equinox", img: "assets/months/03-mar.jpg" },
  4: { label: "Petal Shower", img: "assets/months/04-apr.jpg" },
  5: { label: "Emerald Bloom", img: "assets/months/05-may.jpg" },
  6: { label: "Solstice Glow", img: "assets/months/06-jun.jpg" },
  7: { label: "Solar Gold", img: "assets/months/07-jul.jpg" },
  8: { label: "Perseid Dusk", img: "assets/months/08-aug.jpg" },
  9: { label: "Monsoon Rain", img: "assets/months/09-sep.jpg" },
  10: { label: "Amber Autumn", img: "assets/months/10-oct.jpg" },
  11: { label: "Misty Twilight", img: "assets/months/11-nov.jpg" },
  12: { label: "Snowfall Night", img: "assets/months/12-dec.jpg" }
};

const MULANK_DATA = {
  1: { planet: "Sun (Surya)", desc: "Natural-born leaders who are ambitious, independent, and driven by purpose.", traits: ["Leadership", "Confidence", "Originality", "Determination"] },
  2: { planet: "Moon (Chandra)", desc: "Intuitive, empathetic, and diplomatic souls who thrive in harmony and creativity.", traits: ["Empathy", "Intuition", "Creativity", "Diplomacy"] },
  3: { planet: "Jupiter (Guru)", desc: "Optimistic thinkers and expressive communicators who inspire everyone around them.", traits: ["Wisdom", "Optimism", "Expression", "Discipline"] },
  4: { planet: "Rahu", desc: "Practical builders and unconventional thinkers who challenge norms and plan long-term.", traits: ["Innovation", "Practicality", "Focus", "Resilience"] },
  5: { planet: "Mercury (Budh)", desc: "Quick-witted, adaptable adventurers who love freedom, variety, and smart communication.", traits: ["Adaptability", "Charm", "Curiosity", "Agility"] },
  6: { planet: "Venus (Shukra)", desc: "Warm, artistic, and caring individuals drawn to beauty, comfort, and strong relationships.", traits: ["Harmony", "Artistry", "Loyalty", "Grace"] },
  7: { planet: "Ketu", desc: "Analytical seekers with deep spiritual curiosity, sharp intuition, and a love for truth.", traits: ["Introspection", "Research", "Mysticism", "Independence"] },
  8: { planet: "Saturn (Shani)", desc: "Ambitious, grounded, and resilient achievers who build lasting success through patience.", traits: ["Perseverance", "Authority", "Balance", "Realism"] },
  9: { planet: "Mars (Mangal)", desc: "Passionate, courageous, and generous spirits motivated to protect and uplift others.", traits: ["Courage", "Passion", "Generosity", "Energy"] }
};

const SUN_SIGNS = [
  { name: "Aries", symbol: "♈", dates: "Mar 21 – Apr 19", primaryMonth: 4, element: "Fire", qualities: "Bold, energetic, and pioneering. Aries loves taking initiative and thrives on exciting challenges.", strengths: ["Brave", "Direct", "Passionate", "Competitive"] },
  { name: "Taurus", symbol: "♉", dates: "Apr 20 – May 20", primaryMonth: 5, element: "Earth", qualities: "Reliable, patient, and grounded. Taurus values stability, loyalty, and life's finer comforts.", strengths: ["Loyal", "Steady", "Practical", "Sensory"] },
  { name: "Gemini", symbol: "♊", dates: "May 21 – Jun 20", primaryMonth: 6, element: "Air", qualities: "Curious, witty, and social. Gemini adapts quickly and brings fresh ideas to every conversation.", strengths: ["Versatile", "Expressive", "Quick", "Friendly"] },
  { name: "Cancer", symbol: "♋", dates: "Jun 21 – Jul 22", primaryMonth: 7, element: "Water", qualities: "Nurturing, intuitive, and protective. Cancer leads with emotional depth and fierce devotion.", strengths: ["Caring", "Intuitive", "Devoted", "Imaginative"] },
  { name: "Leo", symbol: "♌", dates: "Jul 23 – Aug 22", primaryMonth: 8, element: "Fire", qualities: "Charismatic, warm-hearted, and creative. Leo naturally lights up the room and inspires confidence.", strengths: ["Generous", "Proud", "Creative", "Warm"] },
  { name: "Virgo", symbol: "♍", dates: "Aug 23 – Sep 22", primaryMonth: 9, element: "Earth", qualities: "Thoughtful, analytical, and precise. Virgo cares deeply about helping others and perfecting details.", strengths: ["Organized", "Kind", "Sharp", "Dependable"] },
  { name: "Libra", symbol: "♎", dates: "Sep 23 – Oct 22", primaryMonth: 10, element: "Air", qualities: "Balanced, diplomatic, and aesthetic. Libra seeks fairness, peace, and meaningful partnerships.", strengths: ["Fair", "Charming", "Social", "Artistic"] },
  { name: "Scorpio", symbol: "♏", dates: "Oct 23 – Nov 21", primaryMonth: 11, element: "Water", qualities: "Intense, perceptive, and resourceful. Scorpio values honesty, loyalty, and deep transformation.", strengths: ["Focused", "Loyal", "Fearless", "Magnetic"] },
  { name: "Sagittarius", symbol: "♐", dates: "Nov 22 – Dec 21", primaryMonth: 12, element: "Fire", qualities: "Adventurous, philosophical, and optimistic. Sagittarius loves freedom, travel, and big ideas.", strengths: ["Honest", "Cheerful", "Bold", "Open-minded"] },
  { name: "Capricorn", symbol: "♑", dates: "Dec 22 – Jan 19", primaryMonth: 1, element: "Earth", qualities: "Disciplined, ambitious, and wise. Capricorn steadily climbs toward meaningful long-term goals.", strengths: ["Responsible", "Patient", "Strategic", "Loyal"] },
  { name: "Aquarius", symbol: "♒", dates: "Jan 20 – Feb 18", primaryMonth: 2, element: "Air", qualities: "Original, visionary, and independent. Aquarius thinks ahead of its time and values individuality.", strengths: ["Inventive", "Humanitarian", "Clever", "Free"] },
  { name: "Pisces", symbol: "♓", dates: "Feb 19 – Mar 20", primaryMonth: 3, element: "Water", qualities: "Compassionate, dreamy, and artistic. Pisces connects deeply with imagination and empathy.", strengths: ["Gentle", "Wise", "Creative", "Empathetic"] }
];

const ELEMENT_SYNERGY = {
  "Fire-Fire": 86, "Fire-Air": 93, "Fire-Earth": 62, "Fire-Water": 58,
  "Earth-Earth": 88, "Earth-Water": 91, "Earth-Air": 60,
  "Air-Air": 85, "Air-Water": 64,
  "Water-Water": 89
};

const PLANET_AFFINITY = {
  friendly: new Set([
    "1-2", "1-3", "1-9",
    "2-5",
    "3-9",
    "4-7", "4-8",
    "5-6",
    "6-8"
  ]),
  clash: new Set([
    "1-8",
    "2-4", "2-8",
    "4-9",
    "5-2",
    "6-1"
  ])
};

// ===== 3. Helper Functions =====
function calculateMulank(day) {
  let steps = [String(day)];
  let num = day;
  while (num > 9) {
    const digits = String(num).split("").map(Number);
    const sum = digits.reduce((a, b) => a + b, 0);
    steps.push(`${digits.join(" + ")} = ${sum}`);
    num = sum;
  }
  return { mulank: num, steps: steps.join(" → ") };
}

function calculateBhagyankFromParts(year, month, day) {
  const digits = `${year}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`
    .split("")
    .map(Number);
  let sum = digits.reduce((acc, n) => acc + n, 0);
  while (sum > 9) {
    sum = String(sum)
      .split("")
      .map(Number)
      .reduce((acc, n) => acc + n, 0);
  }
  return sum;
}

function getNumberAffinityScore(a, b) {
  if (a === b) return 86;
  const pairKey = [Math.min(a, b), Math.max(a, b)].join("-");
  if (PLANET_AFFINITY.friendly.has(pairKey)) return 94;
  if (PLANET_AFFINITY.clash.has(pairKey)) return 56;
  return 76;
}

function getSunSign(month, day) {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
  return "Pisces";
}

function renderTags(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = items.map(item => `<span class="tag">${item}</span>`).join("");
}

function applyMonthBackdrop(el, month) {
  const theme = MONTH_THEMES[month];
  if (!theme || !el) return;
  el.style.setProperty("--month-bg", `url("${theme.img}")`);
}

// ===== 4. Sun Sign Grid =====
const signGrid = document.getElementById("signGrid");

function showSignDetail(signName, overrideMonth = null) {
  const sign = SUN_SIGNS.find(s => s.name === signName) || SUN_SIGNS[0];
  const activeMonth = overrideMonth || sign.primaryMonth || 3;

  document.getElementById("signIcon").textContent = sign.symbol;
  document.getElementById("signName").textContent = sign.name;
  document.getElementById("signElement").textContent = sign.element;
  document.getElementById("signDates").textContent = `${sign.dates} • ${MONTH_THEMES[activeMonth]?.label || ""}`;
  document.getElementById("signQualities").textContent = sign.qualities;
  renderTags("signStrengths", sign.strengths);

  applyMonthBackdrop(document.getElementById("signDetail"), activeMonth);

  document.querySelectorAll(".sign-card").forEach(card => {
    card.classList.toggle("active", card.dataset.sign === sign.name);
  });
}

SUN_SIGNS.forEach(sign => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sign-card";
  btn.dataset.sign = sign.name;

  const cardMonth = sign.primaryMonth || 3;
  const theme = MONTH_THEMES[cardMonth];
  if (theme?.img) {
    btn.style.setProperty("--card-bg", `url("${theme.img}")`);
  }

  btn.innerHTML = `
    <span class="symbol">${sign.symbol}</span>
    <span class="name">${sign.name}</span>
    <span class="dates">${sign.dates}</span>
  `;
  btn.addEventListener("click", () => showSignDetail(sign.name));
  signGrid.appendChild(btn);
});
showSignDetail("Aries");

// ===== 5. Mulank Form Handler =====
document.getElementById("dobForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const dobVal = document.getElementById("userDob").value;
  if (!dobVal) return;

  const [, monthStr, dayStr] = dobVal.split("-");
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  const { mulank, steps } = calculateMulank(day);
  const info = MULANK_DATA[mulank];

  document.getElementById("mulankNumber").textContent = mulank;
  document.getElementById("mulankMath").textContent = `Birth Day: ${steps}`;
  document.getElementById("mulankPlanet").textContent = info.planet;
  document.getElementById("mulankPersonality").textContent = info.desc;
  renderTags("mulankTraits", info.traits);
  document.getElementById("mulankResult").classList.remove("hidden");

  // Sync Sun Sign automatically with the user's DOB month backdrop
  const signName = getSunSign(month, day);
  showSignDetail(signName, month);
});

// ===== 6. Compatibility Checker =====
const circle = document.getElementById("progressCircle");
const circumference = 2 * Math.PI * 58;
circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = circumference;

function getElementScore(el1, el2) {
  return ELEMENT_SYNERGY[`${el1}-${el2}`] ?? ELEMENT_SYNERGY[`${el2}-${el1}`] ?? 75;
}

document.getElementById("compatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const maleName = document.getElementById("maleName").value.trim() || "Partner 1";
  const femaleName = document.getElementById("femaleName").value.trim() || "Partner 2";
  const maleDob = document.getElementById("maleDob").value;
  const femaleDob = document.getElementById("femaleDob").value;
  if (!maleDob || !femaleDob) return;

  const [mYear, mMonth, mDay] = maleDob.split("-").map(Number);
  const [fYear, fMonth, fDay] = femaleDob.split("-").map(Number);

  const mMulank = calculateMulank(mDay).mulank;
  const fMulank = calculateMulank(fDay).mulank;
  const mBhagyank = calculateBhagyankFromParts(mYear, mMonth, mDay);
  const fBhagyank = calculateBhagyankFromParts(fYear, fMonth, fDay);

  const mSign = SUN_SIGNS.find(s => s.name === getSunSign(mMonth, mDay));
  const fSign = SUN_SIGNS.find(s => s.name === getSunSign(fMonth, fDay));

  const elementScore = getElementScore(mSign.element, fSign.element);
  const mulankScore = getNumberAffinityScore(mMulank, fMulank);
  const bhagyankScore = getNumberAffinityScore(mBhagyank, fBhagyank);

  const weightedScore =
    elementScore * 0.45 + mulankScore * 0.30 + bhagyankScore * 0.25;
  const finalScore = Math.max(45, Math.min(99, Math.round(weightedScore)));

  const offset = circumference - (finalScore / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  document.getElementById("compatScore").textContent = `${finalScore}%`;
  document.getElementById("compatTitle").textContent = `${maleName} & ${femaleName}`;
  document.getElementById("compatBreakdown").textContent =
    `${mSign.name} (M${mMulank}/B${mBhagyank})  ×  ${fSign.name} (M${fMulank}/B${fBhagyank})`;

  const subscoresEl = document.getElementById("compatSubscores");
  if (subscoresEl) {
    subscoresEl.innerHTML = [
      `Elements: ${elementScore}%`,
      `Mulank Sync: ${mulankScore}%`,
      `Bhagyank: ${bhagyankScore}%`
    ]
      .map((label) => `<span class="tag tag-score">${label}</span>`)
      .join("");
  }

  let summary = "";
  if (finalScore >= 85) {
    summary = "A magnetic celestial match! Your elements naturally uplift each other, and your Mulank and Bhagyank energies align smoothly.";
  } else if (finalScore >= 70) {
    summary = "A balanced and promising bond. With open communication, your contrasting traits will complement and help both of you grow.";
  } else {
    summary = "A dynamic pairing of opposites. You bring very different perspectives to the table—patience and curiosity turn friction into strength.";
  }

  document.getElementById("compatSummary").textContent = summary;
  document.getElementById("compatResult").classList.remove("hidden");
});

// ===== 7. Subtle Glowing Cursor & Scroll-Reveal =====
(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  if (!prefersReducedMotion && !isTouchDevice) {
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const updateGlow = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        rafId = requestAnimationFrame(updateGlow);
      } else {
        rafId = null;
      }
    };

    window.addEventListener("pointermove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      document.body.classList.add("cursor-active");
      if (!rafId) {
        rafId = requestAnimationFrame(updateGlow);
      }
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      document.body.classList.remove("cursor-active");
    });

    window.addEventListener("blur", () => {
      document.body.classList.remove("cursor-active");
    });
  }

  const revealTargets = document.querySelectorAll(
    ".hero, .glass-card, .partner-box, .footer"
  );

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("reveal-visible"));
    return;
  }

  revealTargets.forEach((el, index) => {
    el.classList.add("reveal-ready");
    el.style.transitionDelay = `${Math.min(index * 70, 280)}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealTargets.forEach((el) => observer.observe(el));
})();

// ===== 8. Orbital Preloader Dismiss =====
(() => {
  const preloader = document.getElementById("cosmicPreloader");
  if (!preloader) return;

  const minDisplayMs = 1100;
  const startTime = performance.now();
  let dismissed = false;

  const hidePreloader = () => {
    if (dismissed) return;
    dismissed = true;
    preloader.classList.add("is-hidden");
    window.setTimeout(() => {
      preloader.remove();
    }, 750);
  };

  const scheduleHide = () => {
    const elapsed = performance.now() - startTime;
    const remaining = Math.max(0, minDisplayMs - elapsed);
    window.setTimeout(hidePreloader, remaining);
  };

  if (document.readyState === "complete") {
    scheduleHide();
  } else {
    window.addEventListener("load", scheduleHide, { once: true });
  }

  // Safety fallback so a slow network never traps the screen
  window.setTimeout(hidePreloader, 4500);
})();

// ===== 9. Separate View Switcher (SPA Tabs) =====
(() => {
  const sectionIds = [
    "hero",
    "mulank-section",
    "sunsign-section",
    "compatibility-section"
  ];

  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  sections.forEach((sec) => sec.classList.add("view-section"));

  const navLinks = document.querySelectorAll(".nav-links a[data-view]");
  const triggers = document.querySelectorAll("[data-view]");

  function showView(targetId) {
    const validId = sectionIds.includes(targetId) ? targetId : "hero";

    sections.forEach((sec) => {
      sec.classList.toggle("is-active", sec.id === validId);
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.view === validId);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  triggers.forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showView(el.dataset.view);
    });
  });

  // Start on the Hero view
  showView("hero");
})();