/* ==========================================================================
   DEVENDRA GUPTA PORTFOLIO — LEANDRO PUCA EDITION ENGINE
   Dot-Matrix Physics Hero + Three.js Depth Reluma Story + GSAP Horizontal Pin
   ========================================================================== */

(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ------------------------------------------------------------------------
  // 1. ACID LIME PRELOADER
  // ------------------------------------------------------------------------
  const preloader = document.getElementById("preloader");
  const preNum = document.getElementById("pre-num");

  function runPreloader() {
    const seen = sessionStorage.getItem("dg_lp_seen");
    if (reduced || seen || !preloader) {
      if (preloader) preloader.style.display = "none";
      return;
    }
    let pct = 0;
    const tick = () => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 14) + 9);
      if (preNum) preNum.textContent = String(pct).padStart(2, "0");
      if (pct < 100) {
        setTimeout(tick, 34);
      } else {
        sessionStorage.setItem("dg_lp_seen", "1");
        setTimeout(() => {
          preloader.classList.add("is-done");
          setTimeout(() => { preloader.style.display = "none"; }, 900);
        }, 120);
      }
    };
    tick();
  }

  // ------------------------------------------------------------------------
  // 2. INTERACTIVE DOT-MATRIX HERO TYPOGRAPHY (#dots)
  // ------------------------------------------------------------------------
  function initDotMatrix() {
    const canvas = document.getElementById("dots");
    const hero = document.querySelector(".hero");
    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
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
      const padLeft = Math.max(20, Math.min(48, width * 0.0334));
      const fontSize = isMobile
        ? Math.max(60, Math.min(82, width * 0.19))
        : Math.max(115, Math.min(240, width * 0.145));

      octx.fillStyle = "#fff";
      octx.textBaseline = "top";
      octx.font = `900 ${fontSize}px "Big Shoulders Display", Impact, sans-serif`;

      const lineH = fontSize * 0.84;
      const startY = isMobile
        ? Math.max(242, height - lineH * 2 - 22)
        : Math.max(96, height * 0.16);

      octx.fillText("DEVENDRA", padLeft, startY);
      octx.fillText("GUPTA", padLeft, startY + lineH);

      const imgData = octx.getImageData(0, 0, width, height).data;
      const step = isMobile ? 5 : Math.max(5, Math.min(7, Math.round(width / 230)));
      const next = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = imgData[(y * width + x) * 4 + 3];
          if (alpha > 110) {
            next.push({
              hx: x,
              hy: y,
              x: reduced ? x : x + (Math.random() - 0.5) * 18,
              y: reduced ? y : y + (Math.random() - 0.5) * 18,
              vx: 0,
              vy: 0,
              r: Math.max(1.25, step * 0.31)
            });
          }
        }
      }
      particles = next;
    }

    function renderDots() {
      ctx.clearRect(0, 0, width, height);
      const radius = 128;
      const rSq = radius * radius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let acidMix = 0;

        if (!reduced && pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < rSq && dSq > 0.01) {
            const dist = Math.sqrt(dSq);
            const force = ((radius - dist) / radius) * 5.8;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
            acidMix = Math.min(1, (radius - dist) / radius);
          }
        }

        const disp = Math.hypot(p.x - p.hx, p.y - p.hy);
        if (disp > 2) acidMix = Math.max(acidMix, Math.min(1, disp / 32));

        if (!reduced) {
          p.vx += (p.hx - p.x) * 0.095;
          p.vy += (p.hy - p.y) * 0.095;
          p.vx *= 0.80;
          p.vy *= 0.80;
          p.x += p.vx;
          p.y += p.vy;
        }

        if (acidMix > 0.25) {
          ctx.fillStyle = `rgba(212, 255, 63, ${0.72 + acidMix * 0.28})`;
        } else {
          ctx.fillStyle = "rgba(236, 234, 228, 0.94)";
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + acidMix * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) requestAnimationFrame(renderDots);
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
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(boot);
    } else {
      boot();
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

    window.addEventListener("scroll", () => {
      if (tx >= 0 && ty >= 0) updateCursorState(document.elementFromPoint(tx, ty));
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
    mobDrawer.classList.remove("is-open");
    if (mobOpen) mobOpen.setAttribute("aria-expanded", "false");
    setTimeout(() => {
      if (!mobDrawer.classList.contains("is-open")) mobDrawer.setAttribute("hidden", "");
    }, 550);
  }

  if (mobOpen && mobDrawer) {
    mobOpen.addEventListener("click", () => {
      mobDrawer.removeAttribute("hidden");
      requestAnimationFrame(() => mobDrawer.classList.add("is-open"));
      mobOpen.setAttribute("aria-expanded", "true");
    });
  }
  if (mobClose) mobClose.addEventListener("click", closeMobileDrawer);

  // ------------------------------------------------------------------------
  // 5. SECTION 02 THREE.JS 3D DEPTH PORTRAIT STORY
  // ------------------------------------------------------------------------
  function initAboutReluma(gsap, ScrollTrigger) {
    const canvas = document.getElementById("reluma-canvas");
    const stage = document.getElementById("about-stage");
    const scanBeam = document.getElementById("scan-beam");
    const hudTop = document.getElementById("hud-top");
    const hudBot = document.getElementById("hud-bot");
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
        title: "01 / AUDIT",
        desc: "Embed directly with engineering and electrical teams to surface hours lost in clash reports, conduit spacing checks, and spreadsheet tracking.",
        foot: "REVIT QA · ELEMENT IDS · SHARED COORDINATES"
      },
      {
        title: "02 / ARCHITECT",
        desc: "Write deterministic C#, WPF, Python, and Node.js engines with spatial AABB pruning, PairKey tracking, and native Family API geometry.",
        foot: "C# · PYTHON · NODE.JS DXF · WPF PANELS"
      },
      {
        title: "03 / AUTOMATE",
        desc: "Wire Groq LLaMA-3 & Vision, ChromaDB RAG, Three.js GPU instancing, and n8n pipelines into instant one-click deliverables.",
        foot: "GROQ VISION · THREE.JS 1,000+ · N8N WORKFLOWS"
      }
    ];

    // Setup Three.js WebGL stage if available
    let threeReady = false;
    let renderer, scene, camera, group;
    let mainMat, depthMat, wireMat;
    let mainMesh, depthMesh, wireMesh;
    let lightX = 0.25, lightY = 0.18;

    if (canvas && typeof window.THREE !== "undefined") {
      try {
        const THREE = window.THREE;
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(32, 1, 0.1, 25);
        camera.position.set(0, 0, 4.4);
        group = new THREE.Group();
        scene.add(group);

        const loader = new THREE.TextureLoader();
        const texColor = loader.load("./assets/devendra-lp-portrait.jpg");
        const texDepth = loader.load("./assets/devendra-lp-depth.png");

        const geo = new THREE.PlaneGeometry(2.35, 2.47, 84, 88);

        const vertexShader = `
          uniform sampler2D uDepth;
          uniform float uRelief;
          varying vec2 vUv;
          varying float vDepth;
          void main() {
            vUv = uv;
            float d = texture2D(uDepth, uv).r;
            vDepth = d;
            vec3 pos = position + normal * (d * uRelief);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `;

        mainMat = new THREE.ShaderMaterial({
          uniforms: {
            uMap: { value: texColor },
            uDepth: { value: texDepth },
            uRelief: { value: 0.0 },
            uScan: { value: -0.2 },
            uScanVis: { value: 0.0 },
            uLight: { value: new THREE.Vector3(0.25, 0.18, 0.8) },
            uRelight: { value: 0.25 }
          },
          vertexShader,
          fragmentShader: `
            uniform sampler2D uMap;
            uniform sampler2D uDepth;
            uniform float uScan;
            uniform float uScanVis;
            uniform vec3 uLight;
            uniform float uRelight;
            varying vec2 vUv;
            varying float vDepth;
            void main() {
              vec3 base = texture2D(uMap, vUv).rgb;
              float dx = texture2D(uDepth, vUv + vec2(0.004, 0.0)).r - texture2D(uDepth, vUv - vec2(0.004, 0.0)).r;
              float dy = texture2D(uDepth, vUv + vec2(0.0, 0.004)).r - texture2D(uDepth, vUv - vec2(0.0, 0.004)).r;
              vec3 n = normalize(vec3(-dx * 4.2, -dy * 4.2, 0.35));
              float diff = max(dot(n, normalize(uLight)), 0.0);
              vec3 lit = mix(base, base * (0.48 + diff * 1.15) + vec3(0.06, 0.08, 0.02) * pow(diff, 3.0), uRelight);

              float band = smoothstep(0.024, 0.0, abs((1.0 - vUv.y) - uScan)) * uScanVis;
              vec3 acid = vec3(0.831, 1.0, 0.247);
              vec3 col = mix(lit, mix(lit, acid, 0.82), band);
              float trail = smoothstep(0.22, 0.0, (1.0 - vUv.y) - uScan) * step(uScan, 1.0 - vUv.y) * uScanVis;
              col = mix(col, vec3(vDepth) * 0.92 + acid * 0.14, trail * 0.35);

              gl_FragColor = vec4(col, 1.0);
            }
          `,
          transparent: true
        });

        depthMat = new THREE.ShaderMaterial({
          uniforms: {
            uDepth: { value: texDepth },
            uRelief: { value: 0.0 },
            uAlpha: { value: 0.0 }
          },
          vertexShader,
          fragmentShader: `
            varying float vDepth;
            uniform float uAlpha;
            void main() {
              vec3 c = mix(vec3(0.05), vec3(0.831, 1.0, 0.247) * 0.85, vDepth);
              gl_FragColor = vec4(c, uAlpha * (0.15 + vDepth * 0.85));
            }
          `,
          transparent: true,
          depthWrite: false
        });

        wireMat = new THREE.ShaderMaterial({
          uniforms: {
            uDepth: { value: texDepth },
            uRelief: { value: 0.0 },
            uAlpha: { value: 0.0 }
          },
          vertexShader,
          fragmentShader: `
            varying float vDepth;
            uniform float uAlpha;
            void main() {
              gl_FragColor = vec4(0.831, 1.0, 0.247, uAlpha * (0.18 + vDepth * 0.65));
            }
          `,
          wireframe: true,
          transparent: true,
          depthWrite: false
        });

        mainMesh = new THREE.Mesh(geo, mainMat);
        depthMesh = new THREE.Mesh(geo, depthMat);
        wireMesh = new THREE.Mesh(geo, wireMat);
        group.add(wireMesh);
        group.add(depthMesh);
        group.add(mainMesh);
        threeReady = true;

        function resizeThree() {
          const box = canvas.parentElement.getBoundingClientRect();
          const w = Math.max(240, Math.round(box.width));
          const h = Math.max(260, Math.round(box.height));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);
        }
        window.addEventListener("resize", resizeThree);
        resizeThree();

        if (finePointer && !reduced) {
          stage.addEventListener("pointermove", (e) => {
            const r = stage.getBoundingClientRect();
            lightX = ((e.clientX - r.left) / r.width) * 2 - 1;
            lightY = -(((e.clientY - r.top) / r.height) * 2 - 1);
            if (mainMat) {
              mainMat.uniforms.uLight.value.set(lightX * 0.9, lightY * 0.7, 0.65);
              if (hudLight) {
                hudLight.textContent = `LIGHT ${lightX >= 0 ? "+" : ""}${lightX.toFixed(2)} ${lightY >= 0 ? "+" : ""}${lightY.toFixed(2)} Z 0.65`;
              }
              renderer.render(scene, camera);
            }
          });
        }

        // Keep rendering subtly as textures finish decoding
        setTimeout(resizeThree, 250);
        setTimeout(resizeThree, 800);
      } catch (_err) {
        threeReady = false;
      }
    }

    // Fallback 2D portrait if WebGL fails
    if (!threeReady && canvas) {
      const ctx2d = canvas.getContext("2d");
      const im = new Image();
      im.src = "./assets/devendra-lp-portrait.jpg";
      im.onload = () => {
        const box = canvas.parentElement.getBoundingClientRect();
        canvas.width = box.width;
        canvas.height = box.height;
        ctx2d.drawImage(im, 0, 0, canvas.width, canvas.height);
      };
    }

    function applyStoryProgress(p) {
      // 1. Word-by-word illumination (0.00 -> 0.28)
      const wordProg = Math.min(1, p / 0.28);
      const litCount = Math.floor(wordProg * words.length);
      words.forEach((w, idx) => w.classList.toggle("on", idx <= litCount));

      // 2. Scan HUD & Beam (0.26 -> 0.48)
      const scanT = Math.max(0, Math.min(1, (p - 0.26) / 0.22));
      const inScan = p >= 0.24 && p <= 0.50;
      if (scanBeam) {
        scanBeam.style.opacity = inScan ? "1" : "0";
        scanBeam.style.top = (scanT * 100).toFixed(1) + "%";
      }
      if (hudTop) hudTop.style.opacity = p >= 0.24 && p <= 0.88 ? "1" : "0";
      if (hudBot) hudBot.style.opacity = p >= 0.24 && p <= 0.88 ? "1" : "0";

      // 3. Exploded Layers + Phases (0.48 -> 0.78)
      const expT = p < 0.48 ? 0 : (p < 0.78 ? Math.sin(((p - 0.48) / 0.30) * Math.PI) : 0);
      const inPhase = p >= 0.46 && p < 0.82;
      if (stmt) stmt.style.opacity = inPhase || p >= 0.82 ? "0" : "1";
      if (phaseBox) {
        phaseBox.classList.toggle("is-vis", inPhase);
        if (inPhase) {
          const phIdx = Math.min(2, Math.floor(((p - 0.46) / 0.36) * 3));
          const ph = PHASES[phIdx];
          if (phaseTitle && phaseTitle.textContent !== ph.title) {
            phaseTitle.textContent = ph.title;
            phaseDesc.textContent = ph.desc;
            phaseFoot.textContent = ph.foot;
          }
        }
      }

      if (hudMode) {
        if (p < 0.48) hudMode.textContent = `SCAN ${String(Math.round(scanT * 100)).padStart(3, "0")}% · DEPTH SAMPLED`;
        else if (p < 0.80) hudMode.textContent = "3D WIREFRAME RELIEF // EXPLODED";
        else hudMode.textContent = "RELUMA // NORMAL RELIGHT ACTIVE";
      }
      if (hudLayer) {
        hudLayer.textContent = expT > 0.1 ? "Z-STACK // 3 LAYERS" : "Z-STACK // LOCKED";
      }

      // 4. Stats Finale (0.82 -> 1.00)
      const showStats = p >= 0.82;
      const relumaStage = document.querySelector(".reluma-stage");
      if (relumaStage) relumaStage.classList.toggle("is-centered", showStats);
      if (aboutLeft) aboutLeft.style.opacity = showStats ? "0" : "1";
      stats.forEach((st, i) => {
        st.classList.toggle("is-vis", p >= 0.82 + i * 0.03);
      });

      // Update Three.js Uniforms & Meshes
      if (threeReady && renderer && scene && camera) {
        const reliefAmt = Math.min(0.42, (p > 0.28 ? Math.min(1, (p - 0.28) / 0.25) : 0) * 0.42);
        mainMat.uniforms.uRelief.value = reliefAmt;
        depthMat.uniforms.uRelief.value = reliefAmt;
        wireMat.uniforms.uRelief.value = reliefAmt;

        mainMat.uniforms.uScan.value = scanT;
        mainMat.uniforms.uScanVis.value = inScan ? 1.0 : 0.0;
        mainMat.uniforms.uRelight.value = p > 0.72 ? 0.92 : 0.25;

        wireMat.uniforms.uAlpha.value = Math.max(expT * 0.88, inScan ? scanT * 0.55 : 0);
        depthMat.uniforms.uAlpha.value = expT * 0.85;

        group.rotation.y = expT * -0.44 + (showStats ? Math.sin((p - 0.82) * 10) * 0.08 : 0);
        group.rotation.x = expT * 0.12;
        mainMesh.position.z = expT * 0.52;
        depthMesh.position.z = 0;
        wireMesh.position.z = -expT * 0.52;

        renderer.render(scene, camera);
      }
    }

    if (gsap && ScrollTrigger && window.innerWidth > 900 && !reduced) {
      ScrollTrigger.create({
        trigger: "#about",
        pin: "#about-stage",
        start: "top top",
        end: "+=360%",
        scrub: 0.45,
        onUpdate: (self) => applyStoryProgress(self.progress)
      });
    } else {
      // Static clean fallback for mobile or reduced-motion
      words.forEach((w) => w.classList.add("on"));
      stats.forEach((s) => s.classList.add("is-vis"));
      if (threeReady && mainMat) {
        mainMat.uniforms.uRelief.value = 0.22;
        mainMat.uniforms.uRelight.value = 0.6;
        renderer.render(scene, camera);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 6. LENIS + GSAP + HORIZONTAL WORK TRACK + NATIVE DIALOG MODAL
  // ------------------------------------------------------------------------
  let lenis = null;

  function initScrollAndUI() {
    const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
    const gsap = hasGSAP ? window.gsap : null;
    const ScrollTrigger = hasGSAP ? window.ScrollTrigger : null;
    if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

    if (typeof window.Lenis !== "undefined" && !reduced) {
      lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });
      if (hasGSAP) {
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((time) => { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })();
      }
    }

    // Navbar scroll hide/show
    let lastScroll = window.scrollY;
    function onScrollCheck() {
      const y = window.scrollY;
      if (navbar) {
        if (y > 90 && y - lastScroll > 4) navbar.classList.add("nb-hide");
        else if (y < 90 || lastScroll - y > 4) navbar.classList.remove("nb-hide");
      }
      lastScroll = y;
    }
    window.addEventListener("scroll", onScrollCheck, { passive: true });
    if (lenis) lenis.on("scroll", onScrollCheck);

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

    // Pinned Horizontal Track for Selected Work (#work)
    const pinEl = document.getElementById("work-pin");
    const trackEl = document.getElementById("work-track");
    const wkIdxEl = document.getElementById("wk-idx");

    if (hasGSAP && pinEl && trackEl && window.innerWidth > 900 && !reduced) {
      const cards = Array.from(trackEl.querySelectorAll(".card"));
      const getDist = () => Math.max(0, trackEl.scrollWidth - window.innerWidth);

      gsap.to(trackEl, {
        x: () => -getDist(),
        ease: "none",
        scrollTrigger: {
          trigger: "#work",
          start: "top top",
          end: () => "+=" + Math.max(900, getDist()),
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!wkIdxEl || cards.length === 0) return;
            const idx = Math.min(cards.length, Math.max(1, Math.round(self.progress * (cards.length - 1)) + 1));
            wkIdxEl.textContent = String(idx).padStart(2, "0");
          }
        }
      });
    }

    // Init Section 02 3D Story
    initAboutReluma(gsap, ScrollTrigger);

    // Reveal animations (.rv)
    if (hasGSAP && !reduced) {
      ScrollTrigger.batch(".rv", {
        start: "top 88%",
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "expo.out", stagger: 0.08, overwrite: "auto" }),
        onEnterBack: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.65, ease: "expo.out", overwrite: "auto" })
      });
    }

    // Section 06 Production Benchmarks Switcher
    const BENCHMARKS = [
      {
        body: "At BMSI, deployed a company-wide Project Tracker, daily native C# Electrical Automation Suite, and BIM Spool Generator—replacing fragmented spreadsheets and manual shop drafting across engineering teams.",
        auth: "BMSI Engineering Deployment · Gurugram",
        role: "Part-Time BIM Automation Consultant · 2026 – Present"
      },
      {
        body: "For Jumeirah Island, Dubai, engineered a real-time Digital Twin with GPU-instanced crowd rendering (1,000+ workers, Mode: INSTANCED), green/red PPE helmet & vest detection, Shoring/Site/Master phase views, and Groq AI reporting.",
        auth: "Codeus IT Solution · Jumeirah Island, Dubai",
        role: "Part-Time BIM Developer · 2026 – Present"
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

    // Marquee Pause Control
    const brandsWrap = document.getElementById("brands");
    const mPauseBtn = document.getElementById("mpause");
    if (brandsWrap && mPauseBtn) {
      mPauseBtn.addEventListener("click", () => {
        const paused = brandsWrap.classList.toggle("is-paused");
        mPauseBtn.setAttribute("aria-pressed", String(paused));
        mPauseBtn.textContent = paused ? "▶ Play strip" : "|| Pause strip";
      });
    }

    // Magnetic Circular Button (#mag)
    const mag = document.getElementById("mag");
    if (mag && finePointer && !reduced) {
      mag.addEventListener("pointermove", (e) => {
        const r = mag.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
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
      role: "BIM Automation Consultant (Part-Time)",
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
      role: "BIM Developer (Part-Time)",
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
    initDotMatrix();
    initScrollAndUI();
  });
})();
