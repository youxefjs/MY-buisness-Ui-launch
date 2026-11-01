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

  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) return;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase, Draggable, InertiaPlugin);
  CustomEase.create("uiOut", "M0,0 C0.22,1 0.36,1 1,1");
  CustomEase.create("uiIO", "M0,0 C0.65,0 0.35,1 1,1");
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
  $$(".tag").forEach((t) => gsap.set(t, { rotation: parseFloat(getComputedStyle(t).getPropertyValue("--r")) || 0 }));
  gsap.set(".hero__tags .tag", { xPercent: -50, yPercent: -50 });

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
  const spot = $(".js-spot");
  // normalised screen corners measured on hero-desk.jpg
  const SQ = { tl: [0.2925, 0.2831], tr: [0.6679, 0.2831], bl: [0.2904, 0.6350], br: [0.6729, 0.6350] };
  const L = { vw: 1, vh: 1, sx: 0, sy: 0, sw: 1, sh: 1 };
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

  function layoutHero() {
    if (!heroPin || !scene) return;
    const vw = heroPin.clientWidth;
    const vh = heroPin.clientHeight;
    const small = vw <= 760;
    const qW = SQ.tr[0] - SQ.tl[0];
    const target = small ? vw * 0.86 : Math.min(vw * 0.42, vh * 0.95);
    const W = Math.max(target / qW, vw * 1.08);
    const H = W / 1.5;
    const cxN = (SQ.tl[0] + SQ.tr[0] + SQ.bl[0] + SQ.br[0]) / 4;
    const cyN = (SQ.tl[1] + SQ.bl[1]) / 2;
    const cy = vh * (small ? 0.6 : vh < 800 ? 0.655 : 0.62);
    const left = clamp(vw / 2 - cxN * W, vw - W, 0);
    const top = cy - cyN * H;
    scene.style.width = W + "px";
    scene.style.height = H + "px";
    scene.style.left = left + "px";
    scene.style.top = top + "px";
    const P = (key) => [SQ[key][0] * W, SQ[key][1] * H];
    screen.style.transform = homography(1440, 900, P("tl"), P("tr"), P("bl"), P("br"));
    L.vw = vw; L.vh = vh;
    L.sx = left + cxN * W; L.sy = top + cyN * H;
    L.sw = qW * W; L.sh = (SQ.bl[1] - SQ.tl[1]) * H;
    heroPin.style.setProperty("--st", (top + SQ.tl[1] * H) + "px");
    gsap.set(zoomEl, { transformOrigin: `${L.sx}px ${L.sy}px` });
  }

  /* ---- screen slideshow ---- */
  const slides = screen ? $$(".slide", screen) : [];
  let cur = 0, held = false, heroInView = true, slideTimer = null;

  function panWebsite(slide) {
    if (!slide || reduce || held || !slide.classList.contains("slide--website")) return;
    gsap.killTweensOf(slide, "objectPosition");
    gsap.fromTo(slide, { objectPosition: "50% 0%" }, {
      objectPosition: "50% 100%", duration: 7.2, delay: 1.3, ease: "power1.inOut",
    });
  }
  function showSlide(i) {
    if (i === cur || !slides[i]) return;
    const prev = slides[cur], next = slides[i];
    slides.forEach((s, k) => { if (k !== i && k !== cur) s.classList.remove("is-active", "is-top"); });
    gsap.killTweensOf(prev, "objectPosition");
    prev.classList.remove("is-top");
    prev.classList.add("is-active");
    next.classList.add("is-active", "is-top");
    gsap.killTweensOf(next);
    gsap.fromTo(next,
      { clipPath: "inset(0% 0% 100% 0%)", scale: 1.025, objectPosition: "50% 0%" },
      { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: .85, ease: "uiIO",
        onComplete: () => { if (slides[cur] === next && prev !== next) prev.classList.remove("is-active"); } });
    if (scene) scene.style.setProperty("--glow", next.dataset.glow || "#C3CBA9");
    cur = i;
    panWebsite(next);
  }
  function startSlides() {
    clearInterval(slideTimer);
    if (reduce || slides.length < 2) return;
    panWebsite(slides[cur]);
    slideTimer = setInterval(() => {
      if (held || !heroInView || document.hidden) return;
      showSlide((cur + 1) % slides.length);
    }, 9500);
  }
  function holdSlides(on) {
    if (on === held) return;
    held = on;
    if (on) gsap.killTweensOf(slides[cur], "objectPosition");
    else panWebsite(slides[cur]);
  }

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
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          zoomP = self.progress;
          holdSlides(self.progress > 0.015);
          if (self.progress > 0.02) resetParallax();
        },
      },
    });
    tl.to(heroContent, { yPercent: -40, autoAlpha: 0, duration: .26, ease: "power1.in" }, 0)
      .to(".hero__foot", { y: 60, autoAlpha: 0, duration: .2, ease: "power1.in" }, 0)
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
      .fromTo(stmt, { autoAlpha: 0 }, { autoAlpha: 1, duration: .06 }, .84)
      .fromTo(".statement__eyebrow", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .14, ease: "power2.out" }, .84)
      .fromTo(words, { yPercent: 118 }, { yPercent: 0, duration: .16, stagger: .012, ease: "power3.out" }, .86)
      .to({}, { duration: .32 });
    heroST = tl.scrollTrigger;
    ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (s) => { heroInView = s.isActive; } });
  }

  /* ---- mouse parallax + light spot ---- */
  let sxTo, syTo, cxTo, cyTo, parallaxOn = false;
  function heroParallax() {
    if (!fine || reduce || !heroPin) return;
    sxTo = gsap.quickTo(scene, "x", { duration: 1.4, ease: "power3.out" });
    syTo = gsap.quickTo(scene, "y", { duration: 1.4, ease: "power3.out" });
    cxTo = gsap.quickTo(heroContent, "x", { duration: 1.2, ease: "power3.out" });
    cyTo = gsap.quickTo(heroContent, "y", { duration: 1.2, ease: "power3.out" });
    heroPin.addEventListener("pointermove", (e) => {
      if (zoomP > 0.02) return;
      parallaxOn = true;
      const nx = e.clientX / window.innerWidth - .5;
      const ny = e.clientY / window.innerHeight - .5;
      sxTo(-nx * 18); syTo(-ny * 10);
      cxTo(nx * 16); cyTo(ny * 8);
      spot.style.setProperty("--mx", e.clientX + "px");
      spot.style.setProperty("--my", e.clientY + "px");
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
      const m = ((it.o % it.len) + it.len) % it.len;
      it.tp.setAttribute("startOffset", (m - it.len).toFixed(2));
    });
    render();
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
          yPercent: 14, autoAlpha: 0, rotation: (i - 1) * 2.5, duration: 1.3, ease: "uiOut", delay: (i % 3) * .12,
          scrollTrigger: { trigger: ".works__grid", start: "top 85%", once: true },
        });
      });
    }
    // how far each full-page screenshot can scroll inside its browser frame
    const setTravel = () => cards.forEach((card) => {
      const view = $(".browser__view", card), img = $(".browser__page", card);
      if (!view || !img) return;
      const t = Math.max(0, img.offsetHeight - view.offsetHeight);
      card.style.setProperty("--travel", `-${t}px`);
    });
    $$(".browser__page").forEach((img) => { if (!img.complete) img.addEventListener("load", setTravel, { once: true }); });
    setTravel();
    ScrollTrigger.addEventListener("refresh", setTravel);

    // video card: hover preview + lightbox
    cards.forEach((card) => {
      const video = $(".project__video", card);
      const link = $(".project__link", card);
      if (video && fine && !reduce) {
        link.addEventListener("mouseenter", () => { video.play().catch(() => {}); });
        link.addEventListener("mouseleave", () => { video.pause(); });
      }
      const preview = $("[data-video]", card);
      if (preview) preview.addEventListener("click", () => openLightbox(preview.dataset.video));
      // touch: auto-play the preview when the card is centred
      if (!fine && !reduce) {
        ScrollTrigger.create({
          trigger: card, start: "top 72%", end: "bottom 28%",
          onToggle: (s) => {
            card.classList.toggle("is-auto", s.isActive);
            if (video) { if (s.isActive) video.play().catch(() => {}); else video.pause(); }
          },
        });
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
    deckEl.setAttribute("aria-label", "UILaunch design principles. Press Enter or the right arrow for the next card.");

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

  /* =========================================================
     VIDEO LIGHTBOX
     ========================================================= */
  const lb = $(".lightbox");
  const lbVideo = lb ? $(".lightbox__video", lb) : null;
  let lbOpen = false, lbFocus = null;
  function openLightbox(src) {
    if (!lb || lbOpen) return;
    lbOpen = true;
    lbFocus = document.activeElement;
    lb.inert = false;
    if (lbVideo.getAttribute("src") !== src) lbVideo.src = src;
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    lock();
    lbVideo.tabIndex = 0;
    lbVideo.currentTime = 0;
    lbVideo.play().catch(() => {});
    setTimeout(() => $(".lightbox__close", lb).focus({ preventScroll: true }), 300);
  }
  function closeLightbox() {
    if (!lb || !lbOpen) return;
    lbOpen = false;
    lb.inert = true;
    if (lbFocus) lbFocus.focus({ preventScroll: true });
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    lbVideo.pause();
    unlock();
  }
  if (lb) {
    lb.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const close = $(".lightbox__close", lb);
      if ((e.shiftKey && document.activeElement === close) || (!e.shiftKey && document.activeElement === lbVideo)) {
        e.preventDefault();
        (e.shiftKey ? lbVideo : close).focus();
      }
    });
    $(".lightbox__close", lb).addEventListener("click", closeLightbox);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (lbOpen) closeLightbox();
    else if (modalOpen) closeContact();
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

  // Show the real website immediately: no loader, logo splash or entrance lock.
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => { buildAll(); startSlides(); });

  // re-measure when late images change layout
  window.addEventListener("load", () => ScrollTrigger.refresh());
  let lastW = window.innerWidth;
  window.addEventListener("resize", debounce(() => {
    if (window.innerWidth === lastW && !fine) return; // ignore mobile toolbar resizes
    lastW = window.innerWidth;
    ScrollTrigger.refresh();
  }, 250));
})();
