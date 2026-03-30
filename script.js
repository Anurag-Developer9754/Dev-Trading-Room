/* ============================
   DEV TRADING ROOM — script.js
============================ */

// ── NAV SCROLL ──────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// ── HAMBURGER (mobile) ──────────────────────────────────
document.getElementById('hamburger').addEventListener('click', () => {
  document.querySelector('.nav-links')?.classList.toggle('open');
});

// ── TICKER ──────────────────────────────────────────────
const tickerData = [
  { sym: 'NIFTY 50', val: '24,832', chg: '+1.24%', up: true },
  { sym: 'SENSEX',   val: '82,145', chg: '+0.87%', up: true },
  { sym: 'USD/INR',  val: '83.42',  chg: '+0.12%', up: true },
  { sym: 'GOLD',     val: '73,240', chg: '-0.32%', up: false },
  { sym: 'RELIANCE', val: '2,941',  chg: '+1.55%', up: true },
  { sym: 'TCS',      val: '3,875',  chg: '-0.44%', up: false },
  { sym: 'EUR/USD',  val: '1.0842', chg: '+0.21%', up: true },
  { sym: 'BTC/USD',  val: '67,850', chg: '+2.14%', up: true },
  { sym: 'HDFC BANK',val: '1,612',  chg: '+0.91%', up: true },
  { sym: 'INFOSYS',  val: '1,498',  chg: '-0.67%', up: false },
];

function buildTicker() {
  const inner = document.getElementById('tickerInner');
  const items = [...tickerData, ...tickerData]; // duplicate for seamless loop
  items.forEach(item => {
    const span = document.createElement('span');
    span.style.cssText = `display:inline-flex;align-items:center;gap:0.5rem;font-family:'Space Mono',monospace;font-size:0.68rem;letter-spacing:0.1em;`;
    span.innerHTML = `
      <span style="color:#7a8396;">${item.sym}</span>
      <span style="color:#e8eaf0;">${item.val}</span>
      <span style="color:${item.up ? '#00d68f' : '#ff4757'};">${item.chg}</span>
      <span style="color:rgba(200,169,110,0.3);margin:0 0.5rem;">|</span>
    `;
    inner.appendChild(span);
  });
}
buildTicker();

// ── COUNTER ANIMATION ───────────────────────────────────
function animateCounter(el, target, duration = 2000) {
  const start = performance.now();
  const isFloat = String(target).includes('.');
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(ease * target);
    el.textContent = current.toLocaleString('en-IN');
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      if (!isNaN(target)) animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

// ── SCROLL REVEAL ───────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${i * 0.08}s`;
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

function addReveal(selector) {
  document.querySelectorAll(selector).forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

addReveal('.service-card');
addReveal('.test-card');
addReveal('.result-card');
addReveal('.market-card');
addReveal('.about-list li');
addReveal('.r-stat');

// ── LIVE CHART (Chart.js) ────────────────────────────────
function generateChartData(points = 60) {
  const data = [];
  let val = 24500 + Math.random() * 300;
  for (let i = 0; i < points; i++) {
    val += (Math.random() - 0.46) * 80;
    val = Math.max(24200, Math.min(25100, val));
    data.push(parseFloat(val.toFixed(2)));
  }
  return data;
}

function generateLabels(count) {
  const labels = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const t = new Date(now - i * 5 * 60000);
    labels.push(`${t.getHours().toString().padStart(2,'0')}:${t.getMinutes().toString().padStart(2,'0')}`);
  }
  return labels;
}

const chartData = generateChartData(60);
const chartLabels = generateLabels(60);

const ctx = document.getElementById('liveChart').getContext('2d');

const gradient = ctx.createLinearGradient(0, 0, 0, 280);
gradient.addColorStop(0, 'rgba(200, 169, 110, 0.25)');
gradient.addColorStop(1, 'rgba(200, 169, 110, 0)');

const liveChart = new Chart(ctx, {
  type: 'line',
  data: {
    labels: chartLabels,
    datasets: [{
      data: chartData,
      borderColor: '#c8a96e',
      borderWidth: 1.5,
      backgroundColor: gradient,
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 4,
      pointHoverBackgroundColor: '#c8a96e',
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 800 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(13,16,23,0.95)',
        borderColor: 'rgba(200,169,110,0.3)',
        borderWidth: 1,
        titleColor: '#7a8396',
        bodyColor: '#e8eaf0',
        titleFont: { family: 'Space Mono', size: 10 },
        bodyFont: { family: 'Bebas Neue', size: 16 },
        padding: 12,
        callbacks: {
          title: items => items[0].label,
          label: item => ` ${item.raw.toLocaleString('en-IN')}`
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.03)', drawTicks: false },
        ticks: {
          color: '#7a8396',
          font: { family: 'Space Mono', size: 9 },
          maxTicksLimit: 10,
          maxRotation: 0,
        },
        border: { color: 'rgba(200,169,110,0.1)' }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.03)', drawTicks: false },
        ticks: {
          color: '#7a8396',
          font: { family: 'Space Mono', size: 9 },
          callback: val => val.toLocaleString('en-IN'),
        },
        border: { color: 'rgba(200,169,110,0.1)' },
        position: 'right',
      }
    }
  }
});

// ── LIVE DATA UPDATE ─────────────────────────────────────
function updateLiveData() {
  const lastVal = chartData[chartData.length - 1];
  const newVal = parseFloat((lastVal + (Math.random() - 0.46) * 60).toFixed(2));
  chartData.shift();
  chartData.push(newVal);

  const now = new Date();
  const timeLabel = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
  chartLabels.shift();
  chartLabels.push(timeLabel);

  liveChart.data.labels = chartLabels;
  liveChart.data.datasets[0].data = chartData;
  liveChart.update('none');

  // Update displayed value
  document.getElementById('niftyVal').textContent = newVal.toLocaleString('en-IN');
  const base = 24500;
  const changePct = (((newVal - base) / base) * 100).toFixed(2);
  const chgEl = document.getElementById('niftyChg');
  chgEl.textContent = `${changePct > 0 ? '+' : ''}${changePct}%`;
  chgEl.className = 'co-change ' + (changePct >= 0 ? 'positive' : 'negative');

  // Fluctuate market cards
  fluctuateCard('usdinr',  83.42,  0.05, false);
  fluctuateCard('sensex',  82145,  120,  true);
  fluctuateCard('gold',    73240,  80,   true);
  fluctuateCard('btc',     67850,  400,  true);
}

function fluctuateCard(id, base, range, isInt) {
  const el = document.getElementById(id);
  if (!el) return;
  const delta = (Math.random() - 0.48) * range;
  const newVal = base + delta;
  el.textContent = isInt
    ? Math.round(newVal).toLocaleString('en-IN')
    : newVal.toFixed(2);
}

setInterval(updateLiveData, 3000);

// ── SMOOTH SCROLL ────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});