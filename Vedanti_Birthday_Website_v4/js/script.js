// ======================================================
// Vedanti Birthday Surprise (English v3) - Music Box Audio
// ======================================================

const screens = document.querySelectorAll('.screen');
const bgMusic = document.getElementById('bg-music');
const voiceGreeting = document.getElementById('voice-greeting');
const musicToggleBtn = document.getElementById('music-toggle-btn');
const musicIcon = document.getElementById('music-icon');
const musicLabel = document.getElementById('music-label');
const muteBtn = document.getElementById('mute-btn');
const muteIcon = document.getElementById('mute-icon');

let isPlaying = false;
let isMuted = false;
let audioCtx = null;
let synthTimer = null;
let usingSynthFallback = false;
let selectedRating = '';

// --- Missing Image Fallback ---
function handleImageFallback(img, fileName) {
  img.classList.add('hidden');
  const fallback = img.nextElementSibling;
  if (fallback) {
    fallback.classList.remove('hidden');
  }
}

// --- Screen Navigation ---
function showScreen(stepIndex) {
  screens.forEach((s) => s.classList.remove('active'));
  const target = document.getElementById(`screen-${stepIndex}`);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  localStorage.setItem('vedanti_last_step', String(stepIndex));
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const goto = btn.getAttribute('data-goto');
    showScreen(goto);
  });
});

// --- Upgraded Birthday Song: Soft Music-Box Chime Arrangement (G Major) ---
const MUSIC_BOX_NOTES = [
  // Melody + soft harmony intervals (freq, harmonyFreq, duration)
  [392.00, 196.00, 0.30], [392.00, 0, 0.18], [440.00, 220.00, 0.48], [392.00, 196.00, 0.48], [523.25, 261.63, 0.48], [493.88, 246.94, 0.90],
  [392.00, 196.00, 0.30], [392.00, 0, 0.18], [440.00, 220.00, 0.48], [392.00, 196.00, 0.48], [587.33, 293.66, 0.48], [523.25, 261.63, 0.90],
  [392.00, 196.00, 0.30], [392.00, 0, 0.18], [783.99, 392.00, 0.48], [659.25, 329.63, 0.48], [523.25, 261.63, 0.48], [493.88, 246.94, 0.48], [440.00, 220.00, 0.80],
  [698.46, 349.23, 0.30], [698.46, 0, 0.18], [659.25, 329.63, 0.48], [523.25, 261.63, 0.48], [587.33, 293.66, 0.48], [523.25, 261.63, 1.10]
];

function ensureAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playMusicBoxChime(freq, startTime, duration, volume) {
  const osc = audioCtx.createOscillator();
  const overtone = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, startTime);

  const overGain = audioCtx.createGain();
  overGain.gain.setValueAtTime(0.18, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.25);

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(startTime);
  overtone.start(startTime);
  osc.stop(startTime + duration + 0.3);
  overtone.stop(startTime + duration + 0.3);
}

function playBirthdayMusicBox() {
  if (isMuted) return;
  ensureAudioCtx();
  let time = audioCtx.currentTime + 0.05;
  MUSIC_BOX_NOTES.forEach(([melodyFreq, harmonyFreq, dur]) => {
    playMusicBoxChime(melodyFreq, time, dur, 0.14);
    if (harmonyFreq > 0) {
      playMusicBoxChime(harmonyFreq, time, dur * 1.1, 0.05);
    }
    time += dur + 0.05;
  });
}

function startBackgroundMusic() {
  bgMusic.volume = 0.35;
  voiceGreeting.volume = 0.75;

  bgMusic.play()
    .then(() => {
      usingSynthFallback = false;
      isPlaying = true;
      updateAudioUI();
      voiceGreeting.play().catch(() => {});
    })
    .catch(() => {
      usingSynthFallback = true;
      isPlaying = true;
      updateAudioUI();
      playBirthdayMusicBox();
      if (!synthTimer) {
        synthTimer = setInterval(() => {
          if (isPlaying && !isMuted && usingSynthFallback) {
            playBirthdayMusicBox();
          }
        }, 14500);
      }
    });
}

function toggleMusic() {
  if (isPlaying) {
    bgMusic.pause();
    voiceGreeting.pause();
    isPlaying = false;
  } else {
    startBackgroundMusic();
  }
  updateAudioUI();
}

function toggleMute() {
  isMuted = !isMuted;
  bgMusic.muted = isMuted;
  voiceGreeting.muted = isMuted;
  muteIcon.textContent = isMuted ? '🔇' : '🔊';
}

function updateAudioUI() {
  musicIcon.textContent = isPlaying ? '⏸️' : '🎵';
  musicLabel.textContent = isPlaying ? 'Pause' : 'Play Music';
}

musicToggleBtn.addEventListener('click', toggleMusic);
muteBtn.addEventListener('click', toggleMute);

// --- Opening Button ---
document.getElementById('start-btn').addEventListener('click', () => {
  startBackgroundMusic();
  launchConfettiBurst(120);
  launchFirework();
  setTimeout(() => showScreen(1), 500);
});

// --- Surprise 3: Local Memory Form ---
const memoryForm = document.getElementById('memory-form');
memoryForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const when = document.getElementById('mem-when').value.trim();
  const where = document.getElementById('mem-where').value.trim();
  const note = document.getElementById('mem-note').value.trim();

  localStorage.setItem('vedanti_first_meeting', JSON.stringify({ when, where, note }));

  const msgBox = document.getElementById('memory-saved-msg');
  msgBox.textContent = 'Your memory has been saved locally! Some moments are truly unforgettable... thank you, Vedanti! ❤️';
  msgBox.classList.remove('hidden');
  launchConfettiBurst(60);
});

// --- Surprise 4: YES / NO Buttons ---
document.getElementById('no-final-btn').addEventListener('click', () => {
  const noBox = document.getElementById('no-msg-box');
  noBox.textContent = 'Oh come on, it is a really special surprise... think about it one more time! 😜';
  noBox.classList.remove('hidden');
});

document.getElementById('yes-final-btn').addEventListener('click', () => {
  launchConfettiBurst(160);
  launchFirework();
  setTimeout(launchFirework, 400);
  setTimeout(launchFirework, 800);
  playBirthdayMusicBox();
  setTimeout(() => showScreen(5), 550);
});

// --- Final Screen: Rating & Feedback Form ---
document.querySelectorAll('.rating-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.rating-btn').forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedRating = btn.getAttribute('data-rating');
  });
});

const feedbackForm = document.getElementById('feedback-form');
feedbackForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = document.getElementById('feedback-text').value.trim();
  const payload = { rating: selectedRating || 'Loved it!', text, savedAt: new Date().toISOString() };
  localStorage.setItem('vedanti_surprise_feedback', JSON.stringify(payload));

  const box = document.getElementById('feedback-saved-msg');
  box.textContent = `Thank you for your feedback (${payload.rating}), Vedanti! And once again, sorry for the belated wishes! ❤️`;
  box.classList.remove('hidden');
  launchConfettiBurst(90);
});

// --- Final Screen Interactions ---
document.getElementById('replay-celebration-btn').addEventListener('click', () => {
  launchConfettiBurst(160);
  launchFirework();
  setTimeout(launchFirework, 350);
});

document.getElementById('play-hbd-btn').addEventListener('click', () => {
  playBirthdayMusicBox();
});

const cakeEmoji = document.getElementById('cake-emoji');
cakeEmoji.addEventListener('click', () => {
  cakeEmoji.textContent = '🍰';
  document.getElementById('cake-hint').textContent = 'May all your wishes come true, Vedanti! Happy Birthday! 🎉✨';
  launchConfettiBurst(140);
  launchFirework();
});

// --- Floating Hearts ---
const heartsContainer = document.getElementById('floating-hearts');
const heartSymbols = ['❤️', '💖', '🌸', '✨', '💕'];
setInterval(() => {
  const el = document.createElement('span');
  el.className = 'heart-particle';
  el.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
  el.style.left = Math.random() * 100 + 'vw';
  el.style.animationDuration = (6 + Math.random() * 5) + 's';
  el.style.fontSize = (14 + Math.random() * 14) + 'px';
  heartsContainer.appendChild(el);
  setTimeout(() => el.remove(), 11500);
}, 700);

// --- Canvas Confetti & Fireworks ---
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const colors = ['#d64c7f', '#ff85a2', '#f7b267', '#c98c70', '#ffd166', '#ffffff'];

function launchConfettiBurst(count = 80) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 140,
      y: window.innerHeight * 0.42,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.9) * 14,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      gravity: 0.25,
      decay: 0.012 + Math.random() * 0.01
    });
  }
}

function launchFirework() {
  const cx = 80 + Math.random() * (window.innerWidth - 160);
  const cy = 80 + Math.random() * (window.innerHeight * 0.42);
  for (let i = 0; i < 65; i++) {
    const angle = (Math.PI * 2 * i) / 65;
    const speed = 2 + Math.random() * 6;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      gravity: 0.08,
      decay: 0.016
    });
  }
}

function animateFX() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.alpha > 0.02);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.alpha -= p.decay;
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animateFX);
}
animateFX();

// Restore saved memory & feedback if present
const savedMem = localStorage.getItem('vedanti_first_meeting');
if (savedMem) {
  try {
    const data = JSON.parse(savedMem);
    if (data.when) document.getElementById('mem-when').value = data.when;
    if (data.where) document.getElementById('mem-where').value = data.where;
    if (data.note) document.getElementById('mem-note').value = data.note;
  } catch (e) {}
}

const savedFeedback = localStorage.getItem('vedanti_surprise_feedback');
if (savedFeedback) {
  try {
    const fb = JSON.parse(savedFeedback);
    if (fb.text) document.getElementById('feedback-text').value = fb.text;
  } catch (e) {}
}
