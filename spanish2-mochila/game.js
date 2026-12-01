/* ¿Qué hay en mi mochila? Unit 2 interactive game.
   Kid UI in Spanish; teacher strip in English (Pizarra mode).
   No build step. window.Juego is a test hook used by tests/check.py. */
(function () {
  "use strict";

  /* ---------- Content ---------- */
  // 6 "un" + 6 "una". Clasifica draws 10 with 4, 5 or 6 "una" (40-60%).
  const ITEMS = [
    { id: "lapiz", word: "lápiz", art: "un", src: "assets/img/lapiz.webp", desc: "lápiz amarillo" },
    { id: "libro", word: "libro", art: "un", src: "assets/img/libro.webp", desc: "libro amarillo" },
    { id: "cuaderno", word: "cuaderno", art: "un", src: "assets/img/cuaderno.webp", desc: "cuaderno morado" },
    { id: "borrador", word: "borrador", art: "un", src: "assets/img/borrador.webp", desc: "borrador morado y rosado" },
    { id: "sacapuntas", word: "sacapuntas", art: "un", src: "assets/img/sacapuntas.webp", desc: "sacapuntas de metal plateado" },
    { id: "marcador", word: "marcador", art: "un", src: "assets/img/marcador.webp", desc: "marcador rojo" },
    { id: "regla", word: "regla", art: "una", src: "assets/img/regla.webp", desc: "regla amarilla" },
    { id: "tijera", word: "tijera", art: "una", src: "assets/img/tijera.webp", desc: "tijera amarilla" },
    { id: "carpeta", word: "carpeta", art: "una", src: "assets/img/carpeta.webp", desc: "carpeta morada" },
    { id: "cartuchera", word: "cartuchera", art: "una", src: "assets/img/cartuchera.webp", desc: "cartuchera morada" },
    { id: "tiza", word: "tiza", art: "una", src: "assets/img/tiza.webp", desc: "una tiza blanca" },
    { id: "grapadora", word: "grapadora", art: "una", src: "assets/img/grapadora.webp", desc: "grapadora roja" }
  ];
  const byId = (id) => ITEMS.find((x) => x.id === id);

  const ROUNDS = [
    { id: "escucha", name: "Escucha", say: "Escucha y toca." },
    { id: "clasifica", name: "Un o una", say: "Pon cada cosa con un o con una." },
    { id: "empaca", name: "Empaca", say: "Escucha. Busca la cosa y elige el bolsillo un o una." },
    { id: "tienes", name: "¿Tienes…?", say: "Mira tu mochila. Elige la respuesta correcta." }
  ];
  const ESCUCHA_N = 6;    // 3 un + 3 una
  const CLASIFICA_N = 10; // drawn from the 12-item bank
  const EMPACA_N = 5;
  const TIENES_N = 6;     // 3 yes + 3 no
  const SCORED_TOTAL = ESCUCHA_N + CLASIFICA_N + EMPACA_N + TIENES_N; // 27 (stars)
  const EVALUATED_ITEMS = CLASIFICA_N + EMPACA_N + TIENES_N; // 21 (ABCD / Kirkpatrick N2)

  /* ---------- State (one reset for everything) ---------- */
  const state = {};
  function reset() {
    stopSpeak();
    setBusy(false);
    clearHold();
    clearFx();
    Object.assign(state, {
      screen: "start",
      round: -1,
      busy: false,
      attempts: 0,
      firstTry: 0,
      scored: new Set(),
      roundStats: ROUNDS.map(() => ({ ok: 0, total: 0, pocketOk: 0, pocketTotal: 0, objectOk: 0, objectTotal: 0, pocketHinted: 0, objectHinted: 0 })),
      missesByItem: {},
      objectTried: new Set(),
      pocketTried: new Set(),
      queue: [],
      qIndex: 0,
      missesThis: 0,
      consecArticleMiss: 0,
      articleMissed: new Set(),
      hintQueued: false,
      hintItemId: null,
      hintAllLabels: false,
      hintsUsed: 0,
      hintedIds: [],
      tray: [],
      sorted: { un: [], una: [] },
      packList: [],
      bag: [],
      questions: [],
      currentOpts: [],
      held: null,
      token: (state.token || 0) + 1
    });
    document.body.dataset.screen = "start";
  }
  const prefs = { voice: true, sfx: true, teacher: false };

  /* ---------- DOM helpers ---------- */
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const live = $("live");
  const teacherSay = $("teacher-say");
  const bubble = $("bubble");
  const mascot = $("mascot");
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function announce(msg) {
    const tok = state.token;
    live.textContent = "";
    requestAnimationFrame(() => { if (tok !== state.token) return; live.textContent = msg; });
  }
  function say(text, mood) {
    bubble.textContent = text;
    mascot.dataset.mood = mood || "idle";
    if (mood === "happy") {
      const tok = state.token;
      setTimeout(() => {
        if (tok !== state.token) return;
        if (mascot.dataset.mood === "happy") mascot.dataset.mood = "idle";
      }, 600);
    }
  }
  function setTeacher(on) {
    prefs.teacher = on;
    document.body.classList.toggle("teacher", on);
    $("btn-teacher").setAttribute("aria-pressed", on ? "true" : "false");
    teacherSay.hidden = !on || !teacherSay.textContent;
  }
  function setSay(en) {
    teacherSay.textContent = en ? "SAY: " + en : "";
    teacherSay.hidden = !prefs.teacher || !en;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const withArt = (it) => `${it.art} ${it.word}`;
  const tengo = (it) => `Tengo ${withArt(it)}.`;
  const siTengo = (it) => `Sí, tengo ${withArt(it)}.`;
  const noTengo = (it) => `No, no tengo ${withArt(it)}.`;
  const packLines = (it) => [`Busca: ${it.word}.`, "Elige el bolsillo un o una."];
  const packPrompt = (it) => `Busca: ${it.word}. Elige el bolsillo un o una.`;
  const HINT_LINE = "Pista: mira la etiqueta.";
  const listSentence = (items) => {
    const parts = items.map(withArt);
    if (parts.length === 1) return parts[0];
    return parts.slice(0, -1).join(", ") + " y " + parts[parts.length - 1];
  };
  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  /* ---------- Voice: pre-recorded MP3s (Dalia) first, Web Speech only as fallback ---------- */
  const AUDIO_BASE = "assets/audio/";
  const AUDIO_MANIFEST = window.AUDIO_MANIFEST || {};
  const AUDIO_DURATION = window.AUDIO_DURATION || {};
  const hasRecorded = Object.keys(AUDIO_MANIFEST).length > 0;
  let esVoice = null;
  let lastSpoken = [];
  let voicesChecked = false;
  let audioUnlocked = false;
  let currentAudio = null;
  let playToken = 0;
  const speechLog = [];

  function findSpanishVoice() {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const norm = (v) => (v.lang || "").replace("_", "-").toLowerCase();
    const pref = ["es-419", "es-mx", "es-us", "es-co", "es-ar", "es-cl", "es-pe", "es-es"];
    for (const code of pref) {
      const v = voices.find((x) => norm(x).startsWith(code));
      if (v) return v;
    }
    return voices.find((x) => norm(x).startsWith("es")) || null;
  }
  function refreshVoices() {
    esVoice = findSpanishVoice();
    // Banner only if we have no recorded clips AND no Spanish system voice.
    const missing = !hasRecorded && !esVoice;
    document.body.classList.toggle("no-voice", missing && voicesChecked);
    $("voice-banner").hidden = !(missing && voicesChecked);
    if (voicesChecked) rerenderReadWord();
  }
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
    refreshVoices();
  }
  setTimeout(() => { voicesChecked = true; refreshVoices(); }, 400);
  function hasVoice() { return hasRecorded || !!esVoice; }
  function audioWillPlay() { return !!(prefs.voice && (hasRecorded || esVoice)); }

  function unlockAudio() {
    const c = ctx();
    if (c && c.state === "suspended") c.resume();
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      const prime = new Audio(AUDIO_BASE + "silence.mp3");
      prime.volume = 0.01;
      const p = prime.play();
      if (p && p.then) p.then(() => { prime.pause(); prime.currentTime = 0; }).catch(() => {});
    } catch (_) { /* ignore */ }
  }
  function onFirstGesture() {
    unlockAudio();
  }
  document.addEventListener("pointerdown", onFirstGesture, true);
  document.addEventListener("keydown", onFirstGesture, true);
  document.addEventListener("click", onFirstGesture, true);

  function stopSpeak() {
    playToken += 1;
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.removeAttribute("src"); currentAudio.load(); } catch (_) { /* ignore */ }
      currentAudio = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function sentenceParts(items) {
    const parts = ["En mi mochila tengo"];
    items.forEach((it, i) => {
      if (items.length > 1 && i === items.length - 1) parts.push("y " + withArt(it));
      else parts.push(withArt(it));
    });
    return parts;
  }

  let playingResolvers = [];
  function notifyAudioPlaying() {
    const rs = playingResolvers.splice(0);
    rs.forEach((fn) => fn(true));
  }
  function waitForAudioPlaying(ms) {
    if (currentAudio && !currentAudio.paused && !currentAudio.ended) return Promise.resolve(true);
    if (window.speechSynthesis && window.speechSynthesis.speaking) return Promise.resolve(true);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (v) => { if (settled) return; settled = true; resolve(v); };
      const wrapped = (v) => { clearTimeout(t); finish(v); };
      const t = setTimeout(() => {
        const i = playingResolvers.indexOf(wrapped);
        if (i >= 0) playingResolvers.splice(i, 1);
        finish(false);
      }, ms);
      playingResolvers.push(wrapped);
    });
  }

  function sequenceDurationMs(texts) {
    const list = (Array.isArray(texts) ? texts : [texts]).filter((t) => t && String(t).trim());
    let sum = 0;
    for (const t of list) {
      const file = AUDIO_MANIFEST[t];
      const ms = file && AUDIO_DURATION[file];
      sum += (typeof ms === "number" && ms > 0) ? ms : 4000;
    }
    return sum;
  }
  function audioCapMs(texts) {
    const list = texts == null ? lastSpoken : texts;
    const n = (Array.isArray(list) ? list : [list]).filter((t) => t && String(t).trim()).length;
    if (!n) return 5000;
    return Math.max(5000, sequenceDurationMs(list) + 2000);
  }

  function speak(texts) {
    const list = (Array.isArray(texts) ? texts : [texts]).filter((t) => t && String(t).trim());
    lastSpoken = list.slice();
    if (list.length) speechLog.push(...list);
    if (!prefs.voice || !list.length) return Promise.resolve(false);
    unlockAudio();
    stopSpeak();
    const tok = playToken;
    return new Promise((resolve) => {
      const playList = (i) => {
        if (tok !== playToken) { resolve(false); return; }
        if (i >= list.length) { resolve(true); return; }
        playOne(list[i], tok).then(() => {
          if (tok !== playToken) { resolve(false); return; }
          playList(i + 1);
        });
      };
      playList(0);
    });
  }

  function playOne(text, tok) {
    const file = AUDIO_MANIFEST[text];
    if (file) {
      return new Promise((resolve) => {
        if (tok !== playToken) { resolve(false); return; }
        const a = new Audio(AUDIO_BASE + file);
        currentAudio = a;
        let fellBack = false;
        const done = (ok) => {
          if (currentAudio === a) currentAudio = null;
          resolve(ok);
        };
        const toWeb = () => {
          // onerror and play().catch can both fire. The second call must not
          // resolve the promise early: wait for the system voice (or its cap).
          if (fellBack) return;
          fellBack = true;
          if (currentAudio === a) currentAudio = null;
          speakWeb(text, tok).then(done);
        };
        a.onended = () => done(true);
        a.onplaying = notifyAudioPlaying;
        a.onerror = toWeb;
        const p = a.play();
        if (p && p.catch) p.catch(toWeb);
      });
    }
    return speakWeb(text, tok);
  }

  function isSpeaking() {
    if (currentAudio && !currentAudio.paused && !currentAudio.ended) return true;
    if (window.speechSynthesis && window.speechSynthesis.speaking) return true;
    return false;
  }

  function speakWeb(text, tok) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis || !esVoice) { resolve(false); return; }
      if (tok !== playToken) { resolve(false); return; }
      const u = new SpeechSynthesisUtterance(text);
      try {
        u.voice = esVoice;
      } catch (_) { /* a test stub may not be a real SpeechSynthesisVoice */ }
      u.lang = (esVoice && esVoice.lang) || "es-MX";
      u.rate = 0.88;
      let settled = false;
      const finish = (ok) => { if (settled) return; settled = true; clearTimeout(capTimer); resolve(ok); };
      const capTimer = setTimeout(() => finish(false), audioCapMs([text]));
      u.onstart = notifyAudioPlaying;
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      try {
        window.speechSynthesis.speak(u);
      } catch (_) {
        finish(false);
      }
    });
  }

  function allSpokenPhrases() {
    return Object.keys(AUDIO_MANIFEST);
  }

  /* ---------- Sound effects (Web Audio, no files) ---------- */
  let actx = null;
  function ctx() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  function tone(freq, start, dur, type, gain) {
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, c.currentTime + start);
    g.gain.setValueAtTime(0.0001, c.currentTime + start);
    g.gain.exponentialRampToValueAtTime(gain || 0.18, c.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + start);
    o.stop(c.currentTime + start + dur + 0.05);
  }
  const sfx = {
    tap() { if (prefs.sfx) tone(660, 0, 0.08, "triangle", 0.08); },
    ok() { if (!prefs.sfx) return; tone(784, 0, 0.14, "triangle"); tone(1047, 0.1, 0.22, "triangle"); },
    oops() { if (!prefs.sfx) return; tone(330, 0, 0.16, "sine", 0.12); tone(262, 0.12, 0.2, "sine", 0.1); },
    whoosh() {
      if (!prefs.sfx) return;
      const c = ctx(); if (!c) return;
      const o = c.createOscillator(); const g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(300, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(900, c.currentTime + 0.25);
      g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.1, c.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.3);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.35);
    },
    round() { if (!prefs.sfx) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.18, "triangle", 0.14)); },
    fanfare() { if (!prefs.sfx) return; [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.26, "square", 0.07)); }
  };

  /* ---------- FX canvas: confetti + sparkles ---------- */
  const fx = $("fx");
  const fctx = fx.getContext("2d");
  let parts = [];
  let fxRunning = false;
  function sizeFx() { fx.width = window.innerWidth; fx.height = window.innerHeight; }
  window.addEventListener("resize", sizeFx);
  sizeFx();
  function clearFx() {
    parts = [];
    if (fctx && fx) fctx.clearRect(0, 0, fx.width, fx.height);
    document.querySelectorAll("img.fly").forEach((n) => n.remove());
  }
  const FX_COLORS = ["#0F7C80", "#6B4FBB", "#F2B705", "#B8336A", "#1F6FD1", "#1A7F44"];
  function burst(x, y, n, spread) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (spread || 6) * (0.4 + Math.random());
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3, g: 0.22, life: 60 + Math.random() * 30,
        c: FX_COLORS[i % FX_COLORS.length], r: 3 + Math.random() * 4, star: Math.random() < 0.35, rot: Math.random() * 6 });
    }
    runFx();
  }
  function confetti() {
    if (reduceMotion) return;
    for (let i = 0; i < 140; i++) {
      parts.push({ x: Math.random() * fx.width, y: -20 - Math.random() * fx.height * 0.4, vx: (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 3, g: 0.04, life: 200 + Math.random() * 80, c: FX_COLORS[i % FX_COLORS.length],
        r: 4 + Math.random() * 4, star: false, rot: Math.random() * 6, rect: true });
    }
    runFx();
  }
  function drawStar(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fill();
  }
  function runFx() {
    if (fxRunning) return;
    fxRunning = true;
    const step = () => {
      fctx.clearRect(0, 0, fx.width, fx.height);
      parts = parts.filter((p) => p.life > 0 && p.y < fx.height + 40);
      parts.forEach((p) => {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life -= 1; p.rot += 0.1;
        fctx.fillStyle = p.c;
        fctx.globalAlpha = Math.max(0, Math.min(1, p.life / 40));
        if (p.star) drawStar(fctx, p.x, p.y, p.r * 1.6);
        else if (p.rect) { fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); fctx.restore(); }
        else { fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); fctx.fill(); }
      });
      fctx.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(step);
      else { fxRunning = false; fctx.clearRect(0, 0, fx.width, fx.height); }
    };
    requestAnimationFrame(step);
  }
  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  // Item flies in an arc from a card to a target (decorative; skipped with reduced motion).
  function flyArc(fromEl, toEl, src) {
    return new Promise((resolve) => {
      const tok = state.token;
      const finish = (el) => { if (el && el.parentNode) el.remove(); resolve(); };
      if (reduceMotion || !fromEl || !toEl || !fromEl.animate) { resolve(); return; }
      const a = centerOf(fromEl);
      const b = centerOf(toEl);
      const img = document.createElement("img");
      img.src = src; img.alt = ""; img.className = "fly";
      Object.assign(img.style, { position: "fixed", left: "0", top: "0", width: "96px", height: "96px", objectFit: "contain",
        zIndex: 26, pointerEvents: "none" });
      document.body.appendChild(img);
      const peak = Math.min(a.y, b.y) - 140;
      const frames = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const x = a.x + (b.x - a.x) * t - 48;
        const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * peak + t * t * b.y - 48;
        frames.push({ transform: `translate(${x}px, ${y}px) rotate(${t * 300}deg) scale(${1 - t * 0.45})`, opacity: t > 0.9 ? 0.2 : 1 });
      }
      const anim = img.animate(frames, { duration: 620, easing: "cubic-bezier(.3,.7,.4,1)" });
      const watch = setInterval(() => {
        if (tok !== state.token) {
          clearInterval(watch);
          try { anim.cancel(); } catch (_) { /* ignore */ }
          finish(img);
        }
      }, 40);
      anim.onfinish = () => { clearInterval(watch); finish(img); };
      anim.oncancel = () => { clearInterval(watch); finish(img); };
    });
  }

  /* ---------- Scoring (each scored item once) ---------- */
  function score(key, ok, itemId) {
    if (state.scored.has(key)) return false;
    state.scored.add(key);
    const hinted = !!(itemId && state.hintedIds.includes(itemId));
    if (hinted) ok = false;
    state.attempts += 1;
    const rs = state.roundStats[state.round];
    if (rs) { rs.total += 1; if (ok) rs.ok += 1; }
    if (ok) state.firstTry += 1;
    else if (itemId && !hinted) state.missesByItem[itemId] = (state.missesByItem[itemId] || 0) + 1;
    renderProgress();
    return true;
  }
  function renderProgress() {
    $("scoreline").textContent = state.attempts ? `A la primera: ${state.firstTry} de ${state.attempts}` : "";
  }

  /* ---------- Chrome: map, progress, busy ---------- */
  function renderMap() {
    const map = $("map");
    const inGame = state.screen !== "start";
    map.hidden = !inGame;
    $("progress").hidden = !inGame || state.screen === "fiesta";
    $("btn-home").hidden = !inGame;
    if (!inGame) return;
    map.innerHTML = ROUNDS.map((r, i) => {
      let cls = "step";
      if (state.screen === "fiesta" || i < state.round) cls += " done";
      else if (i === state.round) cls += " now";
      const status = cls.includes("done") ? "hecha" : cls.includes("now") ? "ahora" : "pendiente";
      return `<span class="${cls}" aria-label="Ronda ${i + 1}, ${r.name}, ${status}"><span class="num" aria-hidden="true">${i + 1}</span>${r.name}</span>`;
    }).join("");
  }
  function setBusy(on) {
    state.busy = on;
    document.body.classList.toggle("is-busy", on);
  }
  // Run fn after ms unless the game was reset meanwhile.
  function later(ms, fn) {
    const tok = state.token;
    setBusy(true);
    setTimeout(() => { if (tok !== state.token) return; setBusy(false); fn(); }, reduceMotion ? Math.min(ms, 350) : ms);
  }
  // Wait for a speak() promise (and a minimum pause), with a cap and a session token.
  function afterAudio(speakPromise, minMs, fn, capMs) {
    const tok = state.token;
    setBusy(true);
    const min = reduceMotion ? Math.min(minMs, 300) : minMs;
    // Cap covers the whole sequence from first play, not a flat 5 s.
    // Reduced motion only shortens the minimum pause, never the cap.
    const cap = (typeof capMs === "number" && capMs > 0) ? capMs : audioCapMs(lastSpoken);
    const finished = Promise.resolve(speakPromise).then(() => {}, () => {});
    const audio = new Promise((resolve) => {
      let done = false;
      const end = () => { if (!done) { done = true; resolve(); } };
      finished.then(end);
      waitForAudioPlaying(cap).then((didPlay) => {
        if (!didPlay) end();
        else setTimeout(end, cap);
      });
    });
    const floor = new Promise((r) => setTimeout(r, min));
    Promise.all([audio, floor]).then(() => {
      if (tok !== state.token) return;
      setBusy(false);
      fn();
    });
  }
  function focusPrompt() {
    const p = stage.querySelector(".prompt") || stage.querySelector("#btn-start") || stage.querySelector("[data-testid='start-btn']");
    if (!p) return;
    if (p.tagName !== "BUTTON" && p.getAttribute("tabindex") == null) p.setAttribute("tabindex", "-1");
    try { p.focus({ preventScroll: true }); } catch (_) { try { p.focus(); } catch (__) { /* ignore */ } }
  }
  function focusFirstTarget() {
    const t = stage.querySelector("[data-basket], [data-pocket]");
    if (!t) return;
    try { t.focus({ preventScroll: true }); } catch (_) { try { t.focus(); } catch (__) { /* ignore */ } }
  }
  function setScreen(name) {
    state.screen = name;
    document.body.dataset.screen = name;
  }
  function setFeedback(text, ok) {
    const el = stage.querySelector(".feedback");
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("ok", !!ok);
  }
  function flagWrong(el) {
    if (!el) return;
    const tok = state.token;
    el.classList.remove("wrong");
    void el.offsetWidth;
    el.classList.add("wrong");
    setTimeout(() => { if (tok !== state.token) return; el.classList.remove("wrong"); }, 900);
  }

  /* ---------- Start ---------- */
  function startScreen() {
    reset();
    $("kicker").textContent = "Unidad 2";
    $("title").textContent = "¿Qué hay en mi mochila?";
    setSay("");
    renderMap();
    renderProgress();
    say("¡Hola! Soy Mochi. ¿Jugamos?", "happy");
    stage.innerHTML = `
      <section class="hero enter" data-testid="start">
        <div class="pack-shot">
          <img src="assets/img/mochila-abierta.webp" alt="Una mochila abierta y vacía">
        </div>
        <div>
          <span class="badge">Escucha, clasifica y di</span>
          <p class="lead" style="margin-top:14px">Practica <strong>un</strong> y <strong>una</strong> con doce cosas de la escuela.</p>
          <ol class="steps" aria-label="Las 4 rondas">
            <li><strong>1</strong> Escucha</li>
            <li><strong>2</strong> Un o una</li>
            <li><strong>3</strong> Empaca</li>
            <li><strong>4</strong> ¿Tienes…?</li>
          </ol>
          <div class="actions">
            <button class="btn" type="button" id="btn-start" data-testid="start-btn">¡Jugar!</button>
            <button class="speak-btn" type="button" id="btn-hear-intro" aria-label="Escuchar las instrucciones">🔊</button>
          </div>
        </div>
      </section>`;
    $("btn-start").onclick = () => { sfx.tap(); startGame(); };
    $("btn-hear-intro").onclick = () => speak("Vamos a practicar un y una. Escucha, clasifica y empaca tu mochila. Toca Jugar.");
    announce("Pantalla de inicio. Pulsa Jugar.");
    focusPrompt();
  }

  function startGame() {
    unlockAudio();
    reset();
    beginRound(0);
  }

  // Splash between rounds, then the round itself.
  function beginRound(i) {
    clearFx();
    state.round = i;
    setScreen(ROUNDS[i].id);
    state.missesThis = 0;
    state.qIndex = 0;
    $("kicker").textContent = `Unidad 2 · Ronda ${i + 1} de 4`;
    $("title").textContent = "¿Qué hay en mi mochila?";
    renderMap();
    renderProgress();
    sfx.round();
    say(ROUNDS[i].say, "happy");
    stage.innerHTML = `
      <section class="splash enter" data-testid="splash">
        <p class="splash-num">Ronda ${i + 1}</p>
        <h2 class="prompt">${ROUNDS[i].name}</h2>
        <p class="lead" style="margin:0 auto">${ROUNDS[i].say}</p>
      </section>`;
    const uttered = speak(ROUNDS[i].say);
    announce(`Ronda ${i + 1}: ${ROUNDS[i].name}. ${ROUNDS[i].say}`);
    focusPrompt();
    afterAudio(uttered, 700, () => [setupEscucha, setupClasifica, setupEmpaca, setupTienes][i]());
  }

  /* ---------- Round 1: Escucha (worked example: tags + colors visible) ---------- */
  function setupEscucha() {
    const un = shuffle(ITEMS.filter((x) => x.art === "un")).slice(0, ESCUCHA_N / 2);
    const una = shuffle(ITEMS.filter((x) => x.art === "una")).slice(0, ESCUCHA_N / 2);
    state.queue = shuffle(un.concat(una));
    state.qIndex = 0;
    setSay("Model: '¿Qué hay en mi mochila? ¡Un lápiz!' Children tap the picture. Labels and colors are visible here as the worked example.");
    drawEscucha();
  }
  function escuchaLine(it) { return `¿Qué hay en mi mochila? ¡${cap(withArt(it))}!`; }
  function drawEscucha() {
    const item = state.queue[state.qIndex];
    if (!item) return;
    const grid = shuffle(ITEMS);
    stage.innerHTML = `
      <div class="prompt-row">
        <p class="prompt">Toca lo que oyes</p>
        <button class="speak-btn" type="button" id="btn-instr" aria-label="Escuchar la consigna">🔊</button>
      </div>
      <div class="actions" style="justify-content:center">
        <button class="btn" type="button" id="btn-play" data-testid="play-audio">Escucha</button>
      </div>
      <p class="read-word" id="read-word" data-testid="read-word" ${audioWillPlay() ? "hidden" : ""}>${cap(withArt(item))}</p>
      <p class="feedback" data-testid="feedback"></p>
      <ul class="play-grid plain-list" data-testid="listen-grid">
        ${grid.map((it) => `<li><button type="button" class="pic ${it.art}" data-id="${it.id}" aria-label="${withArt(it)}">
          <span class="tag ${it.art}" aria-hidden="true">${it.art}</span>
          <img src="${it.src}" alt=""></button></li>`).join("")}
      </ul>
      <p class="count" aria-hidden="true">${state.qIndex + 1} / ${state.queue.length}</p>`;
    $("btn-play").onclick = () => speak(escuchaLine(item));
    $("btn-instr").onclick = () => speak("Toca lo que oyes.");
    stage.querySelectorAll(".pic").forEach((el) => el.addEventListener("click", () => guessListen(el.dataset.id, el)));
    bindRoving(stage.querySelector(".play-grid"), ".pic");
    say("Escucha y toca.", "idle");
    announce(`Pregunta ${state.qIndex + 1} de ${state.queue.length}. Pulsa Escucha y toca la foto.`);
    speak(escuchaLine(item));
    focusPrompt();
  }
  function guessListen(id, el) {
    if (state.busy || state.screen !== "escucha") return;
    const item = state.queue[state.qIndex];
    if (!item || !el || el.getAttribute("aria-disabled") === "true") return;
    const key = "e:" + state.qIndex;
    if (id === item.id) {
      score(key, state.missesThis === 0, item.id);
      el.classList.add("correct");
      stage.querySelectorAll(".pic").forEach((b) => { b.disabled = true; });
      sfx.ok();
      const c = centerOf(el); burst(c.x, c.y, 24);
      setFeedback(`¡Sí! ${tengo(item)}`, true);
      say("¡Muy bien!", "happy");
      announce(`Sí. ${tengo(item)}`);
      const uttered = speak(tengo(item));
      state.qIndex += 1;
      state.missesThis = 0;
      afterAudio(uttered, 400, () => (state.qIndex >= state.queue.length ? roundDone(1) : drawEscucha()));
    } else {
      state.missesThis += 1;
      score(key, false, item.id);
      el.setAttribute("aria-disabled", "true");
      flagWrong(el);
      sfx.oops();
      setFeedback("Todavía no. Escucha otra vez.");
      say("¡Casi! Escucha otra vez.", "think");
      announce("Todavía no. Escucha otra vez.");
      speak(escuchaLine(item));
      if (state.missesThis >= 2) {
        const right = stage.querySelector(`.pic[data-id="${item.id}"]`);
        if (right) right.classList.add("correct");
        setFeedback(`Mira: ${withArt(item)}.`);
      }
    }
  }
  function rerenderReadWord() {
    const rw = $("read-word");
    if (rw) rw.hidden = audioWillPlay();
  }

  /* ---------- Round 2: Clasifica (labels hidden; hint after 2 article misses) ---------- */
  function setupClasifica() {
    const un = shuffle(ITEMS.filter((x) => x.art === "un"));
    const una = shuffle(ITEMS.filter((x) => x.art === "una"));
    const nUna = [4, 5, 6][Math.floor(Math.random() * 3)];
    state.tray = shuffle(una.slice(0, nUna).concat(un.slice(0, CLASIFICA_N - nUna)));
    state.sorted = { un: [], una: [] };
    state.consecArticleMiss = 0;
    state.articleMissed = new Set();
    state.hintQueued = false;
    state.hintItemId = null;
    state.hintAllLabels = false;
    setSay("Children drag each object to un or una. Cards start without labels; they decide.");
    drawSort();
    say("¿Un o una? Arrastra cada cosa.", "idle");
  }
  function plainCard(it, extra) {
    const showLabel = state.hintAllLabels || state.hintItemId === it.id;
    const tag = showLabel
      ? `<span class="tag ${it.art}" data-testid="hint-tag">${it.art}</span>`
      : "";
    const label = showLabel
      ? `${it.word}, pista: ${it.art}. Pulsa para tomar.`
      : `${it.word}. Pulsa para tomar.`;
    return `<button type="button" class="item plain${showLabel ? " hinted" : ""} ${extra || ""}" data-id="${it.id}"${showLabel ? ' data-hinted="true"' : ""} aria-label="${label}">
      ${tag}<img src="${it.src}" alt=""></button>`;
  }
  function placedCard(it) {
    return `<div class="item ${it.art} placed" data-placed="${it.id}">
      <span class="tag ${it.art}" aria-hidden="true">${it.art}</span>
      <img src="${it.src}" alt="${withArt(it)}"></div>`;
  }
  function drawSort() {
    const done = state.tray.length === 0;
    stage.innerHTML = `
      <div class="prompt-row">
        <p class="prompt">Pon cada cosa con <span class="art">un</span> o <span class="art una">una</span></p>
        <button class="speak-btn" type="button" id="btn-instr" aria-label="Escuchar la consigna">🔊</button>
      </div>
      <p class="feedback" data-testid="feedback"></p>
      <div class="sort-wrap">
        <div class="baskets">
          ${["un", "una"].map((art) => `<div class="basket ${art}" data-basket="${art}" role="button" tabindex="0" aria-label="Caja ${art}">
            <h3 aria-hidden="true">${art}</h3>${state.sorted[art].map(placedCard).join("")}</div>`).join("")}
        </div>
        <div class="tray" data-testid="sort-tray">${state.tray.map((it) => plainCard(it)).join("")}</div>
      </div>
      <div class="actions" style="justify-content:center">
        <button class="btn" type="button" id="btn-next" data-testid="sort-done" ${done ? "" : "disabled"}>Siguiente</button>
      </div>`;
    $("btn-instr").onclick = () => speak("Pon cada cosa con un o con una.");
    bindDrag(stage, onSortDrop);
    bindRoving(stage.querySelector(".tray"), ".item");
    const next = $("btn-next");
    next.onclick = () => { if (state.busy || state.tray.length) return; next.disabled = true; sfx.tap(); beginRound(2); };
    focusPrompt();
  }
  function onSortDrop(id, target) {
    if (state.busy || state.screen !== "clasifica") return;
    const art = target && target.dataset.basket;
    const it = byId(id);
    if (!it || !art || !state.tray.some((x) => x.id === id)) return; // placed tiles are locked
    const key = "c:" + id;
    if (art === it.art) {
      score(key, true, id);
      if (state.hintItemId === id) state.hintItemId = null;
      state.tray = state.tray.filter((x) => x.id !== id);
      state.sorted[art].push(it);
      sfx.ok();
      const c = centerOf(target); burst(c.x, c.y, 18);
      speak(withArt(it));
      announce(`¡Sí! ${withArt(it)}.`);
      drawSort();
      setFeedback(`¡Sí! ${cap(withArt(it))}.`, true);
      say("¡Bien hecho!", "happy");
      if (!state.tray.length) {
        say("¡Todas en su caja!", "happy");
        confetti();
        sfx.round();
        const next = $("btn-next"); if (next) next.focus();
      }
    } else {
      score(key, false, id);
      // Only the first article miss on each card feeds the hint streak.
      if (!state.articleMissed.has(id)) {
        state.articleMissed.add(id);
        state.consecArticleMiss += 1;
      }
      let hintedNow = false;
      if (state.consecArticleMiss >= 2 && !state.hintItemId) {
        const unanswered = state.tray.filter((x) => x.id !== id && !state.scored.has("c:" + x.id));
        const pick = unanswered[0];
        if (pick) {
          state.hintItemId = pick.id;
          state.hintsUsed += 1;
          if (!state.hintedIds.includes(pick.id)) state.hintedIds.push(pick.id);
          state.consecArticleMiss = 0;
          hintedNow = true;
        }
      }
      if (hintedNow) drawSort();
      sfx.oops();
      const card = stage.querySelector(`.tray .item[data-id="${id}"]`);
      const basket = stage.querySelector(`[data-basket="${art}"]`);
      flagWrong(card);
      flagWrong(basket);
      const hintNote = hintedNow ? " Pista: mira la etiqueta en la ficha." : "";
      setFeedback("Mmm… ¿un o una? Prueba otra vez." + hintNote);
      say(hintedNow ? "Pista: mira la etiqueta." : "Mmm… prueba otra vez.", "think");
      announce(hintedNow
        ? "Todavía no. Prueba otra vez. Pista: mira la etiqueta en la ficha."
        : "Todavía no. Prueba otra vez.");
      const uttered = hintedNow
        ? speak(["Prueba otra vez.", HINT_LINE])
        : speak("Prueba otra vez.");
      if (hintedNow && prefs.voice) afterAudio(uttered, 300, () => {});
    }
  }

  /* ---------- Round 3: Empaca (object + article; hint after 2 article misses) ---------- */
  function setupEmpaca() {
    const un = shuffle(ITEMS.filter((x) => x.art === "un"));
    const una = shuffle(ITEMS.filter((x) => x.art === "una"));
    const nUna = Math.random() < 0.5 ? 2 : 3;
    state.packList = shuffle(una.slice(0, nUna).concat(un.slice(0, EMPACA_N - nUna)));
    state.bag = [];
    state.qIndex = 0;
    state.consecArticleMiss = 0;
    state.articleMissed = new Set();
    state.hintQueued = false;
    state.hintItemId = null;
    state.hintAllLabels = false;
    setSay("Children hear the object name, find it and drop it in the un or una pocket. The article is modelled only after a correct drop. Cards start without labels.");
    drawPack();
  }
  function drawPack() {
    const item = state.packList[state.qIndex];
    if (!item) { drawPackDone(); return; }
    let justHinted = false;
    if (state.hintQueued) {
      // Labels on every tray card; never uniquely mark the target.
      state.hintAllLabels = true;
      state.hintItemId = null;
      state.hintsUsed += 1;
      if (!state.hintedIds.includes(item.id)) state.hintedIds.push(item.id);
      state.hintQueued = false;
      state.consecArticleMiss = 0;
      justHinted = true;
    }
    const tray = ITEMS.filter((x) => !state.bag.some((b) => b.id === x.id));
    const shown = shuffle(tray);
    stage.innerHTML = `
      <div class="prompt-row">
        <p class="prompt" data-testid="pack-prompt">${packPrompt(item)}</p>
        <button class="speak-btn" type="button" id="btn-instr" aria-label="Escuchar la consigna">🔊</button>
      </div>
      <div class="actions" style="justify-content:center">
        <button class="btn" type="button" id="btn-play">Escucha</button>
      </div>
      <p class="feedback" data-testid="feedback"></p>
      <div class="pack-grid">
        <div class="drop-bag" data-testid="backpack">
          <div class="bag-scene">
            <img class="bag" src="assets/img/mochila-abierta.webp" alt="Mochila abierta con ${state.bag.length} cosas adentro">
            <div class="packed-in">${state.bag.map((b) => `<div class="item ${b.art} mini-in"><img src="${b.src}" alt="${withArt(b)}"></div>`).join("")}</div>
          </div>
          <div class="pockets">
            ${["un", "una"].map((art) => `<div class="pocket ${art}" data-pocket="${art}" role="button" tabindex="0" aria-label="Bolsillo ${art}" data-testid="pocket-${art}">
              <h3 aria-hidden="true">${art}</h3></div>`).join("")}
          </div>
        </div>
        <div class="tray" data-testid="pack-tray">${shown.map((it) => plainCard(it)).join("")}</div>
      </div>
      <p class="count" aria-hidden="true">${state.qIndex + 1} / ${state.packList.length}</p>`;
    const packSpeak = () => (
      state.hintAllLabels ? packLines(item).concat(HINT_LINE) : packLines(item)
    );
    $("btn-play").onclick = () => speak(packSpeak());
    $("btn-instr").onclick = () => speak(packSpeak());
    bindDrag(stage, onPackDrop);
    bindRoving(stage.querySelector(".tray"), ".item");
    say(justHinted ? HINT_LINE : "¿Qué cosa? ¿Un o una?", "idle");
    if (justHinted) setFeedback("Pista: mira la etiqueta en la ficha.");
    announce(justHinted
      ? packPrompt(item) + " Pista: mira la etiqueta en la ficha."
      : packPrompt(item));
    const uttered = speak(packSpeak());
    if (justHinted && prefs.voice) afterAudio(uttered, 300, () => {});
    focusPrompt();
  }
  function onPackDrop(id, target) {
    if (state.busy || state.screen !== "empaca") return;
    const item = state.packList[state.qIndex];
    const pocket = target && target.dataset.pocket;
    if (!item || !pocket) return;
    const key = "p:" + state.qIndex;
    const card = stage.querySelector(`.tray .item[data-id="${id}"]`);
    const rs = state.roundStats[state.round];
    const mark = (setName, okField) => {
      const tried = state[setName];
      if (tried.has(key)) return;
      tried.add(key);
      if (!rs) return;
      if (okField === "pocket") { rs.pocketTotal += 1; rs.pocketOk += 1; }
      else if (okField === "pocket-miss") { rs.pocketTotal += 1; }
      else if (okField === "pocket-hinted") { rs.pocketTotal += 1; rs.pocketHinted = (rs.pocketHinted || 0) + 1; }
      else if (okField === "object") { rs.objectTotal += 1; rs.objectOk += 1; }
      else if (okField === "object-miss") { rs.objectTotal += 1; }
      else if (okField === "object-hinted") { rs.objectTotal += 1; rs.objectHinted = (rs.objectHinted || 0) + 1; }
    };
    if (id === item.id && pocket === item.art) {
      const tok = state.token;
      const hinted = state.hintedIds.includes(item.id);
      mark("objectTried", hinted ? "object-hinted" : "object");
      mark("pocketTried", hinted ? "pocket-hinted" : "pocket");
      score(key, state.missesThis === 0, item.id);
      state.missesThis = 0;
      state.hintAllLabels = false;
      if (state.hintItemId === item.id) state.hintItemId = null;
      setBusy(true);
      sfx.whoosh();
      say("¡Adentro!", "happy");
      setFeedback(`¡Sí! ${tengo(item)}`, true);
      announce(`Sí. ${tengo(item)}`);
      const uttered = speak(tengo(item));
      const bagEl = stage.querySelector(".bag-scene");
      flyArc(card, bagEl, item.src).then(() => {
        if (tok !== state.token) return;
        state.bag.push(item);
        state.qIndex += 1;
        const dropBag = stage.querySelector(".drop-bag");
        if (dropBag) dropBag.classList.add("catch");
        sfx.ok();
        const c = centerOf(bagEl); burst(c.x, c.y - 40, 22);
        afterAudio(uttered, 300, drawPack);
      });
    } else {
      state.missesThis += 1;
      if (id !== item.id) mark("objectTried", "object-miss");
      else {
        mark("objectTried", "object");
        mark("pocketTried", "pocket-miss");
        if (!state.articleMissed.has(item.id)) {
          state.articleMissed.add(item.id);
          state.consecArticleMiss += 1;
          if (state.consecArticleMiss >= 2) state.hintQueued = true;
        }
      }
      score(key, false, item.id);
      sfx.oops();
      flagWrong(card);
      flagWrong(target);
      const msg = id !== item.id
        ? "Todavía no. Escucha otra vez."
        : "Mmm… ¿un o una? Prueba otra vez.";
      setFeedback(msg);
      say(id !== item.id ? "Escucha otra vez." : "¿Un o una?", "think");
      announce(msg);
      speak(id !== item.id ? packLines(item) : "Mmm… ¿un o una? Prueba otra vez.");
    }
  }
  function drawPackDone() {
    const sentence = `En mi mochila tengo ${listSentence(state.bag)}.`;
    setSay("Children repeat the full sentence aloud. Tap 'Lo dije' when they say it (not scored).");
    stage.innerHTML = `
      <div class="pack-grid">
        <div class="drop-bag catch">
          <div class="bag-scene">
            <img class="bag" src="assets/img/mochila-abierta.webp" alt="Mochila con ${state.bag.length} cosas adentro">
            <div class="packed-in">${state.bag.map((b) => `<div class="item ${b.art} mini-in"><img src="${b.src}" alt="${withArt(b)}"></div>`).join("")}</div>
          </div>
        </div>
        <div class="say-it">
          <p class="prompt" data-testid="full-sentence">${sentence}</p>
          <p class="lead">¡Ahora dilo tú, en voz alta!</p>
          <div class="actions">
            <button class="btn" type="button" id="btn-hear">Escucha la frase</button>
            <button class="btn violet" type="button" id="btn-said" data-testid="said">¡Lo dije!</button>
          </div>
          <p class="feedback" data-testid="feedback"></p>
        </div>
      </div>`;
    $("btn-hear").onclick = () => speak(sentenceParts(state.bag));
    $("btn-said").onclick = () => {
      if (state.busy) return;
      $("btn-said").disabled = true;
      sfx.ok();
      setFeedback("¡Muy bien dicho!", true);
      say("¡Muy bien dicho!", "happy");
      later(1000, () => beginRound(3));
    };
    say("¡Ahora dilo tú!", "happy");
    speak(sentenceParts(state.bag).concat(["Ahora dilo tú."]));
    announce(sentence + " Ahora dilo tú.");
    focusPrompt();
  }

  /* ---------- Round 4: ¿Tienes…? (uses what the child packed; article counts) ---------- */
  function setupTienes() {
    const packed = state.bag.length ? state.bag.slice() : shuffle(ITEMS).slice(0, EMPACA_N);
    if (!state.bag.length) state.bag = packed;
    const notPacked = ITEMS.filter((x) => !packed.some((p) => p.id === x.id));
    const yes = shuffle(packed).slice(0, TIENES_N / 2);
    const no = shuffle(notPacked).slice(0, TIENES_N / 2);
    state.questions = shuffle(yes.map((it) => ({ item: it, yes: true })).concat(no.map((it) => ({ item: it, yes: false }))));
    state.qIndex = 0;
    setSay("Ask '¿Tienes lápiz?'. Children look in the backpack and choose the full answer with the right article.");
    drawTienes();
  }
  function tienesOptions(q) {
    const it = q.item;
    const other = { ...it, art: it.art === "un" ? "una" : "un" };
    return shuffle([
      { text: siTengo(it), ok: !!q.yes, kind: q.yes ? "ok" : "pol" },
      { text: siTengo(other), ok: false, kind: q.yes ? "art" : "pol" },
      { text: noTengo(it), ok: !q.yes, kind: q.yes ? "pol" : "ok" },
      { text: noTengo(other), ok: false, kind: q.yes ? "pol" : "art" }
    ]);
  }
  function drawTienes() {
    const q = state.questions[state.qIndex];
    if (!q) return;
    const opts = tienesOptions(q);
    state.currentOpts = opts;
    const text = `¿Tienes ${q.item.word}?`;
    stage.innerHTML = `
      <div class="ask-grid">
        <div class="ask-bag" data-testid="ask-bag">
          <div class="bag-scene">
            <img class="bag" src="assets/img/mochila-abierta.webp" alt="Tu mochila">
            <div class="inside">${state.bag.map((b) => `<span class="mini"><img src="${b.src}" alt="${b.word}"></span>`).join("")}</div>
          </div>
        </div>
        <div class="ask-side">
          <div class="prompt-row">
            <img class="ask-pic" src="${q.item.src}" alt="${q.item.desc}">
            <p class="prompt" data-testid="ask-q">${text}</p>
            <button class="speak-btn" type="button" id="btn-play" aria-label="Escuchar la pregunta">🔊</button>
          </div>
          <p class="feedback" data-testid="feedback"></p>
          <div class="answers" data-testid="answers">
            ${opts.map((o, i) => `<button type="button" class="choice answer" data-i="${i}" data-kind="${o.kind}">${o.text}</button>`).join("")}
          </div>
          <p class="count" aria-hidden="true">${state.qIndex + 1} / ${state.questions.length}</p>
        </div>
      </div>`;
    $("btn-play").onclick = () => speak(text);
    stage.querySelectorAll(".answer").forEach((b) => b.addEventListener("click", () => answerTienes(Number(b.dataset.i), b)));
    say("Mira tu mochila.", "idle");
    announce(`${text} Elige la respuesta.`);
    speak(text);
    focusPrompt();
  }
  function answerTienes(i, btn) {
    if (state.busy || state.screen !== "tienes") return;
    const q = state.questions[state.qIndex];
    const o = state.currentOpts && state.currentOpts[i];
    if (!q || !o || btn.getAttribute("aria-disabled") === "true") return;
    const key = "t:" + state.qIndex;
    if (o.ok) {
      score(key, state.missesThis === 0, q.item.id);
      btn.classList.add("correct");
      stage.querySelectorAll(".answer").forEach((b) => { b.disabled = true; });
      sfx.ok();
      const c = centerOf(btn); burst(c.x, c.y, 20);
      setFeedback("¡Sí!", true);
      say("¡Correcto!", "happy");
      announce(o.text);
      const uttered = speak(o.text);
      state.qIndex += 1;
      state.missesThis = 0;
      afterAudio(uttered, 400, () => (state.qIndex >= state.questions.length ? roundDone(4) : drawTienes()));
    } else {
      state.missesThis += 1;
      score(key, false, q.item.id);
      btn.setAttribute("aria-disabled", "true");
      flagWrong(btn);
      const bag = stage.querySelector(".ask-bag"); flagWrong(bag);
      sfx.oops();
      const msg = o.kind === "art" ? "Mmm… ¿un o una? Prueba otra vez." : "Mira otra vez la mochila.";
      setFeedback(msg);
      say(o.kind === "art" ? "¿Un o una?" : "Mira la mochila.", "think");
      announce(msg);
      speak(msg);
    }
  }

  /* ---------- Between rounds ---------- */
  function roundDone(n) {
    sfx.round();
    say("¡Ronda completa!", "happy");
    if (n >= 4) later(900, beginFiesta);
    else later(900, () => beginRound(n));
  }

  /* ---------- Fiesta ---------- */
  function starsFor(rate) { return rate >= 0.9 ? 3 : rate >= 0.7 ? 2 : 1; }
  function objectivesMet() {
    const cl = state.roundStats[1] || { ok: 0, total: 0 };
    const em = state.roundStats[2] || { pocketOk: 0, pocketTotal: 0 };
    const ti = state.roundStats[3] || { ok: 0, total: 0 };
    const es = state.roundStats[0] || { ok: 0, total: 0 };
    const obj1cl = cl.ok >= 9 && cl.total >= 10;
    const obj1em = (em.pocketOk || 0) >= 4 && (em.pocketTotal || 0) >= 5;
    const obj1 = obj1cl && obj1em;
    const obj2 = ti.ok >= 5 && ti.total >= 6;
    return {
      obj1, obj1cl, obj1em, obj2,
      clasifica: cl, empacaPocket: { ok: em.pocketOk || 0, total: em.pocketTotal || 0 },
      tienes: ti, escucha: es
    };
  }
  function beginFiesta() {
    setScreen("fiesta");
    state.round = 4;
    $("kicker").textContent = "Unidad 2 · ¡Terminaste!";
    $("title").textContent = "¿Qué hay en mi mochila?";
    renderMap();
    const total = state.attempts || 1;
    const rate = state.firstTry / total;
    const stars = starsFor(rate);
    const pct = Math.round(rate * 100);
    const bag = state.bag.length ? state.bag : ITEMS.slice(0, EMPACA_N);
    const sentence = `En mi mochila tengo ${listSentence(bag)}.`;
    const review = Object.keys(state.missesByItem).map((id) => withArt(byId(id)));
    setSay("Stars = first-try accuracy. Ask children to say the full sentence again. Teacher summary below.");
    stage.innerHTML = `
      <section class="celebrate enter" data-testid="fiesta">
        <h2 class="prompt">¡Ya sé qué hay en mi mochila!</h2>
        <div class="pack-shot"><img src="assets/img/mochila.webp" alt="Una mochila cerrada"></div>
        <div class="stars" role="img" aria-label="${stars} de 3 estrellas" data-testid="stars">
          ${[0, 1, 2].map((k) => `<span class="star ${k < stars ? "on" : "off"}" style="animation-delay:${k * 0.25}s">${k < stars ? "★" : "☆"}</span>`).join("")}
        </div>
        <p class="prompt">A la primera: ${state.firstTry} de ${state.attempts} (${pct} %)</p>
        <p class="full-sentence" data-testid="fiesta-sentence">${sentence}</p>
        <p class="lead">${stars === 3 ? "¡Excelente! Lo hiciste muy bien." : "¡Terminaste! Juega otra vez para ganar más estrellas."}</p>
        <div class="actions" style="justify-content:center">
          <button class="btn" type="button" id="btn-again" data-testid="again">Jugar otra vez</button>
          <button class="btn secondary" type="button" id="btn-home2">Inicio</button>
        </div>
        <ul class="recap plain-list">
          ${ITEMS.map((it) => `<li><figure class="${it.art}"><img src="${it.src}" alt=""><figcaption>${withArt(it)}</figcaption></figure></li>`).join("")}
        </ul>
        <details class="teacher-panel" data-testid="teacher-panel">
          <summary>Para el docente</summary>
          ${(() => {
            const o = objectivesMet();
            const yn = (ok) => ok ? "cumplido" : "no cumplido";
            const em = state.roundStats[2] || {};
            return `<ul>
              <li data-testid="obj-1">Objetivo 1 (un o una sin etiqueta): ${yn(o.obj1)}. Clasifica ${o.clasifica.ok} de ${o.clasifica.total} (umbral 9 de 10). Empaca, solo el bolsillo: ${o.empacaPocket.ok} de ${o.empacaPocket.total} (umbral 4 de 5). Un acierto con pista no suma aquí. Objeto a la primera: ${em.objectOk || 0} de ${em.objectTotal || 0}${(em.objectHinted || 0) ? ` (${em.objectHinted} con pista, no cuentan como acierto)` : ""}.</li>
              <li data-testid="obj-2">Objetivo 2 (frase completa): ${yn(o.obj2)}. ¿Tienes…? ${o.tienes.ok} de ${o.tienes.total} (umbral 5 de 6).</li>
              <li data-testid="obj-escucha">Escucha (ejemplo resuelto, con etiquetas): ${o.escucha.ok} de ${o.escucha.total}. No entra en el criterio de logro.</li>
              <li data-testid="hints-used">Pistas de etiqueta un/una (tras el primer error de artículo en 2 fichas distintas, en Clasifica o Empaca): ${state.hintsUsed}.</li>
              ${ROUNDS.map((r, i) => `<li>${r.name}: ${state.roundStats[i].ok} de ${state.roundStats[i].total} a la primera (estrellas; 90 % y 70 % son independientes de los umbrales ABCD).</li>`).join("")}
            </ul>
            <p>${review.length ? "Palabras para repasar: " + review.join(", ") + "." : "Sin palabras para repasar."}</p>`;
          })()}
        </details>
      </section>`;
    $("btn-again").onclick = () => { if (state.busy) return; sfx.tap(); startGame(); };
    $("btn-home2").onclick = () => startScreen();
    sfx.fanfare();
    confetti();
    const tok = state.token;
    setTimeout(() => {
      if (tok !== state.token) return;
      const s = stage.querySelector(".stars");
      if (s) { const c = centerOf(s); burst(c.x, c.y, 40, 9); }
    }, 300);
    say(stars === 3 ? "¡Tres estrellas!" : "¡Lo lograste!", "happy");
    announce(`Juego terminado. ${stars} de 3 estrellas. A la primera, ${state.firstTry} de ${state.attempts}. ${sentence}`);
    speak([stars === 3 ? "¡Excelente!" : "¡Terminaste!"].concat(sentenceParts(bag)));
    focusPrompt();
  }

  /* ---------- Drag, tap-tap and keyboard pick-and-place ---------- */
  function bindRoving(container, itemSelector) {
    if (!container) return;
    const itemsOf = () => [...container.querySelectorAll(itemSelector)];
    const items0 = itemsOf();
    if (!items0.length) return;
    items0.forEach((el, i) => { el.tabIndex = i === 0 ? 0 : -1; });
    container.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
      const items = itemsOf();
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const style = window.getComputedStyle(container);
      const cols = Math.max(1, style.gridTemplateColumns.split(" ").filter(Boolean).length);
      let next = i;
      if (e.key === "ArrowRight") next = (i + 1) % items.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + items.length) % items.length;
      else if (e.key === "ArrowDown") next = Math.min(items.length - 1, i + cols);
      else if (e.key === "ArrowUp") next = Math.max(0, i - cols);
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = items.length - 1;
      items.forEach((el, j) => { el.tabIndex = j === next ? 0 : -1; });
      items[next].focus();
    });
  }
  let ghost = null;
  let onDropFn = null;
  function bindDrag(root, onDrop) {
    onDropFn = onDrop;
    root.querySelectorAll(".tray .item").forEach((el) => {
      el.addEventListener("pointerdown", (e) => pick(e, el));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleHold(el); }
        if (e.key === "Escape") clearHold();
      });
      el.addEventListener("click", (e) => { if (e.detail === 0) return; e.preventDefault(); });
    });
    const targets = [...root.querySelectorAll("[data-basket], [data-pocket]")];
    targets.forEach((t) => {
      t.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const i = targets.indexOf(t);
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const next = targets[(i + dir + targets.length) % targets.length];
          if (next) next.focus();
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && state.held) {
          e.preventDefault();
          const id = state.held.dataset.id;
          clearHold();
          onDropFn(id, t);
        }
      });
      t.addEventListener("pointerup", () => {
        if (state.held && !ghost) {
          const id = state.held.dataset.id;
          clearHold();
          onDropFn(id, t);
        }
      });
      t.addEventListener("pointerenter", () => { if (ghost) t.classList.add("over"); });
      t.addEventListener("pointerleave", () => t.classList.remove("over"));
    });
  }
  function toggleHold(el) {
    if (state.busy) return;
    if (state.held === el) { clearHold(); announce("Soltado."); return; }
    clearHold();
    state.held = el;
    el.classList.add("held");
    el.setAttribute("aria-pressed", "true");
    sfx.tap();
    const where = state.screen === "empaca" ? "un bolsillo" : "una caja";
    const it = byId(el.dataset.id);
    say(`Ahora elige ${where}.`, "idle");
    announce(`Tomaste: ${it ? it.word : el.dataset.id}. Ve a ${where} y pulsa Enter.`);
    focusFirstTarget();
  }
  function pick(e, el) {
    if (state.busy) return;
    if (e.button != null && e.button !== 0) return;
    e.preventDefault();
    clearHold();
    state.held = el;
    el.classList.add("dragging");
    ghost = el.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.removeAttribute("data-id");
    document.body.appendChild(ghost);
    moveGhost(e);
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* synthetic */ }
    const move = (ev) => {
      moveGhost(ev);
      const t = dropTarget(ev);
      stage.querySelectorAll(".over").forEach((x) => { if (x !== t) x.classList.remove("over"); });
      if (t) t.classList.add("over");
    };
    const up = (ev) => {
      try { el.releasePointerCapture(ev.pointerId); } catch (_) { /* ignore */ }
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      const t = dropTarget(ev);
      stage.querySelectorAll(".over").forEach((x) => x.classList.remove("over"));
      if (ghost) { ghost.remove(); ghost = null; }
      if (t) { const id = el.dataset.id; clearHold(); onDropFn(id, t); }
      else {
        el.classList.remove("dragging");
        el.classList.add("held");
        el.setAttribute("aria-pressed", "true");
        sfx.tap();
        const where = state.screen === "empaca" ? "un bolsillo" : "una caja";
        const it = byId(el.dataset.id);
        say(`Ahora toca ${where}.`, "idle");
        announce(`Tomaste: ${it ? it.word : el.dataset.id}. Ahora toca ${where}.`);
        focusFirstTarget();
      }
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }
  function moveGhost(e) {
    if (!ghost) return;
    ghost.style.left = e.clientX - 60 + "px";
    ghost.style.top = e.clientY - 60 + "px";
  }
  function dropTarget(e) {
    if (ghost) ghost.style.display = "none";
    const node = document.elementFromPoint(e.clientX, e.clientY);
    if (ghost) ghost.style.display = "";
    return node && node.closest("[data-basket], [data-pocket]");
  }
  function clearHold() {
    const h = state && state.held;
    if (h) {
      h.classList.remove("dragging", "held");
      h.removeAttribute("aria-pressed");
    }
    if (state) state.held = null;
    if (ghost) { ghost.remove(); ghost = null; }
  }

  /* ---------- Top controls ---------- */
  $("btn-voice").onclick = () => {
    unlockAudio();
    prefs.voice = !prefs.voice;
    $("btn-voice").setAttribute("aria-pressed", prefs.voice ? "true" : "false");
    if (!prefs.voice) {
      stopSpeak();
      announce("Voz silenciada.");
    } else {
      announce("Voz activada.");
      speak("Voz activada.");
    }
    rerenderReadWord();
  };
  $("btn-sfx").onclick = () => {
    prefs.sfx = !prefs.sfx;
    $("btn-sfx").setAttribute("aria-pressed", prefs.sfx ? "true" : "false");
    announce(prefs.sfx ? "Sonidos activados." : "Sonidos silenciados.");
  };
  $("btn-teacher").onclick = () => setTeacher(!prefs.teacher);
  $("btn-home").onclick = () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); startScreen(); };

  /* ---------- Test hook (documented in README; not shown on screen) ---------- */
  window.Juego = {
    state, ITEMS, ROUNDS, SCORED_TOTAL, EVALUATED_ITEMS, prefs,
    reset, startScreen, startGame, beginRound, beginFiesta,
    hasVoice, hasRecorded, audioWillPlay, starsFor, guessListen, onSortDrop, onPackDrop, answerTienes,
    AUDIO_MANIFEST, AUDIO_DURATION, allSpokenPhrases, sentenceParts, speak, unlockAudio, stopSpeak,
    tienesOptions, packPrompt, packLines, HINT_LINE, speechLog, isSpeaking, afterAudio, objectivesMet,
    sequenceDurationMs, audioCapMs, refreshVoices,
    setEsVoice(v) { esVoice = v; },
    lastSpokenList() { return lastSpoken.slice(); },
    ESCUCHA_N, CLASIFICA_N, EMPACA_N, TIENES_N, setupTienes, setupClasifica,
    clearSpeechLog() { speechLog.length = 0; },
    clearFx, focusPrompt, focusFirstTarget,
    // jump straight into a round for previews/tests (skips the splash).
    // Pass { bag: ["lapiz", ...] } BEFORE setup so ¿Tienes? uses that backpack.
    goto(i, opts) {
      reset();
      if (opts && opts.bag) {
        state.bag = opts.bag.map((x) => (typeof x === "string" ? byId(x) : x)).filter(Boolean);
      }
      state.round = i;
      setScreen(ROUNDS[i].id);
      $("kicker").textContent = "Unidad 2 · Ronda " + (i + 1) + " de 4";
      renderMap();
      [setupEscucha, setupClasifica, setupEmpaca, setupTienes][i]();
    },
    escuchaTarget() { const it = state.queue[state.qIndex]; return it && it.id; },
    packTarget() { const it = state.packList[state.qIndex]; return it && { id: it.id, art: it.art, word: it.word }; },
    tienesCorrectIndex() { return (state.currentOpts || []).findIndex((o) => o.ok); }
  };

  reset();
  startScreen();
})();
