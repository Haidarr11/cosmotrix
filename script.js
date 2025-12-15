/* script.js
   - custom starfield + neon particles
   - accordion control
*/

const canvas = document.getElementById('cosmic-bg');
const ctx = canvas.getContext('2d');

let W = canvas.width = window.innerWidth;
let H = canvas.height = window.innerHeight;

function rand(min, max) { return Math.random() * (max - min) + min; }

/* stars: subtle twinkle */
let stars = [];
function createStars() {
  stars = [];
  const count = Math.max(120, Math.floor((W * H) / 6000));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.2,
      alpha: Math.random(),
      dir: Math.random() > 0.5 ? 1 : -1,
      speed: rand(0.0006, 0.004)
    });
  }
}

/* neon particles: bright, flashy */
let particles = [];
const neonColors = ['#00ffe7', '#ff00ff', '#00e6ff'];
function createParticles() {
  particles = [];
  const count = Math.max(60, Math.floor((W * H) / 18000));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: rand(-0.6, 0.6),
      vy: rand(-0.6, 0.6),
      size: rand(1, 3.2),
      color: neonColors[Math.floor(Math.random() * neonColors.length)]
    });
  }
}

/* draw frame */
function drawFrame() {
  // background gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#01061a');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // stars
  for (const s of stars) {
    ctx.beginPath();
    ctx.globalAlpha = Math.max(0.15, Math.min(1, s.alpha));
    ctx.fillStyle = '#ffffff';
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    s.alpha += s.speed * s.dir * (Math.random() * 1.2);
    if (s.alpha > 1) { s.dir = -1; s.alpha = 1 - Math.random() * 0.1; }
    if (s.alpha < 0.15) { s.dir = 1; s.alpha = 0.15 + Math.random() * 0.2; }
  }
  ctx.globalAlpha = 1;

  // particles with glow
  for (const p of particles) {
    ctx.beginPath();
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 16;
    ctx.shadowColor = p.color;
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    p.x += p.vx;
    p.y += p.vy;

    // bounce edges gently
    if (p.x < -10) p.x = W + 10;
    if (p.x > W + 10) p.x = -10;
    if (p.y < -10) p.y = H + 10;
    if (p.y > H + 10) p.y = -10;
  }

  // connect close particles with faint lines
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i], b = particles[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d < 120) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0,255,231,${0.12 * (1 - d / 120)})`;
        ctx.lineWidth = 0.9;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(drawFrame);
}

/* interaction: mouse adds particles */
let mouse = { x: -1000, y: -1000 };
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (Math.random() < 0.4) {
    particles.push({
      x: mouse.x + rand(-6, 6),
      y: mouse.y + rand(-6, 6),
      vx: rand(-1.2, 1.2),
      vy: rand(-1.2, 1.2),
      size: rand(1, 3),
      color: neonColors[Math.floor(Math.random() * neonColors.length)]
    });
    // control length
    if (particles.length > Math.max(120, Math.floor((W * H) / 12000))) particles.shift();
  }
});

/* resize */
function onResize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  createStars();
  createParticles();
}
window.addEventListener('resize', onResize);

/* accordion + year */
document.addEventListener('DOMContentLoaded', () => {
  // init visuals
  createStars();
  createParticles();
  drawFrame();

  // accordion
  const accs = document.querySelectorAll('.accordion');
  accs.forEach(acc => {
    const header = acc.querySelector('.accordion-header');
    const content = acc.querySelector('.accordion-content');
    // ensure collapsed
    content.style.maxHeight = null;
    header.addEventListener('click', () => {
      acc.classList.toggle('open');
      if (acc.classList.contains('open')) {
        content.style.maxHeight = content.scrollHeight + 'px';
      } else {
        content.style.maxHeight = null;
      }
    });
  });

  // year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
});
