(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ------------------------------------------------------------------------
  // 1. HERO PARTICLE WORDMARK (#dots) — RESTRAINED GRAPHITE & EMERALD PALETTE
  // ------------------------------------------------------------------------
  function initHeroDots() {
    const canvas = document.getElementById("dots");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let pts = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let mx = -9999;
    let my = -9999;
    let raf = 0;
    let isMobile = window.innerWidth <= 900;

    function buildDots() {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(300, Math.round(rect.width));
      h = Math.max(112, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      isMobile = window.innerWidth <= 900;

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d");

      const fs1 = Math.min(w * 0.132, h * 0.44);
      const fs2 = Math.min(w * 0.145, h * 0.46);
      octx.textBaseline = "top";
      octx.textAlign = "left";

      octx.fillStyle = "#FFFFFF";
      octx.font = `600 ${fs1}px "Nohemi", -apple-system, BlinkMacSystemFont, sans-serif`;
      octx.fillText("DEVENDRA", 4, 2);

      octx.fillStyle = "#34D399";
      octx.font = `600 ${fs2}px "Nohemi", -apple-system, BlinkMacSystemFont, sans-serif`;
      octx.fillText("GUPTA", 4, fs1 * 0.94);

      const step = isMobile ? 4 : Math.max(4, Math.round(w / 210));
      const data = octx.getImageData(0, 0, w, h).data;
      pts = [];

      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          if (data[i + 3] > 110) {
            const isGreen = data[i + 1] > 170 && data[i] < 120;
            pts.push({
              ox: x,
              oy: y,
              x: x,
              y: y,
              vx: 0,
              vy: 0,
              r: isMobile ? 1.5 : Math.max(1.45, step * 0.34),
              c: isGreen ? "#34D399" : "#EDEDED"
            });
          }
        }
      }
    }

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.ox, p.oy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function stepLoop() {
      ctx.clearRect(0, 0, w, h);
      let active = false;
      const rad = 84;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const dx = p.x - mx;
        const dy = p.y - my;
        const distSq = dx * dx + dy * dy;

        if (distSq < rad * rad && distSq > 0.1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / rad) * 7.2;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
          active = true;
        }

        const rx = p.ox - p.x;
        const ry = p.oy - p.y;
        p.vx = p.vx * 0.8 + rx * 0.085;
        p.vy = p.vy * 0.8 + ry * 0.085;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(p.vx) > 0.04 || Math.abs(p.vy) > 0.04 || Math.abs(rx) > 0.08 || Math.abs(ry) > 0.08) {
          active = true;
        }

        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (active) {
        raf = requestAnimationFrame(stepLoop);
      } else {
        raf = 0;
      }
    }

    function kickLoop() {
      if (reduced) return;
      if (!raf) raf = requestAnimationFrame(stepLoop);
    }

    if (finePointer && !reduced) {
      canvas.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
        kickLoop();
      });
      canvas.addEventListener("pointerleave", () => {
        mx = -9999;
        my = -9999;
        kickLoop();
      });
    }

    let resizeT;
    window.addEventListener("resize", () => {
      clearTimeout(resizeT);
      resizeT = setTimeout(() => {
        buildDots();
        drawStatic();
      }, 140);
    });

    const bootDots = () => {
      buildDots();
      drawStatic();
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(bootDots);
    } else {
      bootDots();
    }
  }

  // ------------------------------------------------------------------------
  // 2. NAVBAR SCROLL HYSTERESIS & MOBILE DRAWER
  // ------------------------------------------------------------------------
  function initNavAndDrawer() {
    const nav = document.getElementById("navbar");
    let lastY = window.scrollY;
    let accum = 0;

    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;

      if (y < 90) {
        nav && nav.classList.remove("nb-hide");
        accum = 0;
        return;
      }
      if (dy > 0) {
        accum = Math.max(0, accum + dy);
        if (accum > 64 && nav) nav.classList.add("nb-hide");
      } else {
        accum = Math.min(0, accum + dy);
        if (accum < -28 && nav) nav.classList.remove("nb-hide");
      }
    }, { passive: true });

    const drawer = document.getElementById("mob-drawer");
    const openBtn = document.getElementById("mob-open");
    const closeBtn = document.getElementById("mob-close");
    if (!drawer || !openBtn || !closeBtn) return;

    function openDrawer() {
      drawer.hidden = false;
      requestAnimationFrame(() => {
        drawer.classList.add("is-open");
      });
      openBtn.setAttribute("aria-expanded", "true");
      if (window.lenis) window.lenis.stop();
      closeBtn.focus();
    }

    function closeDrawer(restoreFocus = true) {
      drawer.classList.remove("is-open");
      openBtn.setAttribute("aria-expanded", "false");
      if (window.lenis) window.lenis.start();
      setTimeout(() => {
        if (!drawer.classList.contains("is-open")) drawer.hidden = true;
      }, 240);
      if (restoreFocus) openBtn.focus();
    }

    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", () => closeDrawer(true));

    drawer.querySelectorAll("a[href^='#']").forEach((a) => {
      a.addEventListener("click", () => closeDrawer(false));
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer(true);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 3. LENIS SMOOTH SCROLL + SECTION REVEALS + WORK COUNTER
  // ------------------------------------------------------------------------
  function initSmoothScroll() {
    if (!reduced && typeof window.Lenis === "function") {
      const lenis = new window.Lenis({
        duration: 1.05,
        lerp: 0.095,
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.3
      });
      window.lenis = lenis;

      if (window.ScrollTrigger && typeof window.gsap !== "undefined") {
        lenis.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = href === "#top" ? document.body : document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (window.lenis) {
          window.lenis.scrollTo(href === "#top" ? 0 : target, { duration: 0.95 });
        } else {
          target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        }
      });
    });

    const backTop = document.getElementById("back-top");
    if (backTop) {
      backTop.addEventListener("click", () => {
        if (window.lenis) {
          window.lenis.scrollTo(0, { duration: 1.05 });
        } else {
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }
      });
    }
  }

  function initRevealsAndWorkIndex() {
    const els = Array.from(document.querySelectorAll(".rv"));
    if ("IntersectionObserver" in window && !reduced) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });
      els.forEach((el) => io.observe(el));
    } else {
      els.forEach((el) => el.classList.add("in"));
    }

    const wkIdx = document.getElementById("wk-idx");
    const cards = Array.from(document.querySelectorAll("#work-track .card"));
    if (wkIdx && cards.length) {
      cards.forEach((card, i) => {
        const num = String(i + 1).padStart(2, "0");
        card.addEventListener("pointerenter", () => {
          wkIdx.textContent = num;
        });
        card.addEventListener("focus", () => {
          wkIdx.textContent = num;
        });
      });
    }
  }

  // ------------------------------------------------------------------------
  // 4. OUTCOMES BENCHMARK CYCLER
  // ------------------------------------------------------------------------
  function initOutcomes() {
    const BENCHMARKS = [
      {
        body: "At BMSI, deployed a company-wide Project Tracker, daily native C# Electrical Automation Suite, and BIM Spool Generator—replacing fragmented spreadsheets and manual shop drafting across engineering teams.",
        auth: "BMSI Engineering Deployment · Gurugram",
        role: "BIM Automation Consultant · 2026 – Present"
      },
      {
        body: "For Jumeirah Island, Dubai, engineered a real-time Digital Twin with GPU-instanced crowd rendering (1,000+ workers, Mode: INSTANCED), green/red PPE helmet and vest detection, Shoring/Site/Master phase views, and Groq AI reporting.",
        auth: "Codeus IT Solution · Jumeirah Island, Dubai",
        role: "BIM Developer · 2026 – Present"
      },
      {
        body: "ClashDetective Pro prunes ~95% of false clash candidates via AABB spatial filtering and generates LLaMA-3 resolution strategies in <1 second; MEPFamily Forge outputs parametric .rfa geometry in ~15 seconds from a single photo.",
        auth: "Native C# Revit 2026 & Vision AI Systems",
        role: "Devendra Gupta · Production Tooling"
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
        qPauseBtn.textContent = qPaused ? "Resume cycle" : "Pause cycle";
      });
    }

    if (!reduced) {
      setInterval(() => {
        if (!qPaused) showBenchmark((qIdx + 1) % BENCHMARKS.length);
      }, 6500);
    }
  }

  // ------------------------------------------------------------------------
  // 5. CASE STUDY MODAL (<dialog id="pmodal">) — ALL 14 SYSTEMS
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
        "Free open-source Autodesk Revit 2026 add-in that aligns IFC consultant models to a host project's shared coordinate system in seconds.",
        "Includes atomic one-click Revit transaction undo to protect host model stability."
      ]
    },
    "revit-models": {
      index: "13 / 14",
      pills: ["Autodesk Revit", "RCC Structures", "Rebar Detailing", "12 Models"],
      title: "Revit Architecture Portfolio",
      context: "Domain Modeling Practice",
      role: "BIM Modeler",
      outcome: "12 complete multi-disciplinary building models",
      img: "assets/proc-bim-studio.jpg",
      bullets: [
        "Modeled a 25-storey high-rise tower, 100-suite hotel, G+7 RCC frame building, and G+3 residential house complete with rebar detailing.",
        "Provides deep hands-on BIM family and coordination instincts directly informing C# API plugin design."
      ]
    },
    "ops-tools": {
      index: "14 / 14",
      pills: ["Python", "n8n", "Seamless API", "Chrome Extension API", "Google Sheets"],
      title: "Lead Gen & Chrome Data Exporter",
      context: "AEC Business & Operations Utilities",
      role: "Automation & Extension Developer",
      outcome: "Automated deduplicated leads & one-click Sheets export",
      img: "assets/bento-script.jpg",
      bullets: [
        "n8n pipeline fetches AEC leads by industry, role, and region via Seamless API while Python deduplicates records cleanly into Google Sheets.",
        "Custom Chrome extension exports structured client and project web tables into CSV/Google Sheets in one click."
      ]
    }
  };

  function initCaseStudyModal() {
    const dlg = document.getElementById("pmodal");
    const closeBtn = document.getElementById("pmodal-close");
    if (!dlg || !closeBtn) return;

    const pmIdx = document.getElementById("pm-index");
    const pmPills = document.getElementById("pm-pills");
    const pmTitle = document.getElementById("pm-title");
    const pmContext = document.getElementById("pm-context");
    const pmRole = document.getElementById("pm-role");
    const pmOutcome = document.getElementById("pm-outcome");
    const pmImg = document.getElementById("pm-img");
    const pmBullets = document.getElementById("pm-bullets");
    let lastTrigger = null;

    function openProject(key, triggerEl) {
      const p = PROJECTS[key];
      if (!p) return;
      lastTrigger = triggerEl || document.activeElement;

      if (pmIdx) pmIdx.textContent = p.index;
      if (pmTitle) pmTitle.textContent = p.title;
      if (pmContext) pmContext.textContent = p.context;
      if (pmRole) pmRole.textContent = p.role;
      if (pmOutcome) pmOutcome.textContent = p.outcome;
      if (pmImg) {
        pmImg.src = "./" + p.img;
        pmImg.alt = p.title;
      }
      if (pmPills) {
        pmPills.innerHTML = "";
        p.pills.forEach((pill) => {
          const sp = document.createElement("span");
          sp.textContent = pill;
          pmPills.appendChild(sp);
        });
      }
      if (pmBullets) {
        pmBullets.innerHTML = "";
        p.bullets.forEach((b) => {
          const li = document.createElement("li");
          li.textContent = b;
          pmBullets.appendChild(li);
        });
      }

      if (window.lenis) window.lenis.stop();
      if (typeof dlg.showModal === "function") {
        dlg.showModal();
      } else {
        dlg.setAttribute("open", "");
      }
      closeBtn.focus();
    }

    function closeProject() {
      if (typeof dlg.close === "function" && dlg.open) {
        dlg.close();
      } else {
        dlg.removeAttribute("open");
      }
      if (window.lenis) window.lenis.start();
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openProject(btn.getAttribute("data-open-project"), btn);
      });
    });

    closeBtn.addEventListener("click", closeProject);
    dlg.addEventListener("close", () => {
      if (window.lenis) window.lenis.start();
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    });
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) closeProject();
    });
  }

  // ------------------------------------------------------------------------
  // BOOTSTRAP
  // ------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initHeroDots();
    initNavAndDrawer();
    initSmoothScroll();
    initRevealsAndWorkIndex();
    initOutcomes();
    initCaseStudyModal();
  });
})();
