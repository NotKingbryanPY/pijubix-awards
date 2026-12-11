(function () {
  "use strict";

  const C = window.AWARDS_CONFIG;
  const Store = window.Store;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const app = $("#app");
  const NOMS = C.nominees;
  const CATS = C.categories;
  const byId = Object.fromEntries(NOMS.map((n) => [n.id, n]));
  const groupOf = Object.fromEntries(C.groups.map((g) => [g.id, g]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IMG = window.PIJUBIX_IMG || {};

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const firstName = (n) => n.name.split(" ")[0];
  const aliasTag = (n, cls = "") => (n && n.alias ? `<em class="alias ${cls}">“${esc(n.alias)}”</em>` : "");
  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const hue = (id) => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------- SVG ---------------- */
  const SVG = {
    trophy: `
<svg class="trophy" viewBox="0 0 120 210" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbf0c9"/><stop offset=".45" stop-color="#d6b56d"/><stop offset="1" stop-color="#8a6a2c"/>
    </linearGradient>
    <linearGradient id="tf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d6b56d" stop-opacity=".28"/><stop offset="1" stop-color="#d6b56d" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g stroke="url(#tg)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path class="draw fillable" pathLength="1" d="M32 44 H88 Q88 104 60 118 Q32 104 32 44 Z"/>
    <path class="draw" pathLength="1" d="M32 56 Q14 56 16 72 Q18 88 38 92"/>
    <path class="draw" pathLength="1" d="M88 56 Q106 56 104 72 Q102 88 82 92"/>
    <path class="draw" pathLength="1" d="M55 118 L52 158 H68 L65 118"/>
    <path class="draw" pathLength="1" d="M40 158 H80 V170 H40 Z"/>
    <path class="draw" pathLength="1" d="M30 170 H90 V186 H30 Z"/>
    <path class="draw spark" pathLength="1" d="M60 8 L63 22 L76 25 L63 28 L60 42 L57 28 L44 25 L57 22 Z"/>
  </g>
</svg>`,
    "trophy-mini": `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 7h14c0 7-3 10-7 11-4-1-7-4-7-11zM14 18h4l1 6h-6zM11 25h10v2H11z" fill="currentColor"/></svg>`,
    sparkle: `<svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill="currentColor"/></svg>`,
    laurel: (() => {
      const P0 = [46, 120], P1 = [2, 72], P2 = [30, 4];
      const B = (t) => [0, 1].map((k) => (1 - t) ** 2 * P0[k] + 2 * (1 - t) * t * P1[k] + t * t * P2[k]);
      const D = (t) => [0, 1].map((k) => 2 * (1 - t) * (P1[k] - P0[k]) + 2 * t * (P2[k] - P1[k]));
      let leaves = "";
      for (let i = 0; i < 8; i++) {
        const t = 0.06 + i * 0.12;
        const [x, y] = B(t).map((v) => v.toFixed(1));
        const [dx, dy] = D(t);
        const a = (Math.atan2(dy, dx) * 180) / Math.PI;
        const s = 1 - t * 0.35;
        const leaf = (rot) => `<ellipse cx="${x}" cy="${y}" rx="${(10 * s).toFixed(1)}" ry="${(3.9 * s).toFixed(1)}" transform="rotate(${(a + rot).toFixed(1)} ${x} ${y}) translate(${(8.5 * s).toFixed(1)} 0)"/>`;
        leaves += leaf(-38) + leaf(38);
      }
      return `<svg class="laurel" viewBox="0 0 60 124" aria-hidden="true"><defs><linearGradient id="lgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#f5bd1e"/><stop offset="1" stop-color="#a8700a"/></linearGradient></defs><path d="M${P0} Q${P1} ${P2}" fill="none" stroke="url(#lgold)" stroke-width="2.4" stroke-linecap="round"/><g fill="url(#lgold)">${leaves}</g></svg>`;
    })(),
    check: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`
  };
  function hydrateSvg(root = document) {
    $$("[data-svg]", root).forEach((el) => { el.innerHTML = SVG[el.dataset.svg] || ""; el.removeAttribute("data-svg"); });
  }

  // Las fotos son sorpresa: solo se muestran en resultados y en la ceremonia (show = true).
  function portrait(n, cls = "", show = false) {
    if (!n) return `<div class="portrait empty ${cls}"><div class="pin"></div></div>`;
    const photo = show && n.photo;
    const inner = photo
      ? `<img src="${esc(n.photo)}" alt="${esc(n.name)}">`
      : `<span>${esc(initials(n.name))}</span>`;
    return `<div class="portrait ${photo ? "" : "mono"} ${cls}" style="--h:${hue(n.id)}"><div class="pin">${inner}</div></div>`;
  }
  // Retrato con laureles a los lados (ganadores, siempre con foto)
  const laureled = (n, cls) => `<div class="laureled ${cls}">${SVG.laurel}${portrait(n, cls, true)}${SVG.laurel}</div>`;
  // "Marcos «El Chino» Mojica"
  const aliasName = (n) => {
    if (!n.alias) return n.name;
    const [first, ...rest] = n.name.split(" ");
    return `${first} «${n.alias}»${rest.length ? " " + rest.join(" ") : ""}`;
  };
  const listJoin = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " y " + arr[arr.length - 1]);

  // Estrellitas y polvo dorado del hero (posiciones fijas, pseudoaleatorias)
  function rnd(seed) { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  function sparkleField(n = 16, seed = 7) {
    const r = rnd(seed);
    return Array.from({ length: n }, () =>
      `<i style="--x:${(r() * 100).toFixed(1)}%;--y:${(r() * 100).toFixed(1)}%;--s:${(8 + r() * 18).toFixed(0)}px;--d:${(r() * 4).toFixed(2)}s;--t:${(2.4 + r() * 3).toFixed(2)}s">${SVG.sparkle}</i>`).join("");
  }
  function dustField(n = 28, seed = 3) {
    const r = rnd(seed);
    return Array.from({ length: n }, () =>
      `<b style="--x:${(r() * 100).toFixed(1)}%;--s:${(2 + r() * 3).toFixed(1)}px;--d:${(-r() * 14).toFixed(2)}s;--t:${(9 + r() * 9).toFixed(1)}s;--o:${(0.3 + r() * 0.6).toFixed(2)}"></b>`).join("");
  }

  /* ---------------- Datos ---------------- */
  let DB = { votes: {}, state: { phase: "voting", revealed: [] }, clash: { picks: {} } };

  // Ganadores de Clash Royale: { premioId: [ids] } o "skip" si se saltó
  function normClash(c) {
    const picks = (c && c.picks) || {};
    const out = {};
    Object.keys(picks).forEach((k) => {
      const v = picks[k];
      out[k] = v === "skip" ? "skip" : Array.isArray(v) ? v.filter(Boolean) : v && typeof v === "object" ? Object.values(v).filter(Boolean) : [];
    });
    return { picks: out };
  }

  function normState(s) {
    s = Object.assign({ phase: "voting", revealed: [] }, s || {});
    if (!Array.isArray(s.revealed)) s.revealed = Object.values(s.revealed || {});
    s.revealed = s.revealed.filter(Boolean);
    return s;
  }
  async function refresh() {
    const [votes, state, clash] = await Promise.all([Store.get("votes"), Store.get("state"), Store.get("clash")]);
    DB = { votes: votes || {}, state: normState(state), clash: normClash(clash) };
    return DB;
  }
  async function saveState() { await Store.put("state", DB.state); }

  const isRevealed = (cid) => DB.state.revealed.includes(cid);
  const votersDone = () => NOMS.filter((n) => DB.votes[n.id]);

  function tally(cid) {
    const counts = {};
    Object.values(DB.votes).forEach((b) => {
      const v = b && b[cid];
      if (v && byId[v]) counts[v] = (counts[v] || 0) + 1;
    });
    const vals = Object.values(counts);
    const max = vals.length ? Math.max(...vals) : 0;
    const winners = max ? Object.keys(counts).filter((k) => counts[k] === max) : [];
    return { counts, max, winners, total: vals.reduce((a, b) => a + b, 0) };
  }
  function awardsByPerson(onlyRevealed = true) {
    const m = {};
    NOMS.forEach((n) => (m[n.id] = 0));
    CATS.forEach((c) => {
      if (onlyRevealed && !isRevealed(c.id)) return;
      tally(c.id).winners.forEach((w) => (m[w] += 1));
    });
    return m;
  }

  /* ---------------- Utilidades UI ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  let io;
  function observeReveals(root = document) {
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    }
    $$(".reveal:not(.in)", root).forEach((el) => io.observe(el));
  }

  function bindTilt(root = document) {
    if (reduceMotion || !window.matchMedia("(hover: hover)").matches) return;
    $$(".tilt", root).forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
        el.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        el.style.setProperty("--mx", ((x + 0.5) * 100).toFixed(1) + "%");
        el.style.setProperty("--my", ((y + 0.5) * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  /* Confeti dorado */
  const fx = $("#fx");
  const ctx = fx.getContext("2d");
  let parts = [], fxRunning = false;
  function sizeFx() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; }
  sizeFx();
  addEventListener("resize", sizeFx);
  function burst(x = innerWidth / 2, y = innerHeight / 2, n = 140) {
    if (reduceMotion) return;
    const golds = ["#fbf0c9", "#e9cf8c", "#d6b56d", "#b38f45", "#ffffff"];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 4 + Math.random() * 11;
      parts.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6,
        w: 3 + Math.random() * 6, h: 6 + Math.random() * 10,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        c: golds[(Math.random() * golds.length) | 0], life: 1, decay: 0.006 + Math.random() * 0.01
      });
    }
    if (!fxRunning) { fxRunning = true; requestAnimationFrame(stepFx); }
  }
  function stepFx() {
    const d = devicePixelRatio;
    ctx.clearRect(0, 0, fx.width, fx.height);
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
    parts.forEach((p) => {
      p.vy += 0.28; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
      ctx.translate(p.x * d, p.y * d); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect((-p.w / 2) * d, (-p.h / 2) * d, p.w * d, p.h * Math.abs(Math.cos(p.r * 2)) * d);
      ctx.restore();
    });
    if (parts.length) requestAnimationFrame(stepFx); else { fxRunning = false; ctx.clearRect(0, 0, fx.width, fx.height); }
  }

  /* Polling para ver cambios en vivo */
  let pollTimer = null;
  function startPoll(onChange) {
    stopPoll();
    pollTimer = setInterval(async () => {
      const before = JSON.stringify(DB);
      const prev = JSON.parse(before);
      try { await refresh(); } catch (e) { return; }
      if (JSON.stringify(DB) !== before) onChange(prev);
    }, Store.remote ? 3500 : 1500);
  }
  function stopPoll() { if (pollTimer) clearInterval(pollTimer); pollTimer = null; }

  function statusPill() {
    const p = DB.state.phase;
    const label = p === "voting" ? "Votación abierta" : DB.state.revealed.length >= CATS.length ? "Ceremonia concluida" : DB.state.revealed.length ? "Ceremonia en curso" : "Votación cerrada";
    return `<span class="pill ${p === "voting" ? "live" : "closed"}"><i></i>${label}</span>`;
  }

  /* =======================================================
     VISTA: INICIO
     ======================================================= */
  function viewHome() {
    const ticker = NOMS.map((n, i) => `<span class="${i % 2 ? "outline" : "fill"}">${esc(n.name)}</span><b>${SVG.sparkle}</b>`).join("");
    const groups = C.groups.map((g, gi) => {
      const cats = CATS.filter((c) => c.group === g.id);
      if (!cats.length) return "";
      return `
      <div class="cat-group">
        <div class="cat-group-head reveal">
          <span class="roman">${ROMAN[gi]}</span>
          <h3>${esc(g.name)}</h3>
          <span class="note">${esc(g.note || "")}</span>
        </div>
        <div class="cat-grid">
          ${cats.map((c) => {
            const idx = CATS.indexOf(c) + 1;
            return `
            <article class="cat-card tilt reveal ${c.grand ? "grand" : ""}" data-n="${pad(idx)}" style="--d:${(idx % 4) * 70}ms">
              <div class="cat-num">${pad(idx)}</div>
              ${c.grand ? `<div class="grand-tag">Premio mayor</div>` : ""}
              <h4>${esc(c.title)}</h4>
              <p>${esc(c.desc)}</p>
              <div class="cat-noms">${NOMS.map((n) => portrait(n, "xs")).join("")}</div>
            </article>`;
          }).join("")}
        </div>
      </div>`;
    }).join("");

    app.innerHTML = `
    <section class="hero">
      <div class="beams" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="hero-rays" aria-hidden="true"></div>
      <div class="halo" aria-hidden="true"></div>
      <div class="dust" aria-hidden="true">${dustField()}</div>
      <div class="sparkles" aria-hidden="true">${sparkleField()}</div>
      <div class="hero-inner">
        <p class="eyebrow hero-in" style="--d:100ms">${SVG.sparkle} Edición ${esc(C.edition)} · Ceremonia oficial ${SVG.sparkle}</p>
        <h1 class="logo-wrap hero-in" style="--d:200ms">
          <img class="logo" src="${IMG.logo}" alt="${esc(C.title)} ${esc(C.edition)}">
          <span class="logo-shine" aria-hidden="true" style="-webkit-mask-image:url(${IMG.logo});mask-image:url(${IMG.logo})"></span>
        </h1>
        <p class="tagline hero-in" style="--d:700ms">${esc(C.tagline)}</p>
        <div class="hero-meta hero-in" style="--d:850ms">
          <span data-status>${statusPill()}</span>
          <span class="date" data-countdown>${C.ceremonyDate ? "" : "Fecha por anunciar"}</span>
        </div>
        <div class="cta hero-in" style="--d:1000ms">
          <a class="btn gold" href="#/votar">Emitir mi voto</a>
          <a class="btn ghost" href="#/resultados">Ver resultados</a>
        </div>
      </div>
      <a class="scroll-cue" href="#nominados" data-scroll aria-label="Bajar"><span></span></a>
    </section>

    <div class="marquee" aria-hidden="true"><div class="track">${ticker}${ticker}${ticker}${ticker}</div></div>

    <section class="section" id="nominados">
      <header class="sec-head reveal">
        <span class="kicker">Los nominados</span>
        <h2>Clase de <em>${esc(C.edition)}</em></h2>
        <p>${NOMS.length} personas. ${CATS.length} premios. Ningún abogado.</p>
      </header>
      <div class="nom-grid">
        ${NOMS.map((n, i) => `
          <figure class="nom-card tilt reveal" style="--d:${i * 90}ms">
            ${portrait(n, "lg")}
            <figcaption>
              <span class="nom-label">Nominado</span>
              <strong>${esc(n.name)}</strong>
              <span class="nom-sub">Presente en ${CATS.length} categorías</span>
            </figcaption>
          </figure>`).join("")}
      </div>
    </section>

    <section class="section" id="categorias">
      <header class="sec-head reveal">
        <span class="kicker">Las categorías</span>
        <h2>${CATS.length} distinciones, <em>cero piedad</em></h2>
        <p>Cada categoría fue evaluada por un comité de expertos. El comité es Pijubix.</p>
      </header>
      ${groups}
    </section>

    <section class="section jury">
      <div class="jury-card reveal">
        <div class="jury-mascot"><div class="jm-rays" aria-hidden="true"></div><img src="${IMG.mascot}" alt="Pijubix"></div>
        <div class="jury-text">
          <span class="kicker">El jurado</span>
          <h2>Pijubix, <em>presidente del jurado</em></h2>
          <p>Experiencia: toda. Imparcialidad: cuestionable. Asiste con corona y lentes oscuros porque la ocasión lo amerita y porque no quiere que le vean la cara cuando anuncie al ganador.</p>
          <ol class="rules">
            <li>Cada miembro emite un voto por categoría.</li>
            <li>${C.allowSelfVote ? "Votar por uno mismo está permitido, pero el jurado juzga." : "No se permite votar por uno mismo. El jurado lo sabría."}</li>
            <li>Gana la mayoría. Los empates se comparten con dignidad.</li>
            <li>Los resultados se revelan en ceremonia, sobre por sobre.</li>
          </ol>
        </div>
      </div>
    </section>

    <section class="section final-cta reveal">
      <h2>La historia la escriben <em>los votos.</em></h2>
      <a class="btn gold lg" href="#/votar">Ir a votar</a>
    </section>`;

    bindTilt(app);
    observeReveals(app);
    const cue = $("[data-scroll]", app);
    cue.addEventListener("click", (e) => { e.preventDefault(); $("#nominados").scrollIntoView({ behavior: "smooth" }); });
    startCountdown();
    refresh().then(() => { const s = $("[data-status]", app); if (s) s.innerHTML = statusPill(); }).catch(() => {});
  }

  let cdTimer;
  function startCountdown() {
    clearInterval(cdTimer);
    if (!C.ceremonyDate) return;
    const target = new Date(C.ceremonyDate).getTime();
    const tick = () => {
      const el = $("[data-countdown]");
      if (!el) return clearInterval(cdTimer);
      let ms = target - Date.now();
      if (isNaN(target)) { el.textContent = "Fecha por anunciar"; return; }
      if (ms <= 0) { el.textContent = "Es esta noche"; return; }
      const d = Math.floor(ms / 864e5); ms -= d * 864e5;
      const h = Math.floor(ms / 36e5); ms -= h * 36e5;
      const m = Math.floor(ms / 6e4); const s = Math.floor((ms - m * 6e4) / 1000);
      el.innerHTML = `<b>${d}</b>d <b>${pad(h)}</b>h <b>${pad(m)}</b>m <b>${pad(s)}</b>s`;
    };
    tick();
    cdTimer = setInterval(tick, 1000);
  }

  /* =======================================================
     VISTA: VOTAR
     ======================================================= */
  async function viewVote() {
    app.innerHTML = `<section class="page"><div class="loader"><span></span>Abriendo la urna…</div></section>`;
    try { await refresh(); } catch (e) { return errorView(e); }

    if (DB.state.phase !== "voting") {
      app.innerHTML = `
      <section class="page center">
        <div class="seal-wrap">${sealSVG()}</div>
        <span class="kicker">Votación cerrada</span>
        <h1 class="page-title">Los sobres ya están <em>sellados</em></h1>
        <p class="lead">El jurado tiene los votos bajo custodia. Nadie entra, nadie sale.</p>
        <a class="btn gold" href="#/resultados">Ver resultados</a>
      </section>`;
      return;
    }

    let voter = localStorage.getItem("premios-voter");
    if (voter && !byId[voter]) voter = null;
    let draft = {};
    let idx = 0;
    const options = () => NOMS.filter((n) => C.allowSelfVote || n.id !== voter);
    const draftKey = () => "premios-draft::" + voter;
    const saveDraft = () => localStorage.setItem(draftKey(), JSON.stringify(draft));
    const loadDraft = () => {
      const existing = DB.votes[voter];
      let local = null;
      try { local = JSON.parse(localStorage.getItem(draftKey())); } catch (e) {}
      draft = Object.assign({}, existing || {}, local || {});
      delete draft._ts;
      Object.keys(draft).forEach((k) => { if (!byId[draft[k]] || (!C.allowSelfVote && draft[k] === voter)) delete draft[k]; });
    };
    const answered = () => CATS.filter((c) => draft[c.id]).length;

    function renderWho() {
      app.innerHTML = `
      <section class="page">
        <header class="page-head">
          <span class="kicker">Paso 1 · Identificación</span>
          <h1 class="page-title">¿Quién <em>eres?</em></h1>
          <p class="lead">Sé honesto. El jurado lo sabrá.</p>
        </header>
        <div class="who-grid">
          ${NOMS.map((n, i) => `
            <button class="who-card tilt" data-who="${n.id}" style="--d:${i * 70}ms">
              ${portrait(n, "md")}
              <strong>${esc(n.name)}</strong>
              ${DB.votes[n.id] ? `<span class="badge">${SVG.check} Ya votó</span>` : `<span class="badge muted">Pendiente</span>`}
            </button>`).join("")}
        </div>
        <div class="confirm-bar" data-bar>
          <div class="cb-info" data-info><span class="cb-hint">Toca tu nombre para elegirte</span></div>
          <button class="btn gold" data-act="confirm-who" disabled>Continuar</button>
        </div>
      </section>`;
      bindTilt(app);
      let chosen = null;
      const bar = $("[data-bar]", app), info = $("[data-info]", app), go = $("[data-act=confirm-who]", app);
      $$("[data-who]", app).forEach((b) => b.addEventListener("click", () => {
        chosen = b.dataset.who;
        $$("[data-who]", app).forEach((x) => x.classList.toggle("sel", x === b));
        const n = byId[chosen];
        info.innerHTML = `${portrait(n, "xs")}<span><small>Vas a votar como</small><b>${esc(n.name)}</b></span>`;
        go.disabled = false;
        go.textContent = "Sí, soy yo";
        bar.classList.add("ready");
      }));
      go.addEventListener("click", () => {
        if (!chosen) return;
        voter = chosen;
        localStorage.setItem("premios-voter", voter);
        loadDraft();
        if (DB.votes[voter]) { renderReview(true); return; }
        idx = CATS.findIndex((c) => !draft[c.id]);
        if (idx < 0) idx = 0;
        renderBallot(1);
      });
    }

    function renderBallot(dir = 1) {
      const c = CATS[idx];
      const g = groupOf[c.group] || { name: "" };
      const pct = Math.round((answered() / CATS.length) * 100);
      app.innerHTML = `
      <section class="page ballot">
        <div class="ballot-top">
          <button class="link" data-act="who">← ${esc(firstName(byId[voter]))} · cambiar</button>
          <span class="ballot-count">${pad(idx + 1)} <i>/</i> ${pad(CATS.length)}</span>
        </div>
        <div class="progress"><span style="width:${pct}%"></span></div>
        <div class="dots">${CATS.map((cc, i) => `<button class="dot ${draft[cc.id] ? "done" : ""} ${i === idx ? "cur" : ""}" data-go="${i}" aria-label="${esc(cc.title)}"></button>`).join("")}</div>

        <div class="ballot-card ${dir > 0 ? "from-right" : "from-left"} ${c.grand ? "grand" : ""}">
          <span class="kicker">${esc(g.name)}${c.grand ? " · Premio mayor" : ""}</span>
          <h1 class="ballot-title">${esc(c.title)}</h1>
          <p class="lead">${esc(c.desc)}</p>
          <div class="opt-grid">
            ${options().map((n, i) => `
              <button class="opt ${draft[c.id] === n.id ? "sel voted" : ""}" data-pick="${n.id}" style="--d:${120 + i * 60}ms">
                ${portrait(n, "md")}
                <span class="opt-name">${esc(n.name)}</span>
                <span class="opt-check">${SVG.check}</span>
              </button>`).join("")}
          </div>
        </div>

        <div class="confirm-bar" data-bar>
          <div class="cb-info" data-info></div>
          <button class="btn gold" data-act="confirm"></button>
        </div>

        <div class="ballot-nav">
          <button class="btn ghost" data-act="prev" ${idx === 0 ? "disabled" : ""}>Anterior</button>
          ${answered() === CATS.length
            ? `<button class="btn gold" data-act="review">Revisar y sellar</button>`
            : `<button class="btn ghost" data-act="next">${idx === CATS.length - 1 ? "Revisar" : "Siguiente"}</button>`}
        </div>
      </section>`;

      /* Tocar solo selecciona; el voto cuenta al pulsar "Confirmar voto". */
      let pending = draft[c.id] || null;
      const bar = $("[data-bar]", app), info = $("[data-info]", app), confirmBtn = $("[data-act=confirm]", app);
      const advance = () => {
        const nextIdx = CATS.findIndex((cc, i) => i > idx && !draft[cc.id]);
        const anyLeft = CATS.findIndex((cc) => !draft[cc.id]);
        if (nextIdx >= 0) { idx = nextIdx; renderBallot(1); }
        else if (anyLeft >= 0) { idx = anyLeft; renderBallot(1); }
        else renderReview();
      };
      const paintBar = () => {
        const n = byId[pending];
        const done = pending && draft[c.id] === pending;
        bar.classList.toggle("ready", !!pending && !done);
        bar.classList.toggle("done", !!done);
        info.innerHTML = !n
          ? `<span class="cb-hint">Toca a un nominado para elegirlo</span>`
          : `${portrait(n, "xs")}<span><small>${done ? "Tu voto" : draft[c.id] ? "Cambiar voto a" : "Vas a votar por"}</small><b>${esc(n.name)}</b></span>`;
        confirmBtn.disabled = !n;
        confirmBtn.innerHTML = done ? `${SVG.check} Confirmado · Seguir` : "Confirmar voto";
      };
      paintBar();
      $$("[data-pick]", app).forEach((b) => b.addEventListener("click", () => {
        pending = b.dataset.pick;
        $$("[data-pick]", app).forEach((x) => { x.classList.toggle("sel", x === b); x.classList.toggle("voted", x === b && draft[c.id] === pending); });
        paintBar();
      }));
      confirmBtn.addEventListener("click", () => {
        if (!pending) return;
        if (draft[c.id] === pending) { advance(); return; }
        draft[c.id] = pending;
        saveDraft();
        const b = $(`[data-pick="${pending}"]`, app);
        if (b) { b.classList.add("voted", "pop"); }
        paintBar();
        confirmBtn.disabled = true;
        setTimeout(advance, 650);
      });
      $$("[data-go]", app).forEach((b) => b.addEventListener("click", () => { const to = +b.dataset.go; const d = to >= idx ? 1 : -1; idx = to; renderBallot(d); }));
      $("[data-act=who]", app).addEventListener("click", renderWho);
      const prev = $("[data-act=prev]", app);
      prev && prev.addEventListener("click", () => { if (idx > 0) { idx--; renderBallot(-1); } });
      const next = $("[data-act=next]", app);
      next && next.addEventListener("click", () => { if (idx < CATS.length - 1) { idx++; renderBallot(1); } else renderReview(); });
      const rev = $("[data-act=review]", app);
      rev && rev.addEventListener("click", () => renderReview());
    }

    function renderReview(already = false) {
      const complete = answered() === CATS.length;
      app.innerHTML = `
      <section class="page">
        <header class="page-head">
          <span class="kicker">${already ? "Tu boleta registrada" : "Último paso"}</span>
          <h1 class="page-title">Revisa tu <em>boleta</em></h1>
          <p class="lead">${already ? "Ya votaste. Puedes cambiar tus votos mientras la votación siga abierta." : "Toca cualquier categoría para cambiar tu elección."}</p>
        </header>
        <div class="review-list">
          ${CATS.map((c, i) => {
            const n = byId[draft[c.id]];
            return `
            <button class="review-row reveal" data-edit="${i}" style="--d:${i * 30}ms">
              <span class="rr-num">${pad(i + 1)}</span>
              <span class="rr-title">${esc(c.title)}</span>
              <span class="rr-pick">${n ? `${portrait(n, "xs")}<span>${esc(n.name)}</span>` : `<span class="missing">Sin elegir</span>`}</span>
            </button>`;
          }).join("")}
        </div>
        <div class="review-actions">
          <button class="btn ghost" data-act="who">Cambiar de persona</button>
          <button class="btn gold lg" data-act="submit" ${complete ? "" : "disabled"}>${already ? "Actualizar mis votos" : "Sellar y enviar votos"}</button>
        </div>
        ${complete ? "" : `<p class="hint center-text">Faltan ${CATS.length - answered()} categorías por votar.</p>`}
      </section>`;
      observeReveals(app);
      $$("[data-edit]", app).forEach((b) => b.addEventListener("click", () => { idx = +b.dataset.edit; renderBallot(1); }));
      $("[data-act=who]", app).addEventListener("click", renderWho);
      $("[data-act=submit]", app).addEventListener("click", submit);
    }

    async function submit() {
      const btn = $("[data-act=submit]", app);
      btn.disabled = true;
      btn.textContent = "Sellando…";
      try {
        const st = normState(await Store.get("state"));
        if (st.phase !== "voting") { toast("La votación acaba de cerrarse. Llegaste tarde."); return viewVote(); }
        await Store.put("votes/" + voter, Object.assign({}, draft, { _ts: Date.now() }));
        localStorage.removeItem(draftKey());
        renderDone();
      } catch (e) {
        btn.disabled = false;
        btn.textContent = "Reintentar";
        toast("No se pudo guardar: " + e.message);
      }
    }

    function renderDone() {
      app.innerHTML = `
      <section class="page center done">
        <div class="envelope">
          <div class="env-back"></div>
          <div class="env-letter"><span>Boleta oficial</span><b>${esc(byId[voter].name)}</b><i>${CATS.length} votos</i></div>
          <div class="env-front"></div>
          <div class="env-flap"></div>
          <div class="env-seal">${SVG["trophy-mini"]}</div>
        </div>
        <div class="stamp">Aprobado<small>Pijubix · Presidente del Jurado</small></div>
        <h1 class="page-title">Votos <em>sellados</em></h1>
        <p class="lead">Tu boleta está bajo custodia del jurado. Nos vemos en la ceremonia.</p>
        <div class="cta"><a class="btn gold" href="#/resultados">Ver resultados</a><a class="btn ghost" href="#/">Inicio</a></div>
      </section>`;
      setTimeout(() => burst(innerWidth / 2, innerHeight * 0.35, 160), 1500);
    }

    if (voter) {
      loadDraft();
      if (DB.votes[voter]) renderReview(true);
      else { idx = Math.max(0, CATS.findIndex((c) => !draft[c.id])); renderBallot(1); }
    } else renderWho();
  }

  function sealSVG() {
    return `<div class="big-seal">${SVG["trophy-mini"]}</div>`;
  }

  /* =======================================================
     VISTA: RESULTADOS
     ======================================================= */
  async function viewResults() {
    app.innerHTML = `<section class="page"><div class="loader"><span></span>Consultando al jurado…</div></section>`;
    try { await refresh(); } catch (e) { return errorView(e); }
    renderResults();
    startPoll((prev) => {
      const prevRev = normState(prev.state).revealed;
      const fresh = DB.state.revealed.filter((id) => !prevRev.includes(id));
      renderResults(fresh);
    });
  }

  function winnerBlock(c, big = false) {
    const t = tally(c.id);
    if (!t.winners.length) return `<div class="win-empty">Premio desierto<small>Nadie recibió votos. Ni el jurado se atrevió.</small></div>`;
    const tie = t.winners.length > 1;
    return `
      <div class="win-people ${tie ? "tie" : ""}">
        ${t.winners.map((w) => `<div class="win-person">${laureled(byId[w], big ? "lg" : "md")}<strong>${esc(byId[w].name)}</strong>${aliasTag(byId[w], "sm")}</div>`).join("")}
</div>
      <div class="win-meta">${tie ? "Empate · premio compartido · " : ""}${t.max} ${t.max === 1 ? "voto" : "votos"} de ${t.total}</div>`;
  }

  function renderResults(fresh = []) {
    const st = DB.state;
    const done = votersDone();
    const rev = st.revealed.length;
    const allDone = rev >= CATS.length;
    let top = "";

    if (st.phase === "voting" && !rev) {
      app.innerHTML = `
      <section class="page center">
        <div class="seal-wrap">${sealSVG()}</div>
        <span class="kicker">${statusPill()}</span>
        <h1 class="page-title">El jurado está <em>deliberando</em><span class="typing"><i></i><i></i><i></i></span></h1>
        <p class="lead">Los resultados se revelarán durante la ceremonia. Mientras tanto, esto es lo que sabemos:</p>
        <div class="turnout">
          <div class="turnout-num"><b>${done.length}</b> / ${NOMS.length}<small>han votado</small></div>
          <div class="turnout-people">
            ${NOMS.map((n) => `<div class="tp ${DB.votes[n.id] ? "ok" : ""}">${portrait(n, "sm")}<span>${esc(firstName(n))}</span></div>`).join("")}
          </div>
        </div>
        ${done.length < NOMS.length ? `<a class="btn gold" href="#/votar">Votar ahora</a>` : ""}
        ${clashHall()}
      </section>`;
      return;
    }

    if (allDone) {
      const m = awardsByPerson(true);
      const ranking = NOMS.slice().sort((a, b) => m[b.id] - m[a.id]);
      const best = m[ranking[0].id];
      const kings = ranking.filter((n) => m[n.id] === best && best > 0);
      top = `
      <div class="mvp reveal">
        <div class="mvp-rays" aria-hidden="true"></div>
        <span class="kicker">Máximo ganador de la noche</span>
        <div class="mvp-people">${kings.map((k) => `<div>${laureled(k, "xl")}<strong class="gold">${esc(k.name)}</strong>${aliasTag(k, "lg")}</div>`).join("")}</div>
        <p class="lead">${best} ${best === 1 ? "premio" : "premios"}. El jurado no tiene más preguntas.</p>
      </div>
      <div class="board reveal">
        ${ranking.map((n) => `
          <div class="board-row">
            ${portrait(n, "xs", true)}<span class="b-name">${esc(n.name)}</span>
            <span class="b-bar"><i style="width:${best ? (m[n.id] / best) * 100 : 0}%"></i></span>
            <span class="b-num">${m[n.id]}</span>
          </div>`).join("")}
      </div>`;
    }

    app.innerHTML = `
    <section class="page">
      <header class="page-head">
        <span class="kicker">${statusPill()}</span>
        <h1 class="page-title">Los <em>ganadores</em></h1>
        <p class="lead">${rev} de ${CATS.length} sobres abiertos.${!allDone ? " Esta página se actualiza sola durante la ceremonia." : ""}</p>
      </header>
      ${top}
      <div class="res-grid">
        ${CATS.map((c, i) => {
          const open = isRevealed(c.id);
          return `
          <article class="res-card reveal ${open ? "open" : "sealed"} ${c.grand ? "grand" : ""} ${fresh.includes(c.id) ? "just" : ""}" style="--d:${(i % 3) * 80}ms" data-cid="${c.id}">
            <div class="res-head"><span class="cat-num">${pad(i + 1)}</span><h3>${esc(c.title)}</h3></div>
            ${open ? winnerBlock(c) : `<div class="res-lock">${SVG.lock}<span>Sobre sellado</span></div>`}
          </article>`;
        }).join("")}
      </div>
      ${clashHall()}
    </section>`;
    observeReveals(app);
    if (fresh.length) {
      const el = $(`[data-cid="${fresh[fresh.length - 1]}"]`, app);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 120); }, 500);
      }
    }
  }

  /* =======================================================
     VISTA: ADMIN
     ======================================================= */
  let showTally = false;
  async function viewAdmin() {
    if (sessionStorage.getItem("premios-admin") !== "1") return renderLogin();
    app.innerHTML = `<section class="page"><div class="loader"><span></span>Cargando panel…</div></section>`;
    try { await refresh(); } catch (e) { return errorView(e); }
    renderAdmin();
    startPoll(() => { if (!$("#ceremony").hidden) return; renderAdmin(); });
  }

  function renderLogin() {
    app.innerHTML = `
    <section class="page center">
      <div class="jury-mascot small"><div class="jm-rays" aria-hidden="true"></div><img src="${IMG.mascot}" alt="Pijubix"></div>
      <span class="kicker">Acceso restringido</span>
      <h1 class="page-title">Panel del <em>jurado</em></h1>
      <form class="pin-form" autocomplete="off">
        <input type="password" inputmode="numeric" maxlength="12" placeholder="PIN" aria-label="PIN" required>
        <button class="btn gold">Entrar</button>
      </form>
    </section>`;
    const f = $(".pin-form", app);
    const inp = $("input", f);
    inp.focus();
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (inp.value === String(C.adminPin)) { sessionStorage.setItem("premios-admin", "1"); viewAdmin(); }
      else { f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); inp.value = ""; toast("Acceso denegado. Pijubix te está observando."); }
    });
  }

  function renderAdmin() {
    const st = DB.state;
    const done = votersDone();
    const voting = st.phase === "voting";
    app.innerHTML = `
    <section class="page admin">
      <header class="page-head left">
        <span class="kicker">${statusPill()} <span class="mode">${Store.remote ? "Conectado a Firebase" : "Modo demo (local)"}</span></span>
        <h1 class="page-title">Panel del <em>jurado</em></h1>
      </header>

      <div class="adm-grid">
        <div class="adm-card">
          <h3>Votación</h3>
          <div class="turnout-num"><b>${done.length}</b> / ${NOMS.length}<small>han votado</small></div>
          <div class="adm-people">
            ${NOMS.map((n) => {
              const v = DB.votes[n.id];
              return `<div class="ap ${v ? "ok" : ""}">${portrait(n, "xs")}<span>${esc(n.name)}</span><em>${v ? (v._ts ? new Date(v._ts).toLocaleString("es", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Votó") : "Pendiente"}</em></div>`;
            }).join("")}
          </div>
          <button class="btn ${voting ? "gold" : "ghost"}" data-a="phase">${voting ? "Cerrar votación" : "Reabrir votación"}</button>
        </div>

        <div class="adm-card">
          <h3>Ceremonia</h3>
          <div class="turnout-num"><b>${st.revealed.length}</b> / ${CATS.length}<small>sobres abiertos</small></div>
          <p class="hint">Modo presentador: esta ventana va a la TV o proyector (pantalla completa) y se abre otra ventana con tus notas y los controles. Arrastra la de notas a tu laptop. Funciona también con clicker (Av Pág / Re Pág).</p>
          <button class="btn gold lg" data-a="ceremony-notes">${st.revealed.length && st.revealed.length < CATS.length ? "Continuar" : st.revealed.length >= CATS.length ? "Repetir" : "Iniciar"} con modo presentador</button>
          <button class="btn ghost" data-a="ceremony">Solo la pantalla, sin notas</button>
          <div class="row">
            <button class="btn ghost sm" data-a="revealAll">Revelar todo</button>
            <button class="btn ghost sm" data-a="hideAll">Volver a sellar</button>
          </div>
        </div>
      </div>

      ${CL ? (() => {
        const done = CL_AWARDS.filter((a) => clPick(a.id).length).length;
        return `
      <div class="adm-card wide clash-card">
        <div class="clash-card-grid">
          <div>
            <h3>${CLSVG.crown("gold")}Clash Royale</h3>
            <div class="turnout-num"><b>${done}</b> / ${CL_AWARDS.length}<small>premios entregados</small></div>
            <p class="hint">Presentación extra, sin votos: ${listJoin(CL.tournaments.map((t) => esc(t.name)))}. Tú eliges al ganador de cada premio en la ventana del presentador y en la pantalla sale con cofre, coronas y su foto. Teclas 1–${NOMS.length} en la pantalla también eligen.</p>
          </div>
          <div class="clash-card-btns">
            <button class="btn gold lg" data-a="clash-notes">${done && done < CL_AWARDS.length ? "Continuar" : done ? "Repetir" : "Iniciar"} con modo presentador</button>
            <button class="btn ghost" data-a="clash">Solo la pantalla, sin notas</button>
            <button class="btn ghost sm" data-a="clash-reset">Borrar ganadores de Clash</button>
          </div>
        </div>
      </div>`;
      })() : ""}

      <div class="adm-card wide">
        <div class="row between">
          <h3>Categorías</h3>
          <button class="btn ghost sm" data-a="tally">${showTally ? "Ocultar conteo" : "Mostrar conteo (spoilers)"}</button>
        </div>
        <div class="adm-cats">
          ${CATS.map((c, i) => {
            const t = tally(c.id);
            return `
            <div class="adm-cat ${isRevealed(c.id) ? "open" : ""}">
              <span class="rr-num">${pad(i + 1)}</span>
              <span class="ac-title">${esc(c.title)}</span>
              <span class="ac-tally">${showTally ? (t.total ? NOMS.filter((n) => t.counts[n.id]).sort((a, b) => t.counts[b.id] - t.counts[a.id]).map((n) => `<span class="${t.winners.includes(n.id) ? "w" : ""}">${esc(firstName(n))} ${t.counts[n.id]}</span>`).join("") : "<span>Sin votos</span>") : `<span class="blur">••• ••</span>`}</span>
              <button class="btn ghost sm" data-rev="${c.id}">${isRevealed(c.id) ? "Sellar" : "Revelar"}</button>
            </div>`;
          }).join("")}
        </div>
      </div>

      <div class="adm-card wide danger">
        <h3>Zona de peligro</h3>
        <div class="row">
          <button class="btn danger sm" data-a="reset">Borrar todos los votos</button>
          <button class="btn ghost sm" data-a="logout">Cerrar sesión</button>
        </div>
      </div>
    </section>`;

    const on = (sel, fn) => { const el = $(sel, app); el && el.addEventListener("click", fn); };
    // Siempre se trabaja sobre el estado más reciente (el polling puede reemplazar DB).
    const mutate = (fn, msg) => act(async () => { await refresh(); fn(DB.state); await saveState(); }, msg);
    on("[data-a=phase]", () => {
      const closing = DB.state.phase === "voting";
      mutate((s) => { s.phase = closing ? "closed" : "voting"; }, closing ? "Votación cerrada. Los sobres quedan sellados." : "Votación reabierta.");
    });
    const startCeremony = async (withNotes) => {
      Sfx.unlock();
      await refresh();
      if (DB.state.phase === "voting") {
        if (!(await ask("La votación sigue abierta", "Se cerrará la votación para empezar la ceremonia. Nadie podrá votar ni cambiar su voto.", "Cerrar e iniciar"))) return;
        DB.state.phase = "closed";
        try { await saveState(); } catch (e) { return toast("Error: " + e.message); }
      }
      Ceremony.open();
      if (withNotes) {
        const w = window.open(location.pathname + location.search + "#/presentador", "pijubix-presentador", "width=1180,height=760");
        if (!w) toast("El navegador bloqueó la ventana de notas. Ábrela a mano: misma página + #/presentador");
      }
    };
    on("[data-a=ceremony]", () => startCeremony(false));
    on("[data-a=ceremony-notes]", () => startCeremony(true));
    const startClash = async (withNotes) => {
      Sfx.unlock();
      try { await refresh(); } catch (e) {}
      Clash.open();
      if (withNotes) {
        const w = window.open(location.pathname + location.search + "#/clash-presentador", "pijubix-clash-presentador", "width=1180,height=800");
        if (!w) toast("El navegador bloqueó la ventana de notas. Ábrela a mano: misma página + #/clash-presentador");
      }
    };
    on("[data-a=clash]", () => startClash(false));
    on("[data-a=clash-notes]", () => startClash(true));
    on("[data-a=clash-reset]", async () => {
      if (!(await ask("Borrar ganadores de Clash", "Se borran los ganadores elegidos en la presentación de Clash Royale. Los votos de los Pijubix Awards no se tocan.", "Borrar", true))) return;
      await act(async () => { await Store.del("clash"); DB.clash = { picks: {} }; }, "Ganadores de Clash borrados.");
    });
    on("[data-a=revealAll]", async () => {
      if (!(await ask("¿Revelar todo?", "Todos los ganadores aparecerán de una vez en la página de resultados.", "Revelar todo"))) return;
      mutate((s) => { s.phase = "closed"; s.revealed = CATS.map((c) => c.id); }, "Todos los sobres abiertos.");
    });
    on("[data-a=hideAll]", () => mutate((s) => { s.revealed = []; }, "Sobres sellados de nuevo."));
    on("[data-a=tally]", () => { showTally = !showTally; renderAdmin(); });
    on("[data-a=reset]", async () => {
      if (!(await ask("Borrar todos los votos", "Se eliminan todas las boletas y se reinicia la ceremonia. No se puede deshacer.", "Borrar todo", true))) return;
      await act(async () => { await Store.del("votes"); DB.votes = {}; DB.state = normState({}); await saveState(); }, "Todo reiniciado.");
    });
    on("[data-a=logout]", () => { sessionStorage.removeItem("premios-admin"); stopPoll(); renderLogin(); });
    $$("[data-rev]", app).forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.rev;
      mutate((s) => {
        s.revealed = s.revealed.includes(id) ? s.revealed.filter((x) => x !== id) : s.revealed.concat(id);
        if (s.revealed.length) s.phase = "closed";
      });
    }));
  }

  /* Modal de confirmación con el estilo de la ceremonia */
  function ask(title, text, okLabel = "Confirmar", danger = false) {
    return new Promise((resolve) => {
      const m = document.createElement("div");
      m.className = "modal";
      m.innerHTML = `
        <div class="modal-card" role="dialog" aria-modal="true">
          <h3>${esc(title)}</h3>
          <p>${esc(text)}</p>
          <div class="row">
            <button class="btn ghost sm" data-no>Cancelar</button>
            <button class="btn ${danger ? "danger" : "gold"} sm" data-ok>${esc(okLabel)}</button>
          </div>
        </div>`;
      const done = (v) => { m.classList.add("out"); setTimeout(() => m.remove(), 250); removeEventListener("keydown", onKey); resolve(v); };
      const onKey = (e) => { if (e.key === "Escape") done(false); };
      m.addEventListener("click", (e) => { if (e.target === m) done(false); });
      $("[data-no]", m).addEventListener("click", () => done(false));
      $("[data-ok]", m).addEventListener("click", () => done(true));
      addEventListener("keydown", onKey);
      document.body.appendChild(m);
      $("[data-ok]", m).focus();
    });
  }

  async function act(fn, msg) {
    try { await fn(); if (msg) toast(msg); } catch (e) { toast("Error: " + e.message); }
    try { await refresh(); } catch (e) {}
    renderAdmin();
  }

  /* =======================================================
     SONIDO (sintetizado con Web Audio, sin archivos) Y VOZ
     ======================================================= */
  const Sfx = {
    on: localStorage.getItem("pjx-sfx") !== "0",
    voice: localStorage.getItem("pjx-voice") !== "0",
    ctx: null,
    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.8;
          const comp = this.ctx.createDynamicsCompressor();
          this.master.connect(comp);
          comp.connect(this.ctx.destination);
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
      } catch (e) {}
    },
    set(kind, val) {
      this[kind] = val;
      localStorage.setItem(kind === "on" ? "pjx-sfx" : "pjx-voice", val ? "1" : "0");
      if (kind === "voice" && !val) Voice.stop();
    },
    ok() { return this.on && this.ctx && this.ctx.state !== "closed"; },
    t0() { return this.ctx.currentTime + 0.03; },
    buf() {
      if (this._buf) return this._buf;
      const c = this.ctx, b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return (this._buf = b);
    },
    env(g, t, peak, attack, dur) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    },
    noise(t, dur, o = {}) {
      const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.buf();
      s.loop = true;
      f.type = o.type || "bandpass";
      f.Q.value = o.q || 1;
      f.frequency.setValueAtTime(o.f || 1000, t);
      if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
      this.env(g, t, o.gain || 0.3, o.attack || 0.005, dur);
      s.connect(f); f.connect(g); g.connect(this.master);
      s.start(t, Math.random() * 1.5);
      s.stop(t + dur + 0.05);
    },
    tone(t, freq, dur, o = {}) {
      const c = this.ctx, osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.value = o.detune || 0;
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      let node = osc;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; osc.connect(f); node = f; }
      this.env(g, t, o.gain || 0.2, o.attack || 0.01, dur);
      node.connect(g); g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    },
    boom(t) {
      this.tone(t, 120, 1.4, { to: 38, gain: 0.7, attack: 0.005 });
      this.noise(t, 0.25, { type: "lowpass", f: 400, gain: 0.4 });
    },
    // Cambio de categoría: barrido de aire + golpe grave
    whoosh() {
      if (!this.ok()) return;
      const t = this.t0();
      this.noise(t, 1.1, { f: 250, f2: 3800, q: 0.7, gain: 0.32, attack: 0.5 });
      this.boom(t + 0.95);
    },
    // Campanita al aparecer cada nominado
    chime(delay = 0, i = 0) {
      if (!this.ok()) return;
      const t = this.t0() + delay;
      const notes = [659.25, 739.99, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
      const f = notes[i % notes.length];
      this.tone(t, f, 0.9, { type: "triangle", gain: 0.16 });
      this.tone(t, f * 2, 0.5, { gain: 0.05 });
    },
    // Redoble de tambor con crescendo
    drumroll(dur) {
      if (!this.ok()) return;
      const t = this.t0();
      let k = 0;
      for (let x = 0; x < dur; x += 0.045, k++) {
        const p = x / dur;
        this.noise(t + x + Math.random() * 0.008, 0.07, { type: "highpass", f: 1800, gain: 0.05 + 0.3 * p * p, attack: 0.002 });
        if (k % 2 === 0) this.tone(t + x, 95, 0.09, { gain: 0.06 + 0.18 * p, attack: 0.003 });
      }
    },
    brass(t, freq, dur, gain = 0.09) {
      [-8, 0, 8].forEach((d) => this.tone(t, freq, dur, { type: "sawtooth", detune: d, gain, attack: 0.04, lp: 2400 }));
    },
    // Fanfarria + platillo al revelar
    fanfare(big = false) {
      if (!this.ok()) return;
      const t = this.t0();
      const G4 = 392, C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5;
      [[G4, 0], [G4, 0.14], [G4, 0.28], [C5, 0.42]].forEach(([f, d]) => this.brass(t + d, f, 0.16));
      const h = 0.6;
      [C5, E5, G5].forEach((f) => this.brass(t + h, f, big ? 2.6 : 1.8, 0.07));
      if (big) [E5, G5, C6].forEach((f) => this.brass(t + h + 0.9, f, 2.2, 0.06));
      this.noise(t + h, 2.2, { type: "highpass", f: 5000, gain: 0.35, attack: 0.003 });
      this.boom(t + h);
    },
    applause(dur = 4) {
      if (!this.ok()) return;
      const t = this.t0();
      const n = Math.floor(dur * 70);
      for (let i = 0; i < n; i++) {
        const x = Math.random() * dur;
        const k = Math.min(1, x / 0.6) * Math.min(1, (dur - x) / 1.4);
        this.noise(t + x, 0.03, { f: 900 + Math.random() * 2600, q: 1.2, gain: 0.02 + 0.09 * k * Math.random(), attack: 0.002 });
      }
    },
    // Trombón triste (premio desierto)
    sad() {
      if (!this.ok()) return;
      const t = this.t0();
      [[392, 0], [369.99, 0.45], [349.23, 0.9], [329.63, 1.35]].forEach(([f, d], i) =>
        this.tone(t + d, f, i === 3 ? 1.3 : 0.42, { type: "sawtooth", gain: 0.12, attack: 0.03, lp: 1200, to: i === 3 ? 300 : undefined }));
    }
  };

  const Voice = {
    pick() {
      if (!window.speechSynthesis) return null;
      const vs = speechSynthesis.getVoices();
      return vs.find((v) => /^es[-_](MX|US|419|CO|AR|PA)/i.test(v.lang)) || vs.find((v) => /^es/i.test(v.lang)) || null;
    },
    say(text, o = {}) {
      if (!Sfx.voice || !window.speechSynthesis || !text) return;
      this.stop();
      this.tm = setTimeout(() => {
        const v = this.pick();
        if (!v) return; // sin voz en español: mejor silencio que acento raro
        const u = new SpeechSynthesisUtterance(text);
        u.voice = v;
        u.lang = v.lang;
        u.rate = o.rate || 0.92;
        u.pitch = o.pitch || 0.85;
        speechSynthesis.speak(u);
      }, o.delay || 0);
    },
    stop() {
      clearTimeout(this.tm);
      if (window.speechSynthesis) speechSynthesis.cancel();
    }
  };
  if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }

  /* Canal entre la pantalla de la ceremonia y la ventana del presentador */
  const Show = {
    ch: "BroadcastChannel" in window ? new BroadcastChannel("pijubix-show") : null,
    send(msg) { if (this.ch) this.ch.postMessage(msg); },
    listen(fn) { if (this.ch) this.ch.addEventListener("message", (e) => fn(e.data)); }
  };
  const NEXT_KEYS = [" ", "Enter", "ArrowRight", "ArrowDown", "PageDown"];
  const PREV_KEYS = ["ArrowLeft", "ArrowUp", "PageUp"];

  /* =======================================================
     CEREMONIA (pantalla completa, la que ve el público)
     ======================================================= */
  const Ceremony = {
    el: $("#ceremony"),
    active: false,
    open() {
      Sfx.unlock();
      const pending = CATS.filter((c) => !isRevealed(c.id));
      this.resumed = pending.length > 0 && pending.length < CATS.length;
      this.queue = (pending.length ? pending : CATS).map((c) => c.id);
      this.i = 0;
      this.phase = "welcome";
      this.busy = false;
      this.active = true;
      this.t0 = Date.now();
      this.el.classList.remove("clash");
      this.el.hidden = false;
      document.body.classList.add("locked");
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      this.onKey = (e) => {
        if (e.key === "Escape") return this.close();
        if (NEXT_KEYS.includes(e.key)) { e.preventDefault(); this.next(); }
        else if (PREV_KEYS.includes(e.key)) { e.preventDefault(); this.prev(); }
      };
      addEventListener("keydown", this.onKey);
      this.render();
      this.fx();
    },
    close() {
      if (!this.active) return;
      this.active = false;
      Voice.stop();
      this.el.hidden = true;
      this.el.innerHTML = "";
      document.body.classList.remove("locked");
      removeEventListener("keydown", this.onKey);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      Show.send({ t: "closed" });
      if (location.hash.startsWith("#/admin")) renderAdmin();
    },
    command(cmd) {
      if (!this.active) return;
      if (cmd === "next") this.next();
      else if (cmd === "prev") this.prev();
      else if (cmd === "close") this.close();
      else if (cmd === "sfx" || cmd === "voice") {
        Sfx.unlock();
        if (cmd === "sfx") Sfx.set("on", !Sfx.on); else Sfx.set("voice", !Sfx.voice);
        this.tools();
        this.broadcast();
      }
    },
    cat() { return CATS.find((x) => x.id === this.queue[this.i]); },
    next() {
      if (this.busy) return;
      if (this.phase === "welcome") this.phase = "intro";
      else if (this.phase === "intro") this.phase = "nominees";
      else if (this.phase === "nominees") { this.phase = "drum"; this.render(); this.fx(); return this.drum(); }
      else if (this.phase === "winner") { this.i++; this.phase = this.i >= this.queue.length ? "finale" : "intro"; }
      else if (this.phase === "finale") return this.close();
      this.render();
      this.fx();
    },
    prev() {
      if (this.busy) return;
      if (this.phase === "intro") { if (this.i === 0) this.phase = "welcome"; else { this.i--; this.phase = "winner"; } }
      else if (this.phase === "nominees") this.phase = "intro";
      else if (this.phase === "winner") this.phase = "nominees";
      else if (this.phase === "finale") { this.i = this.queue.length - 1; this.phase = "winner"; }
      else return;
      Voice.stop();
      this.render();
    },
    async drum() {
      this.busy = true;
      this.broadcast();
      const id = this.queue[this.i];
      const wait = sleep(3300);
      try {
        await refresh();
        if (!DB.state.revealed.includes(id)) { DB.state.revealed.push(id); DB.state.phase = "closed"; await saveState(); }
      } catch (e) { toast("Error al guardar: " + e.message); }
      await wait;
      if (!this.active) return;
      this.busy = false;
      this.phase = "winner";
      this.render();
      this.fx();
    },
    kings() {
      const m = awardsByPerson(true);
      const ranking = NOMS.slice().sort((a, b) => m[b.id] - m[a.id]);
      const best = m[ranking[0].id];
      return { kings: best > 0 ? ranking.filter((n) => m[n.id] === best) : [], best };
    },
    // Sonidos y voz al entrar a cada paso (solo hacia adelante)
    fx() {
      const c = this.cat();
      const num = c ? CATS.indexOf(c) + 1 : 0;
      if (this.phase === "welcome") {
        Sfx.fanfare(true);
        Voice.say(this.resumed ? `Continuamos con los ${C.title} ${C.edition}` : `Bienvenidos a los ${C.title} ${C.edition}`, { delay: 2600 });
      } else if (this.phase === "intro") {
        Sfx.whoosh();
        Voice.say(`Categoría ${num}. ${c.title}.`, { delay: 1000 });
      } else if (this.phase === "nominees") {
        NOMS.forEach((n, i) => Sfx.chime((350 + i * 260) / 1000, i));
        Voice.say("Los nominados son", { delay: 100 });
      } else if (this.phase === "drum") {
        Voice.say("Y el premio es para…", { rate: 0.85 });
        Sfx.drumroll(3.3);
      } else if (this.phase === "winner") {
        const t = tally(c.id);
        const ws = t.winners.map((w) => byId[w]);
        if (!ws.length) { Sfx.sad(); Voice.say("Premio desierto.", { delay: 300 }); return; }
        Sfx.fanfare();
        Sfx.applause(4.5);
        Voice.say(ws.length > 1
          ? `¡Empate! ${listJoin(ws.map((n) => n.name))}.`
          : `¡${ws[0].name}!${ws[0].alias ? " " + ws[0].alias + "." : ""}`, { delay: 700, rate: 0.95, pitch: 0.9 });
      } else if (this.phase === "finale") {
        const { kings } = this.kings();
        Sfx.fanfare(true);
        Sfx.applause(6);
        if (kings.length) Voice.say(`El máximo ganador de la noche es… ¡${listJoin(kings.map((n) => n.name))}!`, { delay: 900 });
      }
    },
    // Guion para la ventana del presentador
    script() {
      const c = this.cat();
      const num = c ? CATS.indexOf(c) + 1 : 0;
      const T = `${esc(C.title)} ${esc(C.edition)}`;
      const nm = (n) => `<em>${esc(aliasName(n))}</em>`;
      const t = c ? tally(c.id) : null;
      const ws = t ? t.winners.map((w) => byId[w]) : [];
      const secret = !t ? "" : !ws.length ? "Premio desierto (nadie votó)" : `${listJoin(ws.map((n) => esc(aliasName(n))))} · ${t.max} de ${t.total} votos${ws.length > 1 ? " · EMPATE" : ""}`;
      const nextCat = (k) => { const cc = CATS.find((x) => x.id === this.queue[k]); return cc ? `Categoría ${pad(CATS.indexOf(cc) + 1)} · ${esc(cc.title)}` : "El máximo ganador de la noche"; };
      const notes = c && c.notes ? " " + esc(c.notes) : "";
      switch (this.phase) {
        case "welcome": return {
          title: this.resumed ? "Continuamos" : "Bienvenida", screen: "Logo de los Pijubix Awards (con fanfarria)",
          say: this.resumed
            ? `Seguimos con los <em>${T}</em>. Quedan ${this.queue.length} premios por entregar. Pónganse cómodos, que esto se pone serio.`
            : `Buenas noches a todos y bienvenidos a los <em>${T}</em>. ${esc(C.tagline)} Esta noche entregamos ${CATS.length} premios. Los votos los emitieron los propios nominados, así que aquí nadie es inocente. Que comience la ceremonia.`,
          cue: "Espera a que termine la fanfarria y que todos estén atentos.", next: nextCat(0) };
        case "intro": return {
          title: c.title, screen: "Título de la categoría y su descripción",
          say: `Pasamos a la categoría ${num}: <em>${esc(c.title)}</em>. ${esc(c.desc)}${c.grand ? " Este es el premio más importante de la noche." : ""}`,
          cue: "Léelo con voz de documental. Pausa dramática antes de mostrar a los nominados." + notes,
          next: "Los nominados (con fotos)", secret };
        case "nominees": return {
          title: c.title, screen: "Fotos y apodos de los nominados, uno por uno",
          say: `Los nominados a <em>${esc(c.title)}</em> son: ${listJoin(NOMS.map(nm))}.`,
          cue: "Las fotos salen una por una: nombra a cada uno cuando aparezca y deja que se rían.",
          next: "El sobre con redoble", secret };
        case "drum": return {
          title: c.title, screen: "El sobre, con redoble de tambor",
          say: `Y el premio a <em>${esc(c.title)}</em> es para…`,
          cue: "Silencio. Deja que suene el redoble.", next: "El ganador", secret };
        case "winner": return {
          title: c.title, screen: ws.length ? "Ganador con foto, apodo y votos" : "Premio desierto",
          say: !ws.length ? "Premio desierto. Nadie votó en esta categoría. El jurado está decepcionado."
            : ws.length > 1 ? `¡Tenemos un empate! El premio se comparte entre ${listJoin(ws.map(nm))}, con ${t.max} ${t.max === 1 ? "voto" : "votos"} cada uno.`
            : `¡${nm(ws[0])}! Con ${t.max} de ${t.total} votos.`,
          cue: ws.length ? "Aplausos. Si quieres, pídele unas palabras (máximo 30 segundos)." : "Sigue rápido, aquí no hay nada que ver.",
          next: nextCat(this.i + 1) };
        default: {
          const { kings, best } = this.kings();
          return {
            title: "Máximo ganador de la noche", screen: "El máximo ganador de la noche",
            say: kings.length
              ? `Y llegamos al final. El máximo ganador de la noche, con ${best} ${best === 1 ? "premio" : "premios"}, es… ¡${listJoin(kings.map(nm))}! Gracias a todos por venir a los <em>${T}</em>. Pijubix se retira con su corona. Buenas noches.`
              : "Y llegamos al final. Gracias a todos por venir.",
            cue: "Foto grupal con el ganador. «Siguiente» cierra la ceremonia.", next: "Fin" };
        }
      }
    },
    broadcast() {
      if (!this.active) return;
      const c = this.cat();
      Show.send({ t: "state", s: Object.assign({
        phase: this.phase, i: this.i, count: this.queue.length,
        num: c ? CATS.indexOf(c) + 1 : 0, total: CATS.length,
        sfx: Sfx.on, voice: Sfx.voice, busy: this.busy, t0: this.t0
      }, this.script()) });
    },
    tools() {
      $$("[data-c]", this.el).forEach((b) => {
        if (b.dataset.c === "sfx") b.classList.toggle("off", !Sfx.on);
        if (b.dataset.c === "voice") b.classList.toggle("off", !Sfx.voice);
      });
    },
    render() {
      const c = this.cat();
      const num = c ? CATS.indexOf(c) + 1 : 0;
      const g = c ? groupOf[c.group] : null;
      let body = "";

      if (this.phase === "welcome") {
        body = `
          <div class="cer-rays" aria-hidden="true"></div>
          <img class="cer-logo cer-in" src="${IMG.logo}" alt="${esc(C.title)}">
          <p class="eyebrow cer-in" style="--d:700ms">${this.resumed ? "Continuamos" : "Bienvenidos"} · ${this.queue.length} ${this.queue.length === 1 ? "premio" : "premios"} por entregar</p>`;
      } else if (this.phase === "finale") {
        const { kings, best } = this.kings();
        body = `
          <div class="cer-rays" aria-hidden="true"></div>
          <p class="eyebrow cer-in">Fin de la ceremonia</p>
          <h2 class="cer-title cer-in" style="--d:150ms">Máximo ganador de la noche</h2>
          <div class="cer-win-people cer-in ${kings.length > 1 ? "tie" : ""} ${kings.length > 3 ? "many" : ""}" style="--d:500ms">${kings.map((k) => `<div class="cer-person">${laureled(k, "xxl")}<strong class="gold">${esc(k.name)}</strong>${aliasTag(k, "lg")}</div>`).join("") || `<p class="cer-desc">Nadie. Literalmente nadie.</p>`}</div>
          <p class="cer-desc cer-in" style="--d:900ms">${best} ${best === 1 ? "premio" : "premios"}. Gracias por asistir. Pijubix se retira con su corona.</p>`;
        setTimeout(() => { burst(innerWidth / 2, innerHeight * 0.45, 260); }, 700);
        setTimeout(() => { burst(innerWidth * 0.2, innerHeight * 0.3, 120); burst(innerWidth * 0.8, innerHeight * 0.3, 120); }, 1300);
      } else {
        const head = `
          <div class="cer-bignum" aria-hidden="true">${pad(num)}</div>
          <p class="eyebrow cer-in">${esc(g ? g.name : "")} · Categoría ${pad(num)} de ${pad(CATS.length)}</p>
          <h2 class="cer-title cer-in ${c.grand ? "sheen" : ""}" style="--d:120ms">${esc(c.title)}</h2>`;
        if (this.phase === "intro") {
          body = `${head}<p class="cer-desc cer-in" style="--d:400ms">${esc(c.desc)}</p>`;
        } else if (this.phase === "nominees") {
          body = `${head}
            <p class="cer-sub cer-in" style="--d:200ms">Los nominados son</p>
            <div class="cer-noms">${NOMS.map((n, i) => `<div class="cer-nom cer-in" style="--d:${350 + i * 260}ms">${portrait(n, "lg", true)}<span>${esc(n.name)}</span>${aliasTag(n, "sm")}</div>`).join("")}</div>`;
        } else if (this.phase === "drum") {
          body = `${head}
            <div class="cer-envelope cer-in" style="--d:100ms"><div class="ce-flap"></div><div class="ce-body"></div><div class="ce-seal">${SVG["trophy-mini"]}</div></div>
            <p class="cer-sub drum-text cer-in" style="--d:300ms">Y el premio es para<span class="typing"><i></i><i></i><i></i></span></p>`;
        } else if (this.phase === "winner") {
          const t = tally(c.id);
          body = `
            <div class="cer-rays" aria-hidden="true"></div>
            <p class="eyebrow cer-in">${esc(c.title)}</p>
            ${t.winners.length ? `
              ${t.winners.length > 1 ? `<span class="cer-tie cer-in" style="--d:200ms">Empate</span>` : ""}
              <div class="cer-win-people ${t.winners.length > 1 ? "tie" : ""} ${t.winners.length > 3 ? "many" : ""}">${t.winners.map((w, i) => `<div class="cer-person win-pop" style="--d:${i * 150}ms">${laureled(byId[w], "xxl")}<strong class="gold">${esc(byId[w].name)}</strong>${aliasTag(byId[w], "lg")}</div>`).join("")}</div>
              <p class="cer-desc cer-in" style="--d:900ms">${t.winners.length > 1 ? "Empate · premio compartido · " : ""}${t.max} ${t.max === 1 ? "voto" : "votos"} de ${t.total}</p>`
            : `<h2 class="cer-title cer-in">Premio desierto</h2><p class="cer-desc cer-in" style="--d:300ms">Nadie votó en esta categoría. El jurado está decepcionado.</p>`}`;
          if (t.winners.length) setTimeout(() => burst(innerWidth / 2, innerHeight * 0.42, 220), 350);
        }
      }

      const progress = this.queue.length && this.phase !== "welcome" ? `${Math.min(this.i + 1, this.queue.length)} / ${this.queue.length}` : "";
      const hint = this.phase === "finale" ? "Clic para cerrar" : this.phase === "drum" ? "Abriendo el sobre…" : "Clic, espacio o → para continuar · ← para volver";
      this.el.innerHTML = `
        <div class="cer-spot" aria-hidden="true"></div>
        <div class="cer-stage phase-${this.phase}">${body}</div>
        <div class="cer-bar">
          <span>${hint}</span>
          <span>${progress}</span>
          <span class="cer-tools">
            <button class="cer-x" type="button" data-c="sfx">Sonido</button>
            <button class="cer-x" type="button" data-c="voice">Voz</button>
            <button class="cer-x" type="button" data-c="close">Salir · Esc</button>
          </span>
        </div>`;
      this.tools();
      $$("[data-c]", this.el).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); b.blur(); this.command(b.dataset.c); }));
      this.el.onclick = () => this.next();
      this.broadcast();
    }
  };

  /* =======================================================
     VENTANA DEL PRESENTADOR (notas + controles)
     ======================================================= */
  let presenterUpdate = null;
  let presClock = null;
  const PHASE_LABEL = { intro: "Presentación", nominees: "Nominados", drum: "Redoble", winner: "Ganador" };

  function viewPresenter() {
    app.innerHTML = `
    <section class="pres">
      <header class="pres-head">
        <div class="pres-brand"><img src="${IMG.mascot}" alt=""><span>Pijubix <b>Awards</b> · Notas del presentador</span></div>
        <div class="pres-meta"><span class="pres-status" data-status>Esperando la pantalla…</span><span class="pres-clock" data-clock>00:00</span></div>
      </header>
      <div class="pres-main">
        <article class="pres-script">
          <div class="pres-step" data-step>Sin conexión</div>
          <h2 class="pres-title" data-title>Esperando la ceremonia</h2>
          <p class="pres-say" data-say>Inicia la ceremonia en la otra ventana con <b>Admin → Iniciar con modo presentador</b>. Esta ventana se conecta sola y aquí aparecerá lo que tienes que decir.</p>
          <p class="pres-cue" data-cue>La pantalla de la ceremonia y esta ventana deben estar en el mismo navegador y la misma computadora.</p>
        </article>
        <aside class="pres-side">
          <div class="pres-box"><small>En pantalla ahora</small><b data-screen>—</b></div>
          <div class="pres-box secret" data-secretbox hidden><small>Ganador · solo lo ves tú</small><b data-secret></b></div>
          <div class="pres-box"><small>Lo siguiente</small><b data-next>—</b></div>
          <div class="pres-progress"><span data-bar></span></div>
          <p class="pres-keys">Teclado o clicker: → / Av Pág = siguiente · ← / Re Pág = anterior</p>
        </aside>
      </div>
      <footer class="pres-controls">
        <button class="btn ghost" data-cmd="prev">◀ Anterior</button>
        <button class="btn gold lg" data-cmd="next">Siguiente ▶</button>
        <span class="pres-toggles">
          <button class="btn ghost sm" data-cmd="sfx">Sonido</button>
          <button class="btn ghost sm" data-cmd="voice">Voz</button>
          <button class="btn ghost sm" data-cmd="close">Terminar</button>
        </span>
      </footer>
    </section>`;
    const q = (k) => $(`[data-${k}]`, app);
    let t0 = 0;
    clearInterval(presClock);
    presClock = setInterval(() => {
      if (!t0 || !q("clock")) return;
      const s = Math.floor((Date.now() - t0) / 1000);
      q("clock").textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    }, 1000);
    presenterUpdate = (msg) => {
      const st = q("status");
      if (!st) return;
      if (msg.t === "closed") {
        st.textContent = "Ceremonia cerrada";
        st.classList.remove("live");
        q("step").textContent = "Fin";
        q("title").textContent = "La ceremonia terminó";
        q("say").innerHTML = "Puedes cerrar esta ventana. Si la vuelves a iniciar desde Admin, se conecta sola.";
        q("cue").textContent = "";
        q("secretbox").hidden = true;
        return;
      }
      const s = msg.s;
      t0 = s.t0;
      st.textContent = "Conectado a la pantalla";
      st.classList.add("live");
      q("step").textContent = s.phase === "welcome" ? "Apertura" : s.phase === "finale" ? "Cierre" : `Categoría ${pad(s.num)} de ${pad(s.total)} · ${PHASE_LABEL[s.phase] || ""}`;
      q("title").textContent = s.title;
      q("say").innerHTML = s.say;
      q("cue").textContent = s.cue || "";
      q("screen").textContent = s.screen;
      q("next").innerHTML = s.next || "—";
      q("secretbox").hidden = !s.secret;
      q("secret").innerHTML = s.secret || "";
      const done = s.phase === "finale" ? s.count : s.i + (s.phase === "winner" ? 1 : 0);
      q("bar").style.width = `${Math.round((done / Math.max(1, s.count)) * 100)}%`;
      const sfx = $("[data-cmd=sfx]", app), voice = $("[data-cmd=voice]", app), nx = $("[data-cmd=next]", app);
      sfx.textContent = `Sonido: ${s.sfx ? "sí" : "no"}`;
      sfx.classList.toggle("off", !s.sfx);
      voice.textContent = `Voz: ${s.voice ? "sí" : "no"}`;
      voice.classList.toggle("off", !s.voice);
      nx.textContent = s.phase === "finale" ? "Terminar ▶" : s.phase === "nominees" ? "Abrir el sobre ▶" : s.busy ? "Abriendo…" : "Siguiente ▶";
      nx.disabled = !!s.busy;
    };
    $$("[data-cmd]", app).forEach((b) => b.addEventListener("click", () => { b.blur(); Show.send({ t: "cmd", cmd: b.dataset.cmd }); }));
    if (!Show.ch) q("cue").textContent = "Este navegador no permite conectar las dos ventanas. Usa Chrome o Edge.";
    Show.send({ t: "hello" });
  }

  addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("presenter-mode")) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.key !== "PageDown" && e.key !== "PageUp") return;
    const ch = location.hash.startsWith("#/clash") ? ClashCh : Show;
    if (NEXT_KEYS.includes(e.key)) { e.preventDefault(); ch.send({ t: "cmd", cmd: "next" }); }
    else if (PREV_KEYS.includes(e.key)) { e.preventDefault(); ch.send({ t: "cmd", cmd: "prev" }); }
    else if (ch === ClashCh && /^[1-9]$/.test(e.key) && clashPresPick) clashPresPick(+e.key - 1);
  });

  Show.listen((m) => {
    if (!m) return;
    if (m.t === "cmd" && Ceremony.active) Ceremony.command(m.cmd);
    else if (m.t === "hello" && Ceremony.active) Ceremony.broadcast();
    else if ((m.t === "state" || m.t === "closed") && presenterUpdate) presenterUpdate(m);
  });

  /* =======================================================
     CLASH ROYALE · presentación extra, sin votos.
     El presentador elige al ganador desde su ventana.
     Dibujos propios (coronas, torres, cofre, elixir): nada
     del juego original, solo inspirados en su estilo.
     ======================================================= */
  const CL = C.clash && C.clash.tournaments && C.clash.tournaments.length ? C.clash : null;
  const CL_AWARDS = CL ? CL.tournaments.flatMap((t) => (t.awards || []).map((a) => Object.assign({ t }, a))) : [];
  const PLACE = { 1: { label: "Campeón", metal: "gold" }, 2: { label: "Subcampeón", metal: "silver" }, 3: { label: "Tercer lugar", metal: "bronze" } };
  const clSide = (t) => (t && t.side === "red" ? "red" : "blue");
  const clPlayers = (t) => (t && t.players && t.players.length ? t.players.map((id) => byId[id]).filter(Boolean) : NOMS);
  const clPick = (aid) => { const v = DB.clash.picks[aid]; return Array.isArray(v) ? v.filter((id) => byId[id]) : []; };
  const clCrownsFor = (a) => (a.place ? 4 - a.place : 1);           // 1.º = 3 coronas, 2.º = 2, 3.º y especiales = 1
  const clMetal = (a, t) => (a.place ? PLACE[a.place].metal : clSide(t));
  function clCrownTally(picks) {
    const m = {};
    NOMS.forEach((n) => (m[n.id] = 0));
    CL_AWARDS.forEach((a) => { const v = picks[a.id]; if (Array.isArray(v)) v.forEach((id) => { if (id in m) m[id] += clCrownsFor(a); }); });
    const ranking = NOMS.slice().sort((a, b) => m[b.id] - m[a.id]);
    const best = ranking.length ? m[ranking[0].id] : 0;
    return { m, best, kings: best > 0 ? ranking.filter((n) => m[n.id] === best) : [] };
  }

  const CLSVG = {
    crown(metal = "gold", cls = "") {
      const g = {
        gold: ["#fff6b8", "#f7bd1d", "#a8650a"], silver: ["#ffffff", "#c3cddb", "#66748a"], bronze: ["#ffd8b0", "#cf8546", "#723f15"],
        blue: ["#d9f1ff", "#46a3ff", "#1a4fb0"], red: ["#ffd9dc", "#ff5262", "#a3122a"]
      }[metal] || ["#fff6b8", "#f7bd1d", "#a8650a"];
      const id = "clg-" + metal;
      return `<svg class="cl-crown ${cls}" viewBox="0 0 64 54" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".55" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient></defs><path d="M8 41 L5 16 L19 27 L32 8 L45 27 L59 16 L56 41 Z" fill="url(#${id})" stroke="#24170a" stroke-width="3" stroke-linejoin="round"/><rect x="6" y="40" width="52" height="10" rx="3" fill="url(#${id})" stroke="#24170a" stroke-width="3"/><circle cx="5" cy="15" r="4" fill="url(#${id})" stroke="#24170a" stroke-width="2.5"/><circle cx="32" cy="7" r="4.6" fill="url(#${id})" stroke="#24170a" stroke-width="2.5"/><circle cx="59" cy="15" r="4" fill="url(#${id})" stroke="#24170a" stroke-width="2.5"/><path d="M32 25 l5.5 6.5 -5.5 6.5 -5.5 -6.5z" fill="#e8355a" stroke="#24170a" stroke-width="2"/><path d="M13 36 Q32 31 51 36" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></svg>`;
    },
    tower(side = "blue", king = false) {
      const c = side === "red" ? ["#ff6170", "#a3122a"] : ["#52adff", "#1a4fb0"];
      const merlons = [12, 33, 54, 75].map((x) => `<rect x="${x}" y="36" width="13" height="17" rx="2" fill="url(#cl-stone)" stroke="#1d1a16" stroke-width="3"/>`).join("");
      const top = king
        ? `<g transform="translate(27 2) scale(.72)"><path d="M8 41 L5 16 L19 27 L32 8 L45 27 L59 16 L56 41 Z" fill="#f7bd1d" stroke="#24170a" stroke-width="4" stroke-linejoin="round"/><rect x="6" y="38" width="52" height="8" rx="3" fill="#d99a10" stroke="#24170a" stroke-width="4"/></g>`
        : `<path d="M50 38 V6" stroke="#3a2a12" stroke-width="3"/><path d="M51 6 L74 13 L51 21 Z" fill="${c[0]}" stroke="#1d1a16" stroke-width="2.5" stroke-linejoin="round"/>`;
      return `<svg class="cl-tower ${king ? "king" : ""}" viewBox="0 0 100 150" aria-hidden="true"><defs><linearGradient id="cl-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d7a74"/><stop offset=".5" stop-color="#c8c2b6"/><stop offset="1" stop-color="#66625c"/></linearGradient></defs><path d="M18 150 L24 62 H76 L82 150 Z" fill="url(#cl-stone)" stroke="#1d1a16" stroke-width="3"/><path d="M24 86 H76 M22 110 H78 M20 132 H80 M40 62 V86 M60 86 V110 M40 110 V132 M60 132 V150" stroke="#1d1a16" stroke-opacity=".35" stroke-width="2"/><rect x="12" y="50" width="76" height="16" rx="2" fill="url(#cl-stone)" stroke="#1d1a16" stroke-width="3"/>${merlons}<path d="M38 68 H62 V97 L50 89 L38 97 Z" fill="${c[0]}" stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"/><path d="M38 68 H62 V74 H38 Z" fill="${c[1]}"/>${top}</svg>`;
    },
    elixir: `<svg class="cl-elixir" viewBox="0 0 40 52" aria-hidden="true"><defs><radialGradient id="cl-elx" cx=".35" cy=".4" r=".8"><stop offset="0" stop-color="#ffd2ff"/><stop offset=".45" stop-color="#d23be6"/><stop offset="1" stop-color="#5d0c7a"/></radialGradient></defs><path d="M20 2 C28 16 37 26 37 34 A17 17 0 0 1 3 34 C3 26 12 16 20 2Z" fill="url(#cl-elx)" stroke="#2b0638" stroke-width="2.5"/><ellipse cx="13" cy="31" rx="3.6" ry="7" fill="#fff" opacity=".55" transform="rotate(20 13 31)"/></svg>`,
    chest: `<svg class="cl-chest" viewBox="0 0 160 130" aria-hidden="true"><defs><linearGradient id="cl-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf8540"/><stop offset="1" stop-color="#6b3510"/></linearGradient><linearGradient id="cl-trim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#f7bd1d"/><stop offset="1" stop-color="#a8650a"/></linearGradient></defs><rect x="14" y="58" width="132" height="62" rx="6" fill="url(#cl-wood)" stroke="#2a1505" stroke-width="4"/><path d="M30 78 H130 M30 98 H130" stroke="#2a1505" stroke-opacity=".3" stroke-width="3"/><rect x="14" y="58" width="132" height="12" fill="url(#cl-trim)" stroke="#2a1505" stroke-width="3"/><rect x="70" y="58" width="20" height="62" fill="url(#cl-trim)" stroke="#2a1505" stroke-width="3"/><g class="cl-chest-lid"><path d="M14 58 Q14 14 80 14 Q146 14 146 58 Z" fill="url(#cl-wood)" stroke="#2a1505" stroke-width="4" stroke-linejoin="round"/><path d="M20 56 Q20 20 80 20 Q140 20 140 56" fill="none" stroke="url(#cl-trim)" stroke-width="7"/><rect x="70" y="16" width="20" height="42" fill="url(#cl-trim)" stroke="#2a1505" stroke-width="3"/></g><rect x="67" y="70" width="26" height="28" rx="5" fill="#ffe27a" stroke="#2a1505" stroke-width="3"/><circle cx="80" cy="81" r="4" fill="#2a1505"/><path d="M80 83 v9" stroke="#2a1505" stroke-width="4" stroke-linecap="round"/></svg>`
  };

  // Carta del jugador (marco de color, foto adentro)
  const clCard = (n, frame = "blue", cls = "") =>
    `<div class="cl-card ${frame} ${cls}"><div class="cl-card-img">${n.photo ? `<img src="${esc(n.photo)}" alt="${esc(n.name)}">` : `<span>${esc(initials(n.name))}</span>`}</div></div>`;

  function clFloat(n = 14) {
    const r = rnd(11);
    return Array.from({ length: n }, (_, i) =>
      `<b style="--x:${(r() * 100).toFixed(1)}%;--s:${(18 + r() * 26).toFixed(0)}px;--d:${(-r() * 18).toFixed(2)}s;--t:${(13 + r() * 10).toFixed(1)}s;--o:${(0.25 + r() * 0.35).toFixed(2)}">${i % 3 === 0 ? CLSVG.elixir : CLSVG.crown("gold")}</b>`).join("");
  }
  // Fondo: arena con pasto, río, puentes y torres azul vs roja
  const clArena = () => `
    <div class="cl-arena" aria-hidden="true">
      <div class="cl-floor"><div class="cl-river"><i></i><i></i></div></div>
      <div class="cl-shade"></div>
      <div class="cl-towers left">${CLSVG.tower("blue", true)}${CLSVG.tower("blue")}</div>
      <div class="cl-towers right">${CLSVG.tower("red")}${CLSVG.tower("red", true)}</div>
      <div class="cl-float">${clFloat()}</div>
    </div>`;

  // Salón de la fama (para resultados y el cierre)
  function clHallGrid(picks, withPhotos) {
    return `<div class="cl-hall">${CL.tournaments.map((t) => `
      <div class="cl-hall-col ${clSide(t)}">
        <h3>${esc(t.name)}</h3>
        ${(t.awards || []).map((aw) => {
          const v = picks[aw.id];
          const ws = Array.isArray(v) ? v.map((id) => byId[id]).filter(Boolean) : [];
          return `<div class="cl-hall-row ${ws.length ? "" : "empty"}">${CLSVG.crown(clMetal(aw, t))}<span>${esc(aw.title)}</span><b>${ws.length ? ws.map((n) => `<i>${withPhotos ? portrait(n, "xs", true) : ""}${esc(n.name)}</i>`).join("") : v === "skip" ? "Sin entregar" : "Por revelar"}</b></div>`;
        }).join("")}
      </div>`).join("")}</div>`;
  }
  function clashHall() {
    if (!CL || !CL_AWARDS.some((a) => clPick(a.id).length)) return "";
    const { kings, best } = clCrownTally(DB.clash.picks);
    return `
      <section class="cl-results">
        <span class="kicker">Presentación extra · Torneos en casa</span>
        <h2 class="cl-results-title">${CLSVG.crown("gold")}Clash <em>Royale</em></h2>
        ${kings.length ? `<p class="lead">Más coronas: <b>${listJoin(kings.map((n) => esc(n.name)))}</b> · ${best} ${best === 1 ? "corona" : "coronas"}</p>` : ""}
        ${clHallGrid(DB.clash.picks, true)}
      </section>`;
  }

  // Corona: campanita brillante (una por corona que aparece)
  Sfx.crown = function (delay = 0, i = 0) {
    if (!this.ok()) return;
    const t = this.t0() + delay;
    const f = [987.77, 1174.66, 1318.51][i % 3];
    this.tone(t, f, 0.8, { type: "triangle", gain: 0.2 });
    this.tone(t, f * 2.01, 0.45, { gain: 0.07 });
    this.noise(t, 0.18, { type: "highpass", f: 6000, gain: 0.12 });
  };

  const ClashCh = {
    ch: "BroadcastChannel" in window ? new BroadcastChannel("pijubix-clash") : null,
    send(msg) { if (this.ch) this.ch.postMessage(msg); },
    listen(fn) { if (this.ch) this.ch.addEventListener("message", (e) => fn(e.data)); }
  };

  /* Pantalla proyectada de Clash (la que ve el público) */
  const Clash = {
    el: $("#ceremony"),
    active: false,
    open() {
      if (!CL) return toast("No hay torneos de Clash en config.js");
      Sfx.unlock();
      const picks = DB.clash.picks;
      const pending = CL_AWARDS.filter((a) => !(a.id in picks));
      this.resumed = pending.length > 0 && pending.length < CL_AWARDS.length;
      const ids = (pending.length ? pending : CL_AWARDS).map((a) => a.id);
      this.steps = [{ type: "welcome" }];
      CL.tournaments.forEach((t) => {
        const aw = CL_AWARDS.filter((a) => a.t === t && ids.includes(a.id));
        if (!aw.length) return;
        this.steps.push({ type: "tourney", t });
        aw.forEach((a) => this.steps.push({ type: "award", t, a }));
      });
      this.steps.push({ type: "finale" });
      this.awardCount = ids.length;
      this.picks = JSON.parse(JSON.stringify(picks));
      this.k = 0;
      this.phase = "welcome";
      this.busy = false;
      this.need = false;
      this.active = true;
      this.t0 = Date.now();
      this.el.classList.add("clash");
      this.el.hidden = false;
      document.body.classList.add("locked");
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
      this.onKey = (e) => {
        if (e.key === "Escape") return this.close();
        if (NEXT_KEYS.includes(e.key)) { e.preventDefault(); this.next(); }
        else if (PREV_KEYS.includes(e.key)) { e.preventDefault(); this.prev(); }
        else if (/^[1-9]$/.test(e.key)) {
          const s = this.step();
          const p = s.type === "award" ? clPlayers(s.t)[+e.key - 1] : null;
          if (p) this.pick(p.id, false);
        }
      };
      addEventListener("keydown", this.onKey);
      this.render();
      this.fx();
    },
    close() {
      if (!this.active) return;
      this.active = false;
      Voice.stop();
      this.el.hidden = true;
      this.el.innerHTML = "";
      this.el.classList.remove("clash");
      document.body.classList.remove("locked");
      removeEventListener("keydown", this.onKey);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      ClashCh.send({ t: "closed" });
      if (location.hash.startsWith("#/admin")) renderAdmin();
    },
    step() { return this.steps[this.k]; },
    award() { const s = this.step(); return s && s.type === "award" ? s.a : null; },
    cur() { const a = this.award(); const v = a && this.picks[a.id]; return Array.isArray(v) ? v.filter((id) => byId[id]) : []; },
    enterStep() {
      const s = this.step();
      this.need = false;
      this.phase = s.type === "award" ? "intro" : s.type;
    },
    command(m) {
      if (!this.active) return;
      const cmd = m.cmd;
      if (cmd === "next") this.next();
      else if (cmd === "prev") this.prev();
      else if (cmd === "close") this.close();
      else if (cmd === "pick") this.pick(m.id, !!m.add);
      else if (cmd === "clear") this.clear();
      else if (cmd === "skip") this.skip();
      else if (cmd === "sfx" || cmd === "voice") {
        Sfx.unlock();
        if (cmd === "sfx") Sfx.set("on", !Sfx.on); else Sfx.set("voice", !Sfx.voice);
        this.tools();
        this.broadcast();
      }
    },
    next() {
      if (this.busy) return;
      const s = this.step();
      if (s.type === "award") {
        if (this.phase === "intro") this.phase = "players";
        else if (this.phase === "players") {
          if (!this.cur().length) { this.need = true; this.status(); this.broadcast(); return; }
          this.phase = "drum";
          this.render();
          this.fx();
          return this.drum();
        } else if (this.phase === "winner") { this.k++; this.enterStep(); }
      } else if (s.type === "finale") return this.close();
      else { this.k++; this.enterStep(); }
      this.render();
      this.fx();
    },
    prev() {
      if (this.busy) return;
      const s = this.step();
      if (s.type === "award" && this.phase === "players") this.phase = "intro";
      else if (s.type === "award" && this.phase === "winner") this.phase = "players";
      else if (this.k > 0) {
        this.k--;
        const p = this.step();
        this.phase = p.type === "award" ? (this.cur().length ? "winner" : "intro") : p.type;
      } else return;
      this.need = false;
      Voice.stop();
      this.render();
    },
    async save(aid) {
      const v = this.picks[aid];
      try {
        if (v === "skip" || (Array.isArray(v) && v.length)) { await Store.put("clash/picks/" + aid, v); DB.clash.picks[aid] = v; }
        else { await Store.del("clash/picks/" + aid); delete DB.clash.picks[aid]; }
      } catch (e) { toast("Error al guardar: " + e.message); }
    },
    pick(id, add) {
      const a = this.award();
      if (!a || !byId[id] || this.busy || !["intro", "players", "winner"].includes(this.phase)) return;
      let cur = this.cur().slice();
      if (add) { const i = cur.indexOf(id); if (i >= 0) cur.splice(i, 1); else cur.push(id); }
      else cur = [id];
      this.picks[a.id] = cur;
      this.need = false;
      if (this.phase === "winner") {
        this.save(a.id);
        if (!cur.length) this.phase = "players";
        this.render();
        if (cur.length) this.fx();
        return;
      }
      this.status();
      this.broadcast();
    },
    clear() {
      const a = this.award();
      if (!a || this.busy) return;
      this.picks[a.id] = [];
      if (this.phase === "winner") { this.phase = "players"; this.save(a.id); this.render(); return; }
      if (a.id in DB.clash.picks) this.save(a.id);
      this.status();
      this.broadcast();
    },
    skip() {
      const a = this.award();
      if (!a || this.busy) return;
      this.picks[a.id] = "skip";
      this.save(a.id);
      this.k++;
      this.enterStep();
      this.render();
      this.fx();
    },
    async drum() {
      this.busy = true;
      this.broadcast();
      const a = this.award();
      const wait = sleep(3000);
      await this.save(a.id);
      await wait;
      if (!this.active) return;
      this.busy = false;
      this.phase = "winner";
      this.render();
      this.fx();
    },
    fx() {
      const s = this.step(), a = this.award();
      if (this.phase === "welcome") {
        Sfx.fanfare(true);
        Voice.say(this.resumed ? `Continuamos con ${CL.title}` : `Bienvenidos a ${CL.title}`, { delay: 2400 });
      } else if (this.phase === "tourney") {
        Sfx.whoosh();
        Voice.say(`${s.t.name}.`, { delay: 1000 });
      } else if (this.phase === "intro") {
        Sfx.whoosh();
        Voice.say(`${a.title}.`, { delay: 1000 });
      } else if (this.phase === "players") {
        clPlayers(s.t).forEach((n, i) => Sfx.chime((300 + i * 200) / 1000, i));
        Voice.say("Los jugadores son", { delay: 100 });
      } else if (this.phase === "drum") {
        Voice.say("Y el ganador es…", { rate: 0.85 });
        Sfx.drumroll(3);
      } else if (this.phase === "winner") {
        const ws = this.cur().map((id) => byId[id]);
        if (!ws.length) return;
        Sfx.fanfare(a.place === 1);
        for (let i = 0; i < clCrownsFor(a); i++) Sfx.crown(0.9 + i * 0.35, i);
        Sfx.applause(4.5);
        Voice.say(ws.length > 1 ? `¡${listJoin(ws.map((n) => n.name))}!` : `¡${ws[0].name}!${ws[0].alias ? " " + ws[0].alias + "." : ""}`, { delay: 800, rate: 0.95, pitch: 0.9 });
      } else if (this.phase === "finale") {
        const { kings } = clCrownTally(this.picks);
        Sfx.fanfare(true);
        Sfx.applause(6);
        if (kings.length) Voice.say(`El que más coronas se llevó es… ¡${listJoin(kings.map((n) => n.name))}!`, { delay: 900 });
      }
    },
    // Guion para la ventana del presentador
    script() {
      const s = this.step(), a = this.award();
      const ws = this.cur().map((id) => byId[id]);
      const nm = (n) => `<em>${esc(aliasName(n))}</em>`;
      const label = (k) => {
        const x = this.steps[k];
        if (!x) return "Fin";
        return x.type === "tourney" ? `Portada · ${esc(x.t.name)}` : x.type === "award" ? `${esc(x.t.name)} · ${esc(x.a.title)}` : x.type === "finale" ? "Salón de la fama" : "";
      };
      const notes = a && a.notes ? " " + esc(a.notes) : "";
      switch (this.phase) {
        case "welcome": return {
          title: this.resumed ? "Continuamos" : "Bienvenida", screen: "Corona gigante y el título",
          say: this.resumed
            ? `Seguimos con <em>${esc(CL.title)}</em>. Quedan ${this.awardCount} premios por entregar.`
            : `Y ahora, una presentación especial: <em>${esc(CL.title)}</em>. Aquí no hubo votos: los premios se ganaron con el control en la mano en ${listJoin(CL.tournaments.map((t) => `el <em>${esc(t.name)}</em>`))}. Entregamos ${CL_AWARDS.length} premios.`,
          cue: "Espera a que caiga la corona y termine la fanfarria.", next: label(1) };
        case "tourney": return {
          title: s.t.name, screen: `Portada del ${s.t.name} (${s.t.arena || "arena"})`,
          say: `Pasamos al <em>${esc(s.t.name)}</em>. ${esc(s.t.desc || "")} Vamos con sus premios.`,
          cue: "Si quieres, cuenta en una frase cómo fue el torneo: quién llegó crecido, quién lloró.", next: label(this.k + 1) };
        case "intro": return {
          title: a.title, screen: "Nombre del premio y descripción",
          say: `${a.place === 3 ? "Empezamos con el podio. " : a.place === 1 ? "Y llegamos al premio mayor. " : ""}El premio a <em>${esc(a.title)}</em>. ${esc(a.desc || "")}`,
          cue: "Elige al ganador en el panel de la derecha (o con las teclas 1–" + clPlayers(s.t).length + "). Nadie lo ve hasta que abras el cofre." + notes,
          next: "Los jugadores (con fotos)" };
        case "players": return {
          title: a.title, screen: "Las cartas de los jugadores con foto",
          say: `Los jugadores que compiten por <em>${esc(a.title)}</em> son: ${listJoin(clPlayers(s.t).map(nm))}.`,
          cue: ws.length ? "Ganador elegido. Pulsa «Abrir el cofre» cuando quieras revelarlo." : "Falta elegir al ganador en el panel. Después pulsa «Abrir el cofre».",
          next: "El cofre, con redoble" };
        case "drum": return {
          title: a.title, screen: "El cofre temblando, con redoble",
          say: `Y el ganador de <em>${esc(a.title)}</em> es…`, cue: "Silencio. Deja que suene el redoble.", next: "El ganador" };
        case "winner": return {
          title: a.title, screen: `Carta del ganador con ${clCrownsFor(a)} ${clCrownsFor(a) === 1 ? "corona" : "coronas"}`,
          say: ws.length > 1 ? `¡${listJoin(ws.map(nm))}! Premio compartido.` : ws.length ? `¡${nm(ws[0])}!${a.place === 1 ? ` Campeón del <em>${esc(s.t.name)}</em>.` : ""}` : "",
          cue: a.place === 1 ? "Aplausos de pie. Que levante el control como trofeo." : "Aplausos. Si te equivocaste, cambia la selección: la pantalla se actualiza.",
          next: label(this.k + 1) };
        default: {
          const { kings, best } = clCrownTally(this.picks);
          return {
            title: "Salón de la fama", screen: "Todos los ganadores de Clash",
            say: kings.length
              ? `Este es el salón de la fama de <em>${esc(CL.title)}</em>. Y el que más coronas se llevó, con ${best}, es… ¡${listJoin(kings.map(nm))}! Gracias por jugar.`
              : "Este es el salón de la fama. Gracias por jugar.",
            cue: "Foto grupal con los campeones. «Siguiente» cierra la presentación.", next: "Fin" };
        }
      }
    },
    broadcast() {
      if (!this.active) return;
      const s = this.step(), a = this.award();
      ClashCh.send({ t: "state", s: Object.assign({
        phase: this.phase, k: this.k, count: this.steps.length - 1,
        step: a ? `${s.t.name} · Premio ${CL_AWARDS.indexOf(a) + 1} de ${CL_AWARDS.length}` : this.phase === "tourney" ? `Torneo · ${s.t.name}` : this.phase === "welcome" ? "Apertura" : "Cierre",
        canPick: !!a && ["intro", "players", "winner"].includes(this.phase) && !this.busy,
        players: a ? clPlayers(s.t).map((n) => ({ id: n.id, name: n.name, alias: n.alias || "", photo: n.photo || "" })) : [],
        picks: this.cur(), need: this.need,
        sfx: Sfx.on, voice: Sfx.voice, busy: this.busy, t0: this.t0
      }, this.script()) });
    },
    tools() {
      $$("[data-c]", this.el).forEach((b) => {
        if (b.dataset.c === "sfx") b.classList.toggle("off", !Sfx.on);
        if (b.dataset.c === "voice") b.classList.toggle("off", !Sfx.voice);
      });
    },
    // Línea bajo las cartas: ¿ya eligió el presentador? (sin revelar a quién)
    status() {
      const el = $("[data-cl-status]", this.el);
      if (!el) return;
      const has = this.cur().length > 0;
      el.className = "cl-status " + (has ? "ok" : this.need ? "warn" : "");
      el.innerHTML = has ? `${SVG.lock}Ganador decidido · listo para abrir el cofre`
        : this.need ? "Falta que el presentador elija al ganador"
        : `El presentador está decidiendo<span class="typing"><i></i><i></i><i></i></span>`;
    },
    render() {
      const s = this.step(), a = this.award();
      const side = s.t ? clSide(s.t) : "gold";
      let body = "";
      if (this.phase === "welcome") {
        body = `
          <div class="cl-bigcrown">${CLSVG.crown("gold")}</div>
          <h2 class="cl-title cl-in" style="--d:600ms">${esc(CL.title)}</h2>
          <p class="cl-sub cl-in" style="--d:900ms">${this.resumed ? "Continuamos" : esc(CL.subtitle || "")}</p>
          <div class="cl-vs cl-in" style="--d:1200ms">${CL.tournaments.map((t, i) => `${i ? CLSVG.crown("gold") : ""}<span class="cl-ribbon ${clSide(t)}">${esc(t.name)}</span>`).join("")}</div>`;
        setTimeout(() => burst(innerWidth / 2, innerHeight * 0.3, 160), 900);
      } else if (this.phase === "tourney") {
        const n = CL_AWARDS.filter((x) => x.t === s.t).length;
        body = `
          <span class="cl-ribbon ${side} cl-in">${esc(s.t.arena || "Arena")}</span>
          <h2 class="cl-title huge cl-slam" style="--d:250ms">${esc(s.t.name)}</h2>
          <p class="cl-desc cl-in" style="--d:700ms">${esc(s.t.desc || "")}</p>
          <div class="cl-crownrow cl-in" style="--d:1000ms">${CLSVG.crown(side)}${CLSVG.crown("gold")}${CLSVG.crown(side)}</div>
          <p class="cl-meta cl-in" style="--d:1200ms">${n} ${n === 1 ? "premio" : "premios"} · ${clPlayers(s.t).length} jugadores</p>`;
      } else if (this.phase === "finale") {
        const { kings, best } = clCrownTally(this.picks);
        body = `
          <span class="cl-ribbon gold cl-in">Fin de la presentación</span>
          <h2 class="cl-title cl-in" style="--d:150ms">Salón de la fama</h2>
          <div class="cl-in" style="--d:400ms;width:100%;display:flex;justify-content:center">${clHallGrid(this.picks, false)}</div>
          ${kings.length ? `<p class="cl-desc cl-in" style="--d:900ms">Más coronas de la noche: <b class="gold">${listJoin(kings.map((n) => esc(n.name)))}</b> · ${best} ${best === 1 ? "corona" : "coronas"}</p>` : ""}`;
        setTimeout(() => burst(innerWidth / 2, innerHeight * 0.4, 240), 700);
      } else {
        const metal = clMetal(a, s.t);
        const head = `
          <span class="cl-ribbon ${a.place ? metal : side} cl-in">${esc(s.t.name)} · ${a.place ? PLACE[a.place].label : "Premio especial"}</span>
          <h2 class="cl-title cl-in ${a.grand ? "grand" : ""}" style="--d:120ms">${esc(a.title)}</h2>`;
        if (this.phase === "intro") {
          body = `${head}
            <p class="cl-desc cl-in" style="--d:400ms">${esc(a.desc || "")}</p>
            <div class="cl-crownrow cl-in" style="--d:700ms">${Array.from({ length: clCrownsFor(a) }, () => CLSVG.crown(metal)).join("")}</div>`;
        } else if (this.phase === "players") {
          body = `${head}
            <div class="cl-cards">${clPlayers(s.t).map((n, i) => `<div class="cl-player cl-deal" style="--d:${300 + i * 200}ms">${clCard(n, side)}<span>${esc(n.name)}</span>${aliasTag(n, "sm")}</div>`).join("")}</div>
            <p class="cl-status" data-cl-status></p>`;
        } else if (this.phase === "drum") {
          body = `${head}
            <div class="cl-chestwrap cl-in" style="--d:100ms"><div class="cl-chest-glow"></div>${CLSVG.chest}</div>
            <p class="cl-sub cl-in" style="--d:300ms">Abriendo el cofre<span class="typing"><i></i><i></i><i></i></span></p>`;
        } else if (this.phase === "winner") {
          const ws = this.cur().map((id) => byId[id]);
          const n = clCrownsFor(a);
          body = `
            <div class="cer-rays" aria-hidden="true"></div>
            <span class="cl-ribbon ${a.place ? metal : side} cl-in">${esc(a.title)}</span>
            <div class="cl-winners ${ws.length > 1 ? "multi" : ""}">${ws.map((w, i) => `
              <div class="cl-winner win-pop" style="--d:${i * 150}ms">
                <div class="cl-wcrowns">${Array.from({ length: n }, (_, j) => `<span class="cl-pop" style="--d:${900 + j * 350}ms">${CLSVG.crown(metal)}</span>`).join("")}</div>
                ${clCard(w, a.place ? metal : "gold", "big")}
                <strong class="cl-wname">${esc(w.name)}</strong>${aliasTag(w, "lg")}
              </div>`).join("")}</div>
            <p class="cl-meta cl-in" style="--d:1100ms">${esc(s.t.name)}${a.place ? " · " + PLACE[a.place].label : " · Premio especial"}</p>`;
          setTimeout(() => burst(innerWidth / 2, innerHeight * 0.4, 220), 350);
        }
      }
      const total = this.steps.length - 1;
      const progress = this.k > 0 ? `${Math.min(this.k, total)} / ${total}` : "";
      const hint = this.phase === "finale" ? "Clic para cerrar"
        : this.phase === "drum" ? "Abriendo el cofre…"
        : this.phase === "players" || this.phase === "intro" ? `1–${clPlayers(s.t).length}: elegir ganador · → continuar · ← volver`
        : "Clic, espacio o → para continuar · ← para volver";
      this.el.innerHTML = `
        ${clArena()}
        <div class="cer-spot" aria-hidden="true"></div>
        <div class="cer-stage cl-stage phase-${this.phase}">${body}</div>
        <div class="cer-bar">
          <span>${hint}</span>
          <span>${progress}</span>
          <span class="cer-tools">
            <button class="cer-x" type="button" data-c="sfx">Sonido</button>
            <button class="cer-x" type="button" data-c="voice">Voz</button>
            <button class="cer-x" type="button" data-c="close">Salir · Esc</button>
          </span>
        </div>`;
      this.tools();
      $$("[data-c]", this.el).forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); b.blur(); this.command({ cmd: b.dataset.c }); }));
      this.el.onclick = () => this.next();
      this.status();
      this.broadcast();
    }
  };

  /* Ventana del presentador de Clash: guion + elegir ganador */
  let clashPresUpdate = null;
  let clashPresPick = null;
  const CL_PHASE = { intro: "Premio", players: "Jugadores", drum: "Cofre", winner: "Ganador" };

  function viewClashPresenter() {
    let multi = false;
    let last = null;
    app.innerHTML = `
    <section class="pres clash-pres">
      <header class="pres-head">
        <div class="pres-brand">${CLSVG.crown("gold")}<span>Pijubix <b>Clash Royale</b> · Notas del presentador</span></div>
        <div class="pres-meta"><span class="pres-status" data-status>Esperando la pantalla…</span><span class="pres-clock" data-clock>00:00</span></div>
      </header>
      <div class="pres-main">
        <article class="pres-script">
          <div class="pres-step" data-step>Sin conexión</div>
          <h2 class="pres-title" data-title>Esperando la presentación</h2>
          <p class="pres-say" data-say>Inicia la presentación en la otra ventana con <b>Admin → Clash Royale → Iniciar con modo presentador</b>. Esta ventana se conecta sola y aquí eliges a los ganadores.</p>
          <p class="pres-cue" data-cue>La pantalla y esta ventana deben estar en el mismo navegador y la misma computadora.</p>
        </article>
        <aside class="pres-side">
          <div class="pres-box cl-pickbox" data-pickbox hidden>
            <small>Elige al ganador · solo lo ves tú</small>
            <div class="cl-pick" data-picks></div>
            <div class="cl-pick-tools">
              <label class="cl-multi"><input type="checkbox" data-multi> Varios ganadores</label>
              <button class="btn ghost sm" data-cmd="clear">Quitar</button>
              <button class="btn ghost sm" data-cmd="skip">Saltar premio</button>
            </div>
          </div>
          <div class="pres-box"><small>En pantalla ahora</small><b data-screen>—</b></div>
          <div class="pres-box"><small>Lo siguiente</small><b data-next>—</b></div>
          <div class="pres-progress"><span data-bar></span></div>
          <p class="pres-keys">Teclado o clicker: → / Av Pág = siguiente · ← / Re Pág = anterior · 1–9 = elegir ganador</p>
        </aside>
      </div>
      <footer class="pres-controls">
        <button class="btn ghost" data-cmd="prev">◀ Anterior</button>
        <button class="btn gold lg" data-cmd="next">Siguiente ▶</button>
        <span class="pres-toggles">
          <button class="btn ghost sm" data-cmd="sfx">Sonido</button>
          <button class="btn ghost sm" data-cmd="voice">Voz</button>
          <button class="btn ghost sm" data-cmd="close">Terminar</button>
        </span>
      </footer>
    </section>`;
    const q = (k) => $(`[data-${k}]`, app);
    let t0 = 0;
    clearInterval(presClock);
    presClock = setInterval(() => {
      if (!t0 || !q("clock")) return;
      const sec = Math.floor((Date.now() - t0) / 1000);
      q("clock").textContent = `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`;
    }, 1000);
    const send = (cmd, extra) => ClashCh.send(Object.assign({ t: "cmd", cmd }, extra || {}));
    clashPresPick = (i) => { if (last && last.canPick && last.players[i]) send("pick", { id: last.players[i].id, add: multi }); };
    clashPresUpdate = (msg) => {
      const st = q("status");
      if (!st) return;
      if (msg.t === "closed") {
        last = null;
        st.textContent = "Presentación cerrada";
        st.classList.remove("live");
        q("step").textContent = "Fin";
        q("title").textContent = "La presentación terminó";
        q("say").innerHTML = "Puedes cerrar esta ventana. Si la vuelves a iniciar desde Admin, se conecta sola.";
        q("cue").textContent = "";
        q("pickbox").hidden = true;
        return;
      }
      const s = (last = msg.s);
      t0 = s.t0;
      st.textContent = "Conectado a la pantalla";
      st.classList.add("live");
      q("step").textContent = s.step + (CL_PHASE[s.phase] ? " · " + CL_PHASE[s.phase] : "");
      q("title").textContent = s.title;
      q("say").innerHTML = s.say;
      q("cue").textContent = s.cue || "";
      q("screen").textContent = s.screen;
      q("next").innerHTML = s.next || "—";
      q("bar").style.width = `${Math.round((s.k / Math.max(1, s.count)) * 100)}%`;
      const box = q("pickbox");
      box.hidden = !s.players.length;
      q("picks").innerHTML = s.players.map((n, i) => `
        <button type="button" class="${s.picks.includes(n.id) ? "on" : ""}" data-pick="${esc(n.id)}" ${s.canPick ? "" : "disabled"}>
          ${portrait(byId[n.id], "xs", true)}<span>${i + 1}. ${esc(n.name)}<small>${esc(n.alias)}</small></span>
        </button>`).join("");
      $$("[data-cmd=clear], [data-cmd=skip]", box).forEach((b) => (b.disabled = !s.canPick || s.busy));
      if (s.need) { box.classList.remove("need"); void box.offsetWidth; box.classList.add("need"); }
      const sfx = $("[data-cmd=sfx]", app), voice = $("[data-cmd=voice]", app), nx = $("[data-cmd=next]", app);
      sfx.textContent = `Sonido: ${s.sfx ? "sí" : "no"}`;
      sfx.classList.toggle("off", !s.sfx);
      voice.textContent = `Voz: ${s.voice ? "sí" : "no"}`;
      voice.classList.toggle("off", !s.voice);
      nx.textContent = s.phase === "finale" ? "Terminar ▶" : s.phase === "players" ? "Abrir el cofre ▶" : s.busy ? "Abriendo…" : "Siguiente ▶";
      nx.disabled = !!s.busy;
    };
    q("picks").addEventListener("click", (e) => {
      const b = e.target.closest("[data-pick]");
      if (b && !b.disabled) send("pick", { id: b.dataset.pick, add: multi });
    });
    q("multi").addEventListener("change", (e) => { multi = e.target.checked; e.target.blur(); });
    $$("[data-cmd]", app).forEach((b) => b.addEventListener("click", () => { b.blur(); send(b.dataset.cmd); }));
    if (!ClashCh.ch) q("cue").textContent = "Este navegador no permite conectar las dos ventanas. Usa Chrome o Edge.";
    ClashCh.send({ t: "hello" });
  }

  ClashCh.listen((m) => {
    if (!m) return;
    if (m.t === "cmd" && Clash.active) Clash.command(m);
    else if (m.t === "hello" && Clash.active) Clash.broadcast();
    else if ((m.t === "state" || m.t === "closed") && clashPresUpdate) clashPresUpdate(m);
  });

  function errorView(e) {
    app.innerHTML = `
    <section class="page center">
      <span class="kicker">Problema de conexión</span>
      <h1 class="page-title">El jurado <em>no responde</em></h1>
      <p class="lead">${esc(e.message || e)}. Revisa la URL de Firebase en <code>js/config.js</code> y las reglas de la base de datos.</p>
      <button class="btn gold" onclick="location.reload()">Reintentar</button>
    </section>`;
  }

  /* =======================================================
     ROUTER
     ======================================================= */
  const routes = { "": viewHome, votar: viewVote, resultados: viewResults, admin: viewAdmin, presentador: viewPresenter, "clash-presentador": viewClashPresenter };
  function route() {
    const key = location.hash.replace(/^#\/?/, "").split("/")[0];
    if (!(key in routes)) { if (location.hash && !location.hash.startsWith("#/")) return; }
    stopPoll();
    clearInterval(cdTimer);
    document.body.classList.toggle("presenter-mode", key === "presentador" || key === "clash-presentador");
    if (key !== "presentador") presenterUpdate = null;
    if (key !== "clash-presentador") { clashPresUpdate = null; clashPresPick = null; }
    if (key !== "presentador" && key !== "clash-presentador") clearInterval(presClock);
    const view = routes[key] || viewHome;
    $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.dataset.route === (routes[key] ? key : "")));
    const run = () => { window.scrollTo(0, 0); view(); };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(run);
    else { app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter"); run(); }
  }

  /* Pijubix: presidente del jurado */
  const QUOTES = [
    "El voto es secreto. Pijubix no.",
    "El jurado no acepta sobornos menores a un churrasco.",
    "Pijubix ha tomado nota de tu comportamiento.",
    "El jurado está deliberando. Con lentes oscuros, para que no le veas la cara.",
    "La corona no es opcional. Los modales sí.",
    "Sin comentarios. Hablen con mi abogado.",
    "Pijubix aprueba esta acción. Probablemente."
  ];
  let quoteI = 0;
  $(".mascot").addEventListener("click", () => {
    const m = $(".mascot");
    m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop");
    toast(QUOTES[quoteI++ % QUOTES.length]);
  });

  /* Init */
  hydrateSvg();
  $$("[data-img]").forEach((el) => { if (IMG[el.dataset.img]) el.src = IMG[el.dataset.img]; });
  if (IMG.favicon) {
    const ico = document.createElement("link");
    ico.rel = "icon"; ico.type = "image/webp"; ico.href = IMG.favicon;
    document.head.appendChild(ico);
  }
  $$("[data-edition]").forEach((e) => (e.textContent = C.edition));
  document.title = `${C.title} ${C.edition}`;
  if (!Store.remote && !sessionStorage.getItem("premios-demo-ok")) $("#demo-banner").hidden = false;
  addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 20), { passive: true });
  addEventListener("hashchange", route);
  route();
})();
