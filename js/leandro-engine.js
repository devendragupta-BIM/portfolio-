/* ==========================================================================
   DEVENDRA GUPTA PORTFOLIO — EXECUTIVE MOTION & INTERACTION ENGINE
   Smooth Hero Entrance + Ambient Spotlight + Photorealistic BIM Parallax Story
   ========================================================================== */

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ------------------------------------------------------------------------
  // 1. PRELOADER
  // ------------------------------------------------------------------------
  const preloader = document.getElementById("preloader");
  const preNum = document.getElementById("pre-num");

  function runPreloader() {
    const seen = sessionStorage.getItem("dg_exec_seen");
    if (reduced || seen || !preloader) {
      if (preloader) preloader.style.display = "none";
      return;
    }
    let pct = 0;
    const tick = () => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 16) + 10);
      if (preNum) preNum.textContent = String(pct).padStart(2, "0");
      if (pct < 100) {
        setTimeout(tick, 32);
      } else {
        sessionStorage.setItem("dg_exec_seen", "1");
        setTimeout(() => {
          preloader.classList.add("is-done");
          setTimeout(() => { preloader.style.display = "none"; }, 880);
        }, 120);
      }
    };
    tick();
  }

  // ------------------------------------------------------------------------
  // 2. SILKY PARTICLE DISPERSION HERO CANVAS (#dots)
  // ------------------------------------------------------------------------
  function initDotMatrix() {
    const canvas = document.getElementById("dots");
    const hero = document.querySelector(".hero");
    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let heroVisible = true;
    let dotsRaf = null;
    const pointer = { x: -9999, y: -9999, active: false };

    function sampleText() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(260, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");

      const isMobile = width <= 900;
      const padLeft = Math.max(20, Math.min(52, width * 0.034));
      const fontSize = isMobile
        ? Math.max(44, Math.min(64, width * 0.145))
        : Math.max(88, Math.min(156, width * 0.102));

      octx.fillStyle = "#fff";
      octx.textBaseline = "top";

      const lineH = fontSize * 0.90;
      const startY = isMobile
        ? Math.max(210, height - lineH * 2 - 22)
        : Math.max(104, height * 0.17);

      // Contrast Nohemi ExtraBold first name + Nohemi Light surname cleanly like specimen
      octx.font = `800 ${fontSize}px "Nohemi", -apple-system, sans-serif`;
      octx.fillText("Devendra", padLeft, startY);
      octx.font = `300 ${fontSize}px "Nohemi", -apple-system, sans-serif`;
      octx.fillText("Gupta", padLeft, startY + lineH);

      const imgData = octx.getImageData(0, 0, width, height).data;
      const step = isMobile ? 2.5 : 3;
      const next = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const alpha = imgData[(iy * width + ix) * 4 + 3];
          if (alpha > 105) {
            next.push({
              hx: x,
              hy: y,
              x: reduced ? x : x + (Math.random() - 0.5) * 10,
              y: reduced ? y : y + (Math.random() - 0.5) * 10,
              vx: 0,
              vy: 0,
              r: isMobile ? 1.25 : 1.55
            });
          }
        }
      }
      particles = next;
    }

    function scheduleDots() {
      if (!reduced && heroVisible && !dotsRaf) {
        dotsRaf = requestAnimationFrame(renderDots);
      }
    }

    function renderDots() {
      dotsRaf = null;
      ctx.clearRect(0, 0, width, height);
      const radius = 148;
      const rSq = radius * radius;
      const staticPts = [];
      const activePts = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let mix = 0;

        if (!reduced && pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSq && dSq > 0.01) {
            const dist = Math.sqrt(dSq);
            const force = ((radius - dist) / radius) * 5.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            mix = Math.min(1, (radius - dist) / radius);
          }
        }

        const ox = p.x - p.hx;
        const oy = p.y - p.hy;
        const dispSq = ox * ox + oy * oy;
        if (dispSq > 1.0) mix = Math.max(mix, Math.min(1, Math.sqrt(dispSq) / 24));

        if (!reduced) {
          p.vx += (p.hx - p.x) * 0.105;
          p.vy += (p.hy - p.y) * 0.105;
          p.vx *= 0.81;
          p.vy *= 0.81;
          p.x += p.vx;
          p.y += p.vy;
        }

        if (mix > 0.12) {
          activePts.push({ x: p.x, y: p.y, r: p.r, mix });
        } else {
          staticPts.push(p);
        }
      }

      if (staticPts.length) {
        ctx.fillStyle = "rgba(242, 244, 247, 0.96)";
        ctx.beginPath();
        for (let i = 0; i < staticPts.length; i++) {
          const p = staticPts[i];
          ctx.moveTo(p.x + p.r, p.y);
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      if (activePts.length) {
        ctx.fillStyle = "rgba(44, 245, 160, 0.20)";
        ctx.beginPath();
        for (let i = 0; i < activePts.length; i++) {
          const a = activePts[i];
          const hr = a.r * (2.6 + a.mix * 1.8);
          ctx.moveTo(a.x + hr, a.y);
          ctx.arc(a.x, a.y, hr, 0, Math.PI * 2);
        }
        ctx.fill();

        ctx.fillStyle = "rgba(44, 245, 160, 0.95)";
        ctx.beginPath();
        for (let i = 0; i < activePts.length; i++) {
          const a = activePts[i];
          const sr = a.r * (1 + a.mix * 0.25);
          ctx.moveTo(a.x + sr, a.y);
          ctx.arc(a.x, a.y, sr, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      scheduleDots();
    }

    if ("IntersectionObserver" in window && !reduced) {
      const heroObs = new IntersectionObserver((entries) => {
        heroVisible = entries[0] ? entries[0].isIntersecting : true;
        if (heroVisible) {
          scheduleDots();
        } else if (dotsRaf) {
          cancelAnimationFrame(dotsRaf);
          dotsRaf = null;
        }
      }, { threshold: 0.01 });
      heroObs.observe(hero);
    }

    if (finePointer && !reduced) {
      hero.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
        pointer.active = true;
      });
      hero.addEventListener("pointerleave", () => { pointer.active = false; });
    }

    let resizeT;
    window.addEventListener("resize", () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        sampleText();
        if (reduced) renderDots();
      }, 140);
    });

    const boot = () => {
      sampleText();
      renderDots();
    };
    if (document.fonts && typeof document.fonts.load === "function") {
      Promise.all([
        document.fonts.load('800 80px "Nohemi"'),
        document.fonts.load('300 80px "Nohemi"')
      ]).then(boot, boot);
    } else {
      boot();
    }
  }

  function initHeroEffects(gsap) {
    initDotMatrix();
    if (gsap && !reduced) {
      gsap.from(".hero-actions, .hero-meta > *", {
        y: 16,
        duration: 0.75,
        ease: "expo.out",
        stagger: 0.05,
        clearProps: "transform"
      });
    }
  }

  // ------------------------------------------------------------------------
  // 3. CUSTOM CURSOR (.cur)
  // ------------------------------------------------------------------------
  const cur = document.getElementById("cur");
  if (cur && finePointer && !reduced) {
    document.documentElement.classList.add("has-cur");
    let tx = -100, ty = -100, cx = -100, cy = -100;

    function updateCursorState(target) {
      if (!target || !target.closest) {
        cur.classList.remove("is-card", "is-hover");
        return;
      }
      const card = target.closest(".card");
      const ui = target.closest("a, button, .qbar, .pause-pill");
      cur.classList.toggle("is-card", Boolean(card));
      cur.classList.toggle("is-hover", Boolean(ui && !card));
    }

    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cur.classList.add("is-vis");
      updateCursorState(e.target);
    });

    let scrollHitRaf = null;
    window.addEventListener("scroll", () => {
      if (tx < 0 || ty < 0 || scrollHitRaf) return;
      scrollHitRaf = requestAnimationFrame(() => {
        scrollHitRaf = null;
        updateCursorState(document.elementFromPoint(tx, ty));
      });
    }, { passive: true });

    document.addEventListener("mouseleave", () => cur.classList.remove("is-vis"));

    (function loopCur() {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      requestAnimationFrame(loopCur);
    })();
  }

  // ------------------------------------------------------------------------
  // 4. NAVBAR AUTO-HIDE + MOBILE DRAWER
  // ------------------------------------------------------------------------
  const navbar = document.getElementById("navbar");
  const mobOpen = document.getElementById("mob-open");
  const mobClose = document.getElementById("mob-close");
  const mobDrawer = document.getElementById("mob-drawer");

  function closeMobileDrawer() {
    if (!mobDrawer) return;
    const wasOpen = mobDrawer.classList.contains("is-open") || !mobDrawer.hasAttribute("hidden");
    mobDrawer.classList.remove("is-open");
    if (mobOpen) mobOpen.setAttribute("aria-expanded", "false");
    if (wasOpen && lenis && (!pmodal || !pmodal.open)) lenis.start();
    setTimeout(() => {
      if (!mobDrawer.classList.contains("is-open")) mobDrawer.setAttribute("hidden", "");
    }, 520);
  }

  if (mobOpen && mobDrawer) {
    mobOpen.addEventListener("click", () => {
      mobDrawer.removeAttribute("hidden");
      requestAnimationFrame(() => mobDrawer.classList.add("is-open"));
      mobOpen.setAttribute("aria-expanded", "true");
      if (lenis) lenis.stop();
    });
  }
  if (mobClose) mobClose.addEventListener("click", closeMobileDrawer);

  const desktopMq = window.matchMedia("(min-width: 901px)");
  const onDesktopChange = (e) => {
    if (e.matches) closeMobileDrawer();
  };
  if (typeof desktopMq.addEventListener === "function") {
    desktopMq.addEventListener("change", onDesktopChange);
  } else if (typeof desktopMq.addListener === "function") {
    desktopMq.addListener(onDesktopChange);
  }

  // ------------------------------------------------------------------------
  // 5. SECTION 02 ARCHITECTURAL BIM PARALLAX STORY (#about)
  // ------------------------------------------------------------------------
  function initAboutStory(gsap, ScrollTrigger) {
    const stage = document.getElementById("about-stage");
    const relumaStage = document.getElementById("reluma-stage");
    const frame = document.getElementById("reluma-frame");
    const renderImg = document.getElementById("bim-render");
    const scanBeam = document.getElementById("scan-beam");
    const hudMode = document.getElementById("hud-mode");
    const hudLayer = document.getElementById("hud-layer");
    const hudLight = document.getElementById("hud-light");
    const stmt = document.getElementById("about-stmt");
    const words = stmt ? Array.from(stmt.querySelectorAll(".w")) : [];
    const phaseBox = document.getElementById("phase-box");
    const phaseTitle = document.getElementById("phase-title");
    const phaseDesc = document.getElementById("phase-desc");
    const phaseFoot = document.getElementById("phase-foot");
    const stats = Array.from(document.querySelectorAll("#corner-stats .cstat"));
    const aboutLeft = document.querySelector(".about-left");

    const PHASES = [
      {
        title: "01 · Structural Framing",
        desc: "Parse host project shared coordinates, grid references, and element bounding boxes natively via C# and Python Revit API hooks.",
        foot: "REVIT API · SHARED COORDINATES · AABB"
      },
      {
        title: "02 · MEP Plenum Routing",
        desc: "Run automated conduit bend & clearance validation, solid Boolean clash detection, PairKey tracking, and direct spool sheet extraction.",
        foot: "CONDUIT QA · SOLID BOOLEAN · SPOOLS"
      },
      {
        title: "03 · AI Resolution & Twin",
        desc: "Connect Groq LLaMA-3 resolution (<1s), ~15s Vision-to-.rfa synthesis, ChromaDB RAG, and 1,000+ worker GPU-instanced Digital Twins.",
        foot: "GROQ VISION · THREE.JS 1,000+ · N8N"
      }
    ];

    if (stage && frame && finePointer && !reduced) {
      stage.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        frame.style.transform = `rotateY(${(nx * 6).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg)`;
        if (hudLight) {
          hudLight.textContent = `VIEW ${nx >= 0 ? "+" : ""}${(nx * 6).toFixed(1)}° · AABB + MEP`;
        }
      });
      stage.addEventListener("pointerleave", () => {
        frame.style.transform = "";
      });
    }

    let frameH = frame ? frame.clientHeight : 540;
    window.addEventListener("resize", () => {
      if (frame) frameH = frame.clientHeight;
    }, { passive: true });

    let lastLit = -1;
    let lastPhase = -1;
    let lastInPhaseOrAfter = null;
    let lastZoom = null;
    let lastMode = "";
    let lastLayer = "";
    let lastShowStats = null;

    function applyStoryProgress(p) {
      // 1. Word-by-word illumination (0.00 -> 0.28)
      const wordProg = Math.min(1, p / 0.28);
      const litCount = Math.floor(wordProg * words.length);
      if (litCount !== lastLit) {
        lastLit = litCount;
        words.forEach((w, idx) => w.classList.toggle("on", idx <= litCount));
      }

      // 2. Crisp scan rule (0.24 -> 0.50) — compositor-only transform
      const scanT = Math.max(0, Math.min(1, (p - 0.26) / 0.22));
      const inScan = p >= 0.24 && p <= 0.50;
      if (scanBeam) {
        scanBeam.style.opacity = inScan ? "1" : "0";
        if (inScan) {
          scanBeam.style.transform = `translate3d(0, ${(scanT * frameH).toFixed(1)}px, 0)`;
        }
      }

      // 3. Architectural Phases (0.46 -> 0.82)
      const inPhase = p >= 0.46 && p < 0.82;
      const inPhaseOrAfter = inPhase || p >= 0.82;
      if (inPhaseOrAfter !== lastInPhaseOrAfter) {
        lastInPhaseOrAfter = inPhaseOrAfter;
        if (stmt) stmt.style.opacity = inPhaseOrAfter ? "0" : "1";
      }

      if (phaseBox) {
        const phIdx = inPhase ? Math.min(2, Math.floor(((p - 0.46) / 0.36) * 3)) : -1;
        if (phIdx !== lastPhase) {
          lastPhase = phIdx;
          phaseBox.classList.toggle("is-vis", inPhase);
          if (inPhase) {
            const ph = PHASES[phIdx];
            if (phaseTitle && phaseTitle.textContent !== ph.title) {
              phaseTitle.textContent = ph.title;
              phaseDesc.textContent = ph.desc;
              phaseFoot.textContent = ph.foot;
            }
          }
        }
      }

      if (renderImg) {
        const zoom = p < 0.46 ? 1 : (p < 0.82 ? 1.07 : 1.02);
        if (zoom !== lastZoom) {
          lastZoom = zoom;
          renderImg.style.transform = `scale(${zoom})`;
        }
      }

      if (hudMode) {
        const nextMode = p < 0.48
          ? `SECTION ${String(Math.round(scanT * 100)).padStart(3, "0")}% · BIM MODEL`
          : (p < 0.80 ? "CLASH CHECK · SOLID BOOLEAN" : "PRODUCTION METRICS LOCKED");
        if (nextMode !== lastMode) {
          lastMode = nextMode;
          hudMode.textContent = nextMode;
        }
      }
      if (hudLayer) {
        const nextLayer = inPhase ? "PLENUM AUDIT" : "COORDINATE LOCK";
        if (nextLayer !== lastLayer) {
          lastLayer = nextLayer;
          hudLayer.textContent = nextLayer;
        }
      }

      // 4. Stats Finale (0.82 -> 1.00)
      const showStats = p >= 0.82;
      if (showStats !== lastShowStats) {
        lastShowStats = showStats;
        if (relumaStage) relumaStage.classList.toggle("is-centered", showStats);
        if (aboutLeft) aboutLeft.style.opacity = showStats ? "0" : "1";
      }
      stats.forEach((st, i) => {
        const vis = p >= 0.82 + i * 0.03;
        if (st.classList.contains("is-vis") !== vis) st.classList.toggle("is-vis", vis);
      });
    }

    const setStaticAboutState = () => {
      words.forEach((w) => w.classList.add("on"));
      stats.forEach((s) => s.classList.add("is-vis"));
      if (stmt) stmt.style.opacity = "";
      if (aboutLeft) aboutLeft.style.opacity = "";
      if (phaseBox) phaseBox.classList.remove("is-vis");
      if (relumaStage) relumaStage.classList.remove("is-centered");
      if (renderImg) renderImg.style.transform = "";
      if (scanBeam) {
        scanBeam.style.opacity = "0";
        scanBeam.style.transform = "";
      }
      lastLit = -1;
      lastPhase = -1;
      lastInPhaseOrAfter = null;
      lastZoom = null;
      lastMode = "";
      lastLayer = "";
      lastShowStats = null;
    };

    if (gsap && ScrollTrigger && !reduced && typeof gsap.matchMedia === "function") {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 901px)", () => {
        words.forEach((w) => w.classList.remove("on"));
        stats.forEach((s) => s.classList.remove("is-vis"));
        if (frame) frameH = frame.clientHeight;
        const st = ScrollTrigger.create({
          trigger: "#about",
          pin: "#about-stage",
          start: "top top",
          end: "+=240%",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyStoryProgress(self.progress)
        });
        return () => {
          st.kill();
          setStaticAboutState();
        };
      });
      mm.add("(max-width: 900px)", () => {
        setStaticAboutState();
      });
    } else if (gsap && ScrollTrigger && window.innerWidth > 900 && !reduced) {
      ScrollTrigger.create({
        trigger: "#about",
        pin: "#about-stage",
        start: "top top",
        end: "+=240%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyStoryProgress(self.progress)
      });
    } else {
      setStaticAboutState();
    }
  }

  // ------------------------------------------------------------------------
  // 6. LENIS (1.3.32) + GSAP + SELECTED WORK GRID TRACKER
  // ------------------------------------------------------------------------
  let lenis = null;

  function initScrollAndUI() {
    const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
    const gsap = hasGSAP ? window.gsap : null;
    const ScrollTrigger = hasGSAP ? window.ScrollTrigger : null;
    if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

    initHeroEffects(gsap);

    if (typeof window.Lenis !== "undefined" && !reduced) {
      lenis = new window.Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.2,
        smoothKeyboard: true,
        allowNestedScroll: true,
        respectReducedMotion: true,
        autoRaf: !hasGSAP
      });
      if (hasGSAP) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      }
    }

    // Navbar scroll hide/show (accumulates across small Lenis lerp steps)
    let anchorScroll = window.scrollY;
    let prevScroll = window.scrollY;
    function onScrollCheck(yPos) {
      const y = typeof yPos === "number" ? yPos : window.scrollY;
      if (y < prevScroll && y > anchorScroll) anchorScroll = prevScroll;
      else if (y > prevScroll && y < anchorScroll) anchorScroll = prevScroll;
      if (navbar) {
        if (y <= 90) {
          navbar.classList.remove("nb-hide");
          anchorScroll = y;
        } else if (y - anchorScroll > 4) {
          navbar.classList.add("nb-hide");
          anchorScroll = y;
        } else if (anchorScroll - y > 4) {
          navbar.classList.remove("nb-hide");
          anchorScroll = y;
        }
      }
      prevScroll = y;
    }
    if (lenis) {
      lenis.on("scroll", (l) => onScrollCheck(l.scroll));
    } else {
      window.addEventListener("scroll", () => onScrollCheck(window.scrollY), { passive: true });
    }

    // Smooth anchor links
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#" || link.hasAttribute("data-open-project")) return;
        e.preventDefault();
        closeMobileDrawer();
        if (href === "#top") {
          if (lenis) lenis.scrollTo(0);
          else window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const target = document.querySelector(href);
        if (!target) return;
        if (lenis) lenis.scrollTo(target);
        else target.scrollIntoView({ behavior: "smooth" });
      });
    });

    const backTop = document.getElementById("back-top");
    if (backTop) {
      backTop.addEventListener("click", () => {
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Selected Work (#work) grid active-card indicator (#wk-idx)
    const trackEl = document.getElementById("work-track");
    const wkIdxEl = document.getElementById("wk-idx");

    if (trackEl && wkIdxEl) {
      const cards = Array.from(trackEl.querySelectorAll(".card"));
      cards.forEach((card, i) => {
        const label = String(i + 1).padStart(2, "0");
        card.addEventListener("pointerenter", () => { wkIdxEl.textContent = label; });
        card.addEventListener("focusin", () => { wkIdxEl.textContent = label; });
      });

      if ("IntersectionObserver" in window && cards.length) {
        const visibleSet = new Set();
        const cardObs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            const idx = cards.indexOf(entry.target);
            if (idx === -1) return;
            if (entry.isIntersecting) visibleSet.add(idx);
            else visibleSet.delete(idx);
          });
          if (visibleSet.size > 0) {
            const minIdx = Math.min(...visibleSet);
            wkIdxEl.textContent = String(minIdx + 1).padStart(2, "0");
          }
        }, { threshold: 0.35 });
        cards.forEach((c) => cardObs.observe(c));
      }
    }

    initAboutStory(gsap, ScrollTrigger);

    if (hasGSAP && !reduced) {
      ScrollTrigger.batch(".rv", {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.fromTo(batch, { y: 18 }, { y: 0, duration: 0.75, ease: "expo.out", stagger: 0.06, overwrite: "auto" })
      });
      window.addEventListener("load", () => { ScrollTrigger.refresh(); });
    }

    // Section 06 Production Benchmarks Switcher
    const BENCHMARKS = [
      {
        body: "At BMSI, deployed a company-wide Project Tracker, daily native C# Electrical Automation Suite, and BIM Spool Generator—replacing fragmented spreadsheets and manual shop drafting across engineering teams.",
        auth: "BMSI Engineering Deployment · Gurugram",
        role: "BIM Automation Consultant · 2026 – Present"
      },
      {
        body: "For Jumeirah Island, Dubai, engineered a real-time Digital Twin with GPU-instanced crowd rendering (1,000+ workers, Mode: INSTANCED), green/red PPE helmet & vest detection, Shoring/Site/Master phase views, and Groq AI reporting.",
        auth: "Codeus IT Solution · Jumeirah Island, Dubai",
        role: "BIM Developer · 2026 – Present"
      },
      {
        body: "ClashDetective Pro prunes ~95% of false clash candidates via AABB spatial filtering and generates LLaMA-3 resolution strategies in <1 second; MEPFamily Forge outputs parametric .rfa geometry in ~15 seconds from a single photo.",
        auth: "Native C# Revit 2026 & Vision AI Systems",
        role: "Devendra Gupta · Shipped Production Tooling"
      }
    ];
    const qBody = document.getElementById("qbody");
    const qAuth = document.getElementById("qauth");
    const qRole = document.getElementById("qrole");
    const qBars = Array.from(document.querySelectorAll(".qbar"));
    const qPauseBtn = document.getElementById("qpause");
    let qIdx = 0;
    let qPaused = false;

    function showBenchmark(idx) {
      qIdx = idx % BENCHMARKS.length;
      const b = BENCHMARKS[qIdx];
      if (qBody) qBody.textContent = b.body;
      if (qAuth) qAuth.textContent = b.auth;
      if (qRole) qRole.textContent = b.role;
      qBars.forEach((bar, i) => bar.classList.toggle("on", i === qIdx));
    }

    qBars.forEach((bar) => {
      bar.addEventListener("click", () => {
        showBenchmark(parseInt(bar.getAttribute("data-qidx"), 10) || 0);
      });
    });

    if (qPauseBtn) {
      qPauseBtn.addEventListener("click", () => {
        qPaused = !qPaused;
        qPauseBtn.setAttribute("aria-pressed", String(qPaused));
        qPauseBtn.textContent = qPaused ? "▶ Resume cycle" : "|| Pause cycle";
      });
    }

    if (!reduced) {
      setInterval(() => {
        if (!qPaused) showBenchmark((qIdx + 1) % BENCHMARKS.length);
      }, 6500);
    }

    const brandsWrap = document.getElementById("brands");
    const mPauseBtn = document.getElementById("mpause");
    if (brandsWrap && mPauseBtn) {
      mPauseBtn.addEventListener("click", () => {
        const paused = brandsWrap.classList.toggle("is-paused");
        mPauseBtn.setAttribute("aria-pressed", String(paused));
        mPauseBtn.textContent = paused ? "▶ Play strip" : "|| Pause strip";
      });
    }

    const mag = document.getElementById("mag");
    if (mag && finePointer && !reduced) {
      mag.addEventListener("pointermove", (e) => {
        const r = mag.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        mag.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      mag.addEventListener("pointerleave", () => {
        mag.style.transform = "";
      });
    }
  }

  // ------------------------------------------------------------------------
  // 7. CASE STUDY MODAL (<dialog id="pmodal">) — ALL 14 SYSTEMS
  // ------------------------------------------------------------------------
  const PROJECTS = {
    "clash-detective": {
      index: "01 / 14",
      pills: ["C#", "Revit API", "AABB Spatial Pruning", "Solid Boolean", "Groq LLaMA-3", "PairKey"],
      title: "ClashDetective Pro",
      context: "Autodesk Revit Native Add-In",
      role: "Architecture & C# Engineering",
      outcome: "~95% false candidates pruned · <1s AI fix",
      img: "assets/proj-clash-rfi.jpg",
      bullets: [
        "Native Revit add-in for clash detection and automated resolution — no Navisworks export, no static PDF report.",
        "3-stage detection pipeline: category filtering, AABB spatial pruning (eliminates ~95% of false candidates), then solid Boolean intersection for true penetration depth and severity.",
        "Groq LLaMA-3 generates discipline-aware, trade-priority-aware resolution strategies in under 1 second per confirmed clash.",
        "PairKey fingerprinting tracks clashes deterministically across re-runs, so resolved clashes never reappear."
      ]
    },
    "electrical-suite": {
      index: "02 / 14",
      pills: ["C#", "Visual Studio", "Revit API", "Conduit QA", "Schedule Automation"],
      title: "Electrical Automation Suite",
      context: "BMSI · Gurugram (Daily Engineering Use)",
      role: "BIM Automation Consultant",
      outcome: "Used daily across electrical engineering deliverables",
      img: "assets/proj-electrical-suite.jpg",
      bullets: [
        "Designed and built natively in C# using Visual Studio and the Autodesk Revit API.",
        "Used daily by the electrical team at BMSI for automated conduit bend checks, spacing clearance checks, and schedule generation."
      ]
    },
    "spool-tool": {
      index: "03 / 14",
      pills: ["C#", "Revit API", "Piping & Conduit", "Shop Drawings"],
      title: "Spool Generation Tool",
      context: "BMSI · Gurugram MEP Production",
      role: "BIM Automation Consultant",
      outcome: "Eliminates manual spool drawing drafting",
      img: "assets/bento-script.jpg",
      bullets: [
        "Automatically produces production-ready piping and conduit spool drawings directly from the live Autodesk Revit BIM model.",
        "Eliminates manual sheet setup, view generation, and tagging overhead."
      ]
    },
    "project-tracker": {
      index: "04 / 14",
      pills: ["Engineering Ops", "Company-Wide Rollout", "Deadlines & Status"],
      title: "BMSI Project Tracker",
      context: "BMSI · All Engineering Teams",
      role: "Product & Systems Developer",
      outcome: "Replaced spreadsheet-based tracking company-wide",
      img: "assets/proc-bim-studio.jpg",
      bullets: [
        "Built and deployed a company-wide Project Tracker now used by all engineering teams at BMSI to manage task status, assignments, and deadlines.",
        "Replaced fragmented manual spreadsheet workflows across active commercial and MEP projects."
      ]
    },
    "jumeirah-twin": {
      index: "05 / 14",
      pills: ["Three.js", "GPU-Instanced", "PPE Safety AI", "Groq AI", "Dubai"],
      title: "Jumeirah Digital Twin",
      context: "Codeus IT Solution · Jumeirah Island, Dubai",
      role: "BIM Developer",
      outcome: "1,000+ GPU workers · Live PPE & multi-phase views",
      img: "assets/proj-digital-twin.jpg",
      bullets: [
        "Real-time construction site Digital Twin combining the BIM model with live workforce visualization for Jumeirah Island, Dubai.",
        "Scalable crowd pipeline — individual walking figures for small sites, GPU-instanced rendering (Mode: INSTANCED) for large sites — tested smoothly at 1,000+ simulated workers.",
        "Real-time PPE compliance visualization (helmet + vest detection), color-coding each worker green (compliant) or red (violation).",
        "Modular input adapter lets mock events swap cleanly for live camera/sensor/PPE feeds; ships Shoring/Site/Master phase views + Groq AI reporting."
      ]
    },
    "mep-forge": {
      index: "06 / 14",
      pills: ["C#", "Revit 2026 Family API", "Groq Vision AI", "WPF Dockable Panel"],
      title: "MEPFamily Forge",
      context: "Autodesk Revit 2026 Native Add-In",
      role: "C# / WPF & Vision Pipeline Author",
      outcome: "~15 seconds from single product photo to .rfa",
      img: "assets/proj-ifc-mep.jpg",
      bullets: [
        "Native Revit 2026 add-in generating a fully parametric .rfa family from a single product photo in ~15 seconds.",
        "Groq Vision AI extracts a parametric schema; the Revit Family API constructs reference planes, instance/type formulas, family types, and native 3D geometry.",
        "Runs inside a WPF dockable panel and loads directly into the open Revit project — real geometry, never a dead mesh."
      ]
    },
    "cad-converter": {
      index: "07 / 14",
      pills: ["Node.js", "Groq Vision API", "dxf-writer", "DXF / SVG / PNG"],
      title: "Floor Plan to CAD Converter",
      context: "Automated Drafting Utility",
      role: "Full-Stack & CAD Schema Engineer",
      outcome: "<60 seconds (replaces 3–5h manual tracing)",
      img: "assets/proj-revit-copilot.jpg",
      bullets: [
        "Converts scanned hand-drawn floor plans (dimensions, room labels, door/window swings, structural notes) into layered editable CAD files in under 60 seconds.",
        "Groq Vision API parses geometry and annotations onto standard CAD layers (A-WALL, A-DOOR, A-WINDOW, A-DIM, A-FIXTURE).",
        "Replaces a 3–5 hour manual CAD tracing job per sheet."
      ]
    },
    "clash-rfi": {
      index: "08 / 14",
      pills: ["Python", "Groq AI", "n8n", "React", "Three.js", "Hugging Face LoRA"],
      title: "Clash-to-RFI System",
      context: "Navisworks & Coordination Automation",
      role: "AI, Backend & Three.js Engineer",
      outcome: "2–3 day workflow cut to minutes (12 clashes tested)",
      img: "assets/proj-clash-rfi.jpg",
      bullets: [
        "Converts Navisworks clash reports (XML) into discipline-routed RFIs automatically citing IS 456:2000 and NBC 2016.",
        "n8n orchestrates webhook triggers, HTML Gmail emails, and logging synced with a React + Three.js 3D clash viewer dashboard.",
        "Fine-tuned a LoRA model on BIM RFI documents and uploaded it to Hugging Face Hub."
      ]
    },
    "iot-room": {
      index: "09 / 14",
      pills: ["Python", "ESP32", "MQTT", "InfluxDB", "LangChain"],
      title: "AI Digital Twin — IoT Prototype",
      context: "Single-Room Prototype (Collab: Kajal Kumari)",
      role: "Software, Telemetry & LLM Architecture",
      outcome: "5s ESP32 MQTT polling + live tool-calling queries",
      img: "assets/proj-digital-twin.jpg",
      bullets: [
        "ESP32 sensor polling (temperature, humidity, air quality, vibration, occupancy) every 5 seconds streamed over MQTT (hardware/sensor integration with collaborator Kajal Kumari).",
        "InfluxDB time-series storage with rolling-window queries reducing false anomaly positives.",
        "Live 3D twin synced to telemetry plus LangChain tool-calling retrieving real sensor readings and encrypted outbound tunnel access."
      ]
    },
    "bim-rag": {
      index: "10 / 14",
      pills: ["Python", "LangChain", "ChromaDB", "Groq", "Streamlit"],
      title: "BIM AI Assistant (RAG)",
      context: "ISO 19650 & LOD Knowledge Base",
      role: "RAG & Vector Pipeline Engineer",
      outcome: "2,333 pages indexed + private local PDF uploads",
      img: "assets/proj-bim-rag.jpg",
      bullets: [
        "Answers technical BIM standards queries across 2,333 pages of ISO 19650, LOD Specification, Revit, and Navisworks documentation.",
        "Supports local-storage uploads of confidential engineering project PDFs with strict data privacy."
      ]
    },
    "revit-copilot": {
      index: "11 / 14",
      pills: ["Python", "Revit API", "Generative AI", "v0.15"],
      title: "AI Copilot for Autodesk Revit",
      context: "In-Revit Productivity & QA Suite",
      role: "Python & Revit API Developer",
      outcome: "30+ automated Revit features shipped",
      img: "assets/proj-revit-copilot.jpg",
      bullets: [
        "Delivers model health scoring, clash detection with auto-fix, smart renumbering, and auto-dimension/tag/join cleanup inside Revit.",
        "Supports generative MEP routing respecting clearance codes and converts 2D floor plan images into 3D Revit models."
      ]
    },
    "ifc-align": {
      index: "12 / 14",
      pills: ["C#", "Revit 2026 API", "Shared Coordinates", "Open Source"],
      title: "IFCAlignmentManager",
      context: "Open Source Autodesk Revit 2026 Add-In",
      role: "Author & Maintainer",
      outcome: "Shared coordinate IFC alignment in seconds + 1-click undo",
      img: "assets/proj-ifc-mep.jpg",
      bullets: [
        "Free open-source Revit 2026 C# add-in aligning IFC consultant models accurately to a host project’s shared coordinate system in seconds.",
        "Ships with reversible one-click undo for safe multi-discipline federation."
      ]
    },
    "revit-models": {
      index: "13 / 14",
      pills: ["Autodesk Revit", "25-Storey Tower", "100-Suite Hotel", "RCC & Rebar"],
      title: "Revit Portfolio (12 Models)",
      context: "Architectural & Structural Modeling",
      role: "BIM Modeler (Self-Taught)",
      outcome: "12 complete multi-storey & rebar-detailed models",
      img: "assets/proc-bim-studio.jpg",
      bullets: [
        "12 self-taught Autodesk Revit models including a 25-storey high-rise tower and a 100-suite hospitality building.",
        "Includes G+7 RCC frame structure and G+3 residential house with full rebar detailing."
      ]
    },
    "ops-tools": {
      index: "14 / 14",
      pills: ["Python", "n8n", "Seamless API", "Chrome Extension API", "Google Sheets"],
      title: "Lead Gen & Chrome Data Exporter",
      context: "Automated Web & Browser Utilities",
      role: "Automation Developer",
      outcome: "Automated deduplication & 1-click Sheets export",
      img: "assets/bento-script.jpg",
      bullets: [
        "Lead Generation Tool (Python, n8n, Seamless API): Pulls targeted leads by industry/role/location with Python deduplication before saving to Sheets.",
        "Chrome Extension for Data Export: One-click JavaScript extension exporting web project/client datasets straight to Google Sheets."
      ]
    }
  };

  const pmodal = document.getElementById("pmodal");
  const pmClose = document.getElementById("pmodal-close");

  function openProject(key) {
    const p = PROJECTS[key];
    if (!p || !pmodal) return;
    document.getElementById("pm-index").textContent = p.index;
    document.getElementById("pm-title").textContent = p.title;
    document.getElementById("pm-context").textContent = p.context;
    document.getElementById("pm-role").textContent = p.role;
    document.getElementById("pm-outcome").textContent = p.outcome;
    document.getElementById("pm-img").src = p.img;
    document.getElementById("pm-img").alt = p.title;
    document.getElementById("pm-pills").innerHTML = p.pills.map((x) => `<span>${x}</span>`).join("");
    document.getElementById("pm-bullets").innerHTML = p.bullets.map((b) => `<li>${b}</li>`).join("");

    if (typeof pmodal.showModal === "function" && !pmodal.open) {
      if (lenis) lenis.stop();
      pmodal.showModal();
    }
  }

  document.querySelectorAll("[data-open-project]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openProject(el.getAttribute("data-open-project"));
    });
  });

  if (pmClose && pmodal) {
    pmClose.addEventListener("click", () => { if (pmodal.open) pmodal.close(); });
  }

  if (pmodal) {
    pmodal.addEventListener("close", () => {
      if (lenis && (!mobDrawer || !mobDrawer.classList.contains("is-open"))) lenis.start();
    });
  }

  if (pmodal && !("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    pmodal.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, pmodal); });
    pmodal.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, pmodal) && pmodal.open) pmodal.close();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMobileDrawer();
  });

  window.addEventListener("DOMContentLoaded", () => {
    runPreloader();
    initScrollAndUI();
  });
})();
