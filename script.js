/* ═══════════════════════════════════════
   FLOATING HEARTS CANVAS
═══════════════════════════════════════ */
(function () {
  const canvas = document.getElementById('hearts-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, hearts = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['#e8607a','#f4a7b9','#d8b4fe','#c084a4','#fdf0f8'];

  function randomHeart() {
    return {
      x: Math.random() * W,
      y: H + 20,
      size: 8 + Math.random() * 14,
      speed: 0.5 + Math.random() * 1.2,
      drift: (Math.random() - 0.5) * 0.6,
      opacity: 0.15 + Math.random() * 0.35,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.02
    };
  }

  // seed initial hearts
  for (let i = 0; i < 18; i++) {
    const h = randomHeart();
    h.y = Math.random() * H;
    hearts.push(h);
  }

  function drawHeart(x, y, size, color, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle   = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x, y - size * 0.3, x - size * 0.5, y - size * 0.8, x - size * 0.5, y - size * 0.5);
    ctx.bezierCurveTo(x - size * 0.5, y - size * 1.0, x, y - size * 1.0, x, y - size * 0.7);
    ctx.bezierCurveTo(x, y - size * 1.0, x + size * 0.5, y - size * 1.0, x + size * 0.5, y - size * 0.5);
    ctx.bezierCurveTo(x + size * 0.5, y - size * 0.8, x, y - size * 0.3, x, y);
    ctx.fill();
    ctx.restore();
  }

  let lastSpawn = 0;

  function tick(ts) {
    ctx.clearRect(0, 0, W, H);

    if (ts - lastSpawn > 800) {
      hearts.push(randomHeart());
      lastSpawn = ts;
    }

    hearts = hearts.filter(h => h.y > -30);

    for (const h of hearts) {
      h.y       -= h.speed;
      h.wobble  += h.wobbleSpeed;
      h.x       += h.drift + Math.sin(h.wobble) * 0.4;
      drawHeart(h.x, h.y, h.size, h.color, h.opacity);
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* ═══════════════════════════════════════
   COUNTDOWN TIMER
═══════════════════════════════════════ */
(function () {
  const numEl    = document.getElementById('count-num');
  const ringFill = document.querySelector('.ring-fill');
  const fullDash = 565;
  let count = 4;

  function update() {
    numEl.textContent = count;
    const pct = count / 4;
    ringFill.style.strokeDashoffset = fullDash * (1 - pct);
  }
  update();

  const interval = setInterval(() => {
    count--;
    if (count < 0) {
      clearInterval(interval);
      return;
    }
    update();
    if (count === 0) {
      setTimeout(() => {
        numEl.innerHTML = '💕';
        ringFill.style.stroke = '#e8607a';
      }, 300);
    }
  }, 1000);
})();

/* ═══════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════ */
(function () {
  const revealEls = document.querySelectorAll('.reveal');
  const observer  = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => observer.observe(el));
})();

/* ═══════════════════════════════════════
   MUSIC PLAYER
═══════════════════════════════════════ */
(function () {
  const audio     = document.getElementById('audio-player');
  const btnPlay   = document.getElementById('btn-play');
  const fill      = document.getElementById('progress-fill');
  const bar       = document.getElementById('progress-bar');
  const tCurrent  = document.getElementById('time-current');
  const tTotal    = document.getElementById('time-total');

  function fmt(s) {
    const m   = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  audio.addEventListener('loadedmetadata', () => {
    tTotal.textContent = fmt(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    fill.style.width = pct + '%';
    tCurrent.textContent = fmt(audio.currentTime);
  });

  btnPlay.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => {
        btnPlay.innerHTML = '⏸';
      }).catch(() => {
        // No file loaded — show placeholder feedback
        btnPlay.innerHTML = '♪';
        setTimeout(() => btnPlay.innerHTML = '▶', 1000);
      });
    } else {
      audio.pause();
      btnPlay.innerHTML = '▶';
    }
  });

  audio.addEventListener('ended', () => {
    btnPlay.innerHTML = '▶';
    fill.style.width  = '0%';
    tCurrent.textContent = '0:00';
  });

  // Seek on bar click
  bar.addEventListener('click', (e) => {
    if (!audio.duration) return;
    const rect = bar.getBoundingClientRect();
    const pct  = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  });

  // Skip buttons
  document.getElementById('btn-prev').addEventListener('click', () => {
    audio.currentTime = 0;
  });
  document.getElementById('btn-next').addEventListener('click', () => {
    if (audio.duration) audio.currentTime = audio.duration;
  });
})();

/* ═══════════════════════════════════════
   MINI QUIZ
═══════════════════════════════════════ */
const quizResponses = {
  q1: "That's all that matters 💕",
  q2: "Hmm...I think you meant Forever 😉❤️"
};

function answerQuiz(btn, questionId) {
  const card    = document.getElementById(questionId);
  const buttons = card.querySelectorAll('.quiz-btn');
  const result  = document.getElementById(questionId + '-result');

  // Disable all buttons for this question
  buttons.forEach(b => {
    b.disabled = true;
    b.classList.remove('selected');
  });
  

  // Mark chosen button
  btn.classList.add('selected');

  // Show result message
  result.textContent = quizResponses[questionId];
  result.classList.add('visible');

  // Trigger love burst
  triggerLoveBurst();
}

function triggerLoveBurst() {
  const burst  = document.getElementById('love-burst');
  const emojis = ['💕', '💗', '💖', '💖', '💞', '🌸', '✨'];
  const count  = 10;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.classList.add('burst-heart');
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];

    const startX = Math.random() * window.innerWidth;
    const startY = Math.random() * window.innerHeight;

    const tx  = (Math.random() - 0.5) * 200 + 'px';
    const ty  = -(Math.random() * 200 + 80) + 'px';
    const tx2 = (Math.random() - 0.5) * 300 + 'px';
    const ty2 = -(Math.random() * 350 + 150) + 'px';

    el.style.left   = startX + 'px';
    el.style.top    = startY + 'px';
    el.style.fontSize = (1.2 + Math.random() * 1.5) + 'rem';
    el.style.setProperty('--tx', tx);
    el.style.setProperty('--ty', ty);
    el.style.setProperty('--tx2', tx2);
    el.style.setProperty('--ty2', ty2);
    

    burst.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }
}
