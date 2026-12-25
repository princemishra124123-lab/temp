/* =====================================================
   🎀 PASTEL RETRO BIRTHDAY GIFT GAME — ENGINE
   ===================================================== */

(function () {
  "use strict";

  const CFG = window.BIRTHDAY_CONFIG || {};
  const fillTokens = (str) =>
    String(str || "")
      .replaceAll("{friendName}", CFG.friendName || "Bestie")
      .replaceAll("{senderName}", CFG.senderName || "Your Friend");

  const SCREENS = ["intro", "match", "gifts", "song", "letter", "flowers", "cake"];

  const state = {
    current: "intro",
    visited: new Set(["intro"]),
    openedGifts: new Set(),
    muted: false,
    // Match game
    deck: [],
    flipped: [],
    matchedPairs: 0,
    moves: 0,
    lockBoard: false,
    // Song player
    trackIndex: 0,
    isPlaying: false,
    songsPlayedCount: 0,
    synthTimer: null,
    synthStep: 0,
    synthElapsed: 0,
    synthDuration: 36,
    likedTracks: new Set([0]),
    // Flowers
    bloomedWishes: new Set(),
    // Cake
    candlesLit: [],
    wishMade: false,
  };

  /* ==================== WEB AUDIO SOUND ENGINE ==================== */
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.14, type = "sine", volume = 0.08, delay = 0) {
    if (state.muted) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    click() {
      playTone(620, 0.07, "triangle", 0.055);
    },
    flip() {
      playTone(460, 0.08, "sine", 0.06);
      playTone(640, 0.09, "sine", 0.04, 0.03);
    },
    match() {
      playTone(523.25, 0.14, "triangle", 0.08, 0);
      playTone(659.25, 0.14, "triangle", 0.08, 0.08);
      playTone(783.99, 0.22, "triangle", 0.09, 0.16);
    },
    wrong() {
      playTone(290, 0.14, "sine", 0.06, 0);
      playTone(240, 0.18, "sine", 0.05, 0.09);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) =>
        playTone(n, 0.28, "triangle", 0.085, i * 0.1)
      );
    },
    bloom() {
      playTone(587.33, 0.14, "sine", 0.06, 0);
      playTone(880, 0.24, "sine", 0.06, 0.07);
    },
    puff() {
      if (state.muted) return;
      const ctx = ensureAudio();
      if (!ctx) return;
      const bufSize = Math.floor(ctx.sampleRate * 0.22);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 950;
      const gain = ctx.createGain();
      gain.gain.value = 0.09;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    },
    celebrate() {
      const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.25, "triangle", 0.085, i * 0.09));
    },
  };

  /* Built-in gentle lo-fi music box melodies (Hz, beats) */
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
    daydream: {
      tempoMs: 410,
      notes: [
        [392.0, 1], [493.88, 1], [587.33, 1], [493.88, 1],
        [349.23, 1], [440.0, 1], [523.25, 1], [440.0, 1],
        [329.63, 1], [392.0, 1], [493.88, 1], [587.33, 1],
        [523.25, 1.5], [493.88, 0.5], [440.0, 1], [392.0, 2],
      ],
    },
    bestie: {
      tempoMs: 320,
      notes: [
        [523.25, 0.75], [659.25, 0.75], [783.99, 1], [659.25, 0.5], [587.33, 1],
        [523.25, 0.75], [440.0, 0.75], [523.25, 1.5], [392.0, 1],
        [440.0, 0.75], [523.25, 0.75], [659.25, 1], [783.99, 1],
        [880.0, 0.75], [783.99, 0.75], [659.25, 1], [523.25, 1.5],
      ],
    },
  };

  /* ==================== TOAST ==================== */
  let toastTimer = null;
  function showToast(msg, ms = 2400) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), ms);
  }

  /* ==================== AMBIENT PETALS ==================== */
  function spawnAmbientPetals() {
    const host = document.getElementById("ambientPetals");
    if (!host) return;
    host.innerHTML = "";
    const count = 16;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.style.left = `${Math.random() * 100}%`;
      p.style.width = `${10 + Math.random() * 10}px`;
      p.style.height = `${8 + Math.random() * 7}px`;
      p.style.animationDuration = `${9 + Math.random() * 10}s`;
      p.style.animationDelay = `${-Math.random() * 14}s`;
      p.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
      p.style.opacity = `${0.4 + Math.random() * 0.45}`;
      host.appendChild(p);
    }
  }

  /* ==================== CONFETTI & HEART FX CANVAS ==================== */
  const fxCanvas = document.getElementById("fxCanvas");
  const fxCtx = fxCanvas.getContext("2d");
  let particles = [];
  let fxRaf = null;

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeFx);
  resizeFx();

  const FX_COLORS = ["#ff7ea8", "#ffd1e1", "#c9d992", "#ffe28a", "#ffffff", "#f497b6"];

  function burstFX(x, y, count = 40, mode = "confetti") {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = mode === "hearts" ? 1.8 + Math.random() * 3.8 : 3 + Math.random() * 7.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (mode === "hearts" ? 3.2 : 4.2),
        size: mode === "hearts" ? 9 + Math.random() * 8 : 6 + Math.random() * 6,
        color: FX_COLORS[Math.floor(Math.random() * FX_COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.008 + Math.random() * 0.01,
        shape: mode === "hearts" ? "heart" : Math.random() > 0.35 ? "rect" : "circle",
      });
    }
    if (!fxRaf) tickFX();
  }

  function burstCelebration() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    burstFX(w * 0.22, h * 0.35, 55, "confetti");
    burstFX(w * 0.78, h * 0.35, 55, "confetti");
    setTimeout(() => burstFX(w * 0.5, h * 0.28, 65, "hearts"), 180);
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
      p.vy += p.shape === "heart" ? 0.08 : 0.18;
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

      if (p.shape === "heart") {
        drawHeart(fxCtx, p.size);
      } else if (p.shape === "circle") {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        fxCtx.fill();
      } else {
        fxCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      }
      fxCtx.restore();
    }

    if (particles.length) {
      fxRaf = requestAnimationFrame(tickFX);
    } else {
      fxRaf = null;
      fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ==================== NAVIGATION ==================== */
  function goToScreen(id) {
    if (!SCREENS.includes(id)) return;
    if (state.current === "song" && id !== "song") {
      // Keep audio paused softly when leaving song view if desired; let's stop synth cleanly
      stopPlayback();
    }
    state.current = id;
    state.visited.add(id);

    if (["song", "letter", "flowers"].includes(id)) {
      state.openedGifts.add(id);
      renderGiftsHub();
    }

    document.querySelectorAll(".screen").forEach((s) => {
      s.classList.toggle("is-active", s.dataset.screen === id);
    });
    document.body.classList.toggle("watercolor-mode", id === "song" || id === "letter");

    document.querySelectorAll(".step-dot").forEach((dot) => {
      dot.classList.toggle("is-active", dot.dataset.go === id);
      dot.classList.toggle("is-visited", state.visited.has(dot.dataset.go));
    });

    if (id === "cake") updateKeepsakeStats();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ==================== CONFIG HYDRATION ==================== */
  function hydrateCopy() {
    document.title = fillTokens(CFG.pageTitle || document.title);

    // Intro
    setText("introWinTitle", CFG.intro?.windowTitle);
    setText("introEyebrow", CFG.intro?.eyebrow);
    setText("introHeading", CFG.intro?.heading);
    setText("introSub", CFG.intro?.subheading);
    setText("startGameBtn", CFG.intro?.buttonText);
    const ageChip = document.getElementById("introAgeChip");
    if (CFG.ageBadge) {
      ageChip.textContent = fillTokens(CFG.ageBadge);
    } else {
      ageChip.classList.add("hidden");
    }
    setText("introForChip", `For ${CFG.friendName || "Bestie"} ♡`);

    // Match
    setText("matchWinTitle", CFG.matchGame?.windowTitle);
    setText("matchPromptTop", CFG.matchGame?.promptTop);
    setText("matchPromptBadge", CFG.matchGame?.promptBadge);
    setText("matchHint", CFG.matchGame?.hint);
    setText("matchWinBadge", CFG.matchGame?.winBadge);
    setText("matchWinTitleText", CFG.matchGame?.winTitle);
    setText("matchWinMessage", CFG.matchGame?.winMessage);
    setText("replayMatchBtn", CFG.matchGame?.replayText);
    setText("verifyBtn", CFG.matchGame?.verifyText);

    // Hub
    setText("hubWinTitle", CFG.hub?.windowTitle);
    setText("hubHeading", CFG.hub?.heading);
    setText("hubSub", CFG.hub?.subheading);
    setText("goCakeBtn", CFG.hub?.bonusButton);

    // Song
    setText("songHeading", CFG.songs?.heading);
    setText("songSub", CFG.songs?.subheading);

    // Letter
    setText("letterHeading", CFG.letter?.heading);
    setText("letterSalutation", CFG.letter?.salutation);
    const letterBody = document.getElementById("letterBody");
    letterBody.innerHTML = "";
    (CFG.letter?.paragraphs || []).forEach((txt) => {
      const p = document.createElement("p");
      p.textContent = fillTokens(txt);
      letterBody.appendChild(p);
    });
    setText("letterSignOff", CFG.letter?.signOff);
    setText("letterSignature", CFG.letter?.signature);

    // Flowers
    setText("flowersWinTitle", CFG.flowers?.windowTitle);
    setText("flowersHeading", CFG.flowers?.heading);
    setText("flowersSub", CFG.flowers?.subheading);
    setText("bouquetTag", CFG.flowers?.tagText);

    // Cake
    setText("cakeWinTitle", CFG.cake?.windowTitle);
    setText("cakeHeading", CFG.cake?.heading);
    setText("cakeSub", CFG.cake?.subheading);
    setText("blowCandlesBtn", CFG.cake?.buttonText);
    setText("celebrateTitle", CFG.cake?.celebrateTitle);
    setText("celebrateMsg", CFG.cake?.celebrateMessage);
    setText("keepsakeFooter", CFG.cake?.keepsakeFooter);
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = fillTokens(val);
  }

  /* ==================== SCREEN 1: PERFECT MATCH ==================== */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function setupMatchGame() {
    const photos = (CFG.matchGame?.photos || []).slice(0, 4);
    const backLabels = CFG.matchGame?.backLabels || [
      "flip me",
      "look closer",
      "take a peek",
      "your turn",
      "one more",
      "found one?",
      "mystery",
      "tap me!",
    ];

    state.deck = shuffle(
      photos.flatMap((photo, pairId) => [
        { pairId, src: photo.src, caption: photo.caption || "", matched: false },
        { pairId, src: photo.src, caption: photo.caption || "", matched: false },
      ])
    ).map((card, i) => ({ ...card, label: backLabels[i % backLabels.length], uid: i }));

    state.flipped = [];
    state.matchedPairs = 0;
    state.moves = 0;
    state.lockBoard = false;

    document.getElementById("matchWinCard").classList.add("hidden");
    const grid = document.getElementById("matchGrid");
    grid.classList.remove("hidden");
    grid.innerHTML = "";

    const verifyBtn = document.getElementById("verifyBtn");
    verifyBtn.disabled = true;

    let cardCursor = 0;
    for (let slot = 0; slot < 9; slot++) {
      if (slot === 4) {
        const center = document.createElement("div");
        center.className = "match-center";
        center.innerHTML = `<span class="match-center-count" id="centerCount">0/4</span><span class="match-center-label">pairs found</span>`;
        grid.appendChild(center);
        continue;
      }

      const item = state.deck[cardCursor];
      const isPink = slot % 2 === 1;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `flip-card ${isPink ? "is-tint-pink" : ""}`;
      btn.dataset.uid = String(item.uid);
      btn.setAttribute("aria-label", `Hidden card: ${item.label}`);
      btn.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-face flip-front">${item.label}</div>
          <div class="flip-face flip-back">
            <img src="${item.src}" alt="${item.caption}" />
            ${item.caption ? `<span class="flip-caption">${item.caption}</span>` : ""}
          </div>
        </div>
      `;
      btn.addEventListener("click", () => onFlipCard(btn, item));
      grid.appendChild(btn);
      cardCursor++;
    }

    updateMatchCounters();
  }

  function updateMatchCounters() {
    const center = document.getElementById("centerCount");
    if (center) center.textContent = `${state.matchedPairs}/4`;
    const status = document.getElementById("matchStatus");
    if (status) {
      status.textContent =
        state.matchedPairs === 4
          ? "All pairs found! Tap Verify ♡"
          : `Matches: ${state.matchedPairs}/4 · Flips: ${state.moves}`;
    }
  }

  function onFlipCard(el, item) {
    if (state.lockBoard || item.matched || el.classList.contains("is-flipped")) return;

    sfx.flip();
    el.classList.add("is-flipped");
    state.flipped.push({ el, item });

    if (state.flipped.length < 2) return;

    state.moves++;
    state.lockBoard = true;
    const [first, second] = state.flipped;

    if (first.item.pairId === second.item.pairId) {
      first.item.matched = true;
      second.item.matched = true;
      first.el.classList.add("is-matched");
      second.el.classList.add("is-matched");
      state.matchedPairs++;
      state.flipped = [];
      state.lockBoard = false;

      sfx.match();
      const rect = second.el.getBoundingClientRect();
      burstFX(rect.left + rect.width / 2, rect.top + rect.height / 2, 18, "hearts");
      updateMatchCounters();

      if (state.matchedPairs === 4) {
        setTimeout(() => {
          document.getElementById("matchGrid").classList.add("hidden");
          document.getElementById("matchWinCard").classList.remove("hidden");
          document.getElementById("verifyBtn").disabled = false;
          sfx.win();
          burstCelebration();
        }, 520);
      }
    } else {
      sfx.wrong();
      setTimeout(() => {
        first.el.classList.add("is-wrong");
        second.el.classList.add("is-wrong");
      }, 280);
      setTimeout(() => {
        first.el.classList.remove("is-flipped", "is-wrong");
        second.el.classList.remove("is-flipped", "is-wrong");
        state.flipped = [];
        state.lockBoard = false;
      }, 820);
      updateMatchCounters();
    }
  }

  /* ==================== SCREEN 2: GIFTS HUB ==================== */
  function renderGiftsHub() {
    const grid = document.getElementById("giftsGrid");
    if (!grid) return;
    grid.innerHTML = "";

    const gifts = CFG.hub?.gifts || [];
    gifts.forEach((gift) => {
      const opened = state.openedGifts.has(gift.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `gift-card tint-${gift.tint || "pink"}`;
      card.innerHTML = `
        ${opened ? `<span class="gift-opened-badge">Opened ✓</span>` : ""}
        <img src="${gift.img}" alt="${gift.title}" />
        <span class="gift-label-pill">${gift.title}</span>
        <span class="gift-sub-note">${gift.subtitle || ""}</span>
      `;
      card.addEventListener("click", () => {
        sfx.click();
        goToScreen(gift.id);
      });
      grid.appendChild(card);
    });

    const allOpened = gifts.length > 0 && gifts.every((g) => state.openedGifts.has(g.id));
    const banner = document.getElementById("bonusBanner");
    const bonusText = document.getElementById("bonusText");
    const cakeBtn = document.getElementById("goCakeBtn");

    if (allOpened) {
      banner.classList.add("is-unlocked");
      bonusText.textContent = fillTokens(CFG.hub?.bonusUnlockedTitle || "Bonus Surprise Unlocked!");
      cakeBtn.classList.remove("hidden");
    } else {
      banner.classList.remove("is-unlocked");
      const remaining = gifts.filter((g) => !state.openedGifts.has(g.id)).length;
      bonusText.textContent =
        remaining === gifts.length
          ? fillTokens(CFG.hub?.bonusLockedText || "Unwrap all 3 gifts to unlock your birthday cake 🎂")
          : `${remaining} more gift${remaining === 1 ? "" : "s"} left to unlock the birthday cake 🎂`;
      cakeBtn.classList.add("hidden");
    }
  }

  /* ==================== SCREEN 3: SONG / VINYL PLAYER ==================== */
  const realAudio = document.getElementById("realAudio");

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, "0")}`;
  }

  function loadTrack(idx, autoPlay = false) {
    const tracks = CFG.songs?.tracks || [];
    if (!tracks.length) return;
    stopPlayback();

    state.trackIndex = (idx + tracks.length) % tracks.length;
    const t = tracks[state.trackIndex];

    document.getElementById("playerArt").src = t.coverSrc || "assets/card-1.png";
    document.getElementById("playerTitle").textContent = fillTokens(t.title);
    document.getElementById("playerArtist").textContent = fillTokens(t.artist);
    document.getElementById("playerNote").textContent = fillTokens(t.note || "");
    document.getElementById("vinylLabelText").textContent = `Track ${state.trackIndex + 1} ♡`;
    document.getElementById("playerModeTag").textContent = t.audioSrc ? "Audio Track ♪" : "Music Box ♪";

    const heartBtn = document.getElementById("playerHeartBtn");
    heartBtn.classList.toggle("is-liked", state.likedTracks.has(state.trackIndex));

    const spotify = document.getElementById("playerSpotifyLink");
    if (t.spotifyUrl) {
      spotify.href = t.spotifyUrl;
      spotify.classList.remove("hidden");
    } else {
      spotify.classList.add("hidden");
    }

    document.getElementById("playerSeek").value = 0;
    document.getElementById("playerCurTime").textContent = "0:00";

    if (t.audioSrc) {
      realAudio.src = t.audioSrc;
      document.getElementById("playerTotTime").textContent = "--:--";
    } else {
      realAudio.removeAttribute("src");
      const mel = MELODIES[t.melody] || MELODIES.birthday;
      const totalBeats = mel.notes.reduce((sum, [, b]) => sum + b, 0);
      state.synthDuration = Math.max(8, (totalBeats * mel.tempoMs) / 1000);
      document.getElementById("playerTotTime").textContent = fmtTime(state.synthDuration);
    }

    renderTrackPills();
    if (autoPlay) startPlayback();
  }

  function renderTrackPills() {
    const wrap = document.getElementById("trackPills");
    if (!wrap) return;
    wrap.innerHTML = "";
    (CFG.songs?.tracks || []).forEach((t, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `track-pill ${i === state.trackIndex ? "is-active" : ""}`;
      btn.textContent = `${i + 1}. ${t.title}`;
      btn.addEventListener("click", () => {
        sfx.click();
        loadTrack(i, true);
      });
      wrap.appendChild(btn);
    });
  }

  function updatePlayingUI() {
    document.querySelector(".mini-player").classList.toggle("is-playing", state.isPlaying);
    document.getElementById("vinylDisc").classList.toggle("is-spinning", state.isPlaying);
    document.getElementById("vinylArm").classList.toggle("is-on", state.isPlaying);
    document.getElementById("playPauseBtn").textContent = state.isPlaying ? "❚❚" : "▶";
  }

  function startPlayback() {
    const tracks = CFG.songs?.tracks || [];
    const t = tracks[state.trackIndex];
    if (!t) return;

    state.isPlaying = true;
    state.songsPlayedCount = Math.max(state.songsPlayedCount, 1);
    updatePlayingUI();

    if (t.audioSrc) {
      realAudio.play().catch(() => {
        showToast("Tap play again to start audio ♪");
        stopPlayback();
      });
      return;
    }

    // Play built-in Web Audio music-box melody
    const mel = MELODIES[t.melody] || MELODIES.birthday;
    ensureAudio();

    const playNextNote = () => {
      if (!state.isPlaying) return;
      const [freq, beats] = mel.notes[state.synthStep % mel.notes.length];
      const durSec = (beats * mel.tempoMs) / 1000;
      playTone(freq, durSec * 1.15, "triangle", 0.09);
      playTone(freq * 2, durSec * 0.7, "sine", 0.025); // soft music-box sparkle overtone

      state.synthElapsed += durSec;
      if (state.synthElapsed >= state.synthDuration) {
        state.synthElapsed = 0;
        state.synthStep = 0;
      } else {
        state.synthStep++;
      }

      document.getElementById("playerCurTime").textContent = fmtTime(state.synthElapsed);
      document.getElementById("playerSeek").value = Math.min(
        100,
        (state.synthElapsed / state.synthDuration) * 100
      );

      state.synthTimer = setTimeout(playNextNote, durSec * 1000);
    };

    playNextNote();
  }

  function stopPlayback() {
    state.isPlaying = false;
    clearTimeout(state.synthTimer);
    state.synthTimer = null;
    if (!realAudio.paused) realAudio.pause();
    updatePlayingUI();
  }

  realAudio.addEventListener("loadedmetadata", () => {
    document.getElementById("playerTotTime").textContent = fmtTime(realAudio.duration);
  });
  realAudio.addEventListener("timeupdate", () => {
    if (!realAudio.duration) return;
    document.getElementById("playerCurTime").textContent = fmtTime(realAudio.currentTime);
    document.getElementById("playerSeek").value = (realAudio.currentTime / realAudio.duration) * 100;
  });
  realAudio.addEventListener("ended", () => loadTrack(state.trackIndex + 1, true));

  /* ==================== SCREEN 5: FLOWERS ==================== */
  function renderFlowers() {
    const grid = document.getElementById("wishesGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const wishes = CFG.flowers?.wishes || [];

    wishes.forEach((w, idx) => {
      const bloomed = state.bloomedWishes.has(idx);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `wish-card ${bloomed ? "is-bloomed" : ""}`;
      card.innerHTML = bloomed
        ? `<span class="wish-bud-icon">🌷</span><p class="wish-text">${fillTokens(w.text)}</p>`
        : `<span class="wish-bud-icon">🌱</span><span class="wish-label">${w.label || `Wish ${idx + 1}`} · tap to bloom</span>`;

      card.addEventListener("click", (e) => {
        if (!state.bloomedWishes.has(idx)) {
          state.bloomedWishes.add(idx);
          sfx.bloom();
          burstFX(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 16, "hearts");
          renderFlowers();
          if (state.bloomedWishes.size === wishes.length) {
            showToast("Every tulip bloomed! All wishes sealed ♡");
            burstCelebration();
          }
        }
      });
      grid.appendChild(card);
    });

    document.getElementById("bloomCounter").textContent = `${state.bloomedWishes.size}/${wishes.length} wishes bloomed`;
  }

  /* ==================== SCREEN 6: BIRTHDAY CAKE ==================== */
  function setupCake() {
    const count = Math.max(3, Math.min(7, Number(CFG.cake?.candleCount) || 5));
    state.candlesLit = Array(count).fill(true);
    state.wishMade = false;
    document.getElementById("cakeStage").classList.remove("is-blown");
    document.getElementById("celebrateCard").classList.add("hidden");
    document.getElementById("blowCandlesBtn").classList.remove("hidden");
    renderCandles();
  }

  function renderCandles() {
    const row = document.getElementById("candlesRow");
    row.innerHTML = "";
    state.candlesLit.forEach((lit, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `candle-btn ${lit ? "" : "is-out"}`;
      btn.setAttribute("aria-label", lit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} is out`);
      btn.innerHTML = `
        <span class="candle-flame"></span>
        <span class="candle-smoke"></span>
        <span class="candle-wick"></span>
        <span class="candle-stick"></span>
      `;
      btn.addEventListener("click", () => {
        if (!state.candlesLit[idx]) return;
        state.candlesLit[idx] = false;
        sfx.puff();
        renderCandles();
        if (state.candlesLit.every((c) => !c)) {
          finishWish();
        }
      });
      row.appendChild(btn);
    });
  }

  function blowAllCandles() {
    if (state.wishMade) return;
    const litIndices = state.candlesLit
      .map((lit, i) => (lit ? i : -1))
      .filter((i) => i >= 0);

    litIndices.forEach((idx, step) => {
      setTimeout(() => {
        state.candlesLit[idx] = false;
        sfx.puff();
        renderCandles();
        if (step === litIndices.length - 1) {
          finishWish();
        }
      }, step * 110);
    });
  }

  function finishWish() {
    if (state.wishMade) return;
    state.wishMade = true;
    document.getElementById("cakeStage").classList.add("is-blown");
    document.getElementById("blowCandlesBtn").classList.add("hidden");
    document.getElementById("celebrateCard").classList.remove("hidden");
    updateKeepsakeStats();
    sfx.celebrate();
    burstCelebration();
  }

  function updateKeepsakeStats() {
    const totalWishes = (CFG.flowers?.wishes || []).length;
    const statsEl = document.getElementById("keepsakeStats");
    if (!statsEl) return;
    statsEl.innerHTML = `
      <div class="stat-chip"><strong>${state.matchedPairs}/4</strong><span>Pairs matched</span></div>
      <div class="stat-chip"><strong>${state.openedGifts.size}/3</strong><span>Gifts opened</span></div>
      <div class="stat-chip"><strong>${state.bloomedWishes.size}/${totalWishes}</strong><span>Wishes bloomed</span></div>
    `;
  }

  /* ==================== EVENT WIRING ==================== */
  function bindEvents() {
    // Mute toggle
    document.getElementById("muteBtn").addEventListener("click", () => {
      state.muted = !state.muted;
      const btn = document.getElementById("muteBtn");
      btn.classList.toggle("is-muted", state.muted);
      document.getElementById("muteIcon").textContent = state.muted ? "×" : "♪";
      document.getElementById("muteLabel").textContent = state.muted ? "Muted" : "Sound on";
      if (state.muted && state.isPlaying) {
        realAudio.muted = true;
      } else {
        realAudio.muted = false;
        sfx.click();
      }
    });

    // Global data-go buttons & HUD dots
    document.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () => {
        sfx.click();
        goToScreen(el.dataset.go);
      });
    });

    // Playful window chrome buttons
    const gags = {
      min: "No minimizing! There's confetti waiting inside ✨",
      max: "Already maximum cute! ♡",
      close: "Nice try! You have to open your birthday gift first 🎂",
    };
    document.querySelectorAll("[data-win-gag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.wrong();
        showToast(gags[btn.dataset.winGag] || "Keep playing ♡");
      });
    });

    // Intro
    document.getElementById("startGameBtn").addEventListener("click", () => {
      ensureAudio();
      sfx.match();
      goToScreen("match");
    });

    // Match
    document.getElementById("replayMatchBtn").addEventListener("click", () => {
      sfx.click();
      setupMatchGame();
    });
    document.getElementById("verifyBtn").addEventListener("click", () => {
      sfx.win();
      goToScreen("gifts");
    });

    // Gifts Hub bonus button
    document.getElementById("goCakeBtn").addEventListener("click", () => {
      sfx.match();
      goToScreen("cake");
    });

    // Song player controls
    const togglePlay = () => {
      if (state.isPlaying) {
        stopPlayback();
      } else {
        startPlayback();
      }
    };
    document.getElementById("playPauseBtn").addEventListener("click", togglePlay);
    document.getElementById("vinylToggleBtn").addEventListener("click", togglePlay);
    document.getElementById("prevTrackBtn").addEventListener("click", () => {
      sfx.click();
      loadTrack(state.trackIndex - 1, state.isPlaying);
    });
    document.getElementById("nextTrackBtn").addEventListener("click", () => {
      sfx.click();
      loadTrack(state.trackIndex + 1, state.isPlaying);
    });
    document.getElementById("playerHeartBtn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (state.likedTracks.has(state.trackIndex)) {
        state.likedTracks.delete(state.trackIndex);
        btn.classList.remove("is-liked");
      } else {
        state.likedTracks.add(state.trackIndex);
        btn.classList.add("is-liked");
        sfx.bloom();
        const r = btn.getBoundingClientRect();
        burstFX(r.left + r.width / 2, r.top, 10, "hearts");
      }
    });
    document.getElementById("playerSeek").addEventListener("input", (e) => {
      const pct = Number(e.target.value) / 100;
      const t = (CFG.songs?.tracks || [])[state.trackIndex];
      if (t && t.audioSrc && realAudio.duration) {
        realAudio.currentTime = pct * realAudio.duration;
      } else {
        const mel = MELODIES[t?.melody] || MELODIES.birthday;
        state.synthElapsed = pct * state.synthDuration;
        state.synthStep = Math.floor(pct * mel.notes.length);
        document.getElementById("playerCurTime").textContent = fmtTime(state.synthElapsed);
      }
    });
    document.getElementById("songNextBtn").addEventListener("click", () => {
      sfx.click();
      goToScreen(state.openedGifts.has("letter") ? "flowers" : "letter");
    });

    // Letter interactions
    document.getElementById("letterSignatureBtn").addEventListener("click", (e) => {
      sfx.bloom();
      const r = e.currentTarget.getBoundingClientRect();
      burstFX(r.left + r.width / 2, r.top, 22, "hearts");
    });
    document.getElementById("letterCatBtn").addEventListener("click", (e) => {
      sfx.bloom();
      const r = e.currentTarget.getBoundingClientRect();
      burstFX(r.left + r.width / 2, r.top + r.height / 3, 18, "hearts");
      showToast("Purr~ Happy Birthday!! ♡");
    });
    document.getElementById("letterNextBtn").addEventListener("click", () => {
      sfx.click();
      goToScreen(state.openedGifts.has("flowers") ? "cake" : "flowers");
    });

    // Flowers interactions
    document.getElementById("shakeBouquetBtn").addEventListener("click", () => {
      const img = document.getElementById("bouquetImg");
      img.classList.remove("is-shaking");
      void img.offsetWidth;
      img.classList.add("is-shaking");
      sfx.bloom();
      const r = img.getBoundingClientRect();
      burstFX(r.left + r.width / 2, r.top + 40, 36, "confetti");
    });
    document.getElementById("flowersNextBtn").addEventListener("click", () => {
      sfx.click();
      goToScreen("cake");
    });

    // Cake finale
    document.getElementById("blowCandlesBtn").addEventListener("click", blowAllCandles);
    document.getElementById("relightBtn").addEventListener("click", () => {
      sfx.click();
      setupCake();
    });
    document.getElementById("restartAllBtn").addEventListener("click", () => {
      sfx.click();
      state.openedGifts.clear();
      state.bloomedWishes.clear();
      setupMatchGame();
      renderGiftsHub();
      renderFlowers();
      setupCake();
      goToScreen("intro");
    });
  }

  /* ==================== INIT ==================== */
  hydrateCopy();
  spawnAmbientPetals();
  setupMatchGame();
  renderGiftsHub();
  loadTrack(0, false);
  renderFlowers();
  setupCake();
  bindEvents();
  goToScreen("intro");
})();
