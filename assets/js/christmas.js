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
  document.querySelectorAll(".brand, .logo-stage, .about-grid .photo").forEach((el) => {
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
      <div class="xmas-ribbon-row"><p>${msg}</p>${md <= 1124 && md >= 1101 ? `<a class="ribbon-link" href="index.html#advent">Open today's door</a>` : ""}${snowAllowed ? `<button type="button" class="snow-toggle" aria-pressed="${snowOn}" aria-label="Falling snow">❄ <span class="long">Snow: </span><span data-state>${snowOn ? "on" : "off"}</span></button>` : ""}</div>`;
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

  // ---------- Christmas section (homepage) ----------
  document.querySelectorAll("[data-xmas]").forEach((el) => { el.hidden = false; });
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const site = "https://ejims.tv";
  const waShare = (text) => "https://wa.me/?text=" + encodeURIComponent(text);

  // ----- A. Advent calendar: one door a day, 1 to 24 December (Lagos time) -----
  // Edit the doors here. type: joke, goat, music, ejims. link is optional.
  const DOORS = [
    { e: "🎄", t: "Detty December don land", x: "Welcome to December. Save the Ejims TV number today so you don't miss a single gist this month.", link: "#official", cta: "Get the number" },
    { e: "😂", t: "Joke of the day", x: "Why did the Christmas tree go to the barber? It wanted a fresh trim before Detty December." },
    { e: "🐐", t: "GOAT fact", x: "Dr. Messi has 8 Ballon d'Ors. Nobody else in history has won more than five." },
    { e: "🎵", t: "Playlist pick", x: "Today's pick is Till I Collapse by Eminem and Nate Dogg, the song that opens the Ejims playlist.", link: "music.html", cta: "Open the playlist" },
    { e: "😂", t: "Joke of the day", x: "Your village people are not your Secret Santa. Stop waiting for their gift." },
    { e: "🏀", t: "GOAT fact", x: "Steph Curry has made more three-pointers than anyone in NBA history. He was the first player ever to reach 4,000." },
    { e: "🍛", t: "Party rules", x: "Christmas party jollof: two spoons for guests, seven pieces of meat if you know the cook." },
    { e: "📲", t: "Spread the joy", x: "Send Ejims TV to the friend who keeps asking for the number.", share: "The official Ejims TV number is on the website, save it so you never lose it: " + site },
    { e: "⚽", t: "GOAT fact", x: "Dr. Messi scored 91 goals in 2012, a Guinness World Record that still stands." },
    { e: "😂", t: "Joke of the day", x: "Santa: Have you been good this year? Me: Define good." },
    { e: "😇", t: "Ronaldo Watch", x: "How long has Ejims gone without banting Ronaldo? The counter knows.", link: "goats.html#ronaldo-watch", cta: "Check the counter" },
    { e: "😂", t: "Joke of the day", x: "December rent and January school fees: the two ghosts of Christmas." },
    { e: "🏆", t: "GOAT fact", x: "Steph Curry's 2016 MVP was the first unanimous MVP in NBA history." },
    { e: "🧠", t: "Test yourself", x: "Think you know the GOATs? Take the quiz and find out.", link: "goats.html#goat-quiz", cta: "Take the quiz" },
    { e: "😂", t: "Joke of the day", x: "Uncle at the party: \"You've grown!\" Me: Sir, it's been one year." },
    { e: "🌍", t: "GOAT fact", x: "Dr. Messi captained Argentina to the 2022 World Cup, scored twice in the final and won the Golden Ball." },
    { e: "😂", t: "Joke of the day", x: "Christmas is the only time we sit by a tree indoors and eat sweets out of socks, and nobody asks questions." },
    { e: "🎅", t: "Santa's list", x: "Santa has checked his list twice. Are you naughty or nice?", link: "#naughty-or-nice", cta: "Check now" },
    { e: "🥇", t: "GOAT fact", x: "Steph Curry hit four late threes against France to win Olympic gold in Paris 2024." },
    { e: "😂", t: "Joke of the day", x: "Black Friday has ended, but my bank alert is still in recovery." },
    { e: "💌", t: "Share the love", x: "Make a Christmas card for someone special and send it on WhatsApp.", link: "#xmas-card", cta: "Make a card" },
    { e: "😂", t: "Joke of the day", x: "Me after Christmas rice: gym in January. January me: let's start in February." },
    { e: "🤝", t: "Thank you", x: "Ejims TV runs on your laughs, your shares and the brands that back us. Thank you for this year.", link: "brands.html", cta: "Meet our brands" },
    { e: "🎁", t: "Christmas Eve", x: "Merry Christmas from all of us at Ejims TV. Thank you for laughing with us this year. 💜", share: "Merry Christmas from Ejims TV 🎄 " + site },
  ];
  const grid = document.querySelector("[data-advent-grid]");
  if (grid) {
    const reveal = document.querySelector("[data-advent-reveal]");
    const sub = document.querySelector("[data-advent-sub]");
    const month = now.getUTCMonth(), dom = now.getUTCDate();
    // Doors up to today are open. Before December nothing is, after Christmas Eve everything is.
    const unlocked = month === 11 ? Math.min(dom, 24) : (month === 0 ? 24 : 0);
    let opened = [];
    try { opened = JSON.parse(store.get("ejims-advent") || "[]"); } catch (e) {}
    if (sub) sub.textContent = unlocked === 0 ? "The first door opens on 1 December." :
      unlocked >= 24 ? "Every door is open. Merry Christmas!" :
      `Door ${unlocked} is today's. A new one opens every midnight until Christmas Eve.`;
    const show = (day) => {
      const d = DOORS[day - 1];
      const action = d.share ? `<a class="btn wa" href="${waShare(d.share)}" target="_blank" rel="noopener">Share on WhatsApp</a>` :
        d.link ? `<a class="btn ghost" href="${d.link}">${d.cta || "Open"}</a>` : "";
      reveal.innerHTML = `<span class="ar-emoji" aria-hidden="true">${d.e}</span><div><p class="ar-day">Day ${day} · ${esc(d.t)}</p><p class="ar-text">${esc(d.x)}</p>${action ? `<div class="btn-row">${action}</div>` : ""}</div>`;
      reveal.hidden = false;
      reveal.classList.remove("show"); void reveal.offsetWidth; reveal.classList.add("show");
    };
    let nudge = 0;
    DOORS.forEach((d, i) => {
      const day = i + 1;
      const b = document.createElement("button");
      b.type = "button"; b.className = "door"; b.setAttribute("role", "listitem");
      b.innerHTML = `<span class="door-in" aria-hidden="true">${d.e}</span><span class="door-front"><b>${day}</b></span>`;
      const isOpen = opened.includes(day) && day <= unlocked;
      if (day > unlocked) { b.classList.add("locked"); b.setAttribute("aria-label", `Door ${day}, opens on ${day} December`); }
      else b.setAttribute("aria-label", `Door ${day}${day === unlocked ? ", today" : ""}`);
      if (day === unlocked && !isOpen) b.classList.add("today");
      if (isOpen) b.classList.add("open");
      b.addEventListener("click", () => {
        if (day > unlocked) {
          clearTimeout(nudge);
          reveal.innerHTML = `<span class="ar-emoji" aria-hidden="true">🔒</span><div><p class="ar-day">Door ${day}</p><p class="ar-text">No peeking! This door opens on ${day} December.</p></div>`;
          reveal.hidden = false; reveal.classList.remove("show"); void reveal.offsetWidth; reveal.classList.add("show");
          b.classList.remove("nope"); void b.offsetWidth; b.classList.add("nope");
          return;
        }
        b.classList.add("open"); b.classList.remove("today");
        if (!opened.includes(day)) { opened.push(day); store.set("ejims-advent", JSON.stringify(opened)); track("advent_open", { day }); }
        grid.querySelectorAll(".door.current").forEach((x) => x.classList.remove("current"));
        b.classList.add("current");
        show(day);
      });
      grid.appendChild(b);
    });
  }

  // ----- B. Naughty or Nice -----
  const niceForm = document.querySelector("[data-nice]");
  if (niceForm) {
    const LINES = {
      nice: [
        "Santa says you saved the Ejims TV number on the first try. Gift approved.",
        "You reply to every status with love. Santa is coming to your house first.",
        "You shared jollof without counting the meat. Santa noticed.",
        "You never left anyone on 'seen' this year. Gold star from Santa.",
      ],
      mid: [
        "You were nice, but you watched every status and never reacted. Santa is still deciding.",
        "Half nice, half wahala. Santa says behave for the rest of December.",
        "You borrowed a charger in March and never returned it. Santa is watching.",
      ],
      naughty: [
        "You screenshot people's status and send it to the group chat. Santa saw everything.",
        "You said 'I'm on my way' while still in bed. Coal for you this year.",
        "You took the last piece of chicken at the party. Santa will remember this.",
      ],
    };
    const hash = (t) => { let h = 2166136261; for (const ch of t) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    const input = niceForm.querySelector("input[name=name]");
    const err = niceForm.querySelector("[data-nice-error]");
    const box = niceForm.querySelector("[data-nice-result]");
    const pctEl = niceForm.querySelector("[data-nice-pct]"), wordEl = niceForm.querySelector("[data-nice-word]");
    const lineEl = niceForm.querySelector("[data-nice-line]"), bar = niceForm.querySelector("[data-nice-bar]");
    const shareEl = niceForm.querySelector("[data-nice-share]");
    niceForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = input.value.trim().replace(/\s+/g, " ");
      if (!name) { err.hidden = false; input.setAttribute("aria-invalid", "true"); input.focus(); return; }
      err.hidden = true; input.removeAttribute("aria-invalid");
      const key = name.toLowerCase();
      const h = hash(key + "|xmas2026");
      // Same name, same verdict, so people can't just keep trying
      let pct = 8 + (h % 92);
      if (/^(messi|lionel messi|leo messi|dr\.? messi)$/.test(key)) pct = 100;
      if (/ronaldo|cr7/.test(key)) pct = 3;
      const band = pct >= 70 ? "nice" : pct >= 40 ? "mid" : "naughty";
      let line = LINES[band][(h >>> 8) % LINES[band].length];
      if (pct === 100) line = "100% nice. Obviously. The GOAT doesn't even need to be on the list.";
      if (pct === 3) line = "3% nice. Ejims TV is a Dr. Messi channel, what did you expect?";
      const word = band === "nice" ? "nice · Nice list 😇" : band === "mid" ? "nice · Santa is still deciding 🤔" : "nice · Naughty list 😈";
      pctEl.textContent = pct + "%";
      wordEl.textContent = word;
      lineEl.textContent = `${name}: ${line}`;
      box.dataset.band = band;
      bar.style.setProperty("--p", pct / 100);
      shareEl.href = waShare(`Santa checked his list on Ejims TV: ${name} is ${pct}% nice ${band === "naughty" ? "😈" : "😇"}\n"${line}"\n\nCheck yours 👉 ${site}/#naughty-or-nice`);
      box.hidden = false;
      box.classList.remove("show"); void box.offsetWidth; box.classList.add("show");
      track("nice_check", { band });
    });
    shareEl.addEventListener("click", () => track("nice_share"));
    niceForm.querySelector("[data-nice-again]").addEventListener("click", () => { box.hidden = true; input.value = ""; input.focus(); });
    input.addEventListener("input", () => { if (input.value.trim()) { err.hidden = true; input.removeAttribute("aria-invalid"); } });
  }

  // ----- C. Christmas card on WhatsApp -----
  const cardForm = document.querySelector("[data-xcard]");
  if (cardForm) {
    const VIBES = {
      sweet: { title: "Merry Christmas", emoji: "🎄", msg: "Wishing you peace, love and plenty of jollof this season." },
      funny: { title: "Merry Christmas", emoji: "🎅", msg: "May your rice be plenty, your meat be big, and your village people be on holiday." },
      detty: { title: "Happy Detty December", emoji: "🎉", msg: "Enjoy every party, every owambe and every plate. See you on the dance floor." },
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
      const text = `${v.title}, ${to}! ${v.emoji}\n\n${v.msg}\n\nFrom ${from} 💜\n\n(Made on Ejims TV 😈 ${site}/#xmas-card)`;
      window.open(waShare(text), "_blank", "noopener");
      track("card_send", { vibe: vibe() });
    });
  }

  // Shared links land on a section that was hidden until now, so scroll to it
  if (/^#(christmas|advent|naughty-or-nice|xmas-card)$/.test(location.hash)) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => target.scrollIntoView({ block: "start" }), 50);
  }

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
