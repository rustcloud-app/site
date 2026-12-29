(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Exact rustcloud_core::sample_waveform(count, seed)
  function sampleWaveform(count, seed) {
    const s = (seed % 997) * 0.73;
    const out = [];
    for (let i = 0; i < count; i++) {
      const x = i * 0.85 + s;
      const v = 0.48 + Math.sin(x * 0.27) * 0.24 + Math.cos(x * 0.61) * 0.16 + Math.sin(x * 0.11) * 0.14;
      out.push(Math.max(0.14, Math.min(0.96, v)));
    }
    return out;
  }

  // Exact widgets.rs WaveformStyle bar height shaping
  function shapeBarPct(amp, mode, phase, idx, total, playedIdx, isPlaying) {
    let shaped = amp;
    if (mode === "fft") {
      const spec = isPlaying && !reducedMotion
        ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(phase * 3.1 + idx * 0.45)) * (1.12 - (idx / Math.max(1, total)) * 0.48)
        : amp;
      shaped = Math.max(0.16, Math.min(1.0, spec * 1.15 - 0.08));
      return Math.max(8, shaped * 94);
    }
    if (mode === "line") {
      shaped = 0.10 + amp * 0.14;
      return Math.max(4, shaped * 65);
    }
    // Pulse
    const pulse = isPlaying && !reducedMotion && Math.abs(idx - playedIdx) < 6
      ? (1 - Math.abs(idx - playedIdx) / 6) * 0.12 * Math.sin(phase * 4.5 + idx * 0.6)
      : 0;
    return Math.max(8, Math.min(96, (amp + pulse) * 94));
  }

  // 100% CC0 original demo catalog & lyrics (zero copyrighted content)
  const TRACKS = [
    { id: 101, rank: "01", title: "Midnight Signal (Edit)", artist: "kaito.fm", genre: "Electronic", dur: 178, plays: "142K", likes: "4.8K", bg: "#9E3608", liked: true },
    { id: 102, rank: "02", title: "Concrete Rain 03", artist: "mono.dept", genre: "Ambient", dur: 224, plays: "89K", likes: "2.1K", bg: "#2E4052", liked: false },
    { id: 103, rank: "03", title: "Amber Tape Loop", artist: "soren", genre: "Lo-Fi", dur: 196, plays: "64K", likes: "1.9K", bg: "#7C5422", liked: true },
    { id: 104, rank: "04", title: "Subway Telemetry", artist: "h0rizon", genre: "Breakbeat", dur: 176, plays: "74K", likes: "2.4K", bg: "#265955", liked: false },
  ];
  const MIXES = [
    { title: "Электронный микс 01", sub: "kaito.fm, soren", bg: "#4D1E0B", trackIdx: 0 },
    { title: "Ночной эмбиент", sub: "mono.dept, h0rizon", bg: "#173734", trackIdx: 1 },
    { title: "Тёплый Lo-Fi", sub: "Инструменталы CC0", bg: "#473114", trackIdx: 2 },
    { title: "Волна по лайкам", sub: "Свежие эскизы", bg: "#2A244A", trackIdx: 3 },
  ];
  const CC0_LYRICS = [
    "Тихий свет ложится на стекло",
    "Город спит, и в наушниках тепло",
    "Между строк рождается сигнал",
    "Тёплый бас уходит за вокзал",
    "Пусть играет эта ночь без пауз",
  ];

  const MODES = ["pulse", "fft", "line"];
  const MODE_LABEL = { pulse: "Пульс", fft: "FFT", line: "Линия" };
  const MODE_HINT = {
    pulse: "Пульс: amp × (H − 4)",
    fft: "FFT: clamp(amp × 1.15 − 0.08, 0.16, 1.0)",
    line: "Линия: (0.10 + amp × 0.14) × H × 0.65",
  };

  let activeTrackIdx = 0;
  let playing = true;
  let waveMode = "pulse";
  let currentSec = 54;
  let phase = 0;
  let activeLineIdx = 1;
  let activeWordIdx = 2;
  const disliked = new Set();
  const reposted = new Set();
  const offline = new Set([101]);

  function fmt(sec, total) {
    const s = Math.max(0, Math.min(total, Math.round(sec)));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  // Mobile nav drawer
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = mobileDrawer.hasAttribute("hidden");
      if (open) {
        mobileDrawer.removeAttribute("hidden");
        menuToggle.setAttribute("aria-expanded", "true");
      } else {
        mobileDrawer.setAttribute("hidden", "");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileDrawer.setAttribute("hidden", "");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Scroll progress bar, header backdrop, parallax
  const header = document.getElementById("header");
  const parallaxNodes = Array.from(document.querySelectorAll(".parallax-layer"));
  let ticking = false;
  function updateScroll() {
    const sy = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty("--scroll-prog", String(Math.min(1, sy / maxScroll)));
    if (header) header.classList.toggle("is-scrolled", sy > 24);
    if (!reducedMotion) {
      for (const el of parallaxNodes) {
        const speed = Number(el.dataset.speed || 0);
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height * 0.5 - window.innerHeight * 0.5;
        el.style.setProperty("--px-y", `${(centerOffset * speed).toFixed(1)}px`);
      }
    }
    updateScrolly();
    ticking = false;
  }

  // Scroll-triggered reveals
  const revealTargets = document.querySelectorAll(".reveal, #audioChain");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06 }
    );
    revealTargets.forEach((el) => io.observe(el));
  }

  // Numeric counters
  const metricsRow = document.getElementById("metricsRow");
  if (metricsRow && "IntersectionObserver" in window && !reducedMotion) {
    const mIo = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        document.querySelectorAll("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count || 0);
          if (target === 0) { el.textContent = "0"; return; }
          const start = performance.now();
          const step = (now) => {
            const t = Math.min(1, (now - start) / 680);
            el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        mIo.disconnect();
      },
      { threshold: 0.25 }
    );
    mIo.observe(metricsRow);
  }

  // Build bar arrays for all synchronized waveforms
  function makeBars(container, count, cls) {
    if (!container) return [];
    container.innerHTML = "";
    const arr = [];
    for (let i = 0; i < count; i++) {
      const b = document.createElement("span");
      b.className = cls;
      container.appendChild(b);
      arr.push(b);
    }
    return arr;
  }

  const dockBars = makeBars(document.getElementById("rcDockBars"), 52, "rc-bar");
  const stageBars = makeBars(document.getElementById("rcStageBars"), 84, "rc-bar");
  const demoBars = makeBars(document.getElementById("waveBars"), 58, "wave-bar");
  const spHomeBars = makeBars(document.getElementById("spWaveHome"), 50, "wave-bar");
  const npMiniBars = makeBars(document.getElementById("npMiniBars"), 46, "");

  // Render interactive RustCloud app shell lists
  function renderLists() {
    const qGrid = document.getElementById("rcQuickGrid");
    if (qGrid) {
      qGrid.innerHTML = "";
      TRACKS.forEach((tr, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `rc-quick-tile${idx === activeTrackIdx ? " is-playing" : ""}`;
        btn.innerHTML = `<span class="rc-q-art" style="background:${tr.bg}"><svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="8" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" fill="none"/><circle cx="12" cy="12" r="2.2" fill="#fff"/></svg></span><span class="rc-q-meta"><span class="rc-q-title">${tr.title}</span><br/><span class="rc-q-artist">${tr.artist}</span></span><span class="rc-q-dur mono">${fmt(tr.dur, tr.dur)}</span>`;
        btn.addEventListener("click", () => selectTrack(idx, false));
        qGrid.appendChild(btn);
      });
    }

    const mGrid = document.getElementById("rcMixGrid");
    if (mGrid) {
      mGrid.innerHTML = "";
      MIXES.forEach((mx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rc-mix-card";
        btn.innerHTML = `<div class="rc-mix-art" style="background:${mx.bg}"><svg viewBox="0 0 64 64" width="46" height="46"><circle cx="32" cy="32" r="24" stroke="rgba(255,255,255,0.22)" stroke-width="1.2" fill="none"/><circle cx="32" cy="32" r="14" stroke="rgba(255,255,255,0.34)" stroke-width="1.2" fill="none"/><circle cx="32" cy="32" r="4" fill="#FD5100"/></svg></div><div class="rc-mix-t">${mx.title}</div><div class="rc-mix-s">${mx.sub}</div>`;
        btn.addEventListener("click", () => selectTrack(mx.trackIdx, true));
        mGrid.appendChild(btn);
      });
    }

    const fillList = (id, items) => {
      const box = document.getElementById(id);
      if (!box) return;
      box.innerHTML = "";
      if (items.length === 0) {
        box.innerHTML = `<div class="body-text" style="padding:16px 4px">Пока нет лайкнутых треков — нажмите сердце на экране «Сейчас играет».</div>`;
        return;
      }
      items.forEach((tr) => {
        const idx = TRACKS.indexOf(tr);
        const amps = sampleWaveform(22, tr.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `rc-row${idx === activeTrackIdx ? " is-playing" : ""}`;
        const mini = amps.map((a) => `<span style="height:${Math.round(a * 100)}%"></span>`).join("");
        btn.innerHTML = `<span class="mono muted">${tr.rank}</span><span class="rc-q-art" style="width:30px;height:30px;background:${tr.bg}"></span><span class="rc-q-meta"><span class="rc-q-title">${tr.title}</span><br/><span class="rc-q-artist">${tr.artist}</span></span><span class="rc-row-mini">${mini}</span><span class="rc-q-dur mono">${fmt(tr.dur, tr.dur)}</span>`;
        btn.addEventListener("click", () => selectTrack(idx, true));
        box.appendChild(btn);
      });
    };

    fillList("rcTrendsList", TRACKS);
    fillList("rcLibraryList", TRACKS.filter((t) => t.liked));
  }

  function switchRcView(name) {
    document.querySelectorAll(".rc-nav-item").forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
    document.querySelectorAll(".rc-view").forEach((v) => v.classList.toggle("is-active", v.dataset.rcView === name));
  }

  document.querySelectorAll(".rc-nav-item").forEach((b) => {
    b.addEventListener("click", () => switchRcView(b.dataset.view));
  });

  function selectTrack(idx, openTrackView) {
    activeTrackIdx = idx;
    currentSec = Math.min(currentSec, TRACKS[idx].dur - 1);
    if (currentSec < 1) currentSec = 24;
    playing = true;
    syncTrackMeta();
    renderLists();
    renderAllWaves();
    if (openTrackView) switchRcView("track");
  }

  function syncTrackMeta() {
    const tr = TRACKS[activeTrackIdx];
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("rcDockTitle", tr.title);
    set("rcDockArtist", tr.artist);
    set("rcStageTitle", tr.title);
    set("rcStageArtist", `${tr.artist} · CC0 Demo`);
    set("rcStageGenre", tr.genre);
    set("rcStageCounts", `${tr.plays} просл. · ${tr.likes} лайков`);
    set("rcDockDur", fmt(tr.dur, tr.dur));
    set("rcStageDur", fmt(tr.dur, tr.dur));
    set("rcKrTitle", tr.title);
    const stagePlay = document.getElementById("rcStagePlay");
    if (stagePlay) stagePlay.textContent = playing ? "Пауза" : "Слушать";
    const dockArt = document.getElementById("rcDockArt");
    if (dockArt) dockArt.style.background = tr.bg;
    const stageCov = document.getElementById("rcStageCover");
    if (stageCov) stageCov.style.background = tr.bg;
    const krCov = document.getElementById("rcKrCover");
    if (krCov) krCov.style.background = tr.bg;
    const dockSvg = document.getElementById("rcDockPlaySvg");
    const bigSvg = document.getElementById("dockPlayIcon");
    const iconHtml = playing
      ? '<rect x="4" y="3.2" width="3" height="9.6" rx="0.8" fill="currentColor"/><rect x="9" y="3.2" width="3" height="9.6" rx="0.8" fill="currentColor"/>'
      : '<path d="M5 3.4v9.2l7.5-4.6z" fill="currentColor"/>';
    if (dockSvg) dockSvg.innerHTML = iconHtml;
    if (bigSvg) bigSvg.innerHTML = iconHtml;

    const likeBtn = document.getElementById("rcLikeBtn");
    if (likeBtn) likeBtn.classList.toggle("is-on", tr.liked);
    const disBtn = document.getElementById("rcDislikeBtn");
    if (disBtn) disBtn.classList.toggle("is-bad", disliked.has(tr.id));
    const repBtn = document.getElementById("rcRepostBtn");
    if (repBtn) repBtn.classList.toggle("is-on", reposted.has(tr.id));
    const offBtn = document.getElementById("rcOfflineBtn");
    if (offBtn) offBtn.classList.toggle("is-on", offline.has(tr.id));
  }

  function togglePlay() {
    playing = !playing;
    syncTrackMeta();
    renderAllWaves();
  }

  function setMode(mode) {
    waveMode = mode;
    const idx = MODES.indexOf(mode);
    const thumb = document.getElementById("segThumb");
    if (thumb) thumb.style.transform = `translateX(${idx * 100}%)`;
    document.querySelectorAll(".seg-btn").forEach((b, bi) => {
      const a = bi === idx;
      b.classList.toggle("is-active", a);
      b.setAttribute("aria-selected", a ? "true" : "false");
    });
    const m1 = document.getElementById("rcDockModeBtn");
    const m2 = document.getElementById("rcStageModeBtn");
    if (m1) m1.textContent = MODE_LABEL[mode];
    if (m2) m2.textContent = MODE_LABEL[mode];
    const hint = document.getElementById("modeFormulaHint");
    if (hint) hint.textContent = MODE_HINT[mode];
    renderAllWaves();
  }

  const cycleMode = () => setMode(MODES[(MODES.indexOf(waveMode) + 1) % MODES.length]);
  document.getElementById("rcDockModeBtn")?.addEventListener("click", cycleMode);
  document.getElementById("rcStageModeBtn")?.addEventListener("click", cycleMode);
  document.querySelectorAll(".seg-btn").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));

  document.getElementById("rcDockPlay")?.addEventListener("click", togglePlay);
  document.getElementById("rcStagePlay")?.addEventListener("click", togglePlay);
  document.getElementById("dockPlayBtn")?.addEventListener("click", togglePlay);

  document.getElementById("rcLikeBtn")?.addEventListener("click", () => {
    const tr = TRACKS[activeTrackIdx];
    tr.liked = !tr.liked;
    if (tr.liked) disliked.delete(tr.id);
    syncTrackMeta();
    renderLists();
  });
  document.getElementById("rcDislikeBtn")?.addEventListener("click", () => {
    const tr = TRACKS[activeTrackIdx];
    if (disliked.has(tr.id)) disliked.delete(tr.id);
    else { disliked.add(tr.id); tr.liked = false; }
    syncTrackMeta();
    renderLists();
  });
  document.getElementById("rcRepostBtn")?.addEventListener("click", () => {
    const id = TRACKS[activeTrackIdx].id;
    reposted.has(id) ? reposted.delete(id) : reposted.add(id);
    syncTrackMeta();
  });
  document.getElementById("rcOfflineBtn")?.addEventListener("click", () => {
    const id = TRACKS[activeTrackIdx].id;
    offline.has(id) ? offline.delete(id) : offline.add(id);
    syncTrackMeta();
  });

  // Karaoke overlay toggle inside replica
  const krOverlay = document.getElementById("rcKaraokeOverlay");
  document.getElementById("rcKaraokeBtn")?.addEventListener("click", () => {
    if (krOverlay) krOverlay.hidden = !krOverlay.hidden;
  });
  document.getElementById("rcKrClose")?.addEventListener("click", () => {
    if (krOverlay) krOverlay.hidden = true;
  });

  function paintBarGroup(bars, headEl, seed, frac) {
    const amps = sampleWaveform(bars.length, seed);
    const cutoff = Math.round(frac * bars.length);
    bars.forEach((b, i) => {
      b.style.height = `${shapeBarPct(amps[i], waveMode, phase, i, bars.length, cutoff, playing).toFixed(1)}%`;
      b.classList.toggle("is-played", i < cutoff);
    });
    if (headEl) headEl.style.left = `calc(${(frac * 100).toFixed(2)}% - 1px)`;
  }

  function renderAllWaves() {
    const tr = TRACKS[activeTrackIdx];
    const frac = Math.max(0, Math.min(1, currentSec / tr.dur));
    paintBarGroup(dockBars, document.getElementById("rcDockHead"), tr.id, frac);
    paintBarGroup(stageBars, document.getElementById("rcStageHead"), tr.id, frac);
    paintBarGroup(demoBars, document.getElementById("wavePlayhead"), 101, frac);
    paintBarGroup(spHomeBars, null, 101, frac);
    const miniAmps = sampleWaveform(npMiniBars.length, tr.id);
    npMiniBars.forEach((b, i) => {
      b.style.height = `${shapeBarPct(miniAmps[i], "pulse", phase, i, npMiniBars.length, Math.round(frac * npMiniBars.length), false).toFixed(1)}%`;
      b.classList.toggle("is-on", i < Math.round(frac * npMiniBars.length));
    });
    const ts = fmt(currentSec, tr.dur);
    ["rcDockCur", "rcStageCur", "timeCur"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = ts;
    });
  }

  function attachScrub(el) {
    if (!el) return;
    let drag = false;
    const go = (clientX) => {
      const r = el.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
      currentSec = frac * TRACKS[activeTrackIdx].dur;
      renderAllWaves();
    };
    el.addEventListener("pointerdown", (e) => { drag = true; el.setPointerCapture(e.pointerId); go(e.clientX); });
    el.addEventListener("pointermove", (e) => { if (drag) go(e.clientX); });
    el.addEventListener("pointerup", () => { drag = false; });
    el.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { currentSec = Math.min(TRACKS[activeTrackIdx].dur, currentSec + 5); renderAllWaves(); e.preventDefault(); }
      if (e.key === "ArrowLeft") { currentSec = Math.max(0, currentSec - 5); renderAllWaves(); e.preventDefault(); }
    });
  }
  attachScrub(document.getElementById("rcDockScrub"));
  attachScrub(document.getElementById("rcStageScrub"));
  attachScrub(document.getElementById("waveScrub"));

  // Synchronized CC0 Karaoke lyrics (both in scrollytelling tour, Track side panel, and overlay)
  function renderWordLine(container, lineText, wIdx, interactive) {
    if (!container) return;
    const words = lineText.split(" ");
    container.innerHTML = "";
    words.forEach((w, i) => {
      const sp = document.createElement("span");
      sp.className = `kr-word${i < wIdx ? " is-done" : i === wIdx ? " is-current" : ""}`;
      sp.textContent = w;
      if (interactive) {
        sp.addEventListener("click", () => { activeWordIdx = i; renderLyrics(); });
      }
      container.appendChild(sp);
    });
  }

  function renderLyrics() {
    const line = CC0_LYRICS[activeLineIdx];
    const words = line.split(" ");
    const w = activeWordIdx % words.length;
    renderWordLine(document.getElementById("activeLyricLine"), line, w, true);
    const krFill = document.getElementById("krProgressFill");
    if (krFill) krFill.style.width = `${Math.round(((w + 1) / words.length) * 100)}%`;

    const side = document.getElementById("rcStageSideLyrics");
    if (side) {
      const prev = CC0_LYRICS[(activeLineIdx + CC0_LYRICS.length - 1) % CC0_LYRICS.length];
      const next = CC0_LYRICS[(activeLineIdx + 1) % CC0_LYRICS.length];
      side.innerHTML = `<div style="color:#555">${prev}</div><div id="rcSideAct" style="display:flex;flex-wrap:wrap;gap:3px;font-weight:650"></div><div style="color:#555">${next}</div>`;
      renderWordLine(document.getElementById("rcSideAct"), line, w, false);
    }

    const krBox = document.getElementById("rcKrLines");
    if (krBox) {
      krBox.innerHTML = "";
      CC0_LYRICS.forEach((l, li) => {
        const div = document.createElement("div");
        div.className = `kr-line ${li === activeLineIdx ? "is-active" : "is-prev"}`;
        if (li === activeLineIdx) {
          renderWordLine(div, l, w, true);
        } else {
          div.textContent = l;
          div.style.cursor = "pointer";
          div.addEventListener("click", () => { activeLineIdx = li; activeWordIdx = 0; renderLyrics(); });
        }
        krBox.appendChild(div);
      });
    }
  }

  // Sticky Scrollytelling — works on BOTH Desktop AND Mobile!
  const stageTabs = Array.from(document.querySelectorAll(".stage-tab"));
  const stagePanels = Array.from(document.querySelectorAll(".stage-panel"));
  const storySteps = Array.from(document.querySelectorAll(".story-step"));
  const scrollyWrap = document.getElementById("scrollyWrap");
  const scrollyRailFill = document.getElementById("scrollyRailFill");
  const mobileRailFill = document.getElementById("mobileRailFill");
  const stageCounter = document.getElementById("stageCounter");
  const stageOrder = ["home", "now", "karaoke"];
  let activeStageName = "home";

  function activateStage(name) {
    if (name === activeStageName) return;
    activeStageName = name;
    stageTabs.forEach((t) => {
      const a = t.dataset.stage === name;
      t.classList.toggle("is-active", a);
      t.setAttribute("aria-selected", a ? "true" : "false");
    });
    stagePanels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === name));
    storySteps.forEach((s) => s.classList.toggle("is-active", s.dataset.stage === name));
    if (stageCounter) stageCounter.textContent = `${stageOrder.indexOf(name) + 1} / 3`;
  }

  stageTabs.forEach((t) => {
    t.addEventListener("click", () => {
      activateStage(t.dataset.stage);
      const target = storySteps.find((s) => s.dataset.stage === t.dataset.stage);
      if (target) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    });
  });

  function updateScrolly() {
    if (!scrollyWrap) return;
    const rect = scrollyWrap.getBoundingClientRect();
    const isMobile = window.innerWidth <= 1020;
    const offset = isMobile ? 340 : window.innerHeight * 0.2;
    const scrollable = Math.max(1, rect.height - (isMobile ? 420 : window.innerHeight * 0.66));
    const prog = Math.max(0, Math.min(1, (-rect.top + offset) / scrollable));
    if (scrollyRailFill) scrollyRailFill.style.transform = `scaleY(${Math.max(0.06, prog).toFixed(3)})`;
    if (mobileRailFill) mobileRailFill.style.transform = `scaleX(${Math.max(0.06, prog).toFixed(3)})`;
    const idx = prog < 0.34 ? 0 : prog < 0.68 ? 1 : 2;
    activateStage(stageOrder[idx]);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    },
    { passive: true }
  );

  // Initial render
  renderLists();
  syncTrackMeta();
  renderAllWaves();
  renderLyrics();
  updateScroll();

  if (!reducedMotion) {
    window.setInterval(() => {
      const words = CC0_LYRICS[activeLineIdx].split(" ");
      activeWordIdx++;
      if (activeWordIdx >= words.length) {
        activeWordIdx = 0;
        activeLineIdx = (activeLineIdx + 1) % CC0_LYRICS.length;
      }
      renderLyrics();
    }, 780);

    window.setInterval(() => {
      if (!playing) return;
      phase += 0.14;
      currentSec = (currentSec + 0.1) % TRACKS[activeTrackIdx].dur;
      renderAllWaves();
    }, 100);
  }
})();
