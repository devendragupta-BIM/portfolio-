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
      ? Math.max(96, heroLeft.clientHeight * 0.145)
      : Math.max(88, heroLeft.clientHeight * 0.145);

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

    if (!hasGSAP || reduced) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    // 3A. Sticky Stacking Work Cards scale & dim
    if (window.innerWidth > 1000) {
      const cards = gsap.utils.toArray(".wkc");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const inner = card.querySelector(".wkc-in");
        const dim = card.querySelector(".wkc-dim");

        gsap.to(inner, {
          scale: 0.93,
          ease: "none",
          scrollTrigger: {
            trigger: next,
            start: "top bottom",
            end: "top 96px",
            scrub: true
          }
        });
        if (dim) {
          gsap.to(dim, {
            opacity: 0.55,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: "top 96px",
              scrub: true
            }
          });
        }
      });
    }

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
    gsap.set(".b2", { opacity: 0, y: 40 });
    ScrollTrigger.batch(".b2", {
      start: "top 88%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 1.05,
          ease: "expo.out",
          stagger: 0.09
        });
      }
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
        row.addEventListener("pointerenter", () => {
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
          prevVisible = true;
          if (prevEl) gsap.to(prevEl, { opacity: 1, scale: 1, duration: 0.25 });
        });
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
  // 8. PROJECT CASE STUDY MODAL (ALL 11 RESUME PROJECTS IN DETAIL)
  // ------------------------------------------------------------------------
  const PROJECTS = {
    "clash-rfi": {
      tag: "AI & Automation · 2026",
      title: "Clash-to-RFI Automation System",
      stack: "Python · Groq AI · n8n · React · Three.js · HuggingFace (LoRA)",
      img: "assets/proj-clash-rfi.jpg",
      bullets: [
        "Takes a Navisworks clash report (XML) and creates an RFI for every clash automatically, then emails it to the right engineer.",
        "Python reads element IDs, discipline, severity, and grid location, routing each RFI by discipline (MEP clash to MEP engineer, structural to structural engineer).",
        "Groq AI generates technical RFI text citing Indian building standards IS 456:2000 and NBC 2016.",
        "n8n handles the orchestration loop: webhook, RFI generation, HTML email, Gmail send, and response logging.",
        "React + Three.js 3D dashboard highlights clash locations spatially alongside severity filters and live email delivery tracking.",
        "Fine-tuned an open LLM on BIM RFI documents using LoRA and published the weights on Hugging Face Hub.",
        "Measured impact: tested on 12 clashes—completed in minutes instead of 2–3 days of manual RFI drafting and emailing."
      ]
    },
    "electrical-suite": {
      tag: "PyRevit Production Suite · BMSI",
      title: "Electrical Automation Suite for Revit",
      stack: "PyRevit · Python · Revit API · Excel",
      img: "assets/proj-electrical-suite.jpg",
      bullets: [
        "Conduit Bend Checker: automatically scans conduit runs, flags bends exceeding allowed angles, and outputs exact Revit Element IDs.",
        "Conduit Spacing Checker: validates physical clearance between parallel conduits and highlights violations directly in view.",
        "Excel-to-Schedule: builds structured Autodesk Revit schedules directly from Excel workbooks with zero manual data entry.",
        "Deployed and actively used by the electrical engineering team at BMSI, Gurugram."
      ]
    },
    "revit-copilot": {
      tag: "Generative BIM · v0.15",
      title: "AI Copilot for Autodesk Revit (v0.15)",
      stack: "Python · Revit API · Generative AI · 30+ Features",
      img: "assets/proj-revit-copilot.jpg",
      bullets: [
        "Computes a comprehensive Model Health Score out of 100 with automated clash detection, auto-fix routines, and smart element renumbering.",
        "One-click productivity tools: Auto-dimension, auto-tag, and automated geometry auto-join cleanup.",
        "Generative MEP routing engine respecting code-based structural clearance zones.",
        "2D-to-3D reconstruction pipeline that converts raw 2D floor plan images directly into parametric 3D Revit models."
      ]
    },
    "digital-twin": {
      tag: "IoT & WebGL · JUT Civil Dept (Beta)",
      title: "AI Digital Twin Dashboard & Dubai Digital Twins",
      stack: "React · Three.js · Python · scikit-learn · MQTT",
      img: "assets/proj-digital-twin.jpg",
      bullets: [
        "G+2 institutional building modeled in Autodesk Revit and rebuilt interactively in Three.js WebGL (JUT Civil Department).",
        "Streams 25 simulated IoT telemetry sensors (temperature, humidity, CO2, occupancy, energy, vibration) over MQTT.",
        "Runs scikit-learn Isolation Forest anomaly detection with instant spatial alerts, live building health scoring, and a natural-language query box.",
        "Applied digital twin engineering at Codeus IT Solution building Digital Twins for Jumeirah Island, Dubai."
      ]
    },
    "bim-rag": {
      tag: "Standards RAG · 2,333 Pages",
      title: "BIM AI Assistant (RAG)",
      stack: "Python · LangChain · ChromaDB · Groq · Streamlit",
      img: "assets/proj-bim-rag.jpg",
      bullets: [
        "Semantic Q&A across 2,333 indexed pages of ISO 19650, LOD Specification, Autodesk Revit, and Navisworks documentation.",
        "Privacy-first architecture: engineers can upload confidential project PDFs into local ChromaDB vector storage without external leak."
      ]
    },
    "ifc-mep": {
      tag: "Autodesk Revit 2026 · Open-Source & C#",
      title: "IFCAlignmentManager, MEPFamily Forge & Native Clash Engine",
      stack: "Autodesk Revit 2026 · C# Add-in · Revit API",
      img: "assets/proj-ifc-mep.jpg",
      bullets: [
        "IFCAlignmentManager: Free, open-source Revit 2026 add-in that aligns IFC consultant models to a host project's shared coordinate system in seconds, with one-click undo.",
        "MEPFamily Forge: Revit 2026 add-in that takes a photograph of an MEP component and automatically generates a fully parametric .rfa Revit family.",
        "Native Clash Detection: Reverse-engineered Navisworks clash detection mechanics and built it natively inside Autodesk Revit as a custom C# add-in."
      ]
    },
    "models-ops": {
      tag: "BIM Modeling & Business Ops",
      title: "12 Self-Taught Revit Models, Lead Gen & Chrome Exporter",
      stack: "Autodesk Revit · n8n · Python · Seamless API · Chrome Extension API",
      img: "assets/proc-bim-studio.jpg",
      bullets: [
        "Revit Portfolio (12 Models): Self-taught portfolio spanning a 25-storey high-rise, 100-suite hotel, G+7 RCC building, and G+3 residential house with full rebar detailing.",
        "Lead Generation Tool: n8n pulls targeted leads by industry, role, and location while Python cleans and deduplicates records into Google Sheets.",
        "Chrome Extension for Data Export: Exports client and project datasets from web platforms to Google Sheets or downloadable files in one click."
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
    pmodal.classList.add("is-open");
    if (lenis) lenis.stop();
  }

  function closeProjectModal() {
    if (!pmodal) return;
    pmodal.classList.remove("is-open");
    if (lenis) lenis.start();
  }

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openProjectModal(btn.getAttribute("data-open-project"));
    });
  });

  if (pmClose) pmClose.addEventListener("click", closeProjectModal);
  if (pmodal) {
    pmodal.addEventListener("click", (e) => {
      if (e.target === pmodal) closeProjectModal();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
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
