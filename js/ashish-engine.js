/* ==========================================================================
   DEVENDRA GUPTA PORTFOLIO — INTERACTIVE ANIMATION ENGINE
   Lenis + GSAP + ScrollTrigger + Custom Cursor + Hero Choreography
   ========================================================================== */

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ------------------------------------------------------------------------
  // 1. PRELOADER + HERO ENTRANCE
  // ------------------------------------------------------------------------
  const preloader = document.getElementById("preloader");
  const preNum = document.getElementById("pre-num");
  const preBar = document.getElementById("pre-bar");
  const heroWrap = document.querySelector(".ahw");

  function revealHero() {
    if (heroWrap) heroWrap.classList.add("is-in");
    resizeHeroWordmark();
  }

  function runPreloader() {
    const visited = sessionStorage.getItem("dg_pre_seen");
    if (reduced || visited || !preloader) {
      if (preloader) preloader.style.display = "none";
      revealHero();
      return;
    }

    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 14) + 8);
      if (preNum) preNum.textContent = String(pct).padStart(2, "0");
      if (preBar) preBar.style.width = pct + "%";

      if (pct < 100) {
        setTimeout(step, 38);
      } else {
        sessionStorage.setItem("dg_pre_seen", "1");
        setTimeout(() => {
          preloader.classList.add("is-done");
          revealHero();
          setTimeout(() => { preloader.style.display = "none"; }, 900);
        }, 160);
      }
    };
    step();
  }

  // ------------------------------------------------------------------------
  // 2. DYNAMIC HERO WORDMARK + CODE TAGS (<h1> / </h1>)
  // ------------------------------------------------------------------------
  function resizeHeroWordmark() {
    const heroEl = document.querySelector(".ah-hero");
    const heroLeft = document.querySelector(".ah-left");
    const nameEl = document.querySelector("[data-name]");
    const tagO = document.querySelector("[data-tag-o]");
    const tagC = document.querySelector("[data-tag-c]");
    if (!heroLeft || !nameEl) return;

    const padL = parseFloat(getComputedStyle(heroLeft).paddingLeft);
    // Span full left panel width (and subtly tuck behind portrait toward right card edge on desktop)
    const availW = window.innerWidth > 900 && heroEl
      ? heroLeft.clientWidth - padL * 1.1
      : heroLeft.clientWidth - padL * 2;
    nameEl.style.fontSize = "220px";
    const measuredW = nameEl.scrollWidth || 1;
    const targetSize = Math.max(82, Math.min(360, (availW / measuredW) * 220 * 0.98));

    const topPos = window.innerWidth > 900
      ? Math.max(92, heroLeft.clientHeight * 0.135)
      : Math.max(66, heroLeft.clientHeight * 0.105);

    nameEl.style.fontSize = targetSize + "px";
    nameEl.style.left = padL + "px";
    nameEl.style.top = topPos + "px";

    if (tagO && tagC) {
      const rect = nameEl.getBoundingClientRect();
      const parentRect = heroLeft.getBoundingClientRect();
      tagO.style.left = padL + "px";
      tagO.style.top = Math.max(74, topPos - 20) + "px";
      tagC.style.left = Math.min(availW, (rect.right - parentRect.left) - 34) + "px";
      tagC.style.top = (topPos + nameEl.offsetHeight + 4) + "px";
    }
  }

  window.addEventListener("resize", resizeHeroWordmark);

  // Hero Cutout Mouse Parallax
  const heroSection = document.querySelector(".ah-hero");
  const heroCut = document.querySelector("[data-cut]");
  if (heroSection && heroCut && finePointer && !reduced) {
    let targetX = 0;
    let currentX = 0;
    heroSection.addEventListener("pointermove", (e) => {
      const r = heroSection.getBoundingClientRect();
      const norm = ((e.clientX - r.left) / r.width) * 2 - 1;
      targetX = norm * 16;
    });
    heroSection.addEventListener("pointerleave", () => { targetX = 0; });

    (function tickParallax() {
      currentX += (targetX - currentX) * 0.08;
      heroCut.style.setProperty("--px", currentX.toFixed(2) + "px");
      requestAnimationFrame(tickParallax);
    })();
  }

  // ------------------------------------------------------------------------
  // 3. LENIS SMOOTH SCROLL + GSAP + SCROLLTRIGGER
  // ------------------------------------------------------------------------
  let lenis = null;

  function initScrollAndAnimations() {
    const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    if (typeof window.Lenis !== "undefined" && !reduced) {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      if (hasGSAP) {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => { lenis.raf(time * 1000); });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
        requestAnimationFrame(raf);
      }
    }

    // Smooth anchor navigation
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        e.preventDefault();
        closeMega();
        closeMobileDrawer();
        if (href === "#top") {
          if (lenis) lenis.scrollTo(0);
          else window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
        const target = document.querySelector(href);
        if (!target) return;
        if (lenis) {
          lenis.scrollTo(target, { offset: -94 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    const backTop = document.getElementById("back-top");
    if (backTop) {
      backTop.addEventListener("click", () => {
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Sticky Header toggle on hero exit
    const heroEl = document.querySelector(".ah-hero");
    if (heroEl) {
      const checkPast = () => {
        const bottom = heroEl.getBoundingClientRect().bottom;
        document.body.classList.toggle("ah-past", bottom < 90);
      };
      window.addEventListener("scroll", checkPast, { passive: true });
      if (lenis) lenis.on("scroll", checkPast);
      checkPast();
    }

    // Category Filter Buttons (Always active even under reduced motion or offline GSAP)
    const filterBtns = Array.from(document.querySelectorAll(".wk-fbtn[data-filter]"));
    const allWorkCards = Array.from(document.querySelectorAll(".wkc"));
    const countBadge = document.querySelector("[data-wk-count]");
    if (filterBtns.length && allWorkCards.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const cat = btn.getAttribute("data-filter") || "all";
          filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          const shown = [];
          allWorkCards.forEach((card) => {
            const match = cat === "all" || card.getAttribute("data-cat") === cat;
            if (match) {
              card.removeAttribute("hidden");
              shown.push(card);
            } else {
              card.setAttribute("hidden", "");
            }
          });
          if (countBadge) {
            countBadge.textContent = String(shown.length).padStart(2, "0");
          }
          if (hasGSAP && shown.length && !reduced) {
            window.gsap.fromTo(
              shown,
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.52, ease: "expo.out", stagger: 0.04, overwrite: true }
            );
          }
          if (hasGSAP && typeof window.ScrollTrigger !== "undefined") {
            window.ScrollTrigger.refresh();
          }
        });
      });
    }

    if (!hasGSAP || reduced) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    // 3A. Work Grid Batch Entrance
    const workCards = gsap.utils.toArray(".wkc");
    const revealBatch = (batch) => {
      const vis = batch.filter((c) => !c.hasAttribute("hidden"));
      if (vis.length === 0) return;
      gsap.to(vis, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "expo.out",
        stagger: 0.07,
        overwrite: "auto"
      });
    };
    gsap.set(workCards, { opacity: 0, y: 24 });
    ScrollTrigger.batch(workCards, {
      start: "top 95%",
      onEnter: revealBatch,
      onEnterBack: revealBatch
    });

    // 3B. Work Card Number Counters ([data-count])
    gsap.utils.toArray("[data-count]").forEach((el) => {
      const targetVal = parseInt(el.getAttribute("data-count"), 10) || 0;
      const suffix = el.getAttribute("data-suffix") || "";
      const obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: targetVal,
            duration: 1.45,
            ease: "expo.out",
            onUpdate: () => {
              el.textContent = Math.round(obj.val) + suffix;
            }
          });
        }
      });
    });

    // 3C. Process Bento Grid Stagger Batch Reveal
    const revealBento = (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.95,
        ease: "expo.out",
        stagger: 0.08,
        overwrite: "auto"
      });
    };
    gsap.set(".b2", { opacity: 0, y: 32 });
    ScrollTrigger.batch(".b2", {
      start: "top 92%",
      onEnter: revealBento,
      onEnterBack: revealBento
    });

    // 3D. Cursor Image Trail in Intro Section ([data-trail])
    const trailSec = document.querySelector("[data-trail]");
    if (trailSec && finePointer) {
      const pool = Array.from(trailSec.querySelectorAll(".trail-img"));
      let idx = 0;
      let lastX = -999;
      let lastY = -999;

      trailSec.addEventListener("pointermove", (e) => {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.hypot(dx, dy) < 115 || pool.length === 0) return;
        lastX = e.clientX;
        lastY = e.clientY;

        const r = trailSec.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;

        const img = pool[idx % pool.length];
        idx++;
        gsap.killTweensOf(img);
        gsap.set(img, {
          left: x,
          top: y,
          opacity: 0,
          scale: 0.62,
          rotate: (Math.random() - 0.5) * 16
        });
        gsap.to(img, {
          opacity: 0.92,
          scale: 1,
          duration: 0.48,
          ease: "expo.out"
        });
        gsap.to(img, {
          opacity: 0,
          scale: 0.85,
          y: "+=36",
          delay: 0.52,
          duration: 0.52,
          ease: "power2.in"
        });
      });
    }

    // 3E. Services Interactive List + Dock + Cursor Preview
    const ixBox = document.querySelector("[data-ix]");
    const ixHl = document.querySelector(".ix-hl");
    const dockImgs = Array.from(document.querySelectorAll(".dock-frame img"));
    const dockNum = document.querySelector("[data-dock-n]");
    const dockCap = document.querySelector("[data-dock-cap]");
    const prevEl = document.getElementById("svc-prev");
    const prevImg = prevEl ? prevEl.querySelector("img") : null;

    if (ixBox && finePointer) {
      const rows = Array.from(ixBox.querySelectorAll(".ix-r"));
      let prevX = 0;
      let prevY = 0;
      let curX = 0;
      let curY = 0;
      let lastPx = 0;
      let rot = 0;
      let prevVisible = false;

      rows.forEach((row, i) => {
        const activateRow = () => {
          if (ixHl) {
            gsap.to(ixHl, {
              y: row.offsetTop,
              height: row.offsetHeight,
              opacity: 1,
              duration: 0.52,
              ease: "expo.out"
            });
          }
          // Update Dock
          dockImgs.forEach((im, j) => im.classList.toggle("on", j === i));
          if (dockNum) dockNum.textContent = "0" + (i + 1) + " / 0" + rows.length;
          if (dockCap) dockCap.textContent = row.getAttribute("data-cap") || "";
          // Update Floating Cursor Preview
          if (prevImg && row.getAttribute("data-img")) {
            prevImg.src = row.getAttribute("data-img");
          }
        };

        row.addEventListener("pointerenter", () => {
          activateRow();
          prevVisible = true;
          if (prevEl) gsap.to(prevEl, { opacity: 1, scale: 1, duration: 0.25 });
        });
        row.addEventListener("focus", activateRow);
      });

      ixBox.addEventListener("pointerleave", () => {
        if (ixHl) gsap.to(ixHl, { opacity: 0, duration: 0.3 });
        prevVisible = false;
        if (prevEl) gsap.to(prevEl, { opacity: 0, scale: 0.92, duration: 0.22 });
      });

      ixBox.addEventListener("pointermove", (e) => {
        prevX = e.clientX + 36;
        prevY = e.clientY - 75;
        const vx = e.clientX - lastPx;
        lastPx = e.clientX;
        rot = Math.max(-8, Math.min(8, vx * 0.35));
      });

      (function tickPreview() {
        if (prevEl && prevVisible) {
          curX += (prevX - curX) * 0.16;
          curY += (prevY - curY) * 0.16;
          rot *= 0.9;
          prevEl.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        }
        requestAnimationFrame(tickPreview);
      })();
    }
  }

  // ------------------------------------------------------------------------
  // 4. CUSTOM CURSOR (.cur)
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
      const hoverCard = target.closest("[data-project-card]");
      const hoverUI = target.closest("a, button, .acc-b, .plat, .mega-item");
      cur.classList.toggle("is-card", Boolean(hoverCard && !hoverUI));
      cur.classList.toggle("is-hover", Boolean(hoverUI));
    }

    window.addEventListener("pointermove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cur.classList.add("is-vis");
      updateCursorState(e.target);
    });

    window.addEventListener("scroll", () => {
      if (tx >= 0 && ty >= 0) {
        updateCursorState(document.elementFromPoint(tx, ty));
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => cur.classList.remove("is-vis"));

    (function moveCursor() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      requestAnimationFrame(moveCursor);
    })();
  }

  // ------------------------------------------------------------------------
  // 5. SERVICES MEGA DROPDOWN & MOBILE DRAWER
  // ------------------------------------------------------------------------
  const megaBtn = document.getElementById("svc-drop-btn");
  const megaBox = document.getElementById("svc-mega");
  const megaPrevImg = document.getElementById("mega-prev-img");

  function closeMega() {
    if (megaBox) megaBox.classList.remove("is-open");
    if (megaBtn) megaBtn.setAttribute("aria-expanded", "false");
  }

  if (megaBtn && megaBox) {
    megaBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = megaBox.classList.toggle("is-open");
      megaBtn.setAttribute("aria-expanded", String(open));
    });

    megaBox.querySelectorAll(".mega-item").forEach((item) => {
      item.addEventListener("mouseenter", () => {
        megaBox.querySelectorAll(".mega-item").forEach((x) => x.classList.remove("is-act"));
        item.classList.add("is-act");
        if (megaPrevImg && item.dataset.img) {
          megaPrevImg.src = item.dataset.img;
        }
      });
      item.addEventListener("click", closeMega);
    });

    document.addEventListener("click", (e) => {
      if (!megaBox.contains(e.target) && e.target !== megaBtn) closeMega();
    });
  }

  const mobDrawer = document.getElementById("mob-drawer");
  const mobOpenBtns = document.querySelectorAll("[data-mob-open]");
  const mobCloseBtn = document.getElementById("mob-close");

  function closeMobileDrawer() {
    if (mobDrawer) mobDrawer.classList.remove("is-open");
  }
  mobOpenBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (mobDrawer) mobDrawer.classList.add("is-open");
    });
  });
  if (mobCloseBtn) mobCloseBtn.addEventListener("click", closeMobileDrawer);

  // ------------------------------------------------------------------------
  // 6. FAQ ACCORDION ([data-acc])
  // ------------------------------------------------------------------------
  document.querySelectorAll("[data-acc] .acc-b").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".acc-i");
      const isOpen = item.classList.contains("is-open");
      document.querySelectorAll("[data-acc] .acc-i").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".acc-b").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // ------------------------------------------------------------------------
  // 7. CLOSING GRIN HOVER SWAP ([data-grin])
  // ------------------------------------------------------------------------
  const grinBox = document.querySelector("[data-grin]");
  const writeBtn = document.querySelector("[data-grin-trigger]");
  if (grinBox && writeBtn) {
    const on = () => grinBox.classList.add("is-grin");
    const off = () => grinBox.classList.remove("is-grin");
    writeBtn.addEventListener("mouseenter", on);
    writeBtn.addEventListener("mouseleave", off);
    writeBtn.addEventListener("focus", on);
    writeBtn.addEventListener("blur", off);
    grinBox.addEventListener("mouseenter", on);
    grinBox.addEventListener("mouseleave", off);
  }

  // ------------------------------------------------------------------------
  // 8. PROJECT CASE STUDY MODAL (ALL 14 SHIPPED SYSTEMS IN DETAIL)
  // ------------------------------------------------------------------------
  const PROJECTS = {
    "clash-detective": {
      tag: "C# · Revit API · Groq LLaMA-3",
      title: "ClashDetective Pro",
      stack: "C# · Revit API · AABB Pruning · Solid Boolean Intersection · Groq LLaMA-3 · PairKey",
      img: "assets/proj-clash-rfi.jpg",
      bullets: [
        "Native Revit add-in for clash detection and automated resolution — no Navisworks export, no static PDF report.",
        "3-stage detection pipeline: category filtering, AABB spatial pruning (eliminates ~95% of false candidates), then solid Boolean intersection for true penetration depth and severity.",
        "Groq LLaMA-3 generates discipline-aware, trade-priority-aware resolution strategies in under 1 second per confirmed clash.",
        "PairKey fingerprinting tracks clashes deterministically across re-runs, so resolved clashes never reappear."
      ]
    },
    "electrical-suite": {
      tag: "BMSI Daily Tooling · C# Visual Studio & Revit API",
      title: "Electrical Automation Suite for Revit",
      stack: "C# · Visual Studio · Revit API · Conduit QA · Schedules",
      img: "assets/proj-electrical-suite.jpg",
      bullets: [
        "Designed and built natively in C# using Visual Studio and the Autodesk Revit API.",
        "Used daily by the electrical engineering team at BMSI for automated conduit bend checks, spacing clearance checks, and Excel-to-schedule automation."
      ]
    },
    "spool-tool": {
      tag: "BMSI Production Tool · C# & Revit API",
      title: "Spool Generation Tool",
      stack: "C# · Revit API · Automated Piping & Conduit Spools",
      img: "assets/bento-script.jpg",
      bullets: [
        "Automatically produces production-ready piping and conduit spool drawings directly from the live Autodesk Revit BIM model.",
        "Eliminates tedious manual spool sheet creation, tagging, and view cropping for MEP engineering deliverables at BMSI."
      ]
    },
    "project-tracker": {
      tag: "Company-Wide Operations · BMSI, Gurugram",
      title: "BMSI Company-Wide Project Tracker",
      stack: "Engineering Ops · Task & Deadline Tracking · All-Team Deployment",
      img: "assets/proc-bim-studio.jpg",
      bullets: [
        "Built and deployed a company-wide Project Tracker now used by all engineering teams at BMSI to track task status, assignments, and deadlines.",
        "Replaced fragmented manual spreadsheet-based tracking across active multi-discipline engineering projects."
      ]
    },
    "jumeirah-twin": {
      tag: "Codeus IT Solution · Jumeirah Island, Dubai",
      title: "Real-Time Construction Site Digital Twin",
      stack: "Three.js · GPU-Instanced Crowd · PPE Safety AI · Shoring/Site/Master · Groq AI",
      img: "assets/proj-digital-twin.jpg",
      bullets: [
        "Built a real-time construction site Digital Twin for Jumeirah Island, Dubai combining the BIM model with live workforce visualization.",
        "Engineered a scalable crowd-rendering pipeline — individual walking figures for small sites, GPU-instanced rendering for large sites (Mode: INSTANCED) — tested smoothly at 1,000+ simulated workers.",
        "Implemented real-time PPE compliance visualization (helmet + vest detection), color-coding each worker green (compliant) or red (violation) for instant site safety monitoring.",
        "Architected so mock input swaps seamlessly for live camera, sensor, and PPE tracker feeds with zero core logic changes; includes Shoring/Site/Master phase views and Groq AI client reporting."
      ]
    },
    "mep-forge": {
      tag: "Autodesk Revit 2026 · C# · Groq Vision AI · WPF",
      title: "MEPFamily Forge",
      stack: "C# · Revit 2026 Family API · Groq Vision AI · WPF Dockable Panel",
      img: "assets/proj-ifc-mep.jpg",
      bullets: [
        "Native Revit 2026 add-in that generates a fully parametric .rfa family from a single product photo in ~15 seconds.",
        "Groq Vision AI analyses the image and returns a parametric schema; the Revit Family API builds reference planes, instance/type parameters with formulas, multiple family types, and category-correct 3D geometry.",
        "WPF dockable panel runs inside Revit; output loads directly into the open project — real native geometry, not an imported mesh."
      ]
    },
    "cad-converter": {
      tag: "Node.js · Groq Vision API · dxf-writer",
      title: "Hand-Drawn Floor Plan to CAD Converter",
      stack: "Node.js · Groq Vision API · dxf-writer · CAD Layers (DXF / SVG / PNG)",
      img: "assets/proj-revit-copilot.jpg",
      bullets: [
        "Converts scanned hand-drawn floor plans (dimensions, room labels, door/window swings, structural notes) into a layered, editable CAD file (DXF/SVG/PNG) in under 60 seconds.",
        "Groq Vision AI extracts dimensions and annotations onto proper CAD layers (A-WALL, A-DOOR, A-WINDOW, A-DIM, A-FIXTURE).",
        "Replaces a 3–5 hour manual CAD tracing workflow per sheet."
      ]
    },
    "clash-rfi": {
      tag: "Python · Groq AI · n8n · React · Three.js · Hugging Face",
      title: "Clash-to-RFI Automation System",
      stack: "Python · Groq AI · n8n · React · Three.js · LoRA (Hugging Face)",
      img: "assets/proj-clash-rfi.jpg",
      bullets: [
        "Converts a Navisworks clash report (XML) into discipline-routed RFIs automatically, with AI-generated RFI text referencing IS 456:2000 and NBC 2016.",
        "n8n orchestrates the pipeline: webhook trigger, RFI generation, HTML email via Gmail, and response logging alongside a React + Three.js 3D clash viewer dashboard.",
        "Fine-tuned a LoRA model on BIM RFI documents and published it to Hugging Face Hub; reduced a 2–3 day manual RFI workflow to minutes (validated on 12 real clashes)."
      ]
    },
    "iot-room": {
      tag: "Python · ESP32 · MQTT · InfluxDB · LangChain",
      title: "AI Digital Twin — Single-Room IoT Prototype",
      stack: "Python · ESP32 · MQTT · InfluxDB · LangChain · Collaborator: Kajal Kumari (hardware/sensors)",
      img: "assets/proj-digital-twin.jpg",
      bullets: [
        "ESP32-based sensing (temperature, humidity, air quality, vibration, occupancy) polled every 5 seconds and streamed over MQTT (hardware/sensor integration with collaborator Kajal Kumari).",
        "InfluxDB time-series storage with rolling-window queries to reduce false positives from sensor noise and rule-based anomaly thresholds.",
        "Live 3D twin synced to telemetry plus an LLM tool-calling query layer retrieving real sensor data instead of generating answers from memory.",
        "Encrypted outbound tunnel enables remote demo access without port forwarding."
      ]
    },
    "bim-rag": {
      tag: "Python · LangChain · ChromaDB · Groq · Streamlit",
      title: "BIM AI Assistant (RAG)",
      stack: "Python · LangChain · ChromaDB · Groq · Streamlit · 2,333 Pages",
      img: "assets/proj-bim-rag.jpg",
      bullets: [
        "Retrieval-augmented assistant answering engineering questions across ISO 19650, LOD Specification, Revit, and Navisworks guides (2,333 pages).",
        "Supports private, local-storage uploads of engineers' own confidential project PDFs."
      ]
    },
    "revit-copilot": {
      tag: "Python · Revit API · Generative AI",
      title: "AI Copilot for Autodesk Revit (v0.15)",
      stack: "Python · Revit API · Generative AI · 30+ Features",
      img: "assets/proj-revit-copilot.jpg",
      bullets: [
        "30+ feature Revit AI Copilot delivering model health scoring, clash detection with auto-fix, smart element renumbering, and auto-dimension/tag/join cleanup.",
        "Generative MEP routing respecting code-based clearance zones; converts 2D floor plan images into 3D Revit models."
      ]
    },
    "ifc-align": {
      tag: "C# · Revit 2026 API · Open Source",
      title: "IFCAlignmentManager",
      stack: "C# · Autodesk Revit 2026 API · Shared Coordinates · Open Source",
      img: "assets/proj-ifc-mep.jpg",
      bullets: [
        "Free, open-source Autodesk Revit 2026 add-in that aligns IFC consultant models to a host project's shared coordinate system in seconds.",
        "Includes built-in one-click undo for zero-risk multi-discipline model federation."
      ]
    },
    "revit-models": {
      tag: "Autodesk Revit · Structural & Architectural Portfolio",
      title: "Revit Portfolio (12 Self-Taught Models)",
      stack: "Autodesk Revit · High-Rise · Hospitality · RCC & Rebar Detailing",
      img: "assets/proc-bim-studio.jpg",
      bullets: [
        "Complete self-taught portfolio of 12 Revit models spanning a 25-storey high-rise tower and a 100-suite hotel.",
        "Includes G+7 RCC building and G+3 residential house with full structural rebar detailing."
      ]
    },
    "ops-tools": {
      tag: "Python · n8n · JavaScript · Chrome Extension API",
      title: "Lead Generation Tool & Chrome Data Exporter",
      stack: "Python · n8n · Seamless API · Chrome Extension API · Google Sheets",
      img: "assets/bento-script.jpg",
      bullets: [
        "Lead Generation Tool (Python, n8n, Seamless API): Automated lead scraping by industry, role, and location with Python cleaning and deduplication.",
        "Chrome Extension for Data Export: One-click JavaScript extension exporting web platform client and project records straight to Google Sheets."
      ]
    }
  };

  const pmodal = document.getElementById("pmodal");
  const pmClose = document.getElementById("pmodal-close");

  function openProjectModal(key) {
    const p = PROJECTS[key];
    if (!p || !pmodal) return;
    document.getElementById("pm-tag").textContent = p.tag;
    document.getElementById("pm-title").textContent = p.title;
    document.getElementById("pm-stack").textContent = p.stack;
    document.getElementById("pm-img").src = p.img;
    document.getElementById("pm-img").alt = p.title;
    const ul = document.getElementById("pm-bullets");
    ul.innerHTML = p.bullets.map((b) => `<li>${b}</li>`).join("");
    if (typeof pmodal.showModal === "function" && !pmodal.open) {
      pmodal.showModal();
    }
  }

  function closeProjectModal() {
    if (!pmodal || !pmodal.open) return;
    pmodal.close();
  }

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openProjectModal(btn.getAttribute("data-open-project"));
    });
  });

  if (pmClose) pmClose.addEventListener("click", closeProjectModal);
  if (pmodal && !("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    pmodal.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, pmodal); });
    pmodal.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, pmodal)) closeProjectModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMega();
      closeMobileDrawer();
    }
  });

  // Initialize on DOM ready + fonts ready
  window.addEventListener("DOMContentLoaded", () => {
    runPreloader();
    initScrollAndAnimations();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resizeHeroWordmark);
  }
})();
