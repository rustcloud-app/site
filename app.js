(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Scroll progress bar, header backdrop, and multi-layer parallax (rAF throttled)
  const header = document.getElementById("header");
  const parallaxNodes = Array.from(document.querySelectorAll(".parallax-layer"));
  let ticking = false;

  function updateScroll() {
    const sy = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty("--scroll-prog", String(Math.min(1, sy / maxScroll)));
    if (header) {
      header.classList.toggle("is-scrolled", sy > 24);
    }
    if (!reducedMotion) {
      for (const el of parallaxNodes) {
        const speed = Number(el.dataset.speed || 0);
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height * 0.5 - window.innerHeight * 0.5;
        el.style.setProperty("--px-y", `${(centerOffset * speed).toFixed(1)}px`);
      }
    }
    ticking = false;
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
  updateScroll();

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
      { threshold: 0.06, rootMargin: "0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  }

  // Animated numeric counters
  const counters = Array.from(document.querySelectorAll("[data-count]"));
  function runCounters() {
    for (const el of counters) {
      const target = Number(el.dataset.count || 0);
      if (reducedMotion || target === 0) {
        el.textContent = String(target);
        continue;
      }
      const start = performance.now();
      const dur = 680;
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }
  const metricsRow = document.getElementById("metricsRow");
  if (metricsRow && "IntersectionObserver" in window && !reducedMotion) {
    const mIo = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runCounters();
          mIo.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    mIo.observe(metricsRow);
  }

  // Interactive floating Player Dock (Pulse / FFT / Line)
  const BASE_BARS = [
    22, 30, 46, 38, 60, 76, 54, 42, 66, 86, 70, 48, 34, 58, 82, 92, 66, 52, 38, 62,
    78, 56, 36, 46, 70, 88, 64, 50, 40, 62, 76, 58, 42, 30, 48, 72, 84, 62, 46, 34,
    54, 74, 56, 40, 32, 50, 66, 52, 38, 28, 44, 58, 46, 34, 24, 38, 26, 18,
  ];
  const TOTAL_SECS = 258;
  let currentSec = 96;
  let playing = true;
  let waveMode = "pulse";
  let fftPhase = 0;

  const waveBarsEl = document.getElementById("waveBars");
  const waveScrub = document.getElementById("waveScrub");
  const wavePlayhead = document.getElementById("wavePlayhead");
  const timeCur = document.getElementById("timeCur");
  const dockPlayBtn = document.getElementById("dockPlayBtn");
  const dockPlayIcon = document.getElementById("dockPlayIcon");
  const segThumb = document.getElementById("segThumb");

  const barEls = [];
  if (waveBarsEl) {
    BASE_BARS.forEach((pct) => {
      const b = document.createElement("span");
      b.className = "wave-bar";
      b.style.height = `${pct}%`;
      waveBarsEl.appendChild(b);
      barEls.push(b);
    });
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.min(TOTAL_SECS, Math.round(sec)));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function renderWave() {
    const frac = currentSec / TOTAL_SECS;
    if (wavePlayhead) wavePlayhead.style.left = `calc(${(frac * 100).toFixed(2)}% - 1px)`;
    if (timeCur) timeCur.textContent = fmtTime(currentSec);
    if (waveScrub) waveScrub.setAttribute("aria-valuenow", String(Math.round(currentSec)));

    const playedCount = Math.floor(frac * BASE_BARS.length);
    barEls.forEach((b, i) => {
      const amp = BASE_BARS[i] / 100;
      let h = BASE_BARS[i];
      if (waveMode === "line") {
        // Exact RustCloud WaveformStyle::Line formula: low-profile rounded vertical bars.
        const shaped = 0.1 + amp * 0.14;
        const micro = playing && !reducedMotion && Math.abs(i - playedCount) < 5
          ? 0.04 * (1 - Math.abs(i - playedCount) / 5) * Math.sin(fftPhase * 4.2 + i * 0.7)
          : 0;
        h = Math.max(4, Math.min(28, (shaped + micro) * 65));
      } else if (waveMode === "fft") {
        const bassCurve = 1.15 - (i / BASE_BARS.length) * 0.55;
        const wave = playing && !reducedMotion ? 0.55 + 0.45 * Math.sin(fftPhase * 3.1 + i * 0.42) : 0.72;
        h = Math.max(12, Math.min(98, BASE_BARS[i] * bassCurve * wave + 14));
      } else if (playing && !reducedMotion) {
        const dist = Math.abs(i - playedCount);
        const pulse = dist < 6 ? Math.sin(fftPhase * 4.5 + i * 0.6) * (6 - dist) * 1.6 : 0;
        h = Math.max(14, Math.min(98, BASE_BARS[i] + pulse));
      }
      b.style.height = `${h.toFixed(1)}%`;
      b.classList.toggle("is-played", i <= playedCount);
    });
  }

  function setMode(mode, idx) {
    waveMode = mode;
    if (segThumb) segThumb.style.transform = `translateX(${idx * 100}%)`;
    document.querySelectorAll(".seg-btn").forEach((btn, bi) => {
      const active = bi === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderWave();
  }

  document.querySelectorAll(".seg-btn").forEach((btn, idx) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode, idx));
  });

  if (dockPlayBtn && dockPlayIcon) {
    dockPlayBtn.addEventListener("click", () => {
      playing = !playing;
      dockPlayIcon.innerHTML = playing
        ? '<rect x="4" y="3.2" width="3" height="9.6" rx="0.8" fill="currentColor"/><rect x="9" y="3.2" width="3" height="9.6" rx="0.8" fill="currentColor"/>'
        : '<path d="M5 3.4v9.2l7.5-4.6z" fill="currentColor"/>';
      renderWave();
    });
  }

  function scrubAt(clientX) {
    if (!waveScrub) return;
    const r = waveScrub.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
    currentSec = frac * TOTAL_SECS;
    renderWave();
  }

  if (waveScrub) {
    let dragging = false;
    waveScrub.addEventListener("pointerdown", (e) => {
      dragging = true;
      waveScrub.setPointerCapture(e.pointerId);
      scrubAt(e.clientX);
    });
    waveScrub.addEventListener("pointermove", (e) => {
      if (dragging) scrubAt(e.clientX);
    });
    waveScrub.addEventListener("pointerup", () => {
      dragging = false;
    });
    waveScrub.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        currentSec = Math.min(TOTAL_SECS, currentSec + 5);
        renderWave();
        e.preventDefault();
      } else if (e.key === "ArrowLeft") {
        currentSec = Math.max(0, currentSec - 5);
        renderWave();
        e.preventDefault();
      }
    });
  }

  // Mini bars inside the current "Сейчас играет" stage panel
  const npMiniBars = document.getElementById("npMiniBars");
  if (npMiniBars) {
    BASE_BARS.slice(0, 48).forEach((v, i) => {
      const sp = document.createElement("span");
      sp.style.height = `${Math.max(18, v * 0.9)}%`;
      if (i <= 24) sp.className = "is-on";
      npMiniBars.appendChild(sp);
    });
  }

  // Sticky Scrollytelling stage switcher driven by smooth scroll progress inside #tour
  const stageTabs = Array.from(document.querySelectorAll(".stage-tab"));
  const stagePanels = Array.from(document.querySelectorAll(".stage-panel"));
  const storySteps = Array.from(document.querySelectorAll(".story-step"));
  const scrollyWrap = document.getElementById("scrollyWrap");
  const scrollyRailFill = document.getElementById("scrollyRailFill");
  let activeStageName = "home";

  function activateStage(name) {
    if (name === activeStageName) return;
    activeStageName = name;
    stageTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.stage === name));
    stagePanels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === name));
    storySteps.forEach((s) => s.classList.toggle("is-active", s.dataset.stage === name));
  }

  stageTabs.forEach((t) => {
    t.addEventListener("click", () => {
      const target = storySteps.find((s) => s.dataset.stage === t.dataset.stage);
      activateStage(t.dataset.stage);
      if (target && window.innerWidth > 1020) {
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      }
    });
  });

  function updateScrolly() {
    if (!scrollyWrap || window.innerWidth <= 1020) return;
    const rect = scrollyWrap.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight * 0.72);
    const prog = Math.max(0, Math.min(1, (-rect.top + window.innerHeight * 0.14) / scrollable));
    if (scrollyRailFill) {
      scrollyRailFill.style.transform = `scaleY(${Math.max(0.06, prog).toFixed(3)})`;
    }
    const idx = prog < 0.34 ? 0 : prog < 0.68 ? 1 : 2;
    const names = ["home", "now", "karaoke"];
    activateStage(names[idx]);
  }

  window.addEventListener(
    "scroll",
    () => {
      window.requestAnimationFrame(updateScrolly);
    },
    { passive: true }
  );
  updateScrolly();

  // Live Lyrics word-pill animation
  const words = ["И", "любить", "здесь", "некого,", "и", "свежее", "дерьмо"];
  const activeLine = document.getElementById("activeLyricLine");
  const krFill = document.getElementById("krProgressFill");
  let wordIdx = 2;
  const wordEls = [];

  if (activeLine) {
    words.forEach((w) => {
      const sp = document.createElement("span");
      sp.className = "kr-word";
      sp.textContent = w;
      activeLine.appendChild(sp);
      wordEls.push(sp);
    });
  }

  function renderWords() {
    wordEls.forEach((el, i) => {
      el.classList.toggle("is-done", i < wordIdx);
      el.classList.toggle("is-current", i === wordIdx);
    });
    if (krFill) {
      krFill.style.width = `${Math.round(((wordIdx + 1) / words.length) * 100)}%`;
    }
  }
  renderWords();

  if (!reducedMotion) {
    window.setInterval(() => {
      wordIdx = (wordIdx + 1) % words.length;
      renderWords();
    }, 820);

    window.setInterval(() => {
      if (!playing) return;
      fftPhase += 0.14;
      currentSec = (currentSec + 0.1) % TOTAL_SECS;
      renderWave();
    }, 100);
  }
  renderWave();
})();
