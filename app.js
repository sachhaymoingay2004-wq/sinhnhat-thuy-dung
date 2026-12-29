(() => {
  'use strict';

  const cfg = window.BIRTHDAY_CONFIG;
  const events = window.BIRTHDAY_EVENTS || [];
  const allPhotos = window.BIRTHDAY_PHOTOS || [];

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  let observer = null;

  // Map photo id -> photo & parent event
  const photoById = new Map();
  const eventByPhotoId = new Map();
  events.forEach(ev => {
    ev.photos.forEach(p => {
      photoById.set(p.id, p);
      eventByPhotoId.set(p.id, ev);
    });
  });

  /* ============================================
     Ambient Floating Petals & Hearts
     ============================================ */
  const petalsCanvas = $('#petalsCanvas');
  const pCtx = petalsCanvas.getContext('2d');
  let petals = [];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [petalsCanvas, $('#confettiCanvas')].forEach(c => {
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }
  resizeCanvases();
  window.addEventListener('resize', resizeCanvases);

  function initPetals() {
    const count = window.innerWidth < 640 ? 16 : 26;
    petals = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 4 + Math.random() * 5,
      vy: 0.35 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.015,
      alpha: 0.25 + Math.random() * 0.35,
      isHeart: Math.random() < 0.38,
      color: ['#f7b6c8', '#f29eb6', '#fde2ea', '#f6d5c1'][Math.floor(Math.random() * 4)],
    }));
  }

  function drawHeart(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.5, -size * 1.1, 0, -size * 0.4);
    ctx.bezierCurveTo(size * 0.5, -size * 1.1, size, -size * 0.4, 0, size * 0.3);
    ctx.fill();
  }

  function animatePetals() {
    pCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of petals) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.y * 0.012) * 0.35;
      p.rot += p.vrot;
      if (p.y > window.innerHeight + 20) {
        p.y = -20;
        p.x = Math.random() * window.innerWidth;
      }
      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.globalAlpha = p.alpha;
      pCtx.fillStyle = p.color;
      if (p.isHeart) {
        drawHeart(pCtx, p.r * 1.15);
      } else {
        pCtx.beginPath();
        pCtx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        pCtx.fill();
      }
      pCtx.restore();
    }
    requestAnimationFrame(animatePetals);
  }
  initPetals();
  animatePetals();

  /* ============================================
     Confetti Burst Engine
     ============================================ */
  const confettiCanvas = $('#confettiCanvas');
  const cCtx = confettiCanvas.getContext('2d');
  let confetti = [];
  let confettiRaf = null;

  function launchConfetti(count = 110) {
    const colors = ['#f28aa8', '#f9c2d1', '#ffd6e2', '#f3c19d', '#fff0e6', '#d96487', '#ffe299'];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const speed = 5 + Math.random() * 9;
      confetti.push({
        x: window.innerWidth * (0.35 + Math.random() * 0.3),
        y: window.innerHeight * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        gravity: 0.16 + Math.random() * 0.08,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        heart: Math.random() < 0.28,
      });
    }
    if (!confettiRaf) runConfetti();
  }

  function runConfetti() {
    cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confetti = confetti.filter(c => c.life > 0.02 && c.y < window.innerHeight + 30);
    for (const c of confetti) {
      c.vy += c.gravity;
      c.x += c.vx;
      c.y += c.vy;
      c.vx *= 0.99;
      c.rot += c.vrot;
      c.life -= 0.008;
      cCtx.save();
      cCtx.translate(c.x, c.y);
      cCtx.rotate(c.rot);
      cCtx.globalAlpha = Math.max(0, c.life);
      cCtx.fillStyle = c.color;
      if (c.heart) {
        drawHeart(cCtx, c.w * 0.7);
      } else {
        cCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      }
      cCtx.restore();
    }
    if (confetti.length > 0) {
      confettiRaf = requestAnimationFrame(runConfetti);
    } else {
      confettiRaf = null;
      cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ============================================
     Apply Config Texts
     ============================================ */
  $('#gateTitle').textContent = cfg.heroTitle;
  $('#gateHint').textContent = cfg.passcodeHint;
  $('#heroTitleMain').textContent = cfg.heroTitle;
  $('#heroRecipient').textContent = cfg.recipientName;
  $('#heroSubtitle').textContent = cfg.heroSubtitle;
  $('#statPhotos').textContent = allPhotos.length;
  $('#statEvents').textContent = events.filter(e => e.date).length;
  $('#galleryCounter').textContent = `Hiển thị ${allPhotos.length} ảnh`;

  $('#letterTitle').textContent = cfg.letterTitle;
  $('#letterSigLabel').textContent = cfg.letterSignature;
  $('#letterSender').textContent = cfg.senderName;
  const letterBody = $('#letterBody');
  cfg.letterParagraphs.forEach(text => {
    const p = document.createElement('p');
    p.textContent = text;
    letterBody.appendChild(p);
  });

  /* ============================================
     Minimal Story Chapter Indicator & Progress Bar
     ============================================ */
  const storyChapterLabel = $('#storyChapterLabel');
  const storyProgressFill = $('#storyProgressFill');
  const STORY_CHAPTERS = [
    { id: 'hero', label: 'Chương 1 · Điều ước tuổi mới' },
    { id: 'cake-section', label: 'Chương 1 · Thổi nến sinh nhật' },
    { id: 'timeline', label: 'Chương 2 · Một năm cùng nhau' },
    { id: 'gallery', label: 'Chương 3 · 54 khoảnh khắc giữ lại' },
    { id: 'gifts', label: 'Chương 4 · Vài món quà nhỏ' },
    { id: 'quiz', label: 'Chương 4 · Đố em nhớ ngày nào' },
    { id: 'surprises', label: 'Chương 5 · 10 điều anh muốn nói' },
    { id: 'letter', label: 'Chương 6 · Bức thư cuối cùng' },
  ];

  function updateStoryProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(100, (window.scrollY / maxScroll) * 100));
    if (storyProgressFill) storyProgressFill.style.width = `${pct.toFixed(1)}%`;

    if (storyChapterLabel) {
      let current = STORY_CHAPTERS[0].label;
      for (const ch of STORY_CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          current = ch.label;
        }
      }
      storyChapterLabel.textContent = current;
    }
  }
  window.addEventListener('scroll', updateStoryProgress, { passive: true });
  window.addEventListener('resize', updateStoryProgress, { passive: true });
  updateStoryProgress();

  /* ============================================
     Surprise Passcode Gate
     ============================================ */
  const gateOverlay = $('#gateOverlay');
  const pinInputs = $$('#pinInputs input');
  const gateError = $('#gateError');

  /* ============================================
     Romantic Love Music Box (Web Audio API)
     Zero external MP3 links — works everywhere!
     ============================================ */
  const ivMusicBtn = $('#ivMusicBtn');
  const musicNavBtn = $('#musicNavBtn');
  let audioCtx = null;
  let musicGain = null;
  let musicTimer = null;
  let musicPlaying = false;
  let noteStep = 0;

  // Tender F-major romantic chord + music-box melody loop (freq in Hz)
  const LOVE_LOOP = [
    // Bar 1: Fmaj7
    [174.61, 261.63, 329.63, 440.00], 523.25, 440.00, 392.00,
    // Bar 2: Dm7
    [146.83, 220.00, 261.63, 349.23], 440.00, 392.00, 349.23,
    // Bar 3: Bbmaj7
    [116.54, 233.08, 293.66, 349.23], 440.00, 523.25, 587.33,
    // Bar 4: Csus4 -> C
    [130.81, 261.63, 349.23, 392.00], 523.25, 440.00, 392.00,
    // Bar 5: Fmaj7 variation
    [174.61, 261.63, 329.63, 523.25], 659.25, 587.33, 523.25,
    // Bar 6: Am7
    [110.00, 220.00, 261.63, 392.00], 523.25, 440.00, 329.63,
    // Bar 7: Bbmaj7 -> C
    [116.54, 233.08, 293.66, 440.00], 440.00, 392.00, 349.23,
    // Bar 8: F resolution
    [174.61, 220.00, 261.63, 349.23], 523.25, 440.00, 349.23,
  ];

  function playTone(freq, when, dur, peak = 0.08, type = 'sine') {
    if (!audioCtx || !musicGain) return;
    const osc = audioCtx.createOscillator();
    const env = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(peak, when + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(env);
    env.connect(musicGain);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function stepLoveMelody() {
    if (!musicPlaying || !audioCtx) return;
    const now = audioCtx.currentTime;
    const item = LOVE_LOOP[noteStep % LOVE_LOOP.length];
    if (Array.isArray(item)) {
      item.forEach((f, i) => {
        playTone(f, now + i * 0.06, 2.2, i === 0 ? 0.045 : 0.032, i === 0 ? 'triangle' : 'sine');
      });
    } else {
      playTone(item, now, 1.35, 0.06, 'sine');
      playTone(item * 2, now + 0.01, 0.85, 0.018, 'sine'); // soft music-box sparkle
    }
    noteStep++;
  }

  function updateMusicButtons() {
    if (ivMusicBtn) {
      ivMusicBtn.textContent = musicPlaying ? '🎵 Nhạc: Bật' : '🔇 Nhạc: Tắt';
      ivMusicBtn.classList.toggle('muted', !musicPlaying);
    }
    if (musicNavBtn) {
      musicNavBtn.textContent = musicPlaying ? '🎵 Nhạc: Bật' : '🔇 Nhạc: Tắt';
      musicNavBtn.classList.toggle('playing', musicPlaying);
    }
  }

  function startLoveMusic() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        musicGain = audioCtx.createGain();
        musicGain.gain.value = 0.72;
        musicGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (musicPlaying) return;
      musicPlaying = true;
      stepLoveMelody();
      musicTimer = setInterval(stepLoveMelody, 580);
      updateMusicButtons();
    } catch {
      // Ignore if browser blocks audio
    }
  }

  function stopLoveMusic() {
    musicPlaying = false;
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    updateMusicButtons();
  }

  function toggleLoveMusic() {
    if (musicPlaying) stopLoveMusic();
    else startLoveMusic();
  }

  if (ivMusicBtn) ivMusicBtn.addEventListener('click', toggleLoveMusic);
  if (musicNavBtn) musicNavBtn.addEventListener('click', toggleLoveMusic);

  /* ============================================
     Gentle Sound Effects (Web Audio API)
     ============================================ */
  function playSfx(kind) {
    if (!musicPlaying || !audioCtx || audioCtx.state !== 'running') return;
    const t = audioCtx.currentTime;
    try {
      if (kind === 'unlock') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, t + i * 0.09, 1.0, 0.055, 'sine'));
      } else if (kind === 'sparkle') {
        [659.25, 880.0, 1046.5].forEach((f, i) => playTone(f, t + i * 0.06, 0.65, 0.045, 'sine'));
      } else if (kind === 'envelope') {
        [440.0, 523.25, 659.25, 880.0].forEach((f, i) => playTone(f, t + i * 0.1, 1.25, 0.05, 'triangle'));
      } else if (kind === 'hug') {
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((f, i) => playTone(f, t + i * 0.07, 1.1, 0.055, 'sine'));
      } else if (kind === 'correct') {
        playTone(659.25, t, 0.25, 0.05, 'sine');
        playTone(880.0, t + 0.09, 0.45, 0.055, 'sine');
      } else if (kind === 'wrong') {
        playTone(329.63, t, 0.22, 0.04, 'triangle');
        playTone(293.66, t + 0.1, 0.3, 0.035, 'triangle');
      } else if (kind === 'blow') {
        // Soft airy puff + twinkling wish chime
        const bufSize = Math.floor(audioCtx.sampleRate * 0.45);
        const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, t);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
        src.connect(filter);
        filter.connect(g);
        g.connect(audioCtx.destination);
        src.start(t);
        [783.99, 1046.5, 1318.5].forEach((f, i) => playTone(f, t + 0.28 + i * 0.08, 0.9, 0.042, 'sine'));
      }
    } catch {
      // ignore audio glitches
    }
  }

  /* ============================================
     Floating Hearts Canvas inside Intro Video
     ============================================ */
  const ivHeartsCanvas = $('#ivHeartsCanvas');
  const ivhCtx = ivHeartsCanvas ? ivHeartsCanvas.getContext('2d') : null;
  let ivHearts = [];
  let ivHeartsRaf = null;

  function resizeVideoHearts() {
    if (!ivHeartsCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ivHeartsCanvas.width = window.innerWidth * dpr;
    ivHeartsCanvas.height = window.innerHeight * dpr;
    ivhCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawnVideoHearts() {
    const count = window.innerWidth < 640 ? 22 : 38;
    const palette = ['#ffffff', '#ffe3ec', '#ffc2d6', '#ff8fb3', '#ffd6e2'];
    ivHearts = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: 6 + Math.random() * 14,
      vy: 0.55 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.45,
      sway: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.5,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));
  }
  function loopVideoHearts() {
    if (!ivhCtx || introVideo.hidden) {
      ivHeartsRaf = null;
      return;
    }
    ivhCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const h of ivHearts) {
      h.y -= h.vy;
      h.sway += 0.02;
      h.x += h.vx + Math.sin(h.sway) * 0.45;
      if (h.y < -30) {
        h.y = window.innerHeight + 24;
        h.x = Math.random() * window.innerWidth;
      }
      ivhCtx.save();
      ivhCtx.translate(h.x, h.y);
      ivhCtx.globalAlpha = h.alpha;
      ivhCtx.fillStyle = h.color;
      drawHeart(ivhCtx, h.size);
      ivhCtx.restore();
    }
    ivHeartsRaf = requestAnimationFrame(loopVideoHearts);
  }
  function startVideoHearts() {
    if (!ivHeartsCanvas) return;
    resizeVideoHearts();
    spawnVideoHearts();
    if (!ivHeartsRaf) loopVideoHearts();
  }
  function stopVideoHearts() {
    if (ivHeartsRaf) cancelAnimationFrame(ivHeartsRaf);
    ivHeartsRaf = null;
    if (ivhCtx) ivhCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', () => {
    if (!introVideo.hidden) resizeVideoHearts();
  });

  function unlockGate() {
    gateOverlay.classList.add('unlocked');
    startLoveMusic();
    playSfx('unlock');
    startIntroVideo();
  }

  document.body.style.overflow = 'hidden';

  pinInputs.forEach((input, idx) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 1);
      gateError.textContent = '';
      if (input.value && idx < pinInputs.length - 1) {
        pinInputs[idx + 1].focus();
      }
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !input.value && idx > 0) {
        pinInputs[idx - 1].focus();
      }
    });
  });

  $('#passcodeForm').addEventListener('submit', e => {
    e.preventDefault();
    const entered = pinInputs.map(i => i.value).join('');
    if (entered === cfg.passcode) {
      unlockGate();
    } else {
      gateError.textContent = 'Chưa đúng rồi, thử lại nhé (hoặc bấm "Mở quà ngay ✨")';
      $('#pinInputs').classList.remove('shake');
      void $('#pinInputs').offsetWidth;
      $('#pinInputs').classList.add('shake');
    }
  });

  $('#skipGateBtn').addEventListener('click', unlockGate);

  /* ============================================
     Fullscreen 2026 Year-in-Review Intro Video
     ============================================ */
  const introVideo = $('#introVideo');
  const ivBackdrop = $('#ivBackdrop');
  const ivLayerA = $('#ivLayerA');
  const ivLayerB = $('#ivLayerB');
  const ivIntroCard = $('#ivIntroCard');
  const ivOutroCard = $('#ivOutroCard');
  const ivBottom = $('#ivBottom');
  const ivDate = $('#ivDate');
  const ivTitle = $('#ivTitle');
  const ivLoc = $('#ivLoc');
  const ivProgressBar = $('#ivProgressBar');
  const ivStepText = $('#ivStepText');
  const ivPlayBtn = $('#ivPlayBtn');

  const filmSlides = events
    .filter(ev => ev.date && ev.photos && ev.photos.length)
    .map(ev => {
      const cover = photoById.get(ev.coverId) || ev.photos[0];
      return {
        src: cover.src,
        thumb: cover.thumb,
        dateLabel: ev.dateLabel,
        title: ev.title,
        location: ev.location || 'Kỷ niệm của hai đứa',
      };
    });

  const SLIDE_MS = 2400;
  let ivIdx = 0;
  let ivFront = 0; // 0 = A, 1 = B
  let ivPlaying = false;
  let ivTickTimer = null;
  let ivIntroTimeout = null;
  let ivElapsed = 0;

  function renderFilmSlide(idx) {
    if (!filmSlides.length) return;
    const s = filmSlides[idx];
    const incoming = ivFront === 0 ? ivLayerB : ivLayerA;
    const outgoing = ivFront === 0 ? ivLayerA : ivLayerB;
    const img = $('img', incoming);

    incoming.className = `iv-slide kb-${idx % 4}`;
    img.src = s.src;
    img.alt = `${s.dateLabel} — ${s.title}`;
    void incoming.offsetWidth; // restart Ken Burns animation
    incoming.classList.add('active');
    outgoing.classList.remove('active');
    ivFront = 1 - ivFront;

    ivBackdrop.style.backgroundImage = `url('${s.thumb}')`;
    ivDate.textContent = s.dateLabel;
    ivTitle.textContent = s.title;
    ivLoc.textContent = `📍 ${s.location}`;
    ivStepText.textContent = `${idx + 1} / ${filmSlides.length}`;
    ivProgressBar.style.width = `${((idx + 1) / filmSlides.length) * 100}%`;

    // Preload next slide smoothly
    const next = filmSlides[idx + 1];
    if (next) {
      const pre = new Image();
      pre.src = next.src;
    }
  }

  function showOutroCard() {
    stopFilmTimer();
    ivOutroCard.hidden = false;
    ivBottom.style.opacity = '0';
    ivBottom.style.pointerEvents = 'none';
    launchConfetti(120);
  }

  function stopFilmTimer() {
    if (ivTickTimer) clearInterval(ivTickTimer);
    ivTickTimer = null;
    if (ivIntroTimeout) clearTimeout(ivIntroTimeout);
    ivIntroTimeout = null;
  }

  function runFilmTick() {
    stopFilmTimer();
    ivPlaying = true;
    introVideo.classList.remove('paused');
    ivPlayBtn.textContent = '❚❚';
    ivTickTimer = setInterval(() => {
      if (!ivPlaying) return;
      ivElapsed += 100;
      const pct = ((ivIdx + Math.min(ivElapsed / SLIDE_MS, 1)) / filmSlides.length) * 100;
      ivProgressBar.style.width = `${pct}%`;
      if (ivElapsed >= SLIDE_MS) {
        ivElapsed = 0;
        if (ivIdx < filmSlides.length - 1) {
          ivIdx++;
          renderFilmSlide(ivIdx);
        } else {
          showOutroCard();
        }
      }
    }, 100);
  }

  function startIntroVideo() {
    if (!filmSlides.length) {
      closeIntroVideo();
      return;
    }
    stopFilmTimer();
    ivIdx = 0;
    ivElapsed = 0;
    introVideo.hidden = false;
    introVideo.classList.remove('closing', 'paused');
    ivOutroCard.hidden = true;
    ivIntroCard.classList.remove('hide');
    ivBottom.style.opacity = '1';
    ivBottom.style.pointerEvents = '';
    document.body.style.overflow = 'hidden';

    startVideoHearts();
    renderFilmSlide(0);
    ivIntroTimeout = setTimeout(() => {
      ivIntroCard.classList.add('hide');
      runFilmTick();
    }, 1600);
  }

  function closeIntroVideo() {
    stopFilmTimer();
    stopVideoHearts();
    ivPlaying = false;
    introVideo.classList.add('closing');
    setTimeout(() => {
      introVideo.hidden = true;
      introVideo.classList.remove('closing');
      document.body.style.overflow = '';
      launchConfetti(90);
      revealVisibleElements();
    }, 450);
  }

  function jumpFilm(delta) {
    ivOutroCard.hidden = true;
    ivIntroCard.classList.add('hide');
    ivBottom.style.opacity = '1';
    ivBottom.style.pointerEvents = '';
    ivIdx = Math.max(0, Math.min(filmSlides.length - 1, ivIdx + delta));
    ivElapsed = 0;
    renderFilmSlide(ivIdx);
    if (!ivTickTimer && ivPlaying) runFilmTick();
  }

  $('#ivSkipBtn').addEventListener('click', closeIntroVideo);
  $('#ivEnterBtn').addEventListener('click', closeIntroVideo);
  $('#ivReplayBtn').addEventListener('click', startIntroVideo);
  $('#replayVideoNavBtn').addEventListener('click', () => {
    startIntroVideo();
  });
  $('#ivPrevBtn').addEventListener('click', () => jumpFilm(-1));
  $('#ivNextBtn').addEventListener('click', () => jumpFilm(1));
  ivPlayBtn.addEventListener('click', () => {
    if (ivPlaying) {
      ivPlaying = false;
      introVideo.classList.add('paused');
      ivPlayBtn.textContent = '▶';
    } else {
      ivPlaying = true;
      introVideo.classList.remove('paused');
      ivPlayBtn.textContent = '❚❚';
      if (!ivTickTimer) runFilmTick();
    }
  });
  document.addEventListener('keydown', e => {
    if (introVideo.hidden) return;
    if (e.key === 'Escape') closeIntroVideo();
    if (e.key === 'ArrowRight') jumpFilm(1);
    if (e.key === 'ArrowLeft') jumpFilm(-1);
    if (e.key === ' ') {
      e.preventDefault();
      ivPlayBtn.click();
    }
  });

  /* ============================================
     Hero Featured Polaroid Stack
     ============================================ */
  const heroStack = $('#heroStack');
  const featuredEvents = events.filter(e => e.featured).slice(0, 3);
  const stackEvents = featuredEvents.length >= 3 ? featuredEvents : events.slice(0, 3);

  stackEvents.forEach(ev => {
    const cover = photoById.get(ev.coverId) || ev.photos[0];
    if (!cover) return;
    const card = document.createElement('div');
    card.className = 'stack-card';
    card.innerHTML = `
      <div class="stack-img-box"><img src="${cover.thumb}" alt="${ev.title}" loading="eager" /></div>
      <div class="stack-caption">${ev.dateLabel}</div>
    `;
    card.addEventListener('click', () => openLightbox(ev.photos, 0, ev));
    heroStack.appendChild(card);
  });

  /* ============================================
     Interactive Birthday Cake
     ============================================ */
  const cakeWrapper = $('#cakeWrapper');
  const blowBtn = $('#blowCandleBtn');
  const relightBtn = $('#relightCandleBtn');
  const wishMessage = $('#wishMessage');

  function blowCandles() {
    if (cakeWrapper.classList.contains('blown')) return;
    cakeWrapper.classList.add('blown');
    blowBtn.hidden = true;
    relightBtn.hidden = false;
    wishMessage.textContent = 'Chúc tiểu công chúa Thùy Dung tuổi mới thật vui và càng nhiều tiền nhé ♥';
    playSfx('blow');
    launchConfetti(140);
  }
  function relightCandles() {
    cakeWrapper.classList.remove('blown');
    blowBtn.hidden = false;
    relightBtn.hidden = true;
    wishMessage.textContent = '';
  }
  blowBtn.addEventListener('click', blowCandles);
  cakeWrapper.addEventListener('click', blowCandles);
  cakeWrapper.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      blowCandles();
    }
  });
  relightBtn.addEventListener('click', relightCandles);

  /* ============================================
     Chronological Timeline
     ============================================ */
  const timelineTrack = $('#timelineTrack');

  function renderTimeline(filter = 'all') {
    timelineTrack.innerHTML = '';
    const filtered = events.filter(ev => {
      if (filter === 'all') return true;
      return ev.season === filter;
    });

    filtered.forEach(ev => {
      const item = document.createElement('article');
      item.className = `tl-item reveal${ev.featured ? ' featured' : ''}`;
      const previewPhotos = ev.photos.slice(0, 3);
      const countClass = `count-${previewPhotos.length}`;
      const extraCount = ev.photos.length - previewPhotos.length;

      const thumbsHtml = previewPhotos.map((p, idx) => {
        const showMore = idx === 2 && extraCount > 0;
        return `
          <div class="tl-thumb">
            <img src="${p.thumb}" alt="${ev.title} - ảnh ${idx + 1}" loading="lazy" />
            ${showMore ? `<div class="more-overlay">+${extraCount}</div>` : ''}
          </div>
        `;
      }).join('');

      item.innerHTML = `
        <div class="tl-dot" aria-hidden="true"></div>
        <div class="tl-card" role="button" tabindex="0">
          <div class="tl-meta">
            <span class="tl-date">${ev.dateLabel}</span>
            <span class="tl-loc">📍 ${ev.location}</span>
            ${ev.featured ? '<span class="tl-star">★ Cột mốc đáng nhớ</span>' : ''}
          </div>
          <h3 class="tl-title">${ev.title}</h3>
          <p class="tl-desc">${ev.description}</p>
          <div class="tl-photos ${countClass}">${thumbsHtml}</div>
          <div class="tl-footer">
            <span>${ev.photos.length} tấm ảnh</span>
            <span>Xem album →</span>
          </div>
        </div>
      `;

      const card = $('.tl-card', item);
      card.addEventListener('click', () => openLightbox(ev.photos, 0, ev));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(ev.photos, 0, ev);
        }
      });

      timelineTrack.appendChild(item);
    });

    observeReveals();
    setTimeout(revealVisibleElements, 60);
  }

  $$('#timelineFilters .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('#timelineFilters .chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTimeline(btn.dataset.filter);
    });
  });

  renderTimeline('all');

  /* ============================================
     Album Polaroid & Carousel
     ============================================ */
  let carouselIdx = 0;
  let carouselPlaying = true;
  let carouselTimer = null;

  const carouselImg = $('#carouselImg');
  const carouselTitle = $('#carouselTitle');
  const carouselMeta = $('#carouselMeta');
  const carouselIndex = $('#carouselIndex');
  const carouselPlayBtn = $('#carouselPlayBtn');

  function updateCarousel(index) {
    if (!allPhotos.length) return;
    carouselIdx = (index + allPhotos.length) % allPhotos.length;
    const p = allPhotos[carouselIdx];
    const ev = eventByPhotoId.get(p.id);
    carouselImg.style.opacity = '0.25';
    setTimeout(() => {
      carouselImg.src = p.src;
      carouselImg.alt = ev ? ev.title : 'Ảnh kỷ niệm';
      carouselImg.style.opacity = '1';
    }, 100);
    carouselTitle.textContent = ev ? ev.title : 'Khoảnh khắc kỷ niệm';
    const metaParts = [p.date ? p.date.split('-').reverse().join('/') : 'Không ghi ngày'];
    if (p.time) metaParts.push(p.time);
    if (p.location) metaParts.push(p.location);
    carouselMeta.textContent = metaParts.join(' · ');
    carouselIndex.textContent = `${carouselIdx + 1} / ${allPhotos.length}`;
  }

  function startCarousel() {
    stopCarousel();
    carouselPlaying = true;
    carouselPlayBtn.textContent = 'Tạm dừng trình chiếu';
    carouselTimer = setInterval(() => updateCarousel(carouselIdx + 1), 3600);
  }
  function stopCarousel() {
    if (carouselTimer) clearInterval(carouselTimer);
    carouselTimer = null;
    carouselPlaying = false;
    carouselPlayBtn.textContent = 'Tiếp tục trình chiếu ▶';
  }

  $('#carouselPrev').addEventListener('click', () => { updateCarousel(carouselIdx - 1); if (carouselPlaying) startCarousel(); });
  $('#carouselNext').addEventListener('click', () => { updateCarousel(carouselIdx + 1); if (carouselPlaying) startCarousel(); });
  carouselPlayBtn.addEventListener('click', () => (carouselPlaying ? stopCarousel() : startCarousel()));
  $('#carouselFrame').addEventListener('click', () => openLightbox(allPhotos, carouselIdx));

  // Touch swipe on carousel
  let cStartX = 0;
  $('#carouselFrame').addEventListener('touchstart', e => { cStartX = e.touches[0].clientX; }, { passive: true });
  $('#carouselFrame').addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - cStartX;
    if (Math.abs(dx) > 45) updateCarousel(carouselIdx + (dx < 0 ? 1 : -1));
  });

  // Render Polaroid Wall
  const polaroidWall = $('#polaroidWall');
  let wallRendered = false;
  function ensureWallRendered() {
    if (wallRendered) return;
    wallRendered = true;
    const angles = [-2.4, 1.8, -1.2, 2.2, -0.8, 1.4, -2.0, 0.9];
    allPhotos.forEach((p, idx) => {
      const card = document.createElement('div');
      card.className = 'p-card';
      card.style.transform = `rotate(${angles[idx % angles.length]}deg)`;
      const dateText = p.date ? p.date.split('-').reverse().join('/') : 'Kỷ niệm';
      card.innerHTML = `
        <div class="p-card-img"><img src="${p.thumb}" alt="Ảnh ${idx + 1}" loading="lazy" /></div>
        <div class="p-card-date">${dateText}</div>
      `;
      card.addEventListener('click', () => openLightbox(allPhotos, idx));
      polaroidWall.appendChild(card);
    });
  }

  const viewCarouselBtn = $('#viewCarouselBtn');
  const viewWallBtn = $('#viewWallBtn');
  const carouselView = $('#carouselView');

  viewCarouselBtn.addEventListener('click', () => {
    viewCarouselBtn.classList.add('active');
    viewWallBtn.classList.remove('active');
    carouselView.hidden = false;
    polaroidWall.hidden = true;
  });
  viewWallBtn.addEventListener('click', () => {
    viewWallBtn.classList.add('active');
    viewCarouselBtn.classList.remove('active');
    carouselView.hidden = true;
    polaroidWall.hidden = false;
    stopCarousel();
    ensureWallRendered();
  });

  updateCarousel(0);
  startCarousel();

  /* ============================================
     Gift Boxes & Love Vouchers (localStorage)
     ============================================ */
  const STORAGE_KEY = 'birthday_2026_vouchers';
  let openedVouchers = [];
  try {
    openedVouchers = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    openedVouchers = [];
  }

  const vouchersGrid = $('#vouchersGrid');
  function updateVoucherProgress() {
    const count = openedVouchers.length;
    const total = cfg.vouchers.length;
    $('#voucherCountText').textContent = `Đã mở: ${count} / ${total} hộp quà${count === total ? ' 🎉' : ''}`;
    $('#voucherProgressFill').style.width = `${(count / total) * 100}%`;
  }

  cfg.vouchers.forEach((v, idx) => {
    const isOpened = openedVouchers.includes(v.id);
    const card = document.createElement('div');
    card.className = `voucher-card reveal${isOpened ? ' opened' : ''}`;
    card.innerHTML = `
      <div class="voucher-inner">
        <div class="voucher-face voucher-front">
          <div class="voucher-front-icon">🎁</div>
          <strong>Hộp quà #${idx + 1}</strong>
          <span>Chạm để mở bí mật</span>
        </div>
        <div class="voucher-face voucher-back">
          <div class="voucher-emoji">${v.icon}</div>
          <h3 class="voucher-title">${v.title}</h3>
          <p class="voucher-desc">${v.desc}</p>
          <span class="voucher-code">${v.code}</span>
        </div>
      </div>
    `;
    card.addEventListener('click', () => {
      if (!card.classList.contains('opened')) {
        card.classList.add('opened');
        openedVouchers.push(v.id);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(openedVouchers)); } catch {}
        updateVoucherProgress();
        playSfx('sparkle');
        launchConfetti(45);
      }
    });
    vouchersGrid.appendChild(card);
  });
  updateVoucherProgress();

  /* ============================================
     Mini Game: 2026 Memory Quiz
     ============================================ */
  const quizCard = $('#quizCard');
  const datedEvents = events.filter(e => e.date);
  const quizSpecs = [
    { eventDate: '2026-01-24', q: 'Bức ảnh hoodie đỏ giữa bậc thang lá vàng này được chụp vào ngày nào?' },
    { eventDate: '2026-04-11', q: 'Buổi tối đi ăn món ngon với biểu cảm bất ngờ siêu đáng yêu này là hôm nào?' },
    { eventDate: '2026-04-25', q: 'Chuyến đi giữa núi sông xanh biếc này là cột mốc ngày mấy?' },
    { eventDate: '2026-10-19', q: 'Buổi chiều dịu dàng ngồi chơi cùng bé mèo dễ thương là ngày nào?' },
    { eventDate: '2026-11-23', q: 'Đêm chiếc bánh kem dâu hồng lung linh này diễn ra vào hôm nào?' },
  ];

  const quizQuestions = quizSpecs
    .map(spec => {
      const ev = datedEvents.find(e => e.date === spec.eventDate);
      if (!ev) return null;
      const others = datedEvents.filter(e => e.date !== spec.eventDate);
      // pick 3 distractors deterministically spread across the year
      const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 3);
      const opts = [ev, ...shuffled].sort(() => Math.random() - 0.5);
      const cover = photoById.get(ev.coverId) || ev.photos[0];
      return { q: spec.q, photo: cover.thumb, answer: ev.dateLabel, title: ev.title, options: opts.map(o => o.dateLabel) };
    })
    .filter(Boolean);

  let qIdx = 0;
  let qScore = 0;

  function renderQuiz() {
    if (!quizQuestions.length) return;
    if (qIdx >= quizQuestions.length) {
      const msg =
        qScore === quizQuestions.length
          ? 'Trí nhớ siêu đỉnh! Em nhớ hết mọi kỷ niệm của hai đứa luôn ♥'
          : qScore >= 3
            ? 'Giỏi quá trời luôn! Chắc chắn là thương nhau nhiều lắm đây!'
            : 'Không sao đâu, miễn là mình còn cùng nhau đi thêm thật nhiều ngày nữa!';
      quizCard.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-result-score">${qScore} / ${quizQuestions.length}</div>
          <h3 class="quiz-q">${msg}</h3>
          <button type="button" class="btn btn-primary" id="retryQuizBtn">Chơi lại nhé</button>
        </div>
      `;
      launchConfetti(80);
      $('#retryQuizBtn').addEventListener('click', () => {
        qIdx = 0;
        qScore = 0;
        renderQuiz();
      });
      return;
    }

    const item = quizQuestions[qIdx];
    quizCard.innerHTML = `
      <div class="quiz-top">
        <span>Câu ${qIdx + 1} / ${quizQuestions.length}</span>
        <span>Điểm: ${qScore}</span>
      </div>
      <div class="quiz-photo"><img src="${item.photo}" alt="Câu hỏi kỷ niệm" /></div>
      <h3 class="quiz-q">${item.q}</h3>
      <div class="quiz-options">
        ${item.options.map(opt => `<button type="button" class="quiz-opt" data-opt="${opt}">${opt}</button>`).join('')}
      </div>
      <p class="quiz-feedback" id="quizFeedback"></p>
      <div class="quiz-next-wrap" id="quizNextWrap" hidden>
        <button type="button" class="btn btn-soft" id="quizNextBtn">${qIdx === quizQuestions.length - 1 ? 'Xem kết quả 🎉' : 'Câu tiếp theo →'}</button>
      </div>
    `;

    const opts = $$('.quiz-opt', quizCard);
    const fb = $('#quizFeedback', quizCard);
    const nextWrap = $('#quizNextWrap', quizCard);

    opts.forEach(btn => {
      btn.addEventListener('click', () => {
        opts.forEach(b => (b.disabled = true));
        if (btn.dataset.opt === item.answer) {
          btn.classList.add('correct');
          qScore++;
          playSfx('correct');
          fb.textContent = `Chuẩn luôn! "${item.title}" — ${item.answer} ♥`;
        } else {
          btn.classList.add('wrong');
          playSfx('wrong');
          const right = opts.find(b => b.dataset.opt === item.answer);
          if (right) right.classList.add('correct');
          fb.textContent = `Gần đúng rồi! Đáp án là ${item.answer} (${item.title}).`;
        }
        nextWrap.hidden = false;
      });
    });

    $('#quizNextBtn', quizCard).addEventListener('click', () => {
      qIdx++;
      renderQuiz();
    });
  }
  renderQuiz();

  /* ============================================
     Sequential Surprise Wishes (#surprises)
     ============================================ */
  const surprises = cfg.surprises || [];
  const SP_KEY = 'birthday_2026_surprises_opened';
  let openedSurprises = [];
  try {
    openedSurprises = JSON.parse(localStorage.getItem(SP_KEY) || '[]');
    if (!Array.isArray(openedSurprises)) openedSurprises = [];
  } catch {
    openedSurprises = [];
  }

  const surpriseStepper = $('#surpriseStepper');
  const surprisesList = $('#surprisesList');

  function findPhotoForHint(dateHint) {
    if (!dateHint) return null;
    const ev = events.find(e => e.date === dateHint);
    if (!ev || !ev.photos.length) return null;
    return { ev, photo: photoById.get(ev.coverId) || ev.photos[0] };
  }

  function saveSurprises() {
    try { localStorage.setItem(SP_KEY, JSON.stringify(openedSurprises)); } catch {}
  }

  function renderSurprises(scrollToIdx = null) {
    if (!surpriseStepper || !surprisesList || !surprises.length) return;
    const nextIdx = surprises.findIndex(s => !openedSurprises.includes(s.id));

    // Render stepper chain
    surpriseStepper.innerHTML = surprises.map((s, idx) => {
      const isOpened = openedSurprises.includes(s.id);
      const isReady = idx === nextIdx;
      const cls = isOpened ? 'opened' : (isReady ? 'ready' : '');
      const line = idx < surprises.length - 1 ? `<span class="sp-line ${isOpened ? 'filled' : ''}"></span>` : '';
      return `<span class="sp-dot ${cls}" title="${s.badge}">${isOpened ? '✓' : idx + 1}</span>${line}`;
    }).join('');

    // Render cards
    surprisesList.innerHTML = '';
    surprises.forEach((s, idx) => {
      const isOpened = openedSurprises.includes(s.id);
      const isReady = idx === nextIdx;
      const card = document.createElement('article');
      card.className = `surprise-card ${isOpened ? 'opened' : (isReady ? 'ready' : 'locked')}`;
      card.id = `surprise-card-${idx}`;

      if (isOpened) {
        const match = findPhotoForHint(s.photoHint);
        const photoHtml = match
          ? `<div class="sp-mini-polaroid" role="button" tabindex="0">
               <img src="${match.photo.thumb}" alt="${match.ev.title}" loading="lazy" />
               <span>${match.ev.dateLabel}</span>
             </div>`
          : '';
        let actionHtml = '';
        if (s.ctaToLetter) {
          actionHtml = `<a href="#letter" class="btn btn-primary">Mở phong thư bí mật cuối cùng ↓</a>`;
        } else if (idx + 1 < surprises.length && !openedSurprises.includes(surprises[idx + 1].id)) {
          actionHtml = `<button type="button" class="btn btn-soft sp-jump-next" data-next="${idx + 1}">Mở bất ngờ tiếp theo ✨</button>`;
        }

        card.innerHTML = `
          <div class="sp-open-grid ${match ? '' : 'no-photo'}">
            <div>
              <span class="sp-badge">${s.emoji} ${s.badge}</span>
              <h3 class="sp-open-title">${s.title}</h3>
              <p class="sp-open-msg">${s.message}</p>
              ${actionHtml}
            </div>
            ${photoHtml}
          </div>
        `;

        if (match) {
          const polaroid = $('.sp-mini-polaroid', card);
          polaroid.addEventListener('click', () => openLightbox(match.ev.photos, 0, match.ev));
        }
        const jumpBtn = $('.sp-jump-next', card);
        if (jumpBtn) {
          jumpBtn.addEventListener('click', () => {
            const ni = Number(jumpBtn.dataset.next);
            const target = $(`#surprise-card-${ni}`);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
        }
      } else {
        card.innerHTML = `
          <div class="sp-closed-row">
            <div class="sp-icon-circle">${isReady ? s.emoji : '🔒'}</div>
            <div class="sp-closed-text">
              <span class="sp-badge">${s.badge}</span>
              <p class="sp-teaser">${isReady ? s.teaser : `Mở xong bất ngờ #${idx} để mở khóa mảnh ghép này nhé`}</p>
            </div>
            ${isReady
              ? `<button type="button" class="btn btn-primary sp-open-btn">Mở ngay ✨</button>`
              : `<span class="sp-lock-pill">Đang khóa</span>`
            }
          </div>
        `;
        if (isReady) {
          const unlock = () => {
            if (!openedSurprises.includes(s.id)) {
              openedSurprises.push(s.id);
              saveSurprises();
              playSfx(s.ctaToLetter ? 'unlock' : 'sparkle');
              launchConfetti(s.ctaToLetter ? 130 : 65);
              renderSurprises(idx);
            }
          };
          card.addEventListener('click', unlock);
        }
      }
      surprisesList.appendChild(card);
    });

    if (scrollToIdx !== null) {
      const el = $(`#surprise-card-${scrollToIdx}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  const openAllSurprisesBtn = $('#openAllSurprisesBtn');
  const resetSurprisesBtn = $('#resetSurprisesBtn');
  if (openAllSurprisesBtn) {
    openAllSurprisesBtn.addEventListener('click', () => {
      openedSurprises = surprises.map(s => s.id);
      saveSurprises();
      playSfx('unlock');
      launchConfetti(110);
      renderSurprises();
    });
  }
  if (resetSurprisesBtn) {
    resetSurprisesBtn.addEventListener('click', () => {
      openedSurprises = [];
      saveSurprises();
      renderSurprises(0);
    });
  }
  renderSurprises();

  /* ============================================
     Wax-Sealed Love Letter + Typewriter Reveal
     ============================================ */
  const envelope = $('#envelope');
  const toggleLetterBtn = $('#toggleLetterBtn');
  const skipTypeBtn = $('#skipTypeBtn');
  let typeTimer = null;
  let letterTypedOnce = false;

  function renderFullLetter() {
    if (typeTimer) clearTimeout(typeTimer);
    typeTimer = null;
    if (skipTypeBtn) skipTypeBtn.hidden = true;
    letterBody.innerHTML = '';
    cfg.letterParagraphs.forEach(text => {
      const p = document.createElement('p');
      p.textContent = text;
      letterBody.appendChild(p);
    });
  }

  function startTypewriterLetter() {
    if (typeTimer) clearTimeout(typeTimer);
    letterBody.innerHTML = '';
    if (skipTypeBtn) skipTypeBtn.hidden = false;

    const paras = cfg.letterParagraphs;
    let pIdx = 0;
    let cIdx = 0;
    let currentP = document.createElement('p');
    const caret = document.createElement('span');
    caret.className = 'typing-caret';
    letterBody.appendChild(currentP);
    currentP.appendChild(caret);

    function tick() {
      if (pIdx >= paras.length) {
        caret.remove();
        if (skipTypeBtn) skipTypeBtn.hidden = true;
        letterTypedOnce = true;
        return;
      }
      const txt = paras[pIdx];
      if (cIdx < txt.length) {
        caret.before(txt.charAt(cIdx));
        cIdx++;
        const ch = txt.charAt(cIdx - 1);
        const delay = ch === '.' || ch === '!' || ch === '?' ? 180 : (ch === ',' || ch === '—' ? 90 : 24);
        typeTimer = setTimeout(tick, delay);
      } else {
        pIdx++;
        cIdx = 0;
        if (pIdx < paras.length) {
          currentP = document.createElement('p');
          letterBody.appendChild(currentP);
          currentP.appendChild(caret);
          typeTimer = setTimeout(tick, 280);
        } else {
          caret.remove();
          if (skipTypeBtn) skipTypeBtn.hidden = true;
          letterTypedOnce = true;
        }
      }
    }
    typeTimer = setTimeout(tick, 450);
  }

  if (skipTypeBtn) {
    skipTypeBtn.addEventListener('click', () => {
      letterTypedOnce = true;
      renderFullLetter();
    });
  }

  function toggleEnvelope() {
    const opening = !envelope.classList.contains('open');
    envelope.classList.toggle('open', opening);
    toggleLetterBtn.textContent = opening ? 'Gấp lại phong thư' : 'Chạm dấu sáp để mở thư';
    if (opening) {
      playSfx('envelope');
      launchConfetti(65);
      if (!letterTypedOnce) startTypewriterLetter();
      else renderFullLetter();
    }
  }
  $('#waxSealBtn').addEventListener('click', toggleEnvelope);
  toggleLetterBtn.addEventListener('click', toggleEnvelope);

  /* ============================================
     Send a Hug Button + Persistent Counter
     ============================================ */
  const hugBtn = $('#hugBtn');
  const hugReply = $('#hugReply');
  const HUG_KEY = 'birthday_2026_hugs';
  let hugCount = Number(localStorage.getItem(HUG_KEY) || 0) || 0;

  function updateHugReply(justClicked = false) {
    if (!hugReply) return;
    if (hugCount > 0) {
      hugReply.textContent = justClicked
        ? `Anh đã nhận được cái ôm thứ ${hugCount} của tiểu công chúa Thùy Dung rồi! Ôm em thật chặt ♥`
        : `Em đã gửi anh ${hugCount} cái ôm ấm áp rồi đấy ♥`;
    }
  }
  updateHugReply(false);

  if (hugBtn) {
    hugBtn.addEventListener('click', () => {
      hugCount++;
      try { localStorage.setItem(HUG_KEY, String(hugCount)); } catch {}
      playSfx('hug');
      launchConfetti(135);
      updateHugReply(true);
    });
  }

  /* ============================================
     Delicate Heart Cursor / Touch Trail
     ============================================ */
  let lastHeartAt = 0;
  function spawnTrailHeart(x, y) {
    const now = Date.now();
    if (now - lastHeartAt < 95) return;
    lastHeartAt = now;
    const h = document.createElement('span');
    h.className = 'cursor-heart';
    h.textContent = Math.random() < 0.3 ? '💗' : '♥';
    h.style.left = `${x}px`;
    h.style.top = `${y}px`;
    h.style.color = ['#f28aa8', '#e86a92', '#f7b2c6', '#f3b797'][Math.floor(Math.random() * 4)];
    h.style.fontSize = `${10 + Math.floor(Math.random() * 8)}px`;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 960);
  }
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && Math.random() < 0.55) {
      spawnTrailHeart(e.clientX, e.clientY);
    }
  }, { passive: true });
  document.addEventListener('pointerdown', e => {
    spawnTrailHeart(e.clientX, e.clientY);
  }, { passive: true });

  /* ============================================
     Fullscreen Lightbox
     ============================================ */
  const lightbox = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbTitle = $('#lbTitle');
  const lbSubtitle = $('#lbSubtitle');
  const lbThumbs = $('#lbThumbs');
  let lbList = [];
  let lbIdx = 0;
  let lbEventCtx = null;

  function renderLightbox() {
    const p = lbList[lbIdx];
    if (!p) return;
    const ev = lbEventCtx || eventByPhotoId.get(p.id);
    lbImg.src = p.src;
    lbTitle.textContent = ev ? ev.title : 'Kỷ niệm 2026';
    const meta = [p.date ? p.date.split('-').reverse().join('/') : 'Không ghi ngày'];
    if (p.time) meta.push(p.time);
    if (p.location) meta.push(p.location);
    meta.push(`(${lbIdx + 1}/${lbList.length})`);
    lbSubtitle.textContent = meta.join(' · ');

    if (lbList.length > 1 && lbList.length <= 12) {
      lbThumbs.innerHTML = lbList
        .map((it, i) => `<img src="${it.thumb}" alt="" class="${i === lbIdx ? 'active' : ''}" data-i="${i}" />`)
        .join('');
      $$('img', lbThumbs).forEach(t => {
        t.addEventListener('click', () => {
          lbIdx = Number(t.dataset.i);
          renderLightbox();
        });
      });
    } else {
      lbThumbs.innerHTML = '';
    }
  }

  function openLightbox(list, startIndex = 0, eventCtx = null) {
    lbList = list;
    lbIdx = startIndex;
    lbEventCtx = eventCtx;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    renderLightbox();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', () => { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; renderLightbox(); });
  $('#lbNext').addEventListener('click', () => { lbIdx = (lbIdx + 1) % lbList.length; renderLightbox(); });
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') { lbIdx = (lbIdx - 1 + lbList.length) % lbList.length; renderLightbox(); }
    if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % lbList.length; renderLightbox(); }
  });

  /* ============================================
     Scroll Reveal Observer (bulletproof fallback)
     ============================================ */
  function observeReveals() {
    if (!observer && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '120px 0px' }
      );
    }
    $$('.reveal:not(.visible)').forEach(el => {
      if (observer) observer.observe(el);
      else el.classList.add('visible');
    });
    revealVisibleElements();
  }
  function revealVisibleElements() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    $$('.reveal:not(.visible)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 120) el.classList.add('visible');
    });
  }
  window.addEventListener('scroll', revealVisibleElements, { passive: true });
  window.addEventListener('resize', revealVisibleElements, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisibleElements, 80));
  observeReveals();
})();
