// ===== 1. Dynamic Space Background =====
const canvas = document.getElementById("spaceCanvas");
const ctx = canvas.getContext("2d");

let width, height, stars = [], shootingStars = [];

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  createStars();
}

function createStars() {
  stars = [];
  const count = Math.min(200, Math.floor((width * height) / 7000));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      speed: Math.random() * 0.25 + 0.05,
      alpha: Math.random() * 0.7 + 0.3,
      twinkle: Math.random() * 0.02 + 0.005
    });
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

function animateSpace() {
  ctx.clearRect(0, 0, width, height);

  // Subtle nebula glow
  const g1 = ctx.createRadialGradient(width * 0.2, height * 0.25, 20, width * 0.2, height * 0.25, width * 0.45);
  g1.addColorStop(0, "rgba(32, 95, 210, 0.14)");
  g1.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(width * 0.82, height * 0.72, 20, width * 0.82, height * 0.72, width * 0.4);
  g2.addColorStop(0, "rgba(86, 180, 255, 0.09)");
  g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  // Stars
  for (const s of stars) {
    s.y += s.speed;
    if (s.y > height) {
      s.y = -2;
      s.x = Math.random() * width;
    }
    s.alpha += Math.sin(Date.now() * s.twinkle) * 0.008;
    const clampedAlpha = Math.max(0.2, Math.min(1, s.alpha));

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(210, 232, 255, ${clampedAlpha})`;
    ctx.fill();
  }

  // Shooting stars
  spawnShootingStar();
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const st = shootingStars[i];
    st.x += st.speed;
    st.y += st.speed * 0.55;
    st.alpha -= 0.018;

    const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * 0.55);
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

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animateSpace();

// ===== 2. Astrology Data =====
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
  { name: "Aries", symbol: "♈", dates: "Mar 21 – Apr 19", element: "Fire", qualities: "Bold, energetic, and pioneering. Aries loves taking initiative and thrives on exciting challenges.", strengths: ["Brave", "Direct", "Passionate", "Competitive"] },
  { name: "Taurus", symbol: "♉", dates: "Apr 20 – May 20", element: "Earth", qualities: "Reliable, patient, and grounded. Taurus values stability, loyalty, and life's finer comforts.", strengths: ["Loyal", "Steady", "Practical", "Sensory"] },
  { name: "Gemini", symbol: "♊", dates: "May 21 – Jun 20", element: "Air", qualities: "Curious, witty, and social. Gemini adapts quickly and brings fresh ideas to every conversation.", strengths: ["Versatile", "Expressive", "Quick", "Friendly"] },
  { name: "Cancer", symbol: "♋", dates: "Jun 21 – Jul 22", element: "Water", qualities: "Nurturing, intuitive, and protective. Cancer leads with emotional depth and fierce devotion.", strengths: ["Caring", "Intuitive", "Devoted", "Imaginative"] },
  { name: "Leo", symbol: "♌", dates: "Jul 23 – Aug 22", element: "Fire", qualities: "Charismatic, warm-hearted, and creative. Leo naturally lights up the room and inspires confidence.", strengths: ["Generous", "Proud", "Creative", "Warm"] },
  { name: "Virgo", symbol: "♍", dates: "Aug 23 – Sep 22", element: "Earth", qualities: "Thoughtful, analytical, and precise. Virgo cares deeply about helping others and perfecting details.", strengths: ["Organized", "Kind", "Sharp", "Dependable"] },
  { name: "Libra", symbol: "♎", dates: "Sep 23 – Oct 22", element: "Air", qualities: "Balanced, diplomatic, and aesthetic. Libra seeks fairness, peace, and meaningful partnerships.", strengths: ["Fair", "Charming", "Social", "Artistic"] },
  { name: "Scorpio", symbol: "♏", dates: "Oct 23 – Nov 21", element: "Water", qualities: "Intense, perceptive, and resourceful. Scorpio values honesty, loyalty, and deep transformation.", strengths: ["Focused", "Loyal", "Fearless", "Magnetic"] },
  { name: "Sagittarius", symbol: "♐", dates: "Nov 22 – Dec 21", element: "Fire", qualities: "Adventurous, philosophical, and optimistic. Sagittarius loves freedom, travel, and big ideas.", strengths: ["Honest", "Cheerful", "Bold", "Open-minded"] },
  { name: "Capricorn", symbol: "♑", dates: "Dec 22 – Jan 19", element: "Earth", qualities: "Disciplined, ambitious, and wise. Capricorn steadily climbs toward meaningful long-term goals.", strengths: ["Responsible", "Patient", "Strategic", "Loyal"] },
  { name: "Aquarius", symbol: "♒", dates: "Jan 20 – Feb 18", element: "Air", qualities: "Original, visionary, and independent. Aquarius thinks ahead of its time and values individuality.", strengths: ["Inventive", "Humanitarian", "Clever", "Free"] },
  { name: "Pisces", symbol: "♓", dates: "Feb 19 – Mar 20", element: "Water", qualities: "Compassionate, dreamy, and artistic. Pisces connects deeply with imagination and empathy.", strengths: ["Gentle", "Wise", "Creative", "Empathetic"] }
];

const ELEMENT_SYNERGY = {
  "Fire-Fire": 86, "Fire-Air": 93, "Fire-Earth": 62, "Fire-Water": 58,
  "Earth-Earth": 88, "Earth-Water": 91, "Earth-Air": 60,
  "Air-Air": 85, "Air-Water": 64,
  "Water-Water": 89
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

// ===== 4. Sun Sign Grid =====
const signGrid = document.getElementById("signGrid");

function showSignDetail(signName) {
  const sign = SUN_SIGNS.find(s => s.name === signName) || SUN_SIGNS[0];
  document.getElementById("signIcon").textContent = sign.symbol;
  document.getElementById("signName").textContent = sign.name;
  document.getElementById("signElement").textContent = sign.element;
  document.getElementById("signDates").textContent = sign.dates;
  document.getElementById("signQualities").textContent = sign.qualities;
  renderTags("signStrengths", sign.strengths);

  document.querySelectorAll(".sign-card").forEach(card => {
    card.classList.toggle("active", card.dataset.sign === sign.name);
  });
}

SUN_SIGNS.forEach(sign => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sign-card";
  btn.dataset.sign = sign.name;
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

  // Sync Sun Sign automatically
  const signName = getSunSign(month, day);
  showSignDetail(signName);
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

  const [, mMonth, mDay] = maleDob.split("-").map(Number);
  const [, fMonth, fDay] = femaleDob.split("-").map(Number);

  const mMulank = calculateMulank(mDay).mulank;
  const fMulank = calculateMulank(fDay).mulank;
  const mSign = SUN_SIGNS.find(s => s.name === getSunSign(mMonth, mDay));
  const fSign = SUN_SIGNS.find(s => s.name === getSunSign(fMonth, fDay));

  const elementScore = getElementScore(mSign.element, fSign.element);
  const mulankDiff = Math.abs(mMulank - fMulank);
  const mulankBonus = mulankDiff === 0 ? 6 : (mulankDiff === 2 || mulankDiff === 4 ? 5 : mulankDiff === 1 ? -4 : 2);
  const finalScore = Math.max(52, Math.min(98, elementScore + mulankBonus));

  const offset = circumference - (finalScore / 100) * circumference;
  circle.style.strokeDashoffset = offset;

  document.getElementById("compatScore").textContent = `${finalScore}%`;
  document.getElementById("compatTitle").textContent = `${maleName} & ${femaleName}`;
  document.getElementById("compatBreakdown").textContent =
    `${mSign.name} (${mSign.element}, Mulank ${mMulank})  ×  ${fSign.name} (${fSign.element}, Mulank ${fMulank})`;

  let summary = "";
  if (finalScore >= 85) {
    summary = "A magnetic celestial match! Your elements naturally uplift each other, and your Mulank energies flow in strong mutual understanding.";
  } else if (finalScore >= 70) {
    summary = "A balanced and promising bond. With open communication, your contrasting traits will complement and help both of you grow.";
  } else {
    summary = "A dynamic pairing of opposites. You bring very different perspectives to the table—patience and curiosity turn friction into strength.";
  }
  document.getElementById("compatSummary").textContent = summary;
  document.getElementById("compatResult").classList.remove("hidden");
});