/* =========================================================
   UILAUNCH | main.js
   GSAP 3 (ScrollTrigger, SplitText, DrawSVG, MotionPath,
   CustomEase, Draggable, Inertia) + Lenis smooth scroll
   ========================================================= */
(() => {
  "use strict";

  /* ---------- helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  // ScrollTrigger's pin-spacer copies the pin's z-index (raised to 210 while loading), so reset it when loading ends
  const unstack = () => { const p = $(".hero__pin"), sp = p && p.parentElement; if (sp && sp.classList.contains("pin-spacer")) sp.style.zIndex = ""; };
  const killLoader = () => { const l = $(".loader"); if (l) l.remove(); body.classList.remove("is-loading"); unstack(); };
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) { killLoader(); return; }

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase, Draggable, InertiaPlugin);
  // one family of curves, mirrored by --ease / --ease-io / --ease-soft in style.css
  CustomEase.create("uiOut", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("uiIO", "M0,0 C0.76,0 0.24,1 1,1");
  CustomEase.create("uiSoft", "M0,0 C0.33,1 0.68,1 1,1");
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* =========================================================
     SMOOTH SCROLL + SCROLL LOCK
     ========================================================= */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  let locks = 0;
  const lock = () => { locks++; if (lenis) lenis.stop(); else body.style.overflow = "hidden"; };
  const unlock = () => { locks = Math.max(0, locks - 1); if (locks) return; if (lenis) lenis.start(); else body.style.overflow = ""; };
  const velocity = () => (lenis ? lenis.velocity || 0 : 0);
  const direction = () => (lenis ? lenis.direction || 1 : 1);

  const scrollToTarget = (target, opts = {}) => {
    if (lenis) { lenis.scrollTo(target, { duration: 1.6, force: true, ...opts }); return; }
    if (typeof target === "number") window.scrollTo({ top: target, behavior: reduce ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  /* =========================================================
     SMALL UI BITS
     ========================================================= */
  // letter roll on hover
  $$("[data-roll]").forEach((el) => {
    const text = el.textContent.trim();
    const chars = [...text].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("");
    el.innerHTML = `<span class="sr-only">${esc(text)}</span><span class="roll" aria-hidden="true"><span class="roll__a">${chars}</span><span class="roll__b">${chars}</span></span>`;
  });

  // local time in Algeria
  const clockEl = $(".js-clock");
  if (clockEl) {
    let fmt;
    try { fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Algiers" }); }
    catch (e) { fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }); }
    const tick = () => { clockEl.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 15000);
  }

  // tag rotations come from the --r custom property (GSAP owns transforms)
  $$(".tag, .rtile").forEach((t) => gsap.set(t, { rotation: parseFloat(getComputedStyle(t).getPropertyValue("--r")) || 0 }));
  gsap.set(".hero__tags > *", { xPercent: -50, yPercent: -50 });

  /* =========================================================
     NAV, MENU, ANCHORS
     ========================================================= */
  const nav = $(".nav");
  const burger = $(".burger");
  const mmenu = $(".mmenu");

  function openMenu() {
    if (html.classList.contains("is-menu")) return;
    html.classList.add("is-menu");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Close menu");
    mmenu.setAttribute("aria-hidden", "false");
    mmenu.inert = false;
    lock();
    gsap.fromTo(".mmenu__list li", { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .9, ease: "uiOut", stagger: .06, delay: .25 });
  }
  function closeMenu() {
    if (!html.classList.contains("is-menu")) return;
    html.classList.remove("is-menu");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    mmenu.setAttribute("aria-hidden", "true");
    mmenu.inert = true;
    unlock();
  }
  if (mmenu) mmenu.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const links = $$("a", mmenu);
    if (e.shiftKey && document.activeElement === links[0]) { e.preventDefault(); burger.focus(); }
    else if (!e.shiftKey && document.activeElement === links[links.length - 1]) { e.preventDefault(); burger.focus(); }
  });
  if (burger) burger.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && html.classList.contains("is-menu")) {
      e.preventDefault(); const links = $$("a", mmenu); links[e.shiftKey ? links.length - 1 : 0].focus();
    }
  });
  if (burger) burger.addEventListener("click", () => (html.classList.contains("is-menu") ? closeMenu() : openMenu()));

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    e.preventDefault();
    if (id === "#") return;
    closeMenu();
    if (a.classList.contains("hero__scroll") && heroST) { scrollToTarget(heroST.end - 2, { duration: 2.6 }); return; }
    const target = id === "#top" ? 0 : $(id);
    if (target !== null) scrollToTarget(target);
  });

  function navThemes() {
    $$("[data-nav]").forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: "top 44px",
        end: "bottom 44px",
        onToggle: (self) => { if (self.isActive) nav.classList.toggle("is-light", sec.dataset.nav === "light"); },
      });
    });
    // hide on scroll down (after the hero), reveal on scroll up
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        const y = self.scroll();
        const limit = heroST ? heroST.end + window.innerHeight * .5 : window.innerHeight;
        if (y > limit && self.direction === 1) nav.classList.add("is-hidden");
        else if (self.direction === -1 || y <= limit) nav.classList.remove("is-hidden");
      },
    });
  }

  /* =========================================================
     HERO: laptop scene, projective screen, zoom
     ========================================================= */
  const heroPin = $(".hero__pin");
  const zoomEl = $(".js-zoom");
  const scene = $(".js-scene");
  const screen = $(".js-screen");
  const heroContent = $(".hero__content");
  const heroTitle = $(".js-hero-title");
  const spot = $(".js-spot");
  const hit = $(".js-hit");
  // normalised screen corners measured on hero-desk.jpg (unchanged photograph)
  const SQ = { tl: [0.2925, 0.2831], tr: [0.6679, 0.2831], bl: [0.2904, 0.6350], br: [0.6729, 0.6350] };
  const FRONT = 0.80; // laptop front edge (image y)
  const SW = 1440;    // screen element is laid out at 1440×900 and projected onto the photo
  const L = { vw: 1, vh: 1, sx: 0, sy: 0, sw: 1, sh: 1, sl: 0, st: 0, front: 0 };
  let heroST = null;
  let zoomP = 0;

  // matrix3d mapping a w×h rectangle onto an arbitrary quad (TL, TR, BL, BR)
  function homography(w, h, p0, p1, p2, p3) {
    const [x0, y0] = p0, [x1, y1] = p1, [x2, y2] = p2, [x3, y3] = p3;
    const dx1 = x1 - x3, dx2 = x2 - x3, dx3 = x0 - x1 + x3 - x2;
    const dy1 = y1 - y3, dy2 = y2 - y3, dy3 = y0 - y1 + y3 - y2;
    let a, b, c, d, e, f, g, k;
    if (Math.abs(dx3) < 1e-9 && Math.abs(dy3) < 1e-9) {
      a = x1 - x0; b = x2 - x0; c = x0; d = y1 - y0; e = y2 - y0; f = y0; g = 0; k = 0;
    } else {
      const den = dx1 * dy2 - dx2 * dy1;
      g = (dx3 * dy2 - dx2 * dy3) / den;
      k = (dx1 * dy3 - dx3 * dy1) / den;
      a = x1 - x0 + g * x1; b = x2 - x0 + k * x2; c = x0;
      d = y1 - y0 + g * y1; e = y2 - y0 + k * y2; f = y0;
    }
    a /= w; d /= w; g /= w; b /= h; e /= h; k /= h;
    return `matrix3d(${a},${d},0,${g},${b},${e},0,${k},0,0,1,0,${c},${f},0,1)`;
  }

  /* Framing: the whole machine (lid to front edge) sits under the headline on
     landscape screens; on portrait screens it is shown complete and centred,
     with the project dock directly beneath it. Only the crop changes. */
  function layoutHero() {
    if (!heroPin || !scene) return;
    const vw = heroPin.clientWidth;
    const vh = heroPin.clientHeight;
    const portrait = vw / vh < 0.9;
    const qW = SQ.tr[0] - SQ.tl[0];
    const k = (FRONT - SQ.tl[1]) / 1.5 / qW; // screen top → front edge, per px of screen width
    const navH = nav ? nav.offsetHeight : 70;
    const titleH = heroTitle ? heroTitle.offsetHeight : vh * .25;
    const gap = clamp(vh * .026, 14, 30);
    const minTop = navH + titleH + gap + (portrait ? 30 : 10);
    let s = portrait ? vw * (vw < 560 ? .72 : .6) : Math.min(vw * .42, (vh * .955 - minTop) / k);
    let W = Math.max(s / qW, vw + 24, portrait ? 0 : vw * 1.04);
    s = qW * W;
    const H = W / 1.5;
    const yTop = Math.max(minTop, (portrait ? vh * .69 : vh * .955) - k * s);
    const cxN = (SQ.tl[0] + SQ.tr[0] + SQ.bl[0] + SQ.br[0]) / 4;
    const cyN = (SQ.tl[1] + SQ.bl[1]) / 2;
    const left = clamp(vw / 2 - cxN * W, vw - W + 12, -12);
    const top = yTop - SQ.tl[1] * H;
    scene.style.width = W + "px";
    scene.style.height = H + "px";
    scene.style.left = left + "px";
    scene.style.top = top + "px";
    const P = (key) => [SQ[key][0] * W, SQ[key][1] * H];
    screen.style.transform = homography(SW, 900, P("tl"), P("tr"), P("bl"), P("br"));
    L.vw = vw; L.vh = vh;
    L.sx = left + cxN * W; L.sy = top + cyN * H;
    L.sw = qW * W; L.sh = (SQ.bl[1] - SQ.tl[1]) * H;
    L.sl = left + Math.min(SQ.tl[0], SQ.bl[0]) * W;
    L.st = top + SQ.tl[1] * H;
    L.bw = (Math.max(SQ.tr[0], SQ.br[0]) - Math.min(SQ.tl[0], SQ.bl[0])) * W;
    L.front = top + FRONT * H;
    heroPin.style.setProperty("--st", L.st + "px");
    // keep the dock between the laptop and the intro copy, whatever the screen height
    const foot = $(".hero__foot", heroPin);
    const footTop = foot && foot.offsetHeight ? foot.offsetTop : vh - 150;
    heroPin.style.setProperty("--lb", Math.min(L.front, footTop - 66) + "px");
    if (hit) {
      const wide = !fine; // on touch the whole width of the screen band is swipeable
      hit.style.setProperty("--hx", (wide ? 0 : L.sl) + "px");
      hit.style.setProperty("--hw", (wide ? vw : L.bw) + "px");
      hit.style.setProperty("--hy", L.st + "px");
      hit.style.setProperty("--hh", L.sh + "px");
    }
    gsap.set(zoomEl, { transformOrigin: `${L.sx}px ${L.sy}px` });
    gsap.set(scene, { transformOrigin: `${L.sx - left}px ${L.sy - top}px` });
  }

  /* ---- project reel on the laptop screen: swipe, dock, keyboard, trackpad ---- */
  const reel = (() => {
    const dataEl = $("#reel-data");
    const slides = screen ? $$(".reel__slide", screen) : [];
    const n = slides.length;
    const api = { start() {}, hold() {}, setInView() {}, step() {} };
    if (!n || !dataEl) return api;
    const data = JSON.parse(dataEl.textContent);
    const vids = slides.map((sl) => $("video", sl));
    const boot = $(".js-boot");
    const ui = $(".js-reel-ui");
    const segs = $$(".reel-ui__seg", ui);
    const nameEl = $(".js-reel-name", ui), idxEl = $(".js-reel-idx", ui), link = $(".js-reel-link", ui), live = $(".js-reel-live", ui);
    const toggle = $(".js-reel-toggle", ui);
    let cur = 0, started = false, held = false, inView = true, booted = true, busy = false;
    let userPaused = reduce; // reduced motion: posters only until the visitor presses play

    const ensureSrc = (i) => {
      const v = vids[i];
      if (!v) return;
      if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; }
      if (!v.getAttribute("src") && v.dataset.src) { v.preload = "auto"; v.src = v.dataset.src; }
    };
    const canPlay = () => started && !held && inView && !userPaused && !booted && !document.hidden;
    function sync() {
      vids.forEach((v, i) => {
        if (i === cur && canPlay()) { ensureSrc(i); const p = v.play(); if (p) p.catch(() => {}); }
        else if (!v.paused) v.pause();
      });
    }
    function setUI() {
      const d = data[cur];
      slides.forEach((sl, i) => sl.setAttribute("aria-hidden", String(i !== cur)));
      segs.forEach((sg, i) => {
        sg.classList.toggle("is-active", i === cur);
        sg.classList.toggle("is-done", i < cur);
        sg.setAttribute("aria-current", i === cur ? "true" : "false");
        if (i !== cur) sg.style.setProperty("--p", 0);
      });
      idxEl.textContent = String(cur + 1).padStart(2, "0");
      link.href = d.url;
      link.setAttribute("aria-label", `${d.name}, ${d.cat}. Visit the live site (opens in a new tab)`);
      if (!reduce) gsap.fromTo(nameEl, { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .6, ease: "uiOut" });
      nameEl.textContent = d.name;
      live.textContent = started ? `Now showing ${d.name}, ${cur + 1} of ${n}` : "";
      if (scene) scene.style.setProperty("--glow", slides[cur].dataset.glow || "#C3CBA9");
    }
    function settle(prev) {
      prev.classList.remove("is-active", "is-peek");
      gsap.set(prev, { x: 0, zIndex: 0 });
      const v = vids[slides.indexOf(prev)];
      if (v && v.readyState) { v.pause(); try { v.currentTime = 0; } catch (e) {} }
      busy = false;
    }
    // dir: 1 = next comes in from the right. "dragged" continues from the current drag positions.
    function go(i, dir, dragged) {
      i = (i + n) % n;
      if (i === cur || busy) return;
      dir = dir || (i > cur ? 1 : -1);
      const prev = slides[cur], next = slides[i];
      busy = true;
      ensureSrc(i);
      if (vids[i].readyState) { try { vids[i].currentTime = 0; } catch (e) {} }
      next.classList.add("is-peek");
      gsap.killTweensOf([prev, next]);
      gsap.set(next, { zIndex: 2 }); gsap.set(prev, { zIndex: 1 });
      cur = i;
      setUI();
      sync();
      if (reduce) {
        gsap.set([prev, next], { x: 0 });
        gsap.fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, onComplete: () => { next.classList.add("is-active"); next.classList.remove("is-peek"); settle(prev); } });
        return;
      }
      if (!dragged) gsap.set(next, { x: dir * SW });
      const dur = dragged ? .8 : 1;
      const ease = dragged ? "uiOut" : "uiIO";
      gsap.to(next, { x: 0, duration: dur, ease, onComplete: () => { next.classList.add("is-active"); next.classList.remove("is-peek"); settle(prev); } });
      gsap.to(prev, { x: -dir * SW * .32, duration: dur, ease });
    }
    const step = (d) => go(cur + d, d);
    function bootTo(on, instant) {
      if (!boot || on === booted) return;
      booted = on;
      gsap.killTweensOf(boot);
      if (on) gsap.fromTo(boot, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: instant || reduce ? 0 : .75, ease: "uiIO" });
      else gsap.fromTo(boot, { clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(100% 0% 0% 0%)", duration: instant || reduce ? 0 : .95, ease: "uiIO" });
      sync();
    }
    function setPaused(p) {
      userPaused = p;
      toggle.setAttribute("aria-pressed", String(p));
      toggle.setAttribute("aria-label", p ? "Play videos" : "Pause videos");
      sync();
    }

    // first slide is visible underneath the boot screen
    slides[0].classList.add("is-active");
    setUI();
    if (reduce) setPaused(true);

    vids.forEach((v, i) => v.addEventListener("ended", () => { if (i === cur && canPlay()) step(1); }));
    // progress bars (only while something can play)
    gsap.ticker.add(() => {
      if (!started || booted) return;
      const v = vids[cur];
      if (v.duration) segs[cur].style.setProperty("--p", (v.currentTime / v.duration).toFixed(4));
    });
    document.addEventListener("visibilitychange", sync);

    // dock
    $(".js-reel-prev", ui).addEventListener("click", () => step(-1));
    $(".js-reel-next", ui).addEventListener("click", () => step(1));
    segs.forEach((sg, i) => sg.addEventListener("click", () => go(i)));
    toggle.addEventListener("click", () => setPaused(!userPaused));
    ui.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    // arrow keys anywhere while the hero is on screen and nothing else wants them
    document.addEventListener("keydown", (e) => {
      if (!started || zoomP > .02 || e.altKey || e.metaKey || e.ctrlKey || ui.contains(e.target)) return;
      if (e.target.closest("input, textarea, [contenteditable], .js-deck, .contact, .mmenu")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });

    // drag / swipe on the laptop screen
    let drag = null;
    const f = () => SW / L.sw; // screen px per css px
    if (hit) {
      (fine ? hit : heroPin).addEventListener("pointerdown", (e) => {
        if (!started || busy || zoomP > .02 || e.button > 0) return;
        if (!fine && (e.target.closest("a, button, .js-drag, .reel-ui") || !e.target.closest(".js-hit, .hero__content, .hero__scene, .hero__shade"))) return;
        if (e.pointerType === "mouse") e.preventDefault();
        drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), axis: null, dx: 0, peek: null };
      });
      window.addEventListener("pointermove", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (!drag.axis) {
          if (Math.hypot(dx, dy) < 8) return;
          drag.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
          if (drag.axis === "y") { drag = null; return; }
          hit.classList.add("is-dragging");
        }
        drag.dx = dx;
        const X = dx * f();
        const dir = X < 0 ? 1 : -1;
        const ni = (cur + dir + n) % n;
        if (drag.peek !== ni) {
          if (drag.peek !== null) { slides[drag.peek].classList.remove("is-peek"); gsap.set(slides[drag.peek], { x: 0 }); }
          ensureSrc(ni);
          slides[ni].classList.add("is-peek");
          gsap.set(slides[ni], { zIndex: 2 }); gsap.set(slides[cur], { zIndex: 1 });
          drag.peek = ni;
        }
        gsap.set(slides[ni], { x: dir * SW + X });
        gsap.set(slides[cur], { x: X * .32 });
      });
      const end = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        hit.classList.remove("is-dragging");
        if (d.axis !== "x") return;
        const v = d.dx / Math.max(performance.now() - d.t0, 1);
        const dir = d.dx < 0 ? 1 : -1;
        if (Math.abs(d.dx) > L.sw * .14 || Math.abs(v) > .45) go(cur + dir, dir, true);
        else if (d.peek !== null) {
          const pk = slides[d.peek];
          gsap.to(slides[cur], { x: 0, duration: .7, ease: "uiOut" });
          gsap.to(pk, { x: dir * SW, duration: .7, ease: "uiOut", onComplete: () => { pk.classList.remove("is-peek"); gsap.set(pk, { x: 0 }); } });
        }
      };
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    }
    // two-finger horizontal swipe on a trackpad: one step per gesture
    let lastWheel = 0, armed = true;
    heroPin.addEventListener("wheel", (e) => {
      const now = performance.now();
      if (now - lastWheel > 260) armed = true;
      lastWheel = now;
      if (!armed || !started || zoomP > .02) return;
      if (Math.abs(e.deltaX) > 18 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4) { armed = false; step(e.deltaX > 0 ? 1 : -1); }
    }, { passive: true });

    api.start = () => {
      if (started) return;
      started = true;
      setUI();
      bootTo(false);
      // warm up the next videos quietly once the first one is running
      setTimeout(() => { for (let i = 1; i < n; i++) ensureSrc(i); }, 2500);
    };
    api.preload = () => ensureSrc(0);
    api.hold = (on) => { if (on === held) return; held = on; if (started) bootTo(on); };
    api.setInView = (v) => { inView = v; sync(); };
    api.step = step;
    return api;
  })();

  /* ---- pinned zoom into the laptop ---- */
  function heroZoom() {
    if (!heroPin) return;
    const stmt = $(".js-statement");
    const words = SplitText.create(".js-statement-text", { type: "words", mask: "words", wordsClass: "sw" }).words;
    if (reduce) return;
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "+=200%",
        pin: heroPin,
        scrub: .6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          zoomP = self.progress;
          reel.hold(self.progress > 0.015);
          if (self.progress > 0.02) resetParallax();
        },
      },
    });
    tl.to(heroContent, { yPercent: -40, autoAlpha: 0, duration: .26, ease: "power1.in" }, 0)
      .to(".hero__foot", { y: 60, autoAlpha: 0, duration: .2, ease: "power1.in" }, 0)
      .to(".reel-ui", { y: 50, autoAlpha: 0, duration: .18, ease: "power1.in" }, 0)
      .to(".hero__loops", { autoAlpha: 0, scale: 1.3, transformOrigin: "50% 50%", duration: .3, ease: "power1.in" }, 0)
      .to(".hero__shade", { autoAlpha: 0, duration: .45 }, .04)
      .to(spot, { autoAlpha: 0, duration: .3 }, 0)
      .to(zoomEl, {
        x: () => L.vw / 2 - L.sx,
        y: () => L.vh / 2 - L.sy,
        scale: () => Math.max(L.vw / L.sw, L.vh / L.sh) * 1.06,
        duration: 1,
        ease: "power2.inOut",
      }, 0)
      .to(".slide--boot .boot", { autoAlpha: 0, scale: .9, duration: .14, ease: "power1.in" }, .78)
      .fromTo(stmt, { autoAlpha: 0 }, { autoAlpha: 1, duration: .06 }, .84)
      .fromTo(".statement__eyebrow", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .14, ease: "power2.out" }, .84)
      .fromTo(words, { yPercent: 118 }, { yPercent: 0, duration: .16, stagger: .012, ease: "power3.out" }, .86)
      .to({}, { duration: .32 });
    heroST = tl.scrollTrigger;
    ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (s) => { reel.setInView(s.isActive); tilesInView(s.isActive); } });
  }

  /* ---- mouse parallax + light spot ---- */
  let sxTo, syTo, cxTo, cyTo, parallaxOn = false;
  function heroParallax() {
    if (!fine || reduce || !heroPin) return;
    sxTo = gsap.quickTo(scene, "x", { duration: 1.4, ease: "power3.out" });
    syTo = gsap.quickTo(scene, "y", { duration: 1.4, ease: "power3.out" });
    cxTo = gsap.quickTo(heroContent, "x", { duration: 1.2, ease: "power3.out" });
    cyTo = gsap.quickTo(heroContent, "y", { duration: 1.2, ease: "power3.out" });
    const spX = gsap.quickTo(spot, "x", { duration: .9, ease: "power3.out" });
    const spY = gsap.quickTo(spot, "y", { duration: .9, ease: "power3.out" });
    heroPin.addEventListener("pointerleave", () => spot.classList.remove("is-on"));
    heroPin.addEventListener("pointermove", (e) => {
      if (zoomP > 0.02) return;
      parallaxOn = true;
      const nx = e.clientX / window.innerWidth - .5;
      const ny = e.clientY / window.innerHeight - .5;
      sxTo(-nx * 18); syTo(-ny * 10);
      cxTo(nx * 16); cyTo(ny * 8);
      spX(e.clientX); spY(e.clientY);
      spot.classList.add("is-on");
    });
  }
  function resetParallax() {
    if (!parallaxOn) return;
    parallaxOn = false;
    sxTo(0); syTo(0); cxTo(0); cyTo(0);
  }

  /* ---- draggable stickers ---- */
  function draggables() {
    if (!fine || reduce) return;
    const make = (els, bounds) => els.length && Draggable.create(els, {
      type: "x,y",
      bounds,
      inertia: true,
      edgeResistance: .7,
      onPress() { gsap.to(this.target, { scale: 1.1, duration: .3, ease: "power2.out" }); this.target.style.zIndex = 5; },
      onRelease() { gsap.to(this.target, { scale: 1, duration: .7, ease: "back.out(3)" }); },
    });
    make($$(".hero__tags .js-drag"), heroPin);
    make($$(".js-pop2"), ".works");
  }

  /* ---- ribbon tiles: text runs through each band (compositor-only WAAPI) ---- */
  const tileAnims = [];
  function tiles() {
    if (reduce) return;
    $$(".rtile").forEach((t, i) => {
      const track = $(".rtile__track", t);
      if (!track || !track.animate) return;
      const fwd = i % 2 === 0;
      const anim = track.animate(
        [{ transform: `translate3d(${fwd ? 0 : -50}%,0,0)` }, { transform: `translate3d(${fwd ? -50 : 0}%,0,0)` }],
        { duration: 7600 + i * 900, iterations: Infinity });
      tileAnims.push(anim);
      if (fine) {
        t.addEventListener("pointerenter", () => gsap.to(anim, { playbackRate: 3.2, duration: .7, ease: "uiSoft", overwrite: true }));
        t.addEventListener("pointerleave", () => gsap.to(anim, { playbackRate: 1, duration: 1.4, ease: "uiSoft", overwrite: true }));
      }
    });
  }
  function tilesInView(v) { tileAnims.forEach((a) => (v ? a.play() : a.pause())); }

  /* ---- hero intro (after the loader) ---- */
  function heroIntro(fromLoader) {
    const split = SplitText.create(".js-hero-title", { type: "lines,chars", mask: "lines", linesClass: "hl" });
    if (reduce) { reel.start(); return; }
    const d = fromLoader ? .42 : 0; // let the screen open first
    const tl = gsap.timeline({ defaults: { ease: "uiOut" } });
    if (fromLoader) tl.fromTo(scene, { scale: 1.08 }, { scale: 1, duration: 2.1, ease: "uiOut" }, 0);
    else tl.from(scene, { scale: 1.14, autoAlpha: 0, duration: 2.2, ease: "power3.out" }, 0);
    tl.from(split.chars, { yPercent: 115, rotation: 8, duration: 1.2, stagger: .028 }, .2 + d)
      .from(".hero__tags > *", { scale: 0, duration: .9, ease: "back.out(2.2)", stagger: .09 }, .95 + d)
      .from(".js-loop", { drawSVG: "0%", duration: 1.8, ease: "power2.inOut", stagger: .18 }, .35 + d)
      .from(".nav > *", { y: -30, autoAlpha: 0, duration: 1, stagger: .08 }, fromLoader ? 1.05 : .5)
      .from(".hero__foot > *", { y: 30, autoAlpha: 0, duration: 1, stagger: .1 }, .9 + d)
      .fromTo(".reel-ui", { clipPath: "inset(0% 50% 0% 50% round 999px)" }, { clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 1.1, ease: "uiIO" }, 1 + d)
      .from(".reel-ui > *", { autoAlpha: 0, y: 10, duration: .8, stagger: .05 }, 1.3 + d)
      .fromTo(".boot__bar span", { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "power2.inOut", onComplete: () => reel.start() }, .5 + d);
  }

  /* =========================================================
     LOADER
     ========================================================= */
  function runLoader(onReveal) {
    const loader = $(".loader");
    const fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    const imgs = $$(".hero img, .loader img").map((img) => (img.complete ? Promise.resolve() : new Promise((r) => {
      img.addEventListener("load", r, { once: true });
      img.addEventListener("error", r, { once: true });
    })));
    const assets = Promise.all([fontsReady, ...imgs]);
    const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
    reel.preload();

    if (!loader || reduce) {
      killLoader();
      Promise.race([fontsReady, timeout(1500)]).then(() => onReveal(true));
      return assets;
    }
    lock();
    let seen = false;
    try { seen = sessionStorage.getItem("ul-seen") === "1"; } catch (e) {}
    const stack = $(".js-stack", loader);
    let cards = $$(".lcard", loader);
    if (seen) { cards.slice(3).forEach((c) => c.remove()); cards = cards.slice(0, 3); } // repeat visit: shorter
    const countEl = $(".js-count", loader);
    const prog = { v: 0 };
    const setP = () => { countEl.textContent = String(Math.round(prog.v)).padStart(3, "0"); };
    const rest = [-7, 5, -3, 8, -5];
    const place = () => {
      layoutHero();
      stack.style.setProperty("--cw", L.bw + "px");
      stack.style.setProperty("--ch", L.sh + "px");
      stack.style.setProperty("--cx", L.sl + "px");
      stack.style.setProperty("--cy", L.st + "px");
    };

    gsap.from(".loader__bottom > *", { autoAlpha: 0, y: 14, duration: .8, ease: "uiOut", stagger: .08 });
    const toMost = gsap.to(prog, { v: 86, duration: seen ? .9 : 1.7, ease: "power1.out", onUpdate: setP });
    // cards start once type metrics are final so the stack lands exactly on the screen
    Promise.race([fontsReady, timeout(700)]).then(() => {
      place();
      gsap.fromTo(cards,
        { autoAlpha: 1, y: () => window.innerHeight - L.st + 30, rotation: (i) => (i % 2 ? 20 : -18), scale: .86 },
        { y: 0, rotation: (i) => rest[i % rest.length], duration: seen ? .7 : .95, ease: "uiOut", stagger: seen ? .09 : .13 });
    });

    const minTime = seen ? 1100 : 2000;
    Promise.race([Promise.all([assets, timeout(minTime)]), timeout(7000)]).then(() => {
      toMost.kill();
      gsap.to(prog, { v: 100, duration: .4, ease: "power2.inOut", onUpdate: setP, onComplete: exit });
    });

    function exit() {
      place();
      const vw = window.innerWidth, vh = window.innerHeight;
      const r = { x: L.sl, y: L.st, w: L.bw, h: L.sh };
      const mid = r.y + r.h / 2;
      const c = { t: mid, b: vh - mid, l: r.x, rr: vw - r.x - r.w, rad: 4 };
      const apply = () => { heroPin.style.clipPath = `inset(${c.t.toFixed(1)}px ${c.rr.toFixed(1)}px ${c.b.toFixed(1)}px ${c.l.toFixed(1)}px round ${c.rad.toFixed(1)}px)`; };
      gsap.set(scene, { scale: 1.08 });
      apply();
      gsap.timeline({
        onComplete: () => {
          loader.remove();
          body.classList.remove("is-loading");
          unstack();
          heroPin.style.clipPath = "";
          try { sessionStorage.setItem("ul-seen", "1"); } catch (e) {}
        },
      })
        // the top card "switches on": the real laptop screen opens from a line
        .to(c, { t: r.y, b: vh - r.y - r.h, duration: .55, ease: "uiIO", onUpdate: apply })
        .to(".loader__bottom", { autoAlpha: 0, duration: .4 }, "<")
        .add(() => onReveal(false), "+=.05")
        // …then grows into the full hero
        .to(c, { t: 0, b: 0, l: 0, rr: 0, rad: 0, duration: 1.15, ease: "uiIO", onUpdate: apply }, "<")
        .add(unlock, "<+=.6");
    }
    return assets;
  }

  /* =========================================================
     RIBBONS (text running along curved bands)
     ========================================================= */
  function ribbons() {
    const tps = $$(".js-rib");
    if (!tps.length) return;
    const items = tps.map((tp) => {
      const base = tp.textContent;
      tp.textContent = base.repeat(8);
      const len = tp.getComputedTextLength() / 8;
      return { tp, len, speed: parseFloat(tp.dataset.speed) || 1, o: Math.random() * len };
    });
    const render = () => items.forEach((it) => {
      if (!it.len) { it.len = it.tp.getComputedTextLength() / 8; if (!it.len) return; }
      const m = ((it.o % it.len) + it.len) % it.len;
      it.tp.setAttribute("startOffset", (m - it.len).toFixed(2));
    });
    render();
    if (document.fonts) document.fonts.ready.then(render);
    if (reduce) return;
    let visible = false;
    let dir = 1;
    ScrollTrigger.create({ trigger: ".about", start: "top bottom", end: "top -60%", onToggle: (s) => { visible = s.isActive; } });
    gsap.ticker.add((t, dt) => {
      if (!visible) return;
      const v = velocity();
      if (Math.abs(v) > .5) dir = direction();
      const step = (0.9 + Math.min(Math.abs(v), 60) * 0.55) * (dt / 16.67);
      items.forEach((it) => { it.o += step * dir * it.speed; });
      render();
    });
  }

  /* =========================================================
     ABOUT: word-by-word fill, pinned
     ========================================================= */
  function about() {
    const text = $(".js-about-text");
    if (!text) return;
    const split = SplitText.create(text, { type: "words", wordsClass: "aw" });
    const tags = $$(".js-pop");
    if (reduce) return;
    gsap.set(split.words, { color: "rgba(14,15,12,.13)" });
    gsap.set(tags, { scale: 0 });
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".about__pin", start: "top top", end: "+=150%", pin: true, scrub: .6, anticipatePin: 1 },
    });
    tl.to(split.words, { color: "#4A523B", duration: 1, stagger: .5 }, 0)
      .to(split.words, { color: "#0E0F0C", duration: 1, stagger: .5 }, 1.6);
    const D = tl.duration();
    tags.forEach((t, i) => tl.to(t, { scale: 1, duration: D * .07, ease: "back.out(2.6)" }, D * (.28 + i * .24)));
    tl.to({}, { duration: D * .12 });
    gsap.from(".about .eyebrow", { autoAlpha: 0, y: 20, duration: 1, ease: "uiOut", scrollTrigger: { trigger: ".about", start: "top 70%", once: true } });
  }

  /* =========================================================
     SHOWCASE MARQUEE (velocity reactive)
     ========================================================= */
  function marquee() {
    const track = $(".js-marquee");
    if (!track) return;
    const originals = $$(".tile", track);
    originals.forEach((t) => {
      const c = t.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      $$("img", c).forEach((i) => { i.alt = ""; });
      track.appendChild(c);
    });
    const firstClone = track.children[originals.length];
    let period = 0, x = 0, skew = 0, visible = false;
    const measure = () => { period = firstClone.offsetLeft - originals[0].offsetLeft; };
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    const setX = gsap.quickSetter(track, "x", "px");
    const setSkew = gsap.quickSetter(track, "skewX", "deg");
    ScrollTrigger.create({ trigger: ".showcase", start: "top bottom", end: "bottom top", onToggle: (s) => { visible = s.isActive; } });
    if (reduce) return;
    gsap.ticker.add((t, dt) => {
      if (!visible || !period) return;
      const v = velocity();
      const f = dt / 16.67;
      x -= (0.75 + v * 0.45) * f;
      x = ((x % period) - period) % period;
      skew += (clamp(-v * 0.22, -7, 7) - skew) * 0.1 * f;
      setX(x);
      setSkew(skew);
    });
  }

  /* =========================================================
     TITLES + GENERIC REVEALS
     ========================================================= */
  function titles() {
    $$(".js-split-title, .js-more-title").forEach((t) => {
      const s = SplitText.create(t, { type: "lines,chars", mask: "lines", linesClass: "tl" });
      if (reduce) return;
      gsap.from(s.chars, {
        yPercent: 118, rotation: 6, duration: 1.15, ease: "uiOut", stagger: .022,
        scrollTrigger: { trigger: t, start: "top 86%", once: true },
      });
    });
    if (reduce) return;
    $$("main .eyebrow").forEach((el) => {
      if (el.closest(".about")) return;
      gsap.from(el, { autoAlpha: 0, x: -24, duration: 1, ease: "uiOut", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });
  }

  /* =========================================================
     WORKS
     ========================================================= */
  function works() {
    const cards = $$(".js-project");
    if (!reduce) {
      cards.forEach((card, i) => {
        gsap.from(card, {
          yPercent: 12, autoAlpha: 0, rotation: i % 2 ? 2 : -2, duration: 1.3, ease: "uiOut",
          scrollTrigger: { trigger: card, start: "top 92%", once: true },
        });
      });
    }
    // each card plays its own recording: hover/focus on desktop, centred in view on touch.
    // Videos only download when first needed.
    let playing = null;
    cards.forEach((card) => {
      const v = $(".browser__video", card);
      const link = $(".project__link", card);
      if (!v) return;
      v.addEventListener("playing", () => card.classList.add("is-playing"));
      v.addEventListener("pause", () => card.classList.remove("is-playing"));
      const play = () => {
        if (reduce) return;
        if (playing && playing !== v) playing.pause();
        playing = v;
        if (!v.getAttribute("src")) { v.preload = "auto"; v.src = v.dataset.src; }
        const p = v.play(); if (p) p.catch(() => {});
      };
      const stop = () => { v.pause(); };
      if (fine) {
        link.addEventListener("mouseenter", play);
        link.addEventListener("mouseleave", stop);
        link.addEventListener("focus", play);
        link.addEventListener("blur", stop);
      } else {
        ScrollTrigger.create({ trigger: card, start: "top 68%", end: "bottom 32%", onToggle: (s) => (s.isActive ? play() : stop()) });
      }
    });

    // "next launch could be yours" stickers
    const pops = $$(".js-pop2");
    if (pops.length && !reduce) {
      gsap.set(pops, { scale: 0 });
      ScrollTrigger.create({
        trigger: ".works__more", start: "top 72%", once: true,
        onEnter: () => gsap.to(pops, { scale: 1, duration: 1, ease: "back.out(2.4)", stagger: .14, delay: .45 }),
      });
      gsap.from(".works__more .btn", { autoAlpha: 0, yPercent: 60, duration: 1, ease: "uiOut", scrollTrigger: { trigger: ".works__more", start: "top 70%", once: true }, delay: .3 });
    }
  }

  /* =========================================================
     SERVICES: path drawn through stickers while scrolling
     ========================================================= */
  function services() {
    const stage = $(".js-stage");
    if (!stage) return;
    const svg = $(".js-services-svg");
    const path = $(".js-path");
    const ghost = $(".js-path-ghost");
    const comet = $(".js-comet");
    const items = $$(".js-service", stage);
    let total = 1, samples = [], reach = [], marks = [], drawn = 0, active = false;

    function build() {
      const W = stage.clientWidth, H = stage.clientHeight;
      const small = W < 700;
      const edge = Math.max(14, W * .02);
      // keep every title fully on screen while preserving the zig-zag
      items.forEach((it) => {
        it.style.transform = "none";
        const w = it.offsetWidth;
        const center = small ? W / 2 : (parseFloat(it.style.getPropertyValue("--x")) / 100) * W;
        it.style.left = clamp(center - w / 2, edge, Math.max(edge, W - edge - w)) + "px";
      });
      const sr = stage.getBoundingClientRect();
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const pts = items.map((it) => {
        const r = $(".sticker", it).getBoundingClientRect();
        return { x: r.left + r.width / 2 - sr.left, y: r.top + r.height / 2 - sr.top };
      });
      const all = [{ x: W + 60, y: pts[0].y - H * .07 }, ...pts, { x: -60, y: H + 40 }];
      let d = `M${all[0].x.toFixed(1)},${all[0].y.toFixed(1)}`;
      for (let i = 1; i < all.length; i++) {
        const p = all[i - 1], n = all[i];
        const dx = n.x - p.x, dy = n.y - p.y;
        const len = Math.hypot(dx, dy) || 1;
        const vx = dx / len, vy = dy / len;
        const pi = i - 2; // index of p in pts (-1 = start)
        let c1x, c1y, c2x, c2y;
        if (pi >= 0 && pi % 2 === 0 && i < all.length - 1) {
          // a loop-the-loop between two stickers (crossed control points)
          const px = -vy, py = vx;
          const hgt = Math.min(len * .6, small ? 140 : 300) * (pi % 4 === 0 ? 1 : -1);
          c1x = p.x + vx * len * 1.7 + px * hgt; c1y = p.y + vy * len * 1.7 + py * hgt;
          c2x = n.x - vx * len * 1.7 + px * hgt; c2y = n.y - vy * len * 1.7 + py * hgt;
        } else {
          // smooth S swoop
          c1x = p.x; c1y = p.y + dy * .62;
          c2x = n.x; c2y = n.y - dy * .62;
        }
        d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${n.x.toFixed(1)},${n.y.toFixed(1)}`;
      }
      path.setAttribute("d", d);
      ghost.setAttribute("d", d);
      total = path.getTotalLength();
      path.style.strokeDasharray = `${total} ${total + 2}`;
      const N = 700;
      samples = [];
      for (let k = 0; k <= N; k++) {
        const l = (total * k) / N;
        const q = path.getPointAtLength(l);
        samples.push({ l, x: q.x, y: q.y });
      }
      let m = -Infinity;
      reach = samples.map((s) => (m = Math.max(m, s.y)));
      marks = pts.map((pt) => {
        let best = 0, bd = Infinity;
        samples.forEach((s) => { const dd = (s.x - pt.x) ** 2 + (s.y - pt.y) ** 2; if (dd < bd) { bd = dd; best = s.l; } });
        return best;
      });
      if (reduce) { drawn = total; render(); }
    }
    function lengthForY(y) {
      if (!reach.length || y <= reach[0]) return 0;
      if (y >= reach[reach.length - 1]) return total;
      let lo = 0, hi = reach.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (reach[mid] >= y) hi = mid; else lo = mid + 1; }
      return samples[lo].l;
    }
    function pointAt(l) {
      const k = clamp(Math.round((l / total) * (samples.length - 1)), 0, samples.length - 1);
      return samples[k];
    }
    function render() {
      path.style.strokeDashoffset = (total - drawn).toFixed(1);
      const p = pointAt(drawn);
      comet.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      comet.style.opacity = drawn > 4 && drawn < total - 4 ? 1 : 0;
      items.forEach((it, i) => it.classList.toggle("is-in", drawn >= marks[i] - 2));
    }
    build();
    ScrollTrigger.addEventListener("refresh", build);
    if (reduce) return;
    render();
    ScrollTrigger.create({ trigger: stage, start: "top bottom", end: "bottom top", onToggle: (s) => { active = s.isActive; } });
    gsap.ticker.add((t, dt) => {
      if (!active) return;
      const rect = stage.getBoundingClientRect();
      const lineY = window.innerHeight * .64 - rect.top;
      const target = lengthForY(lineY);
      const f = 1 - Math.pow(1 - .09, dt / 16.67);
      const nd = drawn + (target - drawn) * f;
      if (Math.abs(nd - drawn) < .05) return;
      drawn = nd;
      render();
    });
  }

  /* =========================================================
     PROMISES: draggable card deck
     ========================================================= */
  function deck() {
    const deckEl = $(".js-deck");
    if (!deckEl) return;
    const cards = $$(".card", deckEl);
    const n = cards.length;
    const dotsEl = $(".js-deck-dots");
    const rot = [-4, 5, -7, 6, -3];
    let order = cards.map((c, i) => i);
    let busy = false, timer = null, inView = false, entered = false;
    dotsEl.innerHTML = cards.map((c, i) => `<span data-i="${i}"></span>`).join("");
    const dots = $$("span", dotsEl);
    deckEl.setAttribute("tabindex", "0");
    deckEl.setAttribute("role", "group");
    deckEl.setAttribute("aria-label", "UILaunch promises. Press Enter or the right arrow for the next card.");

    function layout(animate) {
      order.forEach((ci, pos) => {
        const c = cards[ci];
        gsap.set(c, { zIndex: n - pos });
        gsap.to(c, {
          x: 0, y: pos * 18, rotation: pos === 0 ? 0 : rot[ci % rot.length], scale: 1 - pos * .055,
          autoAlpha: pos > 3 ? 0 : 1, duration: animate ? .85 : 0, ease: "uiOut", overwrite: "auto",
        });
        c.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
      });
      dots.forEach((d, i) => d.classList.toggle("is-active", i === order[0]));
    }
    function next(dir = 1) {
      if (busy) return;
      busy = true;
      const top = cards[order[0]];
      gsap.to(top, {
        x: dir * deckEl.offsetWidth * 1.25, y: -50, rotation: dir * 24, duration: .5, ease: "power2.in", overwrite: "auto",
        onComplete: () => { order.push(order.shift()); layout(true); busy = false; },
      });
    }
    const stopAuto = () => clearInterval(timer);
    const startAuto = () => {
      stopAuto();
      if (reduce || !entered) return;
      timer = setInterval(() => { if (inView && !document.hidden) next(1); }, 4800);
    };

    // drag / swipe / tap
    let startX = 0, dx = 0, dragging = false, moved = false;
    deckEl.addEventListener("pointerdown", (e) => {
      if (busy) return;
      dragging = true; moved = false; startX = e.clientX; dx = 0;
      deckEl.setPointerCapture(e.pointerId);
      stopAuto();
    });
    deckEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 5) moved = true;
      gsap.set(cards[order[0]], { x: dx, rotation: dx * .06 });
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(dx) > 90) next(Math.sign(dx));
      else if (!moved) next(1);
      else gsap.to(cards[order[0]], { x: 0, rotation: 0, duration: .7, ease: "back.out(2)" });
      startAuto();
    };
    deckEl.addEventListener("pointerup", end);
    deckEl.addEventListener("pointercancel", end);
    deckEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") { e.preventDefault(); next(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); next(-1); }
    });
    if (fine) { deckEl.addEventListener("mouseenter", stopAuto); deckEl.addEventListener("mouseleave", startAuto); }
    dots.forEach((d) => d.addEventListener("click", () => {
      const target = +d.dataset.i;
      if (busy || order[0] === target) return;
      while (order[0] !== target) order.push(order.shift());
      layout(true);
      startAuto();
    }));

    layout(false);
    ScrollTrigger.create({ trigger: deckEl, start: "top bottom", end: "bottom top", onToggle: (s) => { inView = s.isActive; } });
    const dtags = $$(".deck-tag");
    if (dtags.length && !reduce) {
      gsap.from(dtags, { scale: 0, duration: 1, ease: "back.out(2.4)", stagger: .15, scrollTrigger: { trigger: ".deck-panel", start: "top 60%", once: true } });
      dtags.forEach((t, i) => gsap.to(t, { y: i ? 10 : -10, duration: 2.4 + i * .5, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      gsap.from(".deck-panel__mark", { scale: .7, rotation: -12, autoAlpha: 0, duration: 1.8, ease: "uiOut", scrollTrigger: { trigger: ".deck-panel", start: "top 70%", once: true } });
    }
    if (reduce) { entered = true; return; }
    gsap.from(cards, {
      y: () => window.innerHeight * .6, rotation: (i) => (i % 2 ? 18 : -18), autoAlpha: 0, duration: 1.3, ease: "uiOut", stagger: { each: .1, from: "end" },
      scrollTrigger: { trigger: ".deck-panel", start: "top 72%", once: true },
      onComplete: () => { entered = true; startAuto(); },
    });
  }

  /* =========================================================
     FAQ: chat-style accordion + paper plane
     ========================================================= */
  function faq() {
    const list = $(".js-faq");
    if (!list) return;
    const items = $$(".qa", list);
    const refresh = debounce(() => ScrollTrigger.refresh(), 150);
    items.forEach((qa, i) => {
      const inner = $(".qa__inner", qa);
      const typing = document.createElement("span");
      typing.className = "typing";
      typing.setAttribute("aria-hidden", "true");
      typing.innerHTML = "<i></i><i></i><i></i>";
      inner.insertBefore(typing, $("p", inner));
      const btn = $(".qa__q", qa), ans = $(".qa__a", qa);
      ans.id = `qa-${i}`;
      ans.setAttribute("role", "region");
      btn.setAttribute("aria-controls", ans.id);
      btn.addEventListener("click", () => (qa.classList.contains("is-open") ? close(qa) : open(qa)));
    });
    function open(qa) {
      items.forEach((o) => { if (o !== qa && o.classList.contains("is-open")) close(o); });
      const ans = $(".qa__a", qa);
      qa.classList.add("is-open");
      $(".qa__q", qa).setAttribute("aria-expanded", "true");
      gsap.killTweensOf(ans);
      if (reduce) { gsap.set(ans, { height: "auto" }); refresh(); return; }
      qa.classList.add("is-typing");
      gsap.fromTo(ans, { height: 0 }, { height: "auto", duration: .45, ease: "uiOut" });
      clearTimeout(qa._t);
      qa._t = setTimeout(() => {
        const h0 = ans.offsetHeight;
        qa.classList.remove("is-typing");
        gsap.fromTo(ans, { height: h0 }, { height: "auto", duration: .5, ease: "uiOut", onComplete: refresh });
        gsap.from($("p", qa), { autoAlpha: 0, y: 12, scale: .94, transformOrigin: "0% 100%", duration: .55, ease: "uiOut" });
      }, 720);
    }
    function close(qa) {
      const ans = $(".qa__a", qa);
      clearTimeout(qa._t);
      $(".qa__q", qa).setAttribute("aria-expanded", "false");
      gsap.killTweensOf(ans);
      gsap.to(ans, {
        height: 0, duration: reduce ? 0 : .45, ease: "power2.inOut",
        onComplete: () => { qa.classList.remove("is-open", "is-typing"); refresh(); },
      });
    }
    if (!reduce) {
      gsap.from(items, { autoAlpha: 0, x: 40, duration: .9, ease: "uiOut", stagger: .07, scrollTrigger: { trigger: list, start: "top 82%", once: true } });
    }

    // paper plane
    const trail = $(".js-plane-trail"), plane = $(".js-plane");
    if (!trail || !plane) return;
    const mp = { path: trail, align: trail, alignOrigin: [0.5, 0.5], autoRotate: true };
    if (reduce) { gsap.set(plane, { motionPath: { ...mp, start: 1, end: 1 } }); return; }
    gsap.set(trail, { drawSVG: "0%" });
    gsap.set(plane, { motionPath: { ...mp, start: 0, end: 0 } });
    gsap.timeline({ scrollTrigger: { trigger: ".faq", start: "top 62%", once: true } })
      .to(trail, { drawSVG: "100%", duration: 2.6, ease: "power1.inOut" }, 0)
      .to(plane, { motionPath: { ...mp, start: 0, end: 1 }, duration: 2.6, ease: "power1.inOut" }, 0)
      .to(plane, { y: "-=8", duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  /* =========================================================
     FOOTER
     ========================================================= */
  function footer() {
    const word = $(".js-footer-word");
    if (!word) return;
    const letters = $$("span", word);
    const fit = () => {
      word.style.fontSize = "100px";
      const w = letters.reduce((a, l) => a + l.getBoundingClientRect().width, 0);
      const avail = word.clientWidth * .97;
      if (w > 0) word.style.fontSize = (100 * avail) / w + "px";
    };
    fit();
    ScrollTrigger.addEventListener("refreshInit", fit);
    if (reduce) return;
    gsap.from(letters, {
      yPercent: 102, ease: "none", stagger: { each: .07, from: "center" },
      scrollTrigger: { trigger: word, start: "top bottom", end: "bottom bottom", scrub: .8 },
    });
    gsap.from(".footer__loops path", {
      drawSVG: "0%", ease: "none",
      scrollTrigger: { trigger: ".footer", start: "top bottom", end: "top 15%", scrub: 1 },
    });
    gsap.from(".footer__title, .footer__cta .btn, .footer__mail, .footer__cols > div", {
      autoAlpha: 0, yPercent: 30, duration: 1.1, ease: "uiOut", stagger: .08,
      scrollTrigger: { trigger: ".footer", start: "top 70%", once: true },
    });
    if (fine) {
      letters.forEach((l) => {
        l.addEventListener("mouseenter", () => gsap.to(l, { y: () => -l.offsetHeight * .1, color: "#C3CBA9", duration: .5, ease: "uiOut" }));
        l.addEventListener("mouseleave", () => gsap.to(l, { y: 0, color: "#EEE8DC", duration: .8, ease: "elastic.out(1, .5)" }));
      });
    }
  }

  /* =========================================================
     CONTACT MODAL
     ========================================================= */
  const modal = $(".contact");
  let modalOpen = false, lastFocus = null, origin = { x: 0, y: 0 };
  function openContact(trigger) {
    if (!modal || modalOpen) return;
    modalOpen = true;
    lastFocus = document.activeElement;
    closeMenu();
    const r = trigger && trigger.getBoundingClientRect ? trigger.getBoundingClientRect() : null;
    origin = r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth - 80, y: 40 };
    const R = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y)) + 40;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    modal.inert = false;
    lock();
    gsap.killTweensOf(modal);
    gsap.fromTo(modal,
      { clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` },
      { clipPath: `circle(${R}px at ${origin.x}px ${origin.y}px)`, duration: reduce ? 0 : 1, ease: "uiIO" });
    if (!reduce) {
      gsap.fromTo(".ct-line > span", { yPercent: 115 }, { yPercent: 0, duration: 1.05, ease: "uiOut", stagger: .07, delay: .3 });
      gsap.fromTo(".contact__hello, .contact__links > a, .contact__form", { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9, ease: "uiOut", stagger: .08, delay: .5 });
    }
    setTimeout(() => { const c = $(".contact__close", modal); if (c) c.focus({ preventScroll: true }); }, 450);
  }
  function closeContact() {
    if (!modal || !modalOpen) return;
    modalOpen = false;
    modal.inert = true;
    gsap.to(modal, {
      clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`, duration: reduce ? 0 : .8, ease: "uiIO",
      onComplete: () => { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); },
    });
    unlock();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open-contact]");
    if (o) { e.preventDefault(); openContact(o); return; }
    if (e.target.closest("[data-close-contact]")) closeContact();
  });
  if (modal) {
    // keep keyboard focus inside the dialog
    modal.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = $$("button, a[href], input, textarea", modal).filter((el) => el.offsetParent !== null || el.type === "checkbox");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    const form = $(".js-form", modal);
    const note = $(".js-form-note", modal);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name, email = form.elements.email;
      let ok = true;
      [name, email].forEach((inp) => {
        const bad = !inp.value.trim() || (inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()));
        inp.closest(".field").classList.toggle("is-error", bad);
        inp.setAttribute("aria-invalid", String(bad));
        if (bad) ok = false;
      });
      if (!ok) {
        note.textContent = "Please add your name and a valid email so we can reply.";
        gsap.fromTo(form, { x: -8 }, { x: 0, duration: .5, ease: "elastic.out(1, .3)" });
        return;
      }
      const needs = $$('input[name="need"]:checked', form).map((c) => c.value).join(", ") || "Not specified";
      const msg = form.elements.message.value.trim();
      const subject = `New project enquiry from ${name.value.trim()}`;
      const bodyTxt = `Hi UILaunch,\n\nName: ${name.value.trim()}\nEmail: ${email.value.trim()}\nI need: ${needs}\n\n${msg || "(no details yet)"}\n`;
      note.textContent = "Opening your email app…";
      window.location.href = `mailto:hello@uilaunch.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyTxt)}`;
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modalOpen) closeContact();
    else closeMenu();
  });

  /* =========================================================
     MAGNETIC BUTTONS + CURSOR
     ========================================================= */
  function magnetic() {
    if (!fine || reduce) return;
    $$("[data-magnetic]").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: .7, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: .7, ease: "power3.out" });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .28);
        yTo((e.clientY - r.top - r.height / 2) * .4);
      });
      el.addEventListener("mouseleave", () => { xTo(0); yTo(0); });
    });
  }
  function cursor() {
    const cur = $(".cursor");
    if (!cur || !fine) return;
    const label = $(".cursor__label", cur);
    const xTo = gsap.quickTo(cur, "x", { duration: reduce ? .01 : .5, ease: "power3.out" });
    const yTo = gsap.quickTo(cur, "y", { duration: reduce ? .01 : .5, ease: "power3.out" });
    window.addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor], .js-drag, .js-pop2, .js-deck");
      if (t) { label.textContent = t.dataset.cursor || "Drag"; cur.classList.add("is-label"); }
      else cur.classList.remove("is-label");
    });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-label"));
    window.addEventListener("blur", () => cur.classList.remove("is-label"));
  }

  /* =========================================================
     BOOT
     ========================================================= */
  layoutHero();
  ScrollTrigger.addEventListener("refreshInit", layoutHero);

  let built = false;
  function buildAll() {
    if (built) return;
    built = true;
    heroZoom();
    ribbons();
    about();
    marquee();
    tiles();
    titles();
    works();
    services();
    deck();
    faq();
    footer();
    navThemes();
    heroParallax();
    draggables();
    magnetic();
    cursor();
    ScrollTrigger.refresh();
  }

  const ready = runLoader((instant) => {
    buildAll();
    heroIntro(!instant);
  });
  // build scroll scenes as soon as fonts are ready (while the loader is still up)
  if (ready && ready.then) ready.then(() => requestAnimationFrame(buildAll));

  // re-measure when late images change layout
  window.addEventListener("load", () => ScrollTrigger.refresh());
  let lastW = window.innerWidth;
  window.addEventListener("resize", debounce(() => {
    if (window.innerWidth === lastW && !fine) return; // ignore mobile toolbar resizes
    lastW = window.innerWidth;
    ScrollTrigger.refresh();
  }, 250));
})();
