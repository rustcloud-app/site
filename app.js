(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header & mobile drawer
  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const open = !mobileDrawer.hasAttribute("hidden");
      if (open) {
        mobileDrawer.setAttribute("hidden", "");
        menuToggle.setAttribute("aria-expanded", "false");
      } else {
        mobileDrawer.removeAttribute("hidden");
        menuToggle.setAttribute("aria-expanded", "true");
      }
    });
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.setAttribute("hidden", "");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Exact data from crates/rustcloud-core/src/lib.rs (zero copyrighted third-party tracks/covers)
  const WAVE_MOODS = ["Моя волна", "Энергия", "Фокус", "Ночь", "Чилл", "Тренировка", "Открытия"];
  const GENRES = ["Все", "Electronic", "Ambient", "Lo-Fi", "Breakbeat"];

  const DEMO_TRACKS = [
    { id: 101, rank: "01", title: "Midnight Signal (Edit)", artist: "kaito.fm", genre: "Electronic", dur: 258, plays: "142K", likes: "4.8K", color: "#9E3608", liked: true, offline: true },
    { id: 102, rank: "02", title: "Concrete Rain 03", artist: "mono.dept", genre: "Ambient", dur: 224, plays: "51K", likes: "1.9K", color: "#3C4654", liked: false, offline: false },
    { id: 103, rank: "03", title: "Amber Tape Loop", artist: "soren", genre: "Lo-Fi", dur: 309, plays: "38K", likes: "1.2K", color: "#87531E", liked: false, offline: true },
    { id: 104, rank: "04", title: "Subway Telemetry", artist: "h0rizon", genre: "Breakbeat", dur: 176, plays: "74K", likes: "2.4K", color: "#236358", liked: false, offline: false },
    { id: 105, rank: "05", title: "Warm Kernel", artist: "dima.rs", genre: "Electronic", dur: 242, plays: "29K", likes: "980", color: "#7D3C5C", liked: true, offline: false },
    { id: 106, rank: "06", title: "Northbound Dub", artist: "mira", genre: "Breakbeat", dur: 372, plays: "18.4K", likes: "912", color: "#3A4985", liked: false, offline: false },
  ];

  const DEMO_MIXES = [
    { tag: "Выбор дня", title: "Электронный микс 01", subtitle: "kaito.fm, soren, mono.dept", bg: "#181210", accent: "#FF5500", trackIdx: 0 },
    { tag: "Волна недели", title: "Брейкбит и гэридж", subtitle: "h0rizon, mira, nx_01", bg: "#0D1719", accent: "#4CC9B0", trackIdx: 3 },
    { tag: "Станция", title: "Ночной эмбиент", subtitle: "tidepool, kiln, dima.rs", bg: "#171411", accent: "#E2A856", trackIdx: 1 },
    { tag: "Похожее", title: "Радио Midnight Signal", subtitle: "По мотивам прошлой сессии", bg: "#1A1110", accent: "#FF6C24", trackIdx: 4 },
  ];

  const DEMO_PLAYLISTS = [
    { name: "Ночной кодинг", count: 42, color: "#8A3F5B" },
    { name: "Архив брейкбита", count: 19, color: "#2B7A72" },
    { name: "Ленты и даб", count: 27, color: "#9C5E26" },
    { name: "Эмбиент-эскизы", count: 14, color: "#47568C" },
  ];

  const DEMO_COMMENTS = [
    { ts: 42, author: "mira", initial: "m", color: "#5B6EE1", body: "Тот самый момент, когда открывается low-pass фильтр." },
    { ts: 96, author: "dima.rs", initial: "d", color: "#FF5500", body: "Саб-бас здесь идеально ложится в грув." },
    { ts: 178, author: "nx_01", initial: "n", color: "#2D8A7E", body: "Невероятная ширина сцены в открытых наушниках." },
  ];

  const DEMO_FEED = [
    { who: "mira", action: "опубликовала трек · 2 ч назад", trackIdx: 5, comments: 34 },
    { who: "soren", action: "репостнул · 5 ч назад", trackIdx: 2, comments: 17 },
    { who: "kaito.fm", action: "опубликовал трек · 1 д назад", trackIdx: 0, comments: 128 },
  ];

  // Original CC0 Russian demo lines for interactive Karaoke + LRC editor
  const lrcLines = [
    { ms: 18000, text: "Тихий свет ложится на стекло" },
    { ms: 56000, text: "Город спит, и в наушниках тепло" },
    { ms: 96000, text: "Между строк рождается сигнал" },
    { ms: 142000, text: "Тёплый бас уходит за вокзал" },
    { ms: 188000, text: "Пусть играет эта ночь без пауз" },
  ];

  const MODES = ["pulse", "fft", "line"];
  const MODE_LABEL = { pulse: "Пульс", fft: "FFT", line: "Линия" };
  const MODE_HINT = {
    pulse: "Пульс: amp × (H − 4), min 4px",
    fft: "FFT: clamp(amp × 1.15 − 0.08, 0.16, 1.0)",
    line: "Линия: (0.10 + amp × 0.14) × H × 0.65, min 2px",
  };

  const DISC_SVG = `<svg viewBox="0 0 160 160" width="22" height="22" aria-hidden="true"><circle cx="80" cy="80" r="62" stroke="rgba(255,255,255,0.28)" stroke-width="5" fill="none"/><circle cx="80" cy="80" r="40" stroke="rgba(255,255,255,0.45)" stroke-width="5" fill="none"/><circle cx="80" cy="80" r="14" fill="rgba(255,255,255,0.9)"/></svg>`;
  const PLAY_GLYPH = `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M5.6 3.4 12.8 8l-7.2 4.6V3.4Z" fill="currentColor"/></svg>`;
  const PAUSE_GLYPH = `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="4.3" y="3.2" width="2.6" height="9.6" rx="0.8" fill="currentColor"/><rect x="9.1" y="3.2" width="2.6" height="9.6" rx="0.8" fill="currentColor"/></svg>`;
  const HEART_FILL = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13.3s-5.3-3.1-5.3-6.7A2.95 2.95 0 0 1 8 4.8a2.95 2.95 0 0 1 5.3 1.8c0 3.6-5.3 6.7-5.3 6.7Z" fill="currentColor"/></svg>`;
  const HEART_LINE = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13.2s-5.2-3.1-5.2-6.6A2.9 2.9 0 0 1 8 4.8a2.9 2.9 0 0 1 5.2 1.8c0 3.5-5.2 6.6-5.2 6.6Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" fill="none"/></svg>`;

  const state = {
    view: "home",
    history: ["home"],
    histIdx: 0,
    trackIdx: 0,
    playing: true,
    progress: 96 / 258,
    mode: "pulse",
    moodIdx: 0,
    genre: "Все",
    libTab: "sc",
    karaokeOpen: false,
    editingLrc: false,
    disliked: new Set(),
    reposted: new Set([101]),
    playedHistory: [0, 3, 1],
    wavePhase: 0,
  };

  function curTrack() { return DEMO_TRACKS[state.trackIdx]; }

  function fmt(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  // Exact crates/rustcloud-core/src/lib.rs: sample_waveform(count, seed)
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

  // Exact crates/rustcloud-app/src/widgets.rs: WaveformStyle bar shaping
  function shapeBarPct(amp, mode, h, i, animated) {
    let shaped = amp;
    if (mode === "fft") {
      const wobble = animated && state.playing && !prefersReduced
        ? Math.sin(state.wavePhase * 0.22 + i * 0.34) * 0.1
        : 0;
      shaped = Math.max(0.16, Math.min(1.0, (amp + wobble) * 1.15 - 0.08));
      return (Math.max(3, Math.round(shaped * (h - 4))) / h) * 100;
    }
    if (mode === "line") {
      shaped = 0.10 + amp * 0.14;
      return (Math.max(2, Math.round(shaped * h * 0.65)) / h) * 100;
    }
    return (Math.max(4, Math.round(shaped * (h - 4))) / h) * 100;
  }

  function buildBarStrip(container, count, cls, seed) {
    if (!container) return [];
    const amps = sampleWaveform(count, seed);
    container.innerHTML = "";
    return amps.map((amp) => {
      const b = document.createElement("span");
      b.className = cls;
      container.appendChild(b);
      return { el: b, amp };
    });
  }

  // Populate sidebar playlists
  const sidePl = document.getElementById("rcSidePlaylists");
  if (sidePl) {
    sidePl.innerHTML = DEMO_PLAYLISTS.map(
      (pl) => `<button class="rc-pl-row" type="button"><span class="rc-pl-dot" style="background:${pl.color}"></span><span>${pl.name}</span><span class="mono">${pl.count}</span></button>`
    ).join("");
    sidePl.querySelectorAll(".rc-pl-row").forEach((btn) => {
      btn.addEventListener("click", () => setView("library"));
    });
  }

  // Mood chips
  const moodWrap = document.getElementById("rcMoodChips");
  const moodTitle = document.getElementById("rcWaveMoodTitle");
  function renderMoods() {
    if (!moodWrap) return;
    moodWrap.innerHTML = WAVE_MOODS.map(
      (m, i) => `<button class="rc-chip${i === state.moodIdx ? " is-active" : ""}" type="button" data-mood="${i}">${m}</button>`
    ).join("");
    if (moodTitle) moodTitle.textContent = WAVE_MOODS[state.moodIdx];
    moodWrap.querySelectorAll("[data-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.moodIdx = Number(btn.dataset.mood);
        state.trackIdx = state.moodIdx % DEMO_TRACKS.length;
        state.progress = 0.24;
        state.playing = true;
        renderMoods();
        syncAll();
      });
    });
  }

  // Genre chips
  const genreWrap = document.getElementById("rcGenreChips");
  function renderGenres() {
    if (!genreWrap) return;
    genreWrap.innerHTML = GENRES.map(
      (g) => `<button class="rc-chip${g === state.genre ? " is-active" : ""}" type="button" data-genre="${g}">${g}</button>`
    ).join("");
    genreWrap.querySelectorAll("[data-genre]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.genre = btn.dataset.genre;
        renderGenres();
        renderTrends();
      });
    });
  }

  function renderQuickAndMixes() {
    const quick = document.getElementById("rcQuickGrid");
    if (quick) {
      quick.innerHTML = DEMO_TRACKS.slice(0, 4).map((t, i) => `
        <button class="rc-quick-tile${i === state.trackIdx ? " is-playing" : ""}" type="button" data-tr="${i}">
          <span class="rc-q-art" style="background:${t.color}">${DISC_SVG}</span>
          <span class="rc-q-meta">
            <span class="rc-q-title">${t.title}</span>
            <span class="rc-q-artist">${t.artist}</span>
          </span>
          <span class="rc-q-dur mono">${fmt(t.dur)}</span>
        </button>
      `).join("");
      quick.querySelectorAll("[data-tr]").forEach((btn) => {
        btn.addEventListener("click", () => selectTrack(Number(btn.dataset.tr), true));
      });
    }

    const mixes = document.getElementById("rcMixGrid");
    if (mixes) {
      mixes.innerHTML = DEMO_MIXES.map((m, i) => `
        <button class="rc-mix-card${state.trackIdx === m.trackIdx ? " is-active" : ""}" type="button" data-mix="${i}">
          <span class="rc-mix-art" style="background:${m.bg}; border-color:${m.accent}55">
            <svg viewBox="0 0 160 160" width="76" height="76" aria-hidden="true">
              <circle cx="80" cy="80" r="62" stroke="${m.accent}" stroke-opacity="0.28" stroke-width="2" fill="none"/>
              <circle cx="80" cy="80" r="44" stroke="${m.accent}" stroke-opacity="0.45" stroke-width="2" fill="none"/>
              <circle cx="80" cy="80" r="24" stroke="${m.accent}" stroke-opacity="0.7" stroke-width="2" fill="none"/>
              <circle cx="80" cy="80" r="7" fill="${m.accent}"/>
            </svg>
            <span class="rc-mix-tag" style="border:0.5px solid ${m.accent}88">${m.tag}</span>
            <span class="rc-mix-play">${state.trackIdx === m.trackIdx && state.playing ? PAUSE_GLYPH : PLAY_GLYPH}</span>
          </span>
          <div class="rc-mix-t">${m.title}</div>
          <div class="rc-mix-s">${m.subtitle}</div>
        </button>
      `).join("");
      mixes.querySelectorAll("[data-mix]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = DEMO_MIXES[Number(btn.dataset.mix)];
          selectTrack(m.trackIdx, true);
        });
      });
    }
  }

  function miniWaveHtml(seed, active, ratio) {
    const bars = sampleWaveform(26, seed);
    return bars.map((a, i) => {
      const h = Math.max(4, Math.round(a * 20));
      const played = active && i / 26 <= ratio;
      return `<span class="${played ? "is-played" : ""}" style="height:${h}px"></span>`;
    }).join("");
  }

  function trackRowHtml(t, realIdx) {
    const active = realIdx === state.trackIdx;
    return `
      <button class="rc-row${active ? " is-playing" : ""}" type="button" data-row-tr="${realIdx}">
        <span class="rc-row-rank mono">${t.rank}</span>
        <span class="rc-circle-play is-xs${active ? " is-primary" : ""}">${active && state.playing ? PAUSE_GLYPH : PLAY_GLYPH}</span>
        <span class="rc-q-art" style="width:34px;height:34px;background:${t.color}">${DISC_SVG}</span>
        <span class="rc-q-meta">
          <span class="rc-q-title">${t.title}</span>
          <span class="rc-q-artist">${t.artist}</span>
        </span>
        <span class="rc-row-mini">${miniWaveHtml(t.id, active, state.progress)}</span>
        <span class="rc-row-plays mono">${t.plays}</span>
        <span class="rc-row-heart${t.liked ? " is-on" : ""}">${t.liked ? HEART_FILL : HEART_LINE}</span>
        <span class="rc-q-dur mono">${fmt(t.dur)}</span>
      </button>
    `;
  }

  function renderTrends() {
    const list = document.getElementById("rcTrendsList");
    if (!list) return;
    const rows = DEMO_TRACKS.map((t, i) => ({ t, i })).filter(({ t }) => state.genre === "Все" || t.genre === state.genre);
    list.innerHTML = rows.map(({ t, i }) => trackRowHtml(t, i)).join("");
    list.querySelectorAll("[data-row-tr]").forEach((btn) => {
      btn.addEventListener("click", () => selectTrack(Number(btn.dataset.rowTr), true));
    });
  }

  function renderFeed() {
    const feed = document.getElementById("rcFeedList");
    if (!feed) return;
    feed.innerHTML = DEMO_FEED.map((entry) => {
      const t = DEMO_TRACKS[entry.trackIdx];
      const active = entry.trackIdx === state.trackIdx;
      const wave = sampleWaveform(64, t.id).map((a, i) => {
        const h = Math.max(3, Math.round(a * 26));
        return `<span class="${active && i / 64 <= state.progress ? "is-played" : ""}" style="height:${h}px"></span>`;
      }).join("");
      return `
        <div class="rc-feed-card">
          <div class="rc-feed-head">
            <span class="rc-feed-av" style="background:${t.color}">${entry.who[0].toUpperCase()}</span>
            <strong>${entry.who}</strong>
            <span class="muted">${entry.action}</span>
          </div>
          <div class="rc-feed-body">
            <div class="rc-feed-art" style="background:${t.color}">${DISC_SVG}</div>
            <div class="rc-feed-meta">
              <div class="rc-feed-title">${t.title}</div>
              <div class="rc-feed-wave">${wave}</div>
              <div class="mono rc-caption muted">${t.plays} просл. &middot; ${entry.comments} комм.</div>
            </div>
            <button class="rc-circle-play is-md is-primary" type="button" data-feed-tr="${entry.trackIdx}">${active && state.playing ? PAUSE_GLYPH : PLAY_GLYPH}</button>
          </div>
        </div>
      `;
    }).join("");
    feed.querySelectorAll("[data-feed-tr]").forEach((btn) => {
      btn.addEventListener("click", () => selectTrack(Number(btn.dataset.feedTr), true));
    });
  }

  function renderLibrary() {
    const plGrid = document.getElementById("rcLibPlaylists");
    if (plGrid) {
      plGrid.innerHTML = DEMO_PLAYLISTS.map((pl) => `
        <div class="rc-lib-pl">
          <div class="rc-lib-pl-art" style="background:${pl.color}">${DISC_SVG}</div>
          <div class="rc-lib-pl-t">${pl.name}</div>
          <div class="rc-lib-pl-c mono">${pl.count} треков</div>
        </div>
      `).join("");
    }
    const title = document.getElementById("rcLibRowsTitle");
    const list = document.getElementById("rcLibraryList");
    if (!list) return;
    let items = [];
    if (state.libTab === "sc") {
      if (title) title.textContent = "Лайки SoundCloud";
      items = DEMO_TRACKS.map((t, i) => ({ t, i })).filter(({ t }) => t.liked);
    } else if (state.libTab === "local") {
      if (title) title.textContent = "Локальные (офлайн)";
      items = DEMO_TRACKS.map((t, i) => ({ t, i })).filter(({ t }) => t.offline);
    } else {
      if (title) title.textContent = "История прослушиваний";
      items = state.playedHistory.map((idx) => ({ t: DEMO_TRACKS[idx], i: idx }));
    }
    list.innerHTML = items.length
      ? items.map(({ t, i }) => trackRowHtml(t, i)).join("")
      : `<div class="rc-caption muted">Список пока пуст.</div>`;
    list.querySelectorAll("[data-row-tr]").forEach((btn) => {
      btn.addEventListener("click", () => selectTrack(Number(btn.dataset.rowTr), true));
    });
  }

  function renderLrcEditor() {
    const wrap = document.getElementById("rcLrcRows");
    const count = document.getElementById("rcLrcCount");
    if (!wrap) return;
    if (count) count.textContent = `${lrcLines.length} стр.`;
    wrap.innerHTML = lrcLines.map((ln, idx) => `
      <div class="rc-lrc-row">
        <button class="rc-lrc-nudge" type="button" data-nudge="${idx}:-500" aria-label="Раньше">&lt;</button>
        <span class="rc-lrc-ts mono">${fmt(ln.ms / 1000)}</span>
        <button class="rc-lrc-nudge" type="button" data-nudge="${idx}:500" aria-label="Позже">&gt;</button>
        <span class="rc-lrc-txt">${ln.text}</span>
        <button class="rc-lrc-nudge" type="button" data-del="${idx}" aria-label="Удалить">&times;</button>
      </div>
    `).join("");
    wrap.querySelectorAll("[data-nudge]").forEach((b) => {
      b.addEventListener("click", () => {
        const [i, d] = b.dataset.nudge.split(":").map(Number);
        lrcLines[i].ms = Math.max(0, lrcLines[i].ms + d);
        renderLrcEditor();
        renderLyricsViews();
      });
    });
    wrap.querySelectorAll("[data-del]").forEach((b) => {
      b.addEventListener("click", () => {
        if (lrcLines.length <= 1) return;
        lrcLines.splice(Number(b.dataset.del), 1);
        renderLrcEditor();
        renderLyricsViews();
      });
    });
  }

  function setView(view, pushHist = true) {
    state.view = view;
    if (pushHist && state.history[state.histIdx] !== view) {
      state.history = state.history.slice(0, state.histIdx + 1);
      state.history.push(view);
      state.histIdx = state.history.length - 1;
    }
    document.querySelectorAll("[data-rc-view]").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.rcView === view);
    });
    document.querySelectorAll(".rc-nav-item[data-view], .rc-mob-tab[data-view]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.view === view);
    });
    const back = document.getElementById("rcBackBtn");
    const fwd = document.getElementById("rcFwdBtn");
    if (back) back.disabled = state.histIdx <= 0;
    if (fwd) fwd.disabled = state.histIdx >= state.history.length - 1;
    if (view === "trends") renderTrends();
    if (view === "feed") renderFeed();
    if (view === "library") renderLibrary();
    syncWaveViews();
  }

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.karaokeOpen = false;
      state.editingLrc = false;
      const ov = document.getElementById("rcKaraokeOverlay");
      if (ov) ov.hidden = true;
      setView(btn.dataset.view);
    });
  });

  document.getElementById("rcBackBtn")?.addEventListener("click", () => {
    if (state.histIdx > 0) {
      state.histIdx--;
      setView(state.history[state.histIdx], false);
    }
  });
  document.getElementById("rcFwdBtn")?.addEventListener("click", () => {
    if (state.histIdx < state.history.length - 1) {
      state.histIdx++;
      setView(state.history[state.histIdx], false);
    }
  });

  document.querySelectorAll("[data-lib-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      state.libTab = b.dataset.libTab;
      document.querySelectorAll("[data-lib-tab]").forEach((x) => x.classList.toggle("is-active", x === b));
      renderLibrary();
    });
  });

  // Waveform strips synced across all 5 views
  // Exact player_dock() on_layout sizing formula from screens.rs: ((w + 2) / 4).clamp(16, 240)
  function dockBarCount() {
    const el = document.getElementById("rcDockScrub");
    const w = el ? el.getBoundingClientRect().width : 0;
    if (w > 24) return Math.max(16, Math.min(240, Math.floor((w + 2) / 4)));
    return window.innerWidth <= 780 ? 22 : 68;
  }
  let dockBars = buildBarStrip(document.getElementById("waveBars"), 58, "wave-bar", 101);
  let rcDockBars = buildBarStrip(document.getElementById("rcDockBars"), dockBarCount(), "rc-bar", 101);
  let rcStageBars = buildBarStrip(document.getElementById("rcStageBars"), 108, "rc-bar", 101);
  const spWaveBars = buildBarStrip(document.getElementById("spWaveHome"), 54, "sp-bar", 101);
  const npMiniBars = buildBarStrip(document.getElementById("npMiniBars"), 46, "np-bar", 101);

  function renderCommentDots() {
    const wrap = document.getElementById("rcStageDots");
    if (!wrap) return;
    const tr = curTrack();
    wrap.innerHTML = DEMO_COMMENTS.map((c) => {
      const pct = Math.min(99, (c.ts / tr.dur) * 100);
      return `<span class="rc-cmt-dot" style="left:${pct}%; background:${c.color}"></span>`;
    }).join("");
  }

  function syncCommentCallout() {
    const tr = curTrack();
    const curSec = state.progress * tr.dur;
    let best = DEMO_COMMENTS[0];
    let bestDist = Infinity;
    DEMO_COMMENTS.forEach((c) => {
      const d = Math.abs(curSec - c.ts);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    });
    const av = document.getElementById("rcCmtAv");
    const author = document.getElementById("rcCmtAuthor");
    const ts = document.getElementById("rcCmtTime");
    const body = document.getElementById("rcCmtBody");
    if (av) {
      av.textContent = best.initial;
      av.style.borderColor = `${best.color}99`;
      av.style.background = `${best.color}33`;
      av.style.color = best.color;
    }
    if (author) author.textContent = best.author;
    if (ts) ts.textContent = fmt(best.ts);
    if (body) body.textContent = best.body;
  }

  function rebuildTrackBars(seed) {
    dockBars = buildBarStrip(document.getElementById("waveBars"), 58, "wave-bar", seed);
    rcDockBars = buildBarStrip(document.getElementById("rcDockBars"), dockBarCount(), "rc-bar", seed);
    rcStageBars = buildBarStrip(document.getElementById("rcStageBars"), 108, "rc-bar", seed);
  }
  window.addEventListener("resize", () => {
    const target = dockBarCount();
    if (target !== rcDockBars.length) {
      rcDockBars = buildBarStrip(document.getElementById("rcDockBars"), target, "rc-bar", curTrack().id);
      syncWaveViews();
    }
  });

  function selectTrack(idx, openTrack) {
    state.trackIdx = idx;
    state.playing = true;
    state.progress = idx === 0 ? 96 / 258 : 0.22;
    state.playedHistory = [idx, ...state.playedHistory.filter((i) => i !== idx)].slice(0, 6);
    rebuildTrackBars(curTrack().id);
    renderCommentDots();
    syncAll();
    if (openTrack) setView("track");
  }

  function applyStrip(strip, height, mode, prog) {
    const cutoff = Math.round(prog * strip.length);
    strip.forEach((item, i) => {
      item.el.style.height = `${shapeBarPct(item.amp, mode, height, i, true).toFixed(1)}%`;
      item.el.classList.toggle("is-played", i < cutoff);
    });
  }

  function syncWaveViews() {
    const tr = curTrack();
    const curSec = Math.round(state.progress * tr.dur);
    const pct = `${(state.progress * 100).toFixed(2)}%`;

    applyStrip(dockBars, 68, state.mode, state.progress);
    applyStrip(rcDockBars, 30, state.mode, state.progress);
    applyStrip(rcStageBars, 62, state.mode, state.progress);
    applyStrip(spWaveBars, 56, state.mode, state.progress);
    applyStrip(npMiniBars, 30, state.mode, state.progress);

    const wp = document.getElementById("wavePlayhead");
    const rdh = document.getElementById("rcDockHead");
    const rsh = document.getElementById("rcStageHead");
    if (wp) wp.style.left = pct;
    if (rdh) rdh.style.left = pct;
    if (rsh) rsh.style.left = pct;

    const lbl = MODE_LABEL[state.mode];
    const hint = document.getElementById("modeFormulaHint");
    const dmb = document.getElementById("rcDockModeBtn");
    const smb = document.getElementById("rcStageModeBtn");
    if (hint) hint.textContent = MODE_HINT[state.mode];
    if (dmb) dmb.textContent = lbl;
    if (smb) smb.textContent = lbl;

    const segIdx = MODES.indexOf(state.mode);
    const segThumb = document.getElementById("segThumb");
    if (segThumb) segThumb.style.transform = `translateX(${segIdx * 100}%)`;
    document.querySelectorAll(".seg-btn").forEach((b) => {
      const act = b.dataset.mode === state.mode;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-selected", String(act));
    });

    ["timeCur", "rcDockCur", "rcStageCur"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = fmt(curSec);
    });
    const kts = document.getElementById("rcKrSideTs");
    if (kts) kts.textContent = `${fmt(curSec)} / ${fmt(tr.dur)}`;
    syncCommentCallout();
  }

  function renderWordRowHtml(text, wordIdx) {
    const words = text.split(/\s+/);
    return words.map((w, i) => {
      const cls = i < wordIdx ? "kr-word is-done" : i === wordIdx ? "kr-word is-current" : "kr-word";
      return `<span class="${cls}" data-word="${i}">${w}</span>`;
    }).join(" ");
  }

  function renderLyricsViews() {
    const tr = curTrack();
    const curMs = state.progress * tr.dur * 1000;
    let activeIdx = 0;
    for (let i = 0; i < lrcLines.length; i++) {
      if (curMs >= lrcLines[i].ms) activeIdx = i;
    }
    const startMs = lrcLines[activeIdx].ms;
    const endMs = lrcLines[activeIdx + 1]?.ms ?? tr.dur * 1000;
    const lineWords = lrcLines[activeIdx].text.split(/\s+/);
    const frac = Math.max(0, Math.min(0.999, (curMs - startMs) / Math.max(1000, endMs - startMs)));
    const wIdx = Math.floor(frac * lineWords.length);

    // Side mini karaoke inside track_content()
    const side = document.getElementById("rcStageSideLyrics");
    if (side) {
      const win = lrcLines.slice(Math.max(0, activeIdx - 1), Math.min(lrcLines.length, activeIdx + 2));
      side.innerHTML = win.map((ln) => {
        const isAct = ln === lrcLines[activeIdx];
        return `<div class="rc-mk-line${isAct ? " is-active" : ""}">${isAct ? renderWordRowHtml(ln.text, wIdx) : ln.text}</div>`;
      }).join("");
    }

    // Full karaoke overlay
    const full = document.getElementById("rcKrLines");
    if (full) {
      full.innerHTML = lrcLines.map((ln, idx) => {
        const isAct = idx === activeIdx;
        const dist = Math.abs(idx - activeIdx);
        const opacity = isAct ? 1 : dist === 1 ? 0.48 : dist === 2 ? 0.28 : 0.16;
        return `<div class="kr-line${isAct ? " is-active" : ""}" style="opacity:${opacity};cursor:pointer;font-size:${isAct ? "clamp(22px,2.4vw,30px)" : "clamp(16px,1.7vw,21px)"}" data-lrc-seek="${ln.ms}">${isAct ? renderWordRowHtml(ln.text, wIdx) : ln.text}</div>`;
      }).join("");
      full.querySelectorAll("[data-lrc-seek]").forEach((el) => {
        el.addEventListener("click", () => {
          state.progress = Math.max(0, Math.min(1, Number(el.dataset.lrcSeek) / (tr.dur * 1000)));
          syncAll();
        });
      });
    }

    // Scrollytelling karaoke panel
    const sc = document.getElementById("activeLyricLine");
    if (sc) sc.innerHTML = renderWordRowHtml(lrcLines[activeIdx].text, wIdx);
    const kp = document.getElementById("krProgressFill");
    if (kp) kp.style.width = `${Math.round(frac * 100)}%`;
  }

  function syncAll() {
    const tr = curTrack();
    ["rcStageTitle", "rcDockTitle", "rcKrTitle", "rcKrSideTitle"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = tr.title;
    });
    ["rcStageArtist", "rcDockArtist", "rcKrArtist"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = tr.artist;
    });
    ["rcStageCover", "rcDockArt", "rcKrCover"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.background = tr.color;
    });
    const g = document.getElementById("rcStageGenre");
    const c = document.getElementById("rcStageCounts");
    if (g) g.textContent = tr.genre;
    if (c) c.textContent = `${tr.plays} просл. · ${tr.likes} лайков`;
    ["rcStageDur", "rcDockDur"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = fmt(tr.dur);
    });

    const glyph = state.playing ? PAUSE_GLYPH : PLAY_GLYPH;
    const spt = document.getElementById("rcStagePlayText");
    const sps = document.getElementById("rcStagePlaySvg");
    const rps = document.getElementById("rcDockPlaySvg");
    const dpi = document.getElementById("dockPlayIcon");
    const wpb = document.getElementById("rcWavePlayBtn");
    if (spt) spt.textContent = state.playing ? "Пауза" : "Слушать";
    if (sps) sps.outerHTML = glyph.replace("<svg ", `<svg id="rcStagePlaySvg" `);
    if (rps) rps.outerHTML = glyph.replace("<svg ", `<svg id="rcDockPlaySvg" `);
    if (dpi) dpi.outerHTML = glyph.replace("<svg ", `<svg id="dockPlayIcon" `);
    if (wpb) wpb.innerHTML = glyph;

    const likeBtn = document.getElementById("rcLikeBtn");
    const dockLike = document.getElementById("rcDockLikeBtn");
    const disBtn = document.getElementById("rcDislikeBtn");
    const repBtn = document.getElementById("rcRepostBtn");
    const offBtn = document.getElementById("rcOfflineBtn");
    if (likeBtn) { likeBtn.classList.toggle("is-on", tr.liked); likeBtn.innerHTML = tr.liked ? HEART_FILL : HEART_LINE; }
    if (dockLike) { dockLike.classList.toggle("is-on", tr.liked); dockLike.innerHTML = tr.liked ? HEART_FILL : HEART_LINE; }
    disBtn?.classList.toggle("is-bad", state.disliked.has(tr.id));
    repBtn?.classList.toggle("is-on", state.reposted.has(tr.id));
    offBtn?.classList.toggle("is-on", tr.offline);

    renderQuickAndMixes();
    if (state.view === "trends") renderTrends();
    if (state.view === "feed") renderFeed();
    if (state.view === "library") renderLibrary();
    syncWaveViews();
    renderLyricsViews();
  }

  // Controls
  function togglePlay() {
    state.playing = !state.playing;
    syncAll();
  }
  ["rcStagePlay", "rcDockPlay", "dockPlayBtn", "rcWavePlayBtn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", togglePlay);
  });
  document.getElementById("rcWaveRefresh")?.addEventListener("click", () => {
    selectTrack((state.trackIdx + 1) % DEMO_TRACKS.length, false);
  });
  document.getElementById("rcPrevBtn")?.addEventListener("click", () => {
    selectTrack((state.trackIdx - 1 + DEMO_TRACKS.length) % DEMO_TRACKS.length, false);
  });
  document.getElementById("rcNextBtn")?.addEventListener("click", () => {
    selectTrack((state.trackIdx + 1) % DEMO_TRACKS.length, false);
  });
  function toggleLike() {
    const tr = curTrack();
    tr.liked = !tr.liked;
    if (tr.liked) state.disliked.delete(tr.id);
    syncAll();
  }
  document.getElementById("rcLikeBtn")?.addEventListener("click", toggleLike);
  document.getElementById("rcDockLikeBtn")?.addEventListener("click", toggleLike);
  document.getElementById("rcDislikeBtn")?.addEventListener("click", () => {
    const tr = curTrack();
    if (state.disliked.has(tr.id)) state.disliked.delete(tr.id);
    else { state.disliked.add(tr.id); tr.liked = false; }
    syncAll();
  });
  document.getElementById("rcRepostBtn")?.addEventListener("click", () => {
    const id = curTrack().id;
    state.reposted.has(id) ? state.reposted.delete(id) : state.reposted.add(id);
    syncAll();
  });
  document.getElementById("rcOfflineBtn")?.addEventListener("click", () => {
    const tr = curTrack();
    tr.offline = !tr.offline;
    syncAll();
  });

  function cycleMode() {
    state.mode = MODES[(MODES.indexOf(state.mode) + 1) % MODES.length];
    syncWaveViews();
  }
  document.getElementById("rcDockModeBtn")?.addEventListener("click", cycleMode);
  document.getElementById("rcStageModeBtn")?.addEventListener("click", cycleMode);
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      syncWaveViews();
    });
  });

  // Karaoke & LRC editor
  const krOverlay = document.getElementById("rcKaraokeOverlay");
  const krLines = document.getElementById("rcKrLines");
  const lrcEd = document.getElementById("rcLrcEditor");
  const krEditBtn = document.getElementById("rcKrEditBtn");

  function setKaraoke(open) {
    state.karaokeOpen = open;
    if (krOverlay) krOverlay.hidden = !open;
    if (!open) {
      state.editingLrc = false;
      if (krLines) krLines.hidden = false;
      if (lrcEd) lrcEd.hidden = true;
      krEditBtn?.classList.remove("is-active");
    }
    renderLyricsViews();
  }
  document.getElementById("rcKaraokeBtn")?.addEventListener("click", () => setKaraoke(!state.karaokeOpen));
  document.getElementById("rcStageSideLyrics")?.addEventListener("click", () => setKaraoke(true));
  document.getElementById("rcKrClose")?.addEventListener("click", () => setKaraoke(false));
  krEditBtn?.addEventListener("click", () => {
    state.editingLrc = !state.editingLrc;
    if (krLines) krLines.hidden = state.editingLrc;
    if (lrcEd) lrcEd.hidden = !state.editingLrc;
    krEditBtn.classList.toggle("is-active", state.editingLrc);
    if (state.editingLrc) renderLrcEditor();
  });
  document.getElementById("rcLrcAddBtn")?.addEventListener("click", () => {
    const ms = Math.round(state.progress * curTrack().dur * 1000);
    lrcLines.push({ ms, text: "Новая строка" });
    lrcLines.sort((a, b) => a.ms - b.ms);
    renderLrcEditor();
    renderLyricsViews();
  });

  // Scrubbing
  function bindScrub(id) {
    const el = document.getElementById(id);
    if (!el) return;
    let dragging = false;
    const update = (clientX) => {
      const r = el.getBoundingClientRect();
      state.progress = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
      syncWaveViews();
      renderLyricsViews();
    };
    el.addEventListener("pointerdown", (e) => { dragging = true; el.setPointerCapture(e.pointerId); update(e.clientX); });
    el.addEventListener("pointermove", (e) => { if (dragging) update(e.clientX); });
    el.addEventListener("pointerup", () => { dragging = false; });
    el.addEventListener("pointercancel", () => { dragging = false; });
  }
  bindScrub("waveScrub");
  bindScrub("rcDockScrub");
  bindScrub("rcStageScrub");

  // Initial render
  renderMoods();
  renderGenres();
  renderCommentDots();
  syncAll();

  if (!prefersReduced) {
    setInterval(() => {
      if (!state.playing) return;
      state.wavePhase += 1;
      state.progress = (state.progress + 0.16 / curTrack().dur) % 1;
      syncWaveViews();
      renderLyricsViews();
    }, 160);
  }

  // Scrollytelling working smoothly on BOTH Desktop AND Mobile
  const stages = ["home", "now", "karaoke"];
  const scrollyWrap = document.getElementById("scrollyWrap");
  const stageCounter = document.getElementById("stageCounter");
  const scrollyRailFill = document.getElementById("scrollyRailFill");
  const mobileRailFill = document.getElementById("mobileRailFill");
  const storySteps = Array.from(document.querySelectorAll(".story-step"));
  const stagePanels = Array.from(document.querySelectorAll(".stage-panel"));
  const stageTabs = Array.from(document.querySelectorAll(".stage-tab"));
  let currentStage = "home";

  function setStage(name) {
    if (name === currentStage) return;
    currentStage = name;
    const idx = stages.indexOf(name);
    if (stageCounter) stageCounter.textContent = `${idx + 1} / ${stages.length}`;
    stagePanels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === name));
    storySteps.forEach((s) => s.classList.toggle("is-active", s.dataset.stage === name));
    stageTabs.forEach((t) => {
      const act = t.dataset.stage === name;
      t.classList.toggle("is-active", act);
      t.setAttribute("aria-selected", String(act));
    });
  }

  stageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const name = tab.dataset.stage;
      setStage(name);
      const step = storySteps.find((s) => s.dataset.stage === name);
      if (step) step.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  function updateScrolly() {
    if (!scrollyWrap || storySteps.length === 0) return;
    const rect = scrollyWrap.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const total = Math.max(1, rect.height - vh * 0.45);
    const p = Math.max(0, Math.min(1, (-rect.top + vh * 0.25) / total));
    if (scrollyRailFill) scrollyRailFill.style.transform = `scaleY(${p.toFixed(3)})`;
    if (mobileRailFill) mobileRailFill.style.transform = `scaleX(${p.toFixed(3)})`;

    const focusY = window.innerWidth <= 1020 ? vh * 0.62 : vh * 0.44;
    let best = storySteps[0];
    let bestDist = Infinity;
    storySteps.forEach((step) => {
      const r = step.getBoundingClientRect();
      const d = Math.abs(r.top + r.height * 0.45 - focusY);
      if (d < bestDist) {
        bestDist = d;
        best = step;
      }
    });
    if (best?.dataset.stage) setStage(best.dataset.stage);
  }

  // Reveal animations & scroll progress
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const revealAllVisible = () => {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 1.15) el.classList.add("is-visible");
    });
  };
  if ("IntersectionObserver" in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
    revealAllVisible();
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const audioChain = document.getElementById("audioChain");
  const chainIO = audioChain && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            audioChain.classList.add("is-in");
            chainIO.unobserve(e.target);
          }
        });
      }, { threshold: 0.2 })
    : null;
  if (chainIO && audioChain) chainIO.observe(audioChain);

  const progressBar = document.querySelector(".scroll-progress");
  const parallaxLayers = Array.from(document.querySelectorAll(".parallax-layer"));
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / maxScroll))})`;
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
      if (!prefersReduced) {
        parallaxLayers.forEach((layer) => {
          const speed = Number(layer.dataset.speed || 0);
          const off = Math.max(-28, Math.min(28, (window.scrollY - layer.offsetTop) * speed));
          layer.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
        });
      }
      updateScrolly();
      revealAllVisible();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
})();
