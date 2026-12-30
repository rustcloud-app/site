(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header & mobile menu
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

  // Scale the REAL desktop RustCloud window proportionally on narrow/mobile viewports
  const rcScaleOuter = document.getElementById("rcScaleOuter");
  const rcApp = document.getElementById("rcApp");
  function fitDesktopWindow() {
    if (!rcScaleOuter || !rcApp) return;
    const baseW = 1140;
    const availW = rcScaleOuter.getBoundingClientRect().width;
    if (availW <= 0) return;
    const scale = Math.min(1, availW / baseW);
    rcApp.style.transform = `scale(${scale.toFixed(4)})`;
    rcScaleOuter.style.height = `${Math.round(rcApp.offsetHeight * scale)}px`;
    rcApp.style.marginLeft = scale < 1 ? "0px" : `${Math.max(0, (availW - baseW) / 2)}px`;
  }

  // Static Home screen preview data (COMPLETELY decoupled from #dock & #tour)
  const WAVE_MOODS = ["My Wave", "Energy", "Focus", "Night", "Chill", "Workout", "Discovery"];
  const PLAYLISTS = [
    { name: "Late-night coding", count: 42, color: "#8A3F5B" },
    { name: "Breakbeat archive", count: 19, color: "#2B7A72" },
    { name: "Tapes and dub", count: 27, color: "#9C5E26" },
    { name: "Ambient sketches", count: 14, color: "#47568C" },
  ];
  const QUICK_TRACKS = [
    { title: "Midnight Signal (Edit)", artist: "kaito.fm", dur: "04:18", color: "#9E3608" },
    { title: "Concrete Rain 03", artist: "mono.dept", dur: "03:44", color: "#3C4654" },
    { title: "Amber Tape Loop", artist: "soren", dur: "05:09", color: "#87531E" },
    { title: "Subway Telemetry", artist: "h0rizon", dur: "02:56", color: "#236358" },
  ];
  const MIXES = [
    { tag: "Daily pick", title: "Electronic mix 01", subtitle: "kaito.fm, soren, mono.dept", bg: "#181210", accent: "#FF5500" },
    { tag: "Weekly wave", title: "Breakbeat and garage", subtitle: "h0rizon, mira, nx_01", bg: "#0D1719", accent: "#4CC9B0" },
    { tag: "Station", title: "Night ambient", subtitle: "tidepool, kiln, dima.rs", bg: "#171411", accent: "#E2A856" },
    { tag: "Related", title: "Midnight Signal radio", subtitle: "Based on your last session", bg: "#1A1110", accent: "#FF6C24" },
  ];

  const TOUR_COMMENTS = [
    { ts: 0.19, av: "m", color: "#5B6EE1", author: "mira", time: "00:42", body: "Clean transition right when the chorus hits." },
    { ts: 0.45, av: "d", color: "#FD5100", author: "dima.rs", time: "01:38", body: "Crisp guitar mix without heavy compression." },
    { ts: 0.74, av: "n", color: "#2D8A7E", author: "nx_01", time: "02:41", body: "Holds up well on open-back headphones." },
  ];

  // Exact timestamped lyrics listened from Josh Woodward - Airplane Mode (CC BY 4.0)
  const TOUR_LYRICS = [
    { t: 2.0,  text: "If anybody wants to find me" },
    { t: 6.8,  text: "I'll be in the last place you would look" },
    { t: 11.2, text: "In a place where people used to be" },
    { t: 14.5, text: "A land that's called reality, you'll find me there" },
    { t: 22.8, text: "I won't be catching up on Reddit" },
    { t: 28.0, text: "I won't be watching any news" },
    { t: 33.0, text: "I'll let the planet spin without me" },
    { t: 35.8, text: "'Cause everything has been without me sometime" },
    { t: 44.0, text: "And everyone will be alright" },
    { t: 46.8, text: "If I'm not live by satellite" },
    { t: 49.4, text: "It's a beautiful day, I'm running away" },
    { t: 52.6, text: "Don't bother to Facebook message or call me" },
    { t: 57.0, text: "'Cause I'm living life in airplane mode" },
    { t: 60.2, text: "Everything is okay, I just wanna play" },
    { t: 63.2, text: "Unplug for the day and live in the moment" },
    { t: 67.6, text: "'Cause I'm living life in airplane mode, yeah" },
    { t: 71.2, text: "I'm always drowning in the static" },
    { t: 76.2, text: "I'd rather swim in crystal seas" },
    { t: 81.2, text: "My battery's been running low" },
    { t: 84.0, text: "I need to take it nice and slow for just a while" },
  ];

  const DISC_SVG = `<svg viewBox="0 0 160 160" width="22" height="22" aria-hidden="true"><circle cx="80" cy="80" r="62" stroke="rgba(255,255,255,0.28)" stroke-width="5" fill="none"/><circle cx="80" cy="80" r="40" stroke="rgba(255,255,255,0.45)" stroke-width="5" fill="none"/><circle cx="80" cy="80" r="14" fill="rgba(255,255,255,0.9)"/></svg>`;
  const PLAY_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5.6 3.4 12.8 8l-7.2 4.6V3.4Z" fill="currentColor"/></svg>`;
  const PAUSE_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="4.3" y="3.2" width="2.6" height="9.6" rx="0.8" fill="currentColor"/><rect x="9.1" y="3.2" width="2.6" height="9.6" rx="0.8" fill="currentColor"/></svg>`;

  const sidePl = document.getElementById("rcSidePlaylists");
  if (sidePl) {
    sidePl.innerHTML = PLAYLISTS.map(
      (pl) => `<div class="rc-pl-row"><span class="rc-pl-dot" style="background:${pl.color}"></span><span>${pl.name}</span><span class="mono">${pl.count}</span></div>`
    ).join("");
  }

  let moodIdx = 0;
  const moodWrap = document.getElementById("rcMoodChips");
  const moodTitle = document.getElementById("rcWaveMoodTitle");
  function renderMoods() {
    if (!moodWrap) return;
    moodWrap.innerHTML = WAVE_MOODS.map(
      (m, i) => `<button class="rc-chip${i === moodIdx ? " is-active" : ""}" type="button" data-mood="${i}">${m}</button>`
    ).join("");
    if (moodTitle) moodTitle.textContent = WAVE_MOODS[moodIdx];
    moodWrap.querySelectorAll("[data-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        moodIdx = Number(btn.dataset.mood);
        renderMoods();
      });
    });
  }
  renderMoods();
  document.getElementById("rcWaveRefresh")?.addEventListener("click", () => {
    moodIdx = (moodIdx + 1) % WAVE_MOODS.length;
    renderMoods();
  });

  const quick = document.getElementById("rcQuickGrid");
  if (quick) {
    quick.innerHTML = QUICK_TRACKS.map((t, i) => `
      <div class="rc-quick-tile${i === 0 ? " is-playing" : ""}">
        <span class="rc-q-art" style="background:${t.color}">${DISC_SVG}</span>
        <span class="rc-q-meta">
          <span class="rc-q-title">${t.title}</span>
          <span class="rc-q-artist">${t.artist}</span>
        </span>
        <span class="rc-q-dur mono">${t.dur}</span>
      </div>
    `).join("");
  }

  const mixes = document.getElementById("rcMixGrid");
  if (mixes) {
    mixes.innerHTML = MIXES.map((m, i) => `
      <div class="rc-mix-card${i === 0 ? " is-active" : ""}">
        <span class="rc-mix-art" style="background:${m.bg}; border-color:${m.accent}55">
          <svg viewBox="0 0 160 160" width="76" height="76" aria-hidden="true">
            <circle cx="80" cy="80" r="62" stroke="${m.accent}" stroke-opacity="0.28" stroke-width="2" fill="none"/>
            <circle cx="80" cy="80" r="44" stroke="${m.accent}" stroke-opacity="0.45" stroke-width="2" fill="none"/>
            <circle cx="80" cy="80" r="24" stroke="${m.accent}" stroke-opacity="0.7" stroke-width="2" fill="none"/>
            <circle cx="80" cy="80" r="7" fill="${m.accent}"/>
          </svg>
          <span class="rc-mix-tag" style="border:0.5px solid ${m.accent}88">${m.tag}</span>
          <span class="rc-mix-play">${PLAY_SVG}</span>
        </span>
        <div class="rc-mix-t">${m.title}</div>
        <div class="rc-mix-s">${m.subtitle}</div>
      </div>
    `).join("");
  }

  function fmt(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function staticAmp(i, n, seed) {
    const x = (i / Math.max(1, n - 1)) * 42 + seed;
    const v = 0.48 + Math.sin(x * 0.27) * 0.24 + Math.cos(x * 0.61) * 0.16 + Math.sin(x * 0.11) * 0.14;
    return Math.max(0.14, Math.min(0.96, v));
  }

  // Exact thin 2px bars with 2px fixed gap
  function createBarSet(containerId, heightPx) {
    const el = document.getElementById(containerId);
    if (!el) return null;
    const set = { el, heightPx, bars: [], count: 0 };
    const rebuild = () => {
      const w = el.getBoundingClientRect().width;
      const count = w > 16 ? Math.max(16, Math.min(260, Math.floor((w + 2) / 4))) : 60;
      if (count === set.count) return;
      set.count = count;
      el.innerHTML = "";
      set.bars = [];
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.className = "rc-tbar";
        el.appendChild(s);
        set.bars.push(s);
      }
    };
    set.rebuild = rebuild;
    rebuild();
    return set;
  }

  function paintStatic(set, seed, prog) {
    if (!set) return;
    const n = set.bars.length;
    const cutoff = Math.round(prog * n);
    for (let i = 0; i < n; i++) {
      const amp = staticAmp(i, n, seed);
      const h = Math.max(4, Math.round(amp * (set.heightPx - 4)));
      set.bars[i].style.height = `${h}px`;
      set.bars[i].classList.toggle("is-played", i < cutoff);
    }
  }

  // 1) Independent static bar sets (#rcApp Home dock & #tour Panel 1 dock)
  const rcDockSet = createBarSet("rcDockBars", 30);
  const stDockSet = createBarSet("stDockBars", 30);
  paintStatic(rcDockSet, 73.7, 0.21);
  paintStatic(stDockSet, 19.3, 0.32);

  // 2) Reusable audio channel factory (keeps #dockAudio and #tourAudio completely separate!)
  function createAudioChannel(audioId, url) {
    const audio = document.getElementById(audioId);
    let ctx = null, analyser = null, freq = null, gain = null, peaks = null, playing = false, timer = null;

    function init() {
      if (!audio || ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const src = ctx.createMediaElementSource(audio);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);
      freq = new Uint8Array(analyser.frequencyBinCount);
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .then((ab) => {
          const ch = ab.getChannelData(0);
          const buckets = 240;
          const step = Math.floor(ch.length / buckets);
          const raw = [];
          let max = 0.001;
          for (let i = 0; i < buckets; i++) {
            let pk = 0;
            const start = i * step;
            for (let j = 0; j < step; j += 8) {
              const v = Math.abs(ch[start + j] || 0);
              if (v > pk) pk = v;
            }
            raw.push(pk);
            if (pk > max) max = pk;
          }
          peaks = raw.map((v) => Math.max(0.14, Math.min(0.96, v / max)));
        })
        .catch(() => {});
    }

    function fade(target, ms = 320, done) {
      if (!gain || !ctx) { if (done) done(); return; }
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(target, now + ms / 1000);
      clearTimeout(timer);
      if (done) timer = setTimeout(done, ms + 20);
    }

    async function play(onState) {
      if (!audio) return;
      init();
      if (ctx && ctx.state === "suspended") { try { await ctx.resume(); } catch {} }
      try {
        await audio.play();
        playing = true;
        fade(0.72, 360);
      } catch {
        playing = false;
      }
      if (onState) onState();
    }

    function pause(onState) {
      if (!audio || !playing) { playing = false; if (onState) onState(); return; }
      playing = false;
      if (onState) onState();
      fade(0, 240, () => { if (!playing) audio.pause(); });
    }

    function amp(i, n, isFft, seed) {
      if (isFft && analyser && freq && playing) {
        analyser.getByteFrequencyData(freq);
        const bin = Math.min(freq.length - 1, Math.floor((i / Math.max(1, n - 1)) * (freq.length * 0.72)));
        return Math.max(0.14, Math.min(1.0, freq[bin] / 255));
      }
      if (peaks && peaks.length) {
        return peaks[Math.min(peaks.length - 1, Math.floor((i / Math.max(1, n)) * peaks.length))];
      }
      return staticAmp(i, n, seed);
    }

    return { audio, isPlaying: () => playing, play, pause, amp };
  }

  // Channel A: #dock (Chill Lo-Fi, default FFT, stationary at 00:00 until played)
  const dockChan = createAudioChannel("dockAudio", "./assets/demo-track.mp3");
  const MODES = ["pulse", "fft", "line"];
  let dockMode = "fft"; // default FFT per user request
  const waveSet = createBarSet("waveBars", 64);

  function syncDockModeUI() {
    const idx = MODES.indexOf(dockMode);
    const thumb = document.getElementById("segThumb");
    if (thumb) thumb.style.transform = `translateX(${idx * 100}%)`;
    document.querySelectorAll(".seg-btn").forEach((b) => {
      const act = b.dataset.mode === dockMode;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-selected", String(act));
    });
  }

  function syncDockPlayBtn() {
    const node = document.getElementById("dockPlayIcon");
    if (node) node.outerHTML = (dockChan.isPlaying() ? PAUSE_SVG : PLAY_SVG).replace("<svg ", `<svg id="dockPlayIcon" `);
  }

  function updateDock() {
    const dur = dockChan.audio && Number.isFinite(dockChan.audio.duration) && dockChan.audio.duration > 0 ? dockChan.audio.duration : 134;
    const cur = dockChan.audio ? dockChan.audio.currentTime : 0; // stays stationary until played!
    const prog = Math.max(0, Math.min(1, cur / dur));

    const ph = document.getElementById("wavePlayhead");
    const tc = document.getElementById("timeCur");
    const td = document.getElementById("timeDur");
    if (tc) tc.textContent = fmt(cur);
    if (td) td.textContent = fmt(dur);

    if (waveSet) {
      const n = waveSet.bars.length;
      const trackW = Math.max(2, n * 4 - 2);
      const headX = Math.max(0, Math.min(trackW - 2, prog * trackW));
      if (ph) ph.style.left = `${headX.toFixed(1)}px`;
      for (let i = 0; i < n; i++) {
        const a = dockChan.amp(i, n, dockMode === "fft", 41.2);
        let h;
        if (dockMode === "fft") {
          const shaped = Math.max(0.16, Math.min(1.0, a * 1.15 - 0.08));
          h = Math.max(3, Math.round(shaped * (waveSet.heightPx - 4)));
        } else if (dockMode === "line") {
          h = Math.max(2, Math.round((0.1 + a * 0.14) * waveSet.heightPx * 0.65));
        } else {
          h = Math.max(4, Math.round(a * (waveSet.heightPx - 4)));
        }
        waveSet.bars[i].style.height = `${h}px`;
        // Paint each 2px bar strictly after the playhead has passed its right edge
        waveSet.bars[i].classList.toggle("is-played", headX >= i * 4 + 2);
      }
    }
  }

  // Channel B: #tour Panels 2 & 3 (separate track Airplane Mode)
  const tourChan = createAudioChannel("tourAudio", "./assets/tour-track.mp3");
  const stNpSet = createBarSet("stNpBars", 44);
  let lastLyricIdx = -1;

  function syncTourPlayBtns() {
    const playing = tourChan.isPlaying();
    const sps = document.getElementById("stNpPlaySvg");
    if (sps) sps.outerHTML = (playing ? PAUSE_SVG : PLAY_SVG).replace("<svg ", `<svg id="stNpPlaySvg" `);
    const spt = document.getElementById("stNpPlayTxt");
    if (spt) spt.textContent = playing ? "Pause" : "Play";
    const krb = document.getElementById("stKrAudioBtn");
    if (krb) krb.textContent = playing ? "Pause" : "Play";
  }

  function updateTour() {
    const dur = tourChan.audio && Number.isFinite(tourChan.audio.duration) && tourChan.audio.duration > 0 ? tourChan.audio.duration : 218;
    const rawCur = tourChan.audio ? tourChan.audio.currentTime : 0;
    // Keep the preview inside the exact transcribed sung window (00:49..01:29) when playing
    if (tourChan.isPlaying() && tourChan.audio && rawCur >= 89.0) {
      tourChan.audio.currentTime = 49.0;
    }
    const cur = rawCur > 0.5 ? rawCur : 49.4;
    const prog = Math.max(0, Math.min(1, cur / dur));

    const ph = document.getElementById("stNpHead");
    if (stNpSet) {
      const n = stNpSet.bars.length;
      const trackW = Math.max(2, n * 4 - 2);
      const headX = Math.max(0, Math.min(trackW - 2, prog * trackW));
      if (ph) ph.style.left = `${headX.toFixed(1)}px`;
      for (let i = 0; i < n; i++) {
        const a = tourChan.amp(i, n, false, 88.5);
        stNpSet.bars[i].style.height = `${Math.max(4, Math.round(a * (stNpSet.heightPx - 4)))}px`;
        stNpSet.bars[i].classList.toggle("is-played", headX >= i * 4 + 2);
      }
    }

    // Comment callout matches nearest marker
    let best = TOUR_COMMENTS[0], dist = Infinity;
    TOUR_COMMENTS.forEach((c) => { const d = Math.abs(prog - c.ts); if (d < dist) { dist = d; best = c; } });
    const av = document.getElementById("stCmtAv");
    const au = document.getElementById("stCmtAuthor");
    const tm = document.getElementById("stCmtTime");
    const bd = document.getElementById("stCmtBody");
    if (av) { av.textContent = best.av; av.style.background = `${best.color}33`; av.style.borderColor = `${best.color}99`; av.style.color = best.color; }
    if (au) au.textContent = best.author;
    if (tm) tm.textContent = best.time;
    if (bd) bd.textContent = best.body;

    // Real millisecond-synced lyrics for Airplane Mode (Panels 2 & 3 only)
    let idx = 0;
    for (let i = 0; i < TOUR_LYRICS.length; i++) {
      if (cur >= TOUR_LYRICS[i].t) idx = i;
    }
    const lineStart = cur < TOUR_LYRICS[0].t ? 0 : TOUR_LYRICS[idx].t;
    const lineEnd = idx + 1 < TOUR_LYRICS.length ? TOUR_LYRICS[idx + 1].t : Math.max(lineStart + 4, dur);
    const words = TOUR_LYRICS[idx].text.split(/\s+/);
    const localFrac = cur < TOUR_LYRICS[0].t
      ? 0
      : Math.max(0, Math.min(0.999, (cur - lineStart) / Math.max(0.5, lineEnd - lineStart)));
    const wIdx = cur < TOUR_LYRICS[0].t ? -1 : Math.floor(localFrac * words.length);

    const prevEl = document.getElementById("krPrev");
    const nextEl = document.getElementById("krNext");
    const actEl = document.getElementById("activeLyricLine");
    const fill = document.getElementById("krProgressFill");
    const kts = document.getElementById("stKrTs");
    const krLinesWrap = document.getElementById("stKrLines");
    const mini = document.getElementById("stNpMiniLyrics");

    if (prevEl) prevEl.textContent = idx > 0 ? TOUR_LYRICS[idx - 1].text : "";
    if (nextEl) nextEl.textContent = idx + 1 < TOUR_LYRICS.length ? TOUR_LYRICS[idx + 1].text : "";
    if (actEl) {
      actEl.innerHTML = words.map((w, wi) => {
        const cls = wi < wIdx ? "kr-word is-done" : wi === wIdx ? "kr-word is-current" : "kr-word";
        return `<span class="${cls}">${w}</span>`;
      }).join(" ");
    }
    if (fill) fill.style.width = `${Math.round(localFrac * 100)}%`;
    if (kts) kts.textContent = `${fmt(cur)} / ${fmt(dur)}`;

    if (mini) {
      const pText = idx > 0 ? TOUR_LYRICS[idx - 1].text : "";
      const nText = idx + 1 < TOUR_LYRICS.length ? TOUR_LYRICS[idx + 1].text : "";
      const curHtml = words.map((w, wi) => (wi === wIdx ? `<b>${w}</b>` : w)).join(" ");
      mini.innerHTML = `<div>${pText}</div><div class="is-on">${curHtml}</div><div>${nText}</div>`;
    }

    // Trigger subtle settle-lift animation only when the active lyric line changes
    if (lastLyricIdx !== idx) {
      lastLyricIdx = idx;
      [krLinesWrap, mini].forEach((node) => {
        if (!node) return;
        node.classList.remove("is-stepping");
        void node.offsetWidth;
        node.classList.add("is-stepping");
      });
    }
  }

  // Dock controls
  document.getElementById("dockPlayBtn")?.addEventListener("click", () => {
    if (dockChan.isPlaying()) dockChan.pause(syncDockPlayBtn);
    else { tourChan.pause(syncTourPlayBtns); dockChan.play(syncDockPlayBtn); }
  });
  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      dockMode = btn.dataset.mode;
      syncDockModeUI();
      updateDock();
    });
  });
  const waveScrub = document.getElementById("waveScrub");
  if (waveScrub) {
    let drag = false;
    const seek = (clientX) => {
      const r = waveScrub.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
      const dur = dockChan.audio && Number.isFinite(dockChan.audio.duration) && dockChan.audio.duration > 0 ? dockChan.audio.duration : 134;
      if (dockChan.audio) dockChan.audio.currentTime = frac * dur;
      updateDock();
    };
    waveScrub.addEventListener("pointerdown", (e) => { drag = true; waveScrub.setPointerCapture(e.pointerId); seek(e.clientX); });
    waveScrub.addEventListener("pointermove", (e) => { if (drag) seek(e.clientX); });
    waveScrub.addEventListener("pointerup", () => { drag = false; });
    waveScrub.addEventListener("pointercancel", () => { drag = false; });
  }

  // Tour controls (Panels 2 & 3 only)
  // Start tourAudio cleanly at the chorus once metadata loads (and keep preview loop inside 49..89s)
  if (tourChan.audio) {
    const seekChorus = () => {
      if (tourChan.audio.currentTime < 1) {
        try { tourChan.audio.currentTime = 49.0; } catch {}
      }
    };
    if (tourChan.audio.readyState >= 1) seekChorus();
    else tourChan.audio.addEventListener("loadedmetadata", seekChorus, { once: true });
  }
  function toggleTourAudio() {
    if (tourChan.isPlaying()) tourChan.pause(syncTourPlayBtns);
    else {
      dockChan.pause(syncDockPlayBtn);
      tourChan.play(() => {
        if (tourChan.audio && tourChan.audio.currentTime < 1) {
          try { tourChan.audio.currentTime = 49.0; } catch {}
        }
        syncTourPlayBtns();
      });
    }
  }
  document.getElementById("stNpPlay")?.addEventListener("click", toggleTourAudio);
  document.getElementById("stKrAudioBtn")?.addEventListener("click", toggleTourAudio);

  // Auto-stop music when scrolling past #dock or #tour!
  if ("IntersectionObserver" in window) {
    const dockSec = document.getElementById("dock");
    if (dockSec) {
      new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting && dockChan.isPlaying()) dockChan.pause(syncDockPlayBtn);
      }, { threshold: 0.08 }).observe(dockSec);
    }
    const tourSec = document.getElementById("tour");
    if (tourSec) {
      new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting && tourChan.isPlaying()) tourChan.pause(syncTourPlayBtns);
      }, { threshold: 0.08 }).observe(tourSec);
    }
  }

  // Scrollytelling (non-clickable indicator pills)
  const stages = ["dock", "now", "karaoke"];
  const scrollyWrap = document.getElementById("scrollyWrap");
  const stageCounter = document.getElementById("stageCounter");
  const scrollyRailFill = document.getElementById("scrollyRailFill");
  const mobileRailFill = document.getElementById("mobileRailFill");
  const storySteps = Array.from(document.querySelectorAll(".story-step"));
  const stagePanels = Array.from(document.querySelectorAll(".stage-panel"));
  const stageTabs = Array.from(document.querySelectorAll(".stage-tab"));
  let currentStage = "dock";

  function setStage(name) {
    if (name === currentStage) return;
    currentStage = name;
    const idx = stages.indexOf(name);
    if (stageCounter) stageCounter.textContent = `${idx + 1} / ${stages.length}`;
    stagePanels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === name));
    storySteps.forEach((s) => s.classList.toggle("is-active", s.dataset.stage === name));
    stageTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.stage === name));
    if (stDockSet) { stDockSet.rebuild(); paintStatic(stDockSet, 19.3, 0.32); }
    if (stNpSet) stNpSet.rebuild();
    updateTour();
  }

  function updateScrolly() {
    if (!scrollyWrap || storySteps.length === 0) return;
    const rect = scrollyWrap.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const total = Math.max(1, rect.height - vh * 0.45);
    const p = Math.max(0, Math.min(1, (-rect.top + vh * 0.25) / total));
    if (scrollyRailFill) scrollyRailFill.style.transform = `scaleY(${p.toFixed(3)})`;
    if (mobileRailFill) mobileRailFill.style.transform = `scaleX(${p.toFixed(3)})`;
    const focusY = window.innerWidth <= 1020 ? vh * 0.62 : vh * 0.44;
    let best = storySteps[0], bestDist = Infinity;
    storySteps.forEach((step) => {
      const r = step.getBoundingClientRect();
      const d = Math.abs(r.top + r.height * 0.45 - focusY);
      if (d < bestDist) { bestDist = d; best = step; }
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
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
    revealAllVisible();
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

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
          const off = Math.max(-24, Math.min(24, (window.scrollY - layer.offsetTop) * speed));
          layer.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
        });
      }
      updateScrolly();
      revealAllVisible();
    });
  }

  function onResize() {
    fitDesktopWindow();
    [rcDockSet, stDockSet, waveSet, stNpSet].forEach((s) => s && s.rebuild());
    paintStatic(rcDockSet, 73.7, 0.21);
    paintStatic(stDockSet, 19.3, 0.32);
    updateDock();
    updateTour();
    onScroll();
  }

  function tick() {
    if (dockChan.isPlaying()) updateDock();
    if (tourChan.isPlaying()) updateTour();
    requestAnimationFrame(tick);
  }

  // Auto-load latest release version & zip size from GitHub Releases API
  (function loadLatestRelease() {
    const CACHE_KEY = "rc_latest_release_v1";
    const apply = (rel) => {
      if (!rel || !rel.tag) return;
      document.querySelectorAll("[data-rc-version]").forEach((el) => {
        el.textContent = rel.tag;
      });
      if (rel.sizeMb) {
        document.querySelectorAll("[data-rc-size]").forEach((el) => {
          el.textContent = rel.sizeMb;
        });
      }
      if (rel.zipUrl) {
        document.querySelectorAll("[data-rc-download]").forEach((el) => {
          el.href = rel.zipUrl;
        });
      }
    };
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
        apply(cached);
        return;
      }
    } catch {}
    fetch("https://api.github.com/repos/rustcloud-app/RustCloud/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.tag_name) return;
        const zip = Array.isArray(data.assets)
          ? data.assets.find((a) => typeof a.name === "string" && a.name.endsWith(".zip"))
          : null;
        const rel = {
          tag: data.tag_name.startsWith("v") ? data.tag_name : `v${data.tag_name}`,
          sizeMb: zip && zip.size ? String(Math.round(zip.size / (1024 * 1024))) : "",
          zipUrl: (zip && zip.browser_download_url) || data.html_url || "",
          ts: Date.now(),
        };
        apply(rel);
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(rel)); } catch {}
      })
      .catch(() => {});
  })();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  fitDesktopWindow();
  syncDockModeUI();
  syncDockPlayBtn();
  syncTourPlayBtns();
  updateDock();
  updateTour();
  onScroll();
  requestAnimationFrame(tick);
})();
