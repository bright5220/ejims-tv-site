// Ejims TV — Christmas theme. Switched on and off in config.js (christmas.on / christmas.until).
// Everything festive lives in this file and christmas.css, so the theme can be removed cleanly.
(() => {
  const X = (window.EJIMS || {}).christmas;
  if (!X || X.on === false) return;

  // Nigerian time (UTC+1), so the theme and countdown change at midnight in Lagos
  const DAY = 864e5;
  const now = new Date(Date.now() + 36e5);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(X.until || "").trim());
  if (m && today > Date.UTC(+m[1], +m[2] - 1, +m[3])) return;

  const root = document.documentElement;
  root.classList.add("xmas");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = (name, props) => { if (window.posthog && window.posthog.capture) window.posthog.capture(name, props); };
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  // ---------- Artwork (inline SVG, nothing extra to download) ----------
  const HAT = `<svg class="santa-hat" viewBox="0 0 120 104" aria-hidden="true" focusable="false">
    <defs><linearGradient id="hatRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4d5e"/><stop offset=".55" stop-color="#d81e3a"/><stop offset="1" stop-color="#9c0f2a"/></linearGradient></defs>
    <path d="M14 76 C20 42 44 12 80 12 C100 12 112 26 110 48 C106 40 98 36 90 40 C84 44 84 54 90 62 C94 68 96 72 96 76 Z" fill="url(#hatRed)"/>
    <path d="M60 18 C50 30 44 50 44 74" stroke="#ff8a96" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>
    <rect x="4" y="66" width="100" height="24" rx="12" fill="#fff"/>
    <path d="M10 72 Q30 68 50 72 T98 72" stroke="#e7def0" stroke-width="3" fill="none"/>
    <circle cx="108" cy="52" r="12" fill="#fff"/><circle cx="104" cy="48" r="4" fill="#fff" opacity=".9"/>
  </svg>`;

  const CANE = `<svg class="candy-cane" viewBox="0 0 60 140" aria-hidden="true" focusable="false">
    <path d="M42 132 V40 a16 16 0 0 0 -32 0" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
    <path d="M42 132 V40 a16 16 0 0 0 -32 0" fill="none" stroke="#e0213f" stroke-width="13" stroke-linecap="round" stroke-dasharray="9 9"/>
    <path d="M38 128 V40" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
  </svg>`;

  const SNOWMAN = `<svg class="snowman" viewBox="0 0 120 150" aria-hidden="true" focusable="false">
    <ellipse cx="60" cy="146" rx="46" ry="6" fill="#000" opacity=".25"/>
    <circle cx="60" cy="112" r="34" fill="#f7f3ff"/><circle cx="60" cy="66" r="25" fill="#fbf8ff"/><circle cx="60" cy="32" r="19" fill="#fff"/>
    <path d="M28 110 a34 34 0 0 0 64 8" fill="none" stroke="#d9cdea" stroke-width="4"/>
    <circle cx="60" cy="62" r="3" fill="#2a1638"/><circle cx="60" cy="74" r="3" fill="#2a1638"/><circle cx="60" cy="106" r="3.2" fill="#2a1638"/>
    <circle cx="53" cy="29" r="2.6" fill="#2a1638"/><circle cx="67" cy="29" r="2.6" fill="#2a1638"/>
    <path d="M60 34 L78 38 L60 39 Z" fill="#ff8a2a"/>
    <path d="M51 42 q9 6 18 0" fill="none" stroke="#2a1638" stroke-width="2" stroke-linecap="round"/>
    <path d="M40 48 q20 10 40 0 l2 8 q-22 10 -44 0 Z" fill="#d94fc4"/><path d="M70 52 l6 26 l-9 -2 l-4 -22 Z" fill="#9b3fd6"/>
    <path d="M36 64 L12 50 M18 54 l-6 -8 M88 66 L110 54 M104 57 l6 -9" stroke="#6b4a2c" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(34 -4) rotate(8)">${'<path d="M4 22 C8 8 20 0 34 2 C44 4 48 12 46 20 C42 16 38 16 36 20 C34 22 36 26 38 28 Z" fill="#d81e3a"/><rect x="0" y="20" width="44" height="10" rx="5" fill="#fff"/><circle cx="46" cy="20" r="5" fill="#fff"/>'}</g>
  </svg>`;

  // ---------- Santa hat on every logo ----------
  document.querySelectorAll(".brand, .logo-stage, .about-grid .photo, .portrait").forEach((el) => {
    if (el.querySelector(".santa-hat")) return;
    el.classList.add("has-hat");
    el.insertAdjacentHTML("beforeend", HAT);
  });

  // ---------- Festive ribbon under the menu: countdown + snow switch ----------
  const year = now.getUTCFullYear();
  const md = now.getUTCMonth() * 100 + now.getUTCDate(); // e.g. 1124 = 24 Dec
  const daysTo = (y, mo, d) => Math.round((Date.UTC(y, mo, d) - today) / DAY);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  let msg;
  if (md < 1124) msg = `🎄 <span class="long">Merry Christmas from Ejims TV · </span><b>${plural(daysTo(year, 11, 25), "day")}</b> to Christmas`;
  else if (md === 1124) msg = "🎅 It's Christmas Eve! Santa is on his way";
  else if (md === 1125) msg = "🎄 Merry Christmas from all of us at Ejims TV!";
  else if (md > 1125) msg = `🎆 <b>${plural(daysTo(year + 1, 0, 1), "day")}</b> to ${year + 1} · Thank you for laughing with us this year`;
  else if (md === 1) msg = `🎆 Happy New Year ${year}! From all of us at Ejims TV`;
  else msg = `🎆 Happy New Year ${year}! Thank you for sticking with Ejims TV`;

  const snowAllowed = X.snow !== false && !reduced;
  let snowOn = snowAllowed && store.get("ejims-snow") !== "off";
  const nav = document.querySelector(".nav");
  if (nav) {
    const bar = document.createElement("div");
    bar.className = "xmas-ribbon";
    bar.innerHTML = `<div class="xmas-lights" aria-hidden="true">${"<i></i>".repeat(28)}</div>
      <div class="xmas-ribbon-row"><p>${msg}</p>${snowAllowed ? `<button type="button" class="snow-toggle" aria-pressed="${snowOn}" aria-label="Falling snow">❄ <span class="long">Snow: </span><span data-state>${snowOn ? "on" : "off"}</span></button>` : ""}</div>`;
    nav.after(bar);
  }

  // ---------- Candy canes and a snowman ----------
  const official = document.querySelector(".official");
  if (official) official.insertAdjacentHTML("beforeend", `<span class="cane-hang">${CANE}</span>`);
  document.querySelectorAll(".page-head .eyebrow").forEach((el) => {
    el.insertAdjacentHTML("beforebegin", `<span class="cane-pair" aria-hidden="true">${CANE}${CANE}</span>`);
  });
  const footer = document.querySelector("footer");
  if (footer) {
    footer.classList.add("snowy");
    footer.insertAdjacentHTML("afterbegin", `<div class="snow-drift" aria-hidden="true"></div><div class="snowman-spot">${SNOWMAN}</div>`);
  }
  // GOATs page: show the Christmas section
  document.querySelectorAll("[data-xmas]").forEach((el) => { el.hidden = false; });

  // ---------- Snowfall ----------
  let canvas, ctx, flakes = [], w = 0, h = 0, dpr = 1, running = false, raf = 0;
  const make = (anywhere) => {
    const z = Math.random();                       // depth: small, slow, faint flakes are "far away"
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10 * dpr,
      r: (0.8 + z * 2.4) * dpr,
      vy: (0.35 + z * 0.9) * dpr,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.006 + Math.random() * 0.012,
      swayAmp: (0.2 + z * 0.5) * dpr,
      a: 0.35 + z * 0.55,
      pink: Math.random() < 0.18,
    };
  };
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = canvas.width = Math.round(innerWidth * dpr);
    h = canvas.height = Math.round(innerHeight * dpr);
    const target = innerWidth < 600 ? 34 : Math.min(90, Math.round(innerWidth / 15));
    while (flakes.length < target) flakes.push(make(true));
    flakes.length = target;
  };
  let last = 0;
  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(3, (t - last) / 16.7 || 1); last = t;   // same speed on 60Hz and 120Hz screens
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.sway += f.swaySpeed * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.sway) * f.swayAmp * dt;
      if (f.y > h + 10) Object.assign(f, make(false));
      if (f.x < -10) f.x = w + 5; else if (f.x > w + 10) f.x = -5;
      ctx.globalAlpha = f.a;
      ctx.fillStyle = f.pink ? "#f6d5ff" : "#ffffff";
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
  };
  const start = () => {
    if (running) return;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "snow"; canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      ctx = canvas.getContext("2d");
      resize();
      addEventListener("resize", () => { if (canvas) resize(); });
    }
    canvas.hidden = false; running = true; last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false; cancelAnimationFrame(raf);
    if (canvas) { ctx.clearRect(0, 0, w, h); canvas.hidden = true; }
  };
  if (snowOn) start();
  // Pause when the tab is in the background, to save battery
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (snowOn) start(); });

  const btn = document.querySelector(".snow-toggle");
  if (btn) btn.addEventListener("click", () => {
    snowOn = !snowOn;
    store.set("ejims-snow", snowOn ? "on" : "off");
    btn.setAttribute("aria-pressed", snowOn);
    btn.querySelector("[data-state]").textContent = snowOn ? "on" : "off";
    snowOn ? start() : stop();
    track("snow_toggle", { on: snowOn });
  });
})();
