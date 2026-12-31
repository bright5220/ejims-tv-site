// Ejims TV — New Year theme. Switched on and off in config.js (newYear.on / newYear.until).
// Everything New Year lives in this file and newyear.css, so the theme can be removed cleanly.
// (The loading screen is separate: it sits inline at the top of every page.)
(() => {
  const N = (window.EJIMS || {}).newYear;
  if (!N || N.on === false) return;

  // Nigerian time (UTC+1), so the theme and countdown change at midnight in Lagos
  const LAGOS = 36e5;
  const lagos = () => new Date(Date.now() + LAGOS);
  const now = lagos();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(N.until || "").trim());
  if (m && today > Date.UTC(+m[1], +m[2] - 1, +m[3])) return;

  const root = document.documentElement;
  root.classList.add("ny");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = (name, props) => { if (window.posthog && window.posthog.capture) window.posthog.capture(name, props); };
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  // The year being celebrated: before 1 January it's next year
  const YEAR = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const midnight = Date.UTC(YEAR, 0, 1) - LAGOS;   // 00:00 on 1 January in Lagos, as a real timestamp
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const site = "https://ejims.tv";
  const waShare = (text) => "https://wa.me/?text=" + encodeURIComponent(text);

  // ---------- Gold "2027" badge on the logos ----------
  document.querySelectorAll(".logo-stage, .about-grid .photo").forEach((el) => {
    if (el.querySelector(".ny-badge")) return;
    el.classList.add("has-badge");
    el.insertAdjacentHTML("beforeend", `<span class="ny-badge" aria-hidden="true">${YEAR}</span>`);
  });

  // ---------- Ribbon under the menu: countdown to midnight, then Happy New Year ----------
  const fwAllowed = N.fireworks !== false && !reduced;
  let fwOn = fwAllowed && store.get("ejims-fireworks") !== "off";
  const nav = document.querySelector(".nav");
  let msgEl = null;
  const pad = (n) => String(n).padStart(2, "0");
  const ribbonText = () => {
    const left = midnight - Date.now();
    if (left > 0) {
      const s = Math.floor(left / 1000);
      const d = Math.floor(s / 86400);
      const hms = `${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
      return `🎆 <span class="long">Countdown to ${YEAR} · </span><b>${d ? d + "d " : ""}${hms}</b> <span class="long">to midnight in Lagos</span>`;
    }
    return `🎉 Happy New Year ${YEAR}!<span class="long"> Thank you for laughing with Ejims TV</span>`;
  };
  if (nav) {
    const bar = document.createElement("div");
    bar.className = "ny-ribbon";
    bar.innerHTML = `<div class="ny-confetti" aria-hidden="true">${"<i></i>".repeat(30)}</div>
      <div class="ny-ribbon-row"><p aria-live="off">${ribbonText()}</p>${fwAllowed ? `<button type="button" class="fw-toggle" aria-pressed="${fwOn}" aria-label="Fireworks">✨ <span class="long">Fireworks: </span><span data-state>${fwOn ? "on" : "off"}</span></button>` : ""}</div>`;
    nav.after(bar);
    msgEl = bar.querySelector("p");
    if (midnight > Date.now()) {
      const iv = setInterval(() => {
        msgEl.innerHTML = ribbonText();
        if (Date.now() >= midnight) { clearInterval(iv); celebrate(); }
      }, 1000);
    }
  }

  // ---------- New Year confetti on the footer ----------
  const footer = document.querySelector("footer");
  if (footer) {
    footer.classList.add("ny-foot");
    footer.insertAdjacentHTML("afterbegin", `<p class="ny-foot-note">Cheers to ${YEAR} 🥂 from everyone at Ejims TV</p>`);
  }

  // ---------- New Year section (homepage) ----------
  document.querySelectorAll("[data-ny]").forEach((el) => { el.hidden = false; });
  document.querySelectorAll("[data-ny-year]").forEach((el) => { el.textContent = YEAR; });

  // ----- A. What the new year holds for you -----
  const predForm = document.querySelector("[data-nyp]");
  if (predForm) {
    const LINES = [
      "Your bank alert will ring so often this year, you'll think it's a ringtone.",
      "This year, you'll finally reply to messages before three business days.",
      "Japa or no japa, this is the year your hustle pays you back with interest.",
      "Your village people have resigned. Their letter is on your table.",
      "You'll laugh so much at Ejims TV statuses this year that your neighbours will ask questions.",
      "This year, your data will finish last, not first.",
      "Somebody who left you on 'seen' will come back asking for your number. Send them the Ejims TV one instead.",
      "Your rice will be plenty, your meat will be big, and NEPA will finally respect you.",
      "New year, new you. Same Dr. Messi supremacy.",
      "This is the year you find out who your real ones are. Spoiler: they share your memes.",
      "Doors you've been knocking on will open by themselves this year. Walk in like Dr. Messi in the box.",
      "You'll start the gym in January and actually still be going in March. Small miracle, big year.",
    ];
    const hash = (t) => { let h = 2166136261; for (const ch of t) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    const input = predForm.querySelector("input[name=name]");
    const err = predForm.querySelector("[data-nyp-error]");
    const box = predForm.querySelector("[data-nyp-result]");
    const lineEl = predForm.querySelector("[data-nyp-line]");
    const luckEl = predForm.querySelector("[data-nyp-luck]");
    const shareEl = predForm.querySelector("[data-nyp-share]");
    predForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = input.value.trim().replace(/\s+/g, " ");
      if (!name) { err.hidden = false; input.setAttribute("aria-invalid", "true"); input.focus(); return; }
      err.hidden = true; input.removeAttribute("aria-invalid");
      const key = name.toLowerCase();
      const h = hash(key + "|ny" + YEAR);
      // Same name, same prediction, so people can't just keep trying
      let line = LINES[h % LINES.length];
      let luck = 60 + ((h >>> 8) % 41);
      if (/^(messi|lionel messi|leo messi|dr\.? messi)$/.test(key)) { line = "Another trophy, another record, another year of being the GOAT. Nothing new."; luck = 100; }
      if (/ronaldo|cr7/.test(key)) { line = "This year he'll score a penalty and celebrate like it's a World Cup final. Again."; luck = 7; }
      line = line[0].toLowerCase() + line.slice(1);   // it follows "Name, ..."
      lineEl.textContent = `${name}, ${line}`;
      luckEl.textContent = `${luck}%`;
      shareEl.href = waShare(`Ejims TV predicted my ${YEAR} 🔮\n"${name}, ${line}"\nLuck level: ${luck}% 🎆\n\nGet yours 👉 ${site}/#new-year`);
      box.hidden = false;
      box.classList.remove("show"); void box.offsetWidth; box.classList.add("show");
      if (fwOn) burstAt(predForm);
      track("ny_predict");
    });
    shareEl.addEventListener("click", () => track("ny_predict_share"));
    predForm.querySelector("[data-nyp-again]").addEventListener("click", () => { box.hidden = true; input.value = ""; input.focus(); });
    input.addEventListener("input", () => { if (input.value.trim()) { err.hidden = true; input.removeAttribute("aria-invalid"); } });
  }

  // ----- B. New Year card on WhatsApp -----
  const cardForm = document.querySelector("[data-nycard]");
  if (cardForm) {
    const VIBES = {
      sweet: { title: "Happy New Year", emoji: "🎆", msg: `Wishing you joy, good health and peace of mind all through ${YEAR}.` },
      funny: { title: "Happy New Year", emoji: "😂", msg: "May your data last longer than your money, and your money last longer than January." },
      blessed: { title: "Happy New Year", emoji: "🙏", msg: `This year, everything you touch will prosper. ${YEAR} is your year of plenty.` },
    };
    const toEl = cardForm.querySelector("input[name=to]"), fromEl = cardForm.querySelector("input[name=from]");
    const prev = cardForm.querySelector("[data-card-preview]");
    const tEl = prev.querySelector("[data-cp-title]"), mEl = prev.querySelector("[data-cp-msg]"), fEl = prev.querySelector("[data-cp-from]");
    const err = cardForm.querySelector("[data-card-error]");
    const vibe = () => (cardForm.querySelector("input[name=vibe]:checked") || {}).value || "sweet";
    const clean = (el) => el.value.trim().replace(/\s+/g, " ");
    const render = () => {
      const v = VIBES[vibe()], to = clean(toEl), from = clean(fromEl);
      prev.dataset.vibe = vibe();
      tEl.textContent = `${v.title}${to ? ", " + to : ""}! ${v.emoji}`;
      mEl.textContent = v.msg;
      fEl.textContent = from ? `From ${from}` : "From you";
    };
    cardForm.addEventListener("input", () => { render(); if (clean(toEl) && clean(fromEl)) err.hidden = true; });
    cardForm.addEventListener("change", render);
    render();
    cardForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const to = clean(toEl), from = clean(fromEl);
      if (!to || !from) { err.hidden = false; (to ? fromEl : toEl).focus(); return; }
      const v = VIBES[vibe()];
      const text = `${v.title}, ${to}! ${v.emoji}\n\n${v.msg}\n\nFrom ${from} 💜\n\n(Made on Ejims TV 😈 ${site}/#ny-card)`;
      window.open(waShare(text), "_blank", "noopener");
      track("ny_card_send", { vibe: vibe() });
    });
  }

  // Shared links land on a section that was hidden until now, so scroll to it
  if (/^#(new-year|ny-predict|ny-card)$/.test(location.hash)) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => target.scrollIntoView({ block: "start" }), 50);
  }

  // ---------- Fireworks (light: one canvas, a handful of bursts, pauses in the background) ----------
  const COLORS = ["#ffd36e", "#ff5fd2", "#eaa6fb", "#9b3fd6", "#ffffff", "#7ef0c0"];
  let canvas, ctx, w = 0, h = 0, dpr = 1, running = false, raf = 0, sparks = [], rockets = [], nextAuto = 0;
  const small = () => innerWidth < 600;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.width = Math.round(innerWidth * dpr);
    h = canvas.height = Math.round(innerHeight * dpr);
  };
  const explode = (x, y, big) => {
    const n = (small() ? 34 : 56) * (big ? 1.4 : 1) | 0;
    const color = COLORS[Math.random() * COLORS.length | 0];
    const alt = COLORS[Math.random() * COLORS.length | 0];
    const speed = (big ? 4.2 : 3.2) * dpr;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * .2;
      const v = speed * (.55 + Math.random() * .45);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: .011 + Math.random() * .012, c: Math.random() < .25 ? alt : color, r: (1 + Math.random() * 1.3) * dpr });
    }
  };
  const launch = (x) => {
    const tx = x != null ? x : w * (.15 + Math.random() * .7);
    rockets.push({ x: tx, y: h, vy: -(9 + Math.random() * 3.5) * dpr, ty: h * (.12 + Math.random() * .3) });
  };
  let last = 0;
  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;   // same speed on 60Hz and 120Hz screens
    if (fwOn && t > nextAuto) { launch(); nextAuto = t + 2600 + Math.random() * 3800; }
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy * dt; r.vy *= Math.pow(.985, dt);
      ctx.globalAlpha = .9; ctx.fillStyle = "#ffe9b0";
      ctx.fillRect(r.x - dpr, r.y, 2 * dpr, 9 * dpr);
      if (r.y <= r.ty || r.vy > -2 * dpr) { explode(r.x, r.y, Math.random() < .3); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.vx *= Math.pow(.965, dt); s.vy = s.vy * Math.pow(.965, dt) + .045 * dpr * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= s.decay * dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, s.life * 1.4);
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }
    // Nothing left to draw and fireworks are off: stop the loop to save battery
    if (!fwOn && !sparks.length && !rockets.length) stop();
  };
  const ensure = () => {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.id = "fireworks"; canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    addEventListener("resize", () => { if (canvas) resize(); });
  };
  const start = () => {
    if (running || reduced) return;
    ensure();
    canvas.hidden = false; running = true; last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  function stop() {
    running = false; cancelAnimationFrame(raf);
    sparks = []; rockets = [];
    if (canvas) { ctx.clearRect(0, 0, w, h); canvas.hidden = true; }
  }
  // A little burst over an element (e.g. after a prediction)
  function burstAt(el) {
    if (reduced) return;
    start();
    const b = el.getBoundingClientRect();
    explode((b.left + b.width / 2) * dpr, Math.max(60, b.top + 40) * dpr, true);
  }
  // A proper show: when the page first appears, and at midnight
  function celebrate() {
    if (reduced || !fwOn) return;
    start();
    for (let i = 0; i < (small() ? 3 : 5); i++) setTimeout(() => launch(w * (.15 + .7 * Math.random())), i * 380);
  }
  if (fwOn) {
    start();
    nextAuto = performance.now() + 4000;
    // Open with a few rockets once the loading screen has gone (first page of a visit only)
    const first = !(window.__splash && window.__splash.late);
    if (first) {
      if (document.getElementById("splash")) document.addEventListener("splash:gone", () => setTimeout(celebrate, 250), { once: true });
      else setTimeout(celebrate, 400);
    }
  }
  // Pause when the tab is in the background, to save battery
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (fwOn) start(); });

  const btn = document.querySelector(".fw-toggle");
  if (btn) btn.addEventListener("click", () => {
    fwOn = !fwOn;
    store.set("ejims-fireworks", fwOn ? "on" : "off");
    btn.setAttribute("aria-pressed", fwOn);
    btn.querySelector("[data-state]").textContent = fwOn ? "on" : "off";
    if (fwOn) { start(); celebrate(); } else stop();
    track("fireworks_toggle", { on: fwOn });
  });
})();
