/* =====================================================
   🎁 INTERACTIVE GIFT WEBSITE — ENGINE
   ===================================================== */

(function () {
  "use strict";

  const CFG = window.GIFT_CONFIG || {};
  const fill = (s) =>
    String(s || "")
      .replaceAll("{friendName}", CFG.friendName || "Bestie")
      .replaceAll("{senderName}", CFG.senderName || "Your Friend");

  const SCREENS = ["cover", "accept", "no-gag", "gifts", "memories", "song", "letter", "note", "finale"];

  const state = {
    current: "cover",
    visited: new Set(["cover"]),
    openedGifts: new Set(),
    muted: false,
    trackIndex: 0,
    isPlaying: false,
    synthTimer: null,
    synthStep: 0,
    synthElapsed: 0,
    synthDuration: 36,
  };

  /* ==================== WEB AUDIO ==================== */
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, dur = 0.14, type = "triangle", vol = 0.08, delay = 0) {
    if (state.muted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  const sfx = {
    click() { playTone(600, 0.07, "triangle", 0.055); },
    pop() {
      playTone(523.25, 0.12, "triangle", 0.08, 0);
      playTone(659.25, 0.14, "triangle", 0.08, 0.06);
      playTone(783.99, 0.22, "triangle", 0.085, 0.12);
    },
    bonk() {
      playTone(220, 0.16, "sawtooth", 0.055, 0);
      playTone(150, 0.22, "triangle", 0.08, 0.08);
    },
    chime() {
      [587.33, 739.99, 880, 1174.66].forEach((n, i) => playTone(n, 0.26, "sine", 0.06, i * 0.08));
    },
  };

  const MELODIES = {
    birthday: {
      tempoMs: 360,
      notes: [
        [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
        [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.0, 1], [349.23, 2],
        [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.0, 1], [349.23, 1], [329.63, 1], [293.66, 1.5],
        [466.16, 0.75], [466.16, 0.25], [440.0, 1], [349.23, 1], [392.0, 1], [349.23, 2.2],
      ],
    },
    warm: {
      tempoMs: 390,
      notes: [
        [392.0, 1], [493.88, 1], [587.33, 1], [493.88, 1],
        [349.23, 1], [440.0, 1], [523.25, 1], [440.0, 1],
        [329.63, 1], [392.0, 1], [493.88, 1], [587.33, 1],
        [523.25, 1.5], [493.88, 0.5], [440.0, 1], [392.0, 2],
      ],
    },
    cheer: {
      tempoMs: 310,
      notes: [
        [523.25, 0.75], [659.25, 0.75], [783.99, 1], [659.25, 0.5], [587.33, 1],
        [523.25, 0.75], [440.0, 0.75], [523.25, 1.5], [392.0, 1],
        [440.0, 0.75], [523.25, 0.75], [659.25, 1], [783.99, 1],
        [880.0, 0.75], [783.99, 0.75], [659.25, 1], [523.25, 1.5],
      ],
    },
  };

  /* ==================== CONFETTI & HEARTS FX ==================== */
  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");
  let particles = [];
  let fxRaf = null;
  const COLORS = ["#e85543", "#f7bcc8", "#ffd85e", "#fffaf5", "#8cc894", "#ff7ea8"];

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeFx);
  resizeFx();

  function burstFX(x, y, count = 42, shapeMode = "confetti") {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 7;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 4,
        size: shapeMode === "hearts" ? 10 + Math.random() * 8 : 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.009 + Math.random() * 0.01,
        shape: shapeMode === "hearts" ? "heart" : Math.random() > 0.35 ? "rect" : "circle",
      });
    }
    if (!fxRaf) tickFX();
  }

  function showerCelebration() {
    const w = window.innerWidth, h = window.innerHeight;
    burstFX(w * 0.2, h * 0.35, 50, "confetti");
    burstFX(w * 0.8, h * 0.35, 50, "confetti");
    setTimeout(() => burstFX(w * 0.5, h * 0.25, 50, "hearts"), 160);
  }

  function drawHeart(ctx, size) {
    const s = size / 2;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.7);
    ctx.bezierCurveTo(-s * 1.3, -s * 0.1, -s * 1.1, -s * 1.2, 0, -s * 0.45);
    ctx.bezierCurveTo(s * 1.1, -s * 1.2, s * 1.3, -s * 0.1, 0, s * 0.7);
    ctx.fill();
  }

  function tickFX() {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((p) => p.life > 0.02);
    for (const p of particles) {
      p.vy += p.shape === "heart" ? 0.09 : 0.18;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.shape === "heart") drawHeart(fxCtx, p.size);
      else if (p.shape === "circle") {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        fxCtx.fill();
      } else {
        fxCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      }
      fxCtx.restore();
    }
    if (particles.length) fxRaf = requestAnimationFrame(tickFX);
    else {
      fxRaf = null;
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ==================== AMBIENT DECORATIONS ==================== */
  function seedAmbient() {
    const hearts = document.getElementById("heartsLayer");
    if (hearts) {
      hearts.innerHTML = "";
      for (let i = 0; i < 20; i++) {
        const el = document.createElement("span");
        el.className = "float-heart";
        el.textContent = i % 3 === 0 ? "✦" : "♥";
        el.style.left = `${Math.random() * 96}%`;
        el.style.top = `${Math.random() * 94}%`;
        el.style.fontSize = `${10 + Math.random() * 14}px`;
        el.style.animationDuration = `${4 + Math.random() * 5}s`;
        el.style.animationDelay = `${-Math.random() * 6}s`;
        hearts.appendChild(el);
      }
    }

    const memStars = document.getElementById("memStars");
    if (memStars) {
      memStars.innerHTML = "";
      const pts = [
        [6, 18], [16, 46], [30, 12], [72, 16], [86, 38], [92, 74], [12, 78], [46, 8], [78, 86],
      ];
      pts.forEach(([x, y], i) => {
        const s = document.createElement("span");
        s.className = "bg-star";
        s.textContent = "★";
        s.style.left = `${x}%`;
        s.style.top = `${y}%`;
        s.style.animationDelay = `${i * 0.35}s`;
        memStars.appendChild(s);
      });
    }
  }

  /* ==================== NAVIGATION ==================== */
  function go(id) {
    if (!SCREENS.includes(id)) return;
    if (state.current === "song" && id !== "song") stopSong();
    state.current = id;
    state.visited.add(id);

    if (["memories", "song", "letter", "note"].includes(id)) {
      const key = id === "note" ? "letter" : id;
      state.openedGifts.add(key);
      renderGiftBoxes();
    }

    document.querySelectorAll(".screen").forEach((s) => {
      s.classList.toggle("is-active", s.dataset.screen === id);
    });
    document.querySelectorAll(".p-dot").forEach((d) => {
      d.classList.toggle("is-active", d.dataset.go === id);
      d.classList.toggle("is-visited", state.visited.has(d.dataset.go));
    });

    if (id === "letter") {
      setTimeout(() => document.querySelector(".open-envelope").classList.add("is-lifted"), 220);
    }
    if (id === "finale") {
      sfx.chime();
      showerCelebration();
    }
    window.scrollTo({ top: 0 });
  }

  /* ==================== HYDRATE CONFIG ==================== */
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = fill(val);
  }

  function hydrate() {
    document.title = fill(CFG.pageTitle || document.title);

    setText("coverLine1", CFG.cover?.headlineLine1);
    setText("coverLine2", CFG.cover?.headlineLine2);
    setText("coverCtaText", CFG.cover?.ctaHint);
    if (CFG.cover?.photoSrc) document.getElementById("coverPhotoImg").src = CFG.cover.photoSrc;

    setText("acceptHeading", CFG.accept?.heading);
    setText("yesGiftBtn", CFG.accept?.yesLabel);
    setText("noGiftBtn", CFG.accept?.noLabel);
    setText("gagHeading", CFG.accept?.gagHeading);
    setText("tryAgainBtn", CFG.accept?.tryAgainLabel);

    setText("hubArchedText", CFG.hub?.archedHeading);
    setText("hubFooterText", CFG.hub?.footerText);

    setText("memAccentText", CFG.memories?.accentLetter);

    // Letter
    const envBody = document.getElementById("envLetterBody");
    envBody.innerHTML = "";
    (CFG.letter?.paragraphs || []).forEach((t) => {
      const p = document.createElement("p");
      p.textContent = fill(t);
      envBody.appendChild(p);
    });
    setText("envSignOff", CFG.letter?.signOff);
    setText("envSigBtn", CFG.letter?.signature);

    // Note card
    setText("noteTitle", CFG.note?.title);
    setText("noteSalutation", CFG.note?.salutation);
    const noteBody = document.getElementById("noteBody");
    noteBody.innerHTML = "";
    (CFG.note?.paragraphs || []).forEach((t) => {
      const p = document.createElement("p");
      p.textContent = fill(t);
      noteBody.appendChild(p);
    });
    setText("noteFooter", CFG.note?.footer);

    // Finale
    setText("finaleScript", CFG.finale?.scriptLine);
    setText("finaleSub", CFG.finale?.subLine);
    setText("replayAllBtn", CFG.finale?.replayLabel);
  }

  /* ==================== GIFT BOXES HUB ==================== */
  function renderGiftBoxes() {
    const row = document.getElementById("giftBoxesRow");
    if (!row) return;
    row.innerHTML = "";
    (CFG.hub?.gifts || []).forEach((g) => {
      const opened = state.openedGifts.has(g.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gift-box-btn";
      btn.setAttribute("aria-label", `Open gift: ${g.label}`);
      btn.innerHTML = `
        ${opened ? `<span class="gift-opened-pill">Opened ✓</span>` : ""}
        <img src="assets/gift-box.svg" alt="${g.label} gift box" />
        <span class="gift-box-tag">${g.label}</span>
      `;
      btn.addEventListener("click", (e) => {
        btn.classList.add("is-popping");
        sfx.pop();
        burstFX(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 26, "confetti");
        setTimeout(() => go(g.id), 240);
      });
      row.appendChild(btn);
    });
  }

  /* ==================== MEMORIES COLLAGE ==================== */
  function renderMemories() {
    const grid = document.getElementById("polaroidGrid");
    if (!grid) return;
    grid.innerHTML = "";
    (CFG.memories?.photos || []).slice(0, 4).forEach((photo, idx) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "polaroid-tile";
      tile.setAttribute("aria-label", photo.caption || `Memory ${idx + 1}`);
      tile.innerHTML = `<img src="${photo.src}" alt="${photo.caption || ""}" />`;
      tile.addEventListener("click", () => {
        sfx.click();
        document.getElementById("lightboxImg").src = photo.src;
        document.getElementById("lightboxCaption").textContent = fill(photo.caption || "");
        document.getElementById("lightbox").classList.remove("hidden");
      });
      grid.appendChild(tile);
    });
  }

  /* ==================== SONG PLAYER + VINYL ==================== */
  const realAudio = document.getElementById("realAudio");
  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };

  function loadTrack(idx, autoPlay = false) {
    const tracks = CFG.song?.tracks || [];
    if (!tracks.length) return;
    stopSong();
    state.trackIndex = (idx + tracks.length) % tracks.length;
    const t = tracks[state.trackIndex];

    document.getElementById("songCoverImg").src = t.coverSrc || "assets/photo-1.svg";
    document.getElementById("songTitleText").textContent = fill(t.title);
    document.getElementById("songArtistText").textContent = fill(t.artist);
    document.getElementById("songSeek").value = 0;
    document.getElementById("songCurTime").textContent = "0:00";

    const yt = document.getElementById("songYtLink");
    if (t.youtubeUrl) {
      yt.href = t.youtubeUrl;
      yt.classList.remove("hidden");
    } else {
      yt.classList.add("hidden");
    }

    if (t.audioSrc) {
      realAudio.src = t.audioSrc;
      document.getElementById("songTotTime").textContent = "--:--";
    } else {
      realAudio.removeAttribute("src");
      const mel = MELODIES[t.melody] || MELODIES.birthday;
      const totalBeats = mel.notes.reduce((sum, [, b]) => sum + b, 0);
      state.synthDuration = Math.max(8, (totalBeats * mel.tempoMs) / 1000);
      document.getElementById("songTotTime").textContent = fmtTime(state.synthDuration);
    }

    const switcher = document.getElementById("songSwitcher");
    switcher.innerHTML = "";
    tracks.forEach((tr, i) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `song-chip ${i === state.trackIndex ? "is-active" : ""}`;
      chip.textContent = `${i + 1}. ${tr.title}`;
      chip.addEventListener("click", () => { sfx.click(); loadTrack(i, true); });
      switcher.appendChild(chip);
    });

    if (autoPlay) playSong();
  }

  function updateSongUI() {
    document.getElementById("vinylDisc").classList.toggle("is-spinning", state.isPlaying);
    document.getElementById("vinylArm").classList.toggle("is-on", state.isPlaying);
    document.getElementById("playSongBtn").textContent = state.isPlaying ? "❚❚" : "▶";
  }

  function playSong() {
    const t = (CFG.song?.tracks || [])[state.trackIndex];
    if (!t) return;
    state.isPlaying = true;
    updateSongUI();

    if (t.audioSrc) {
      realAudio.play().catch(() => stopSong());
      return;
    }

    const mel = MELODIES[t.melody] || MELODIES.birthday;
    ensureAudio();
    const stepNext = () => {
      if (!state.isPlaying) return;
      const [freq, beats] = mel.notes[state.synthStep % mel.notes.length];
      const dur = (beats * mel.tempoMs) / 1000;
      playTone(freq, dur * 1.15, "triangle", 0.085);
      playTone(freq * 2, dur * 0.65, "sine", 0.025);

      state.synthElapsed += dur;
      if (state.synthElapsed >= state.synthDuration) {
        state.synthElapsed = 0;
        state.synthStep = 0;
      } else {
        state.synthStep++;
      }
      document.getElementById("songCurTime").textContent = fmtTime(state.synthElapsed);
      document.getElementById("songSeek").value = Math.min(100, (state.synthElapsed / state.synthDuration) * 100);
      state.synthTimer = setTimeout(stepNext, dur * 1000);
    };
    stepNext();
  }

  function stopSong() {
    state.isPlaying = false;
    clearTimeout(state.synthTimer);
    state.synthTimer = null;
    if (!realAudio.paused) realAudio.pause();
    updateSongUI();
  }

  realAudio.addEventListener("loadedmetadata", () => {
    document.getElementById("songTotTime").textContent = fmtTime(realAudio.duration);
  });
  realAudio.addEventListener("timeupdate", () => {
    if (!realAudio.duration) return;
    document.getElementById("songCurTime").textContent = fmtTime(realAudio.currentTime);
    document.getElementById("songSeek").value = (realAudio.currentTime / realAudio.duration) * 100;
  });
  realAudio.addEventListener("ended", () => loadTrack(state.trackIndex + 1, true));

  /* ==================== EVENTS ==================== */
  function bindEvents() {
    // Mute
    document.getElementById("muteBtn").addEventListener("click", () => {
      state.muted = !state.muted;
      document.getElementById("muteBtn").classList.toggle("is-muted", state.muted);
      document.getElementById("muteIcon").textContent = state.muted ? "×" : "♪";
      document.getElementById("muteText").textContent = state.muted ? "Muted" : "Sound On";
      realAudio.muted = state.muted;
      if (!state.muted) sfx.click();
    });

    // Global nav
    document.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () => {
        sfx.click();
        go(el.dataset.go);
      });
    });

    // Cover
    document.getElementById("coverStartBtn").addEventListener("click", () => {
      ensureAudio();
      sfx.pop();
      go("accept");
    });

    // YES / NO gag
    document.getElementById("yesGiftBtn").addEventListener("click", (e) => {
      sfx.chime();
      burstFX(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 48, "confetti");
      setTimeout(() => go("gifts"), 200);
    });
    document.getElementById("noGiftBtn").addEventListener("click", () => {
      sfx.bonk();
      go("no-gag");
    });
    document.getElementById("tryAgainBtn").addEventListener("click", () => {
      sfx.click();
      go("accept");
    });

    // Song
    const toggle = () => (state.isPlaying ? stopSong() : playSong());
    document.getElementById("playSongBtn").addEventListener("click", toggle);
    document.getElementById("vinylToggleBtn").addEventListener("click", toggle);
    document.getElementById("prevSongBtn").addEventListener("click", () => {
      sfx.click();
      loadTrack(state.trackIndex - 1, state.isPlaying);
    });
    document.getElementById("nextSongBtn").addEventListener("click", () => {
      sfx.click();
      loadTrack(state.trackIndex + 1, state.isPlaying);
    });
    document.getElementById("songSeek").addEventListener("input", (e) => {
      const pct = Number(e.target.value) / 100;
      const t = (CFG.song?.tracks || [])[state.trackIndex];
      if (t && t.audioSrc && realAudio.duration) {
        realAudio.currentTime = pct * realAudio.duration;
      } else {
        const mel = MELODIES[t?.melody] || MELODIES.birthday;
        state.synthElapsed = pct * state.synthDuration;
        state.synthStep = Math.floor(pct * mel.notes.length);
        document.getElementById("songCurTime").textContent = fmtTime(state.synthElapsed);
      }
    });

    // Envelope interactions
    document.getElementById("envSealBtn").addEventListener("click", (e) => {
      sfx.pop();
      const env = document.querySelector(".open-envelope");
      env.classList.toggle("is-lifted");
      const r = e.currentTarget.getBoundingClientRect();
      burstFX(r.left + r.width / 2, r.top + r.height / 2, 22, "hearts");
    });
    document.getElementById("envSigBtn").addEventListener("click", (e) => {
      sfx.chime();
      const r = e.currentTarget.getBoundingClientRect();
      burstFX(r.left + r.width / 2, r.top, 24, "hearts");
    });
    document.getElementById("letterTrioBtn").addEventListener("click", (e) => {
      sfx.pop();
      const r = e.currentTarget.getBoundingClientRect();
      burstFX(r.left + r.width / 2, r.top + 30, 18, "hearts");
    });

    // Lightbox close
    const closeBox = () => document.getElementById("lightbox").classList.add("hidden");
    document.getElementById("lightboxClose").addEventListener("click", closeBox);
    document.getElementById("lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeBox();
    });

    // Finale
    document.getElementById("celebrateAgainBtn").addEventListener("click", () => {
      sfx.chime();
      showerCelebration();
    });
    document.getElementById("replayAllBtn").addEventListener("click", () => {
      sfx.click();
      state.openedGifts.clear();
      renderGiftBoxes();
      go("cover");
    });
  }

  /* ==================== INIT ==================== */
  hydrate();
  seedAmbient();
  renderGiftBoxes();
  renderMemories();
  loadTrack(0, false);
  bindEvents();
  go("cover");
})();
