// Ejims TV · motion layer (design v2)
// GSAP + ScrollTrigger for scroll choreography, Lenis for smooth wheel
// scrolling on computers (phones keep their own native scrolling).
// Everything here is extra: with reduced motion, or if a script fails to
// load, the page is complete and readable without it.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const nav = document.querySelector(".nav");

  // ---------- Always on (cheap, no animation): nav state + broadcast clock ----------
  const onScrollCheap = () => nav && nav.classList.toggle("scrolled", scrollY > 24);
  addEventListener("scroll", onScrollCheap, { passive: true });
  onScrollCheap();

  const tc = document.querySelector("[data-timecode]");
  if (tc) {
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      // Lagos time, like a channel's on-screen clock
      const d = new Date(Date.now() + 3600e3);
      tc.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} WAT`;
    };
    tick(); setInterval(tick, 1000);
  }

  // Close the full-screen phone menu after picking a link
  if (nav) nav.querySelectorAll("a.link").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("open");
    const b = nav.querySelector(".burger"); if (b) b.setAttribute("aria-expanded", "false");
  }));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav && nav.classList.contains("open")) {
      nav.classList.remove("open");
      const b = nav.querySelector(".burger"); if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); }
    }
  });

  // ---------- Pointer spotlight on cards (computers only) ----------
  if (fine) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".card");
      if (!card) return;
      const b = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - b.left}px`);
      card.style.setProperty("--my", `${e.clientY - b.top}px`);
    }, { passive: true });
  }

  if (reduced || !window.gsap) return;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (ST) gsap.registerPlugin(ST);

  // ---------- Smooth scrolling (computers with a mouse/trackpad only) ----------
  let lenis = null;
  if (fine && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, anchors: { offset: -90 }, autoRaf: false });
    if (ST) lenis.on("scroll", ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // keep the page still while the phone menu or a dialog is open
    if (nav) new MutationObserver(() => (nav.classList.contains("open") ? lenis.stop() : lenis.start()))
      .observe(nav, { attributes: true, attributeFilter: ["class"] });
    const top = document.querySelector(".to-top");
    if (top) top.addEventListener("click", (e) => { e.stopImmediatePropagation(); lenis.scrollTo(0); }, true);
  }

  if (!ST) return;

  // ---------- Reading progress line ----------
  const bar = document.createElement("div");
  bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  // ---------- Headings rise word by word ----------
  // Text stays in the DOM in order, so screen readers read it normally.
  const split = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span"); w.className = "w";
            const i = document.createElement("span"); i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches("a, button, img, svg, .w")) walk(n);
      });
    };
    walk(el);
    return el.querySelectorAll(".w > span");
  };
  document.querySelectorAll("main h2, .page-head h1").forEach((h) => {
    if (h.closest("[hidden]") || h.querySelector("a, button") || h.closest(".streak, .quiz, .ny-hub, .ny-predict, .ny-card")) return;
    const words = split(h);
    if (!words.length) return;
    const head = h.closest(".page-head");
    const glow = h.classList.contains("neon");
    gsap.from(words, {
      yPercent: glow ? 45 : 115, rotate: glow ? 0 : 4, opacity: glow ? 0 : 1, duration: 1.05, ease: "expo.out", stagger: 0.055,
      delay: head ? 0.12 : 0,
      scrollTrigger: head ? undefined : { trigger: h, start: "top 88%", once: true },
    });
  });

  // ---------- Homepage hero: content drifts up as you scroll away ----------
  const hero = document.querySelector(".hero");
  if (hero) {
    const copy = hero.querySelector(".hero-copy");
    const logo = hero.querySelector(".logo-move");
    const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
    if (copy) tl.to(copy, { yPercent: -14, opacity: 0.15, ease: "none" }, 0);
    if (logo) tl.to(logo, { yPercent: 18, scale: 0.86, rotate: 10, ease: "none" }, 0);

    // logo leans towards the pointer (computers only)
    if (fine && logo) {
      const stage = logo.querySelector(".logo-stage");
      const qx = gsap.quickTo(stage, "x", { duration: 0.9, ease: "power3.out" });
      const qy = gsap.quickTo(stage, "y", { duration: 0.9, ease: "power3.out" });
      hero.addEventListener("pointermove", (e) => {
        const b = hero.getBoundingClientRect();
        qx(((e.clientX - b.left) / b.width - 0.5) * 26);
        qy(((e.clientY - b.top) / b.height - 0.5) * 20);
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { qx(0); qy(0); });
    }
  }

  // ---------- Inner page titles: a slow parallax ----------
  document.querySelectorAll(".page-head .wrap").forEach((w) => {
    gsap.to(w, { yPercent: 12, opacity: 0.35, ease: "none", scrollTrigger: { trigger: w.parentElement, start: "top top", end: "bottom top", scrub: 0.5 } });
  });

  // ---------- Marquee: speeds up and leans with your scroll ----------
  document.querySelectorAll(".marquee .track").forEach((track) => {
    const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 38, repeat: -1 });
    const skew = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3.out" });
    let resetT;
    ST.create({
      trigger: track.parentElement, start: "top bottom", end: "bottom top",
      onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
      onUpdate: (self) => {
        const v = self.getVelocity();
        const dir = v < 0 ? -1 : 1;
        gsap.to(loop, { timeScale: dir * Math.min(4, 1 + Math.abs(v) / 450), duration: 0.25, overwrite: true });
        skew(gsap.utils.clamp(-8, 8, -v / 260));
        clearTimeout(resetT);
        resetT = setTimeout(() => { gsap.to(loop, { timeScale: dir, duration: 0.8 }); skew(0); }, 140);
      },
    });
  });

  // ---------- Photos drift inside their frames ----------
  document.querySelectorAll(".portrait img, .ach figure img, .about-grid .photo img").forEach((img) => {
    gsap.fromTo(img, { yPercent: -5, scale: 1.1 }, {
      yPercent: 5, scale: 1.1, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.4 },
    });
  });

  // ---------- Closing call to action: the logo rises behind the words ----------
  document.querySelectorAll(".cta-band .cta-logo").forEach((img) => {
    gsap.fromTo(img, { scale: 0.6, rotate: -25, opacity: 0 }, {
      scale: 1.05, rotate: 0, opacity: 0.14, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "center center", scrub: 0.6 },
    });
  });

  // ---------- Stats board: each cell lights up in turn ----------
  document.querySelectorAll(".stats").forEach((board) => {
    gsap.from(board.querySelectorAll(".stat"), {
      backgroundColor: "rgba(234,166,251,.07)", duration: 1.2, ease: "power2.out", stagger: 0.12,
      scrollTrigger: { trigger: board, start: "top 85%", once: true },
    });
  });

  // ---------- Magnetic main buttons (computers only, a few pixels) ----------
  if (fine) {
    document.querySelectorAll(".hero .btn.big, .cta-band .btn.big, .official .btn.wa").forEach((btn) => {
      const qx = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
      const qy = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
      btn.classList.add("mag");
      btn.addEventListener("pointermove", (e) => {
        const b = btn.getBoundingClientRect();
        qx((e.clientX - b.left - b.width / 2) * 0.18);
        qy((e.clientY - b.top - b.height / 2) * 0.28);
      });
      btn.addEventListener("pointerleave", () => { qx(0); qy(0); });
    });
  }

  // Measurements change once fonts and images arrive
  if (document.fonts) document.fonts.ready.then(() => ST.refresh());
  addEventListener("load", () => ST.refresh());
})();
