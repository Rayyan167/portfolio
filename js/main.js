/* Rayyan Ahmad · Portfolio
   Plain JavaScript, no libraries. Everything here is progressive enhancement:
   the page is fully readable with JavaScript turned off. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

  /* ---------- Hero headline: words animate in one by one ---------- */
  const title = $("#hero-title");
  if (title) {
    $$(".word", title).forEach((w, i) => (w.style.animationDelay = `${0.12 + i * 0.06}s`));
    requestAnimationFrame(() => title.classList.add("in"));
  }

  /* ---------- Nav: background on scroll, scroll progress, active link ---------- */
  const nav = $("#nav");
  const progress = $(".progress");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const sectionLinks = $$(".nav-links a");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        sectionLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  ["work", "principles", "about", "contact"].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* ---------- Mobile menu ---------- */
  const menuBtn = $(".menu-btn");
  const closeMenu = () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); };
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("#mobile-menu a").forEach((a) => a.addEventListener("click", closeMenu));

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); revealer.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  const observeReveals = () => $$(".reveal:not(.visible)").forEach((el) => revealer.observe(el));

  /* ---------- Count-up numbers ---------- */
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now();
    const dur = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counter = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); counter.unobserve(e.target); } }),
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => counter.observe(el));

  /* ---------- Live clock (Karachi) ---------- */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Karachi" });
  const tickClock = () => (clock.textContent = fmt.format(new Date()));
  tickClock();
  setInterval(tickClock, 15000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Stack marquee ---------- */
  const STACK = [
    { n: "01", title: "Backend and APIs", sub: "Where most of my work lives", dur: 46, items: [
      ["Python", "python"], ["Django", "django"], ["C#", "csharp"], [".NET / ASP.NET Core", "dotnet"], ["Swagger / OpenAPI", "swagger"],
      ["JWT", "jwt"], ["Pydantic", "pydantic"], ["Node.js", "nodejs"], ["Java", "java"] ] },
    { n: "02", title: "Data and AI", sub: "Storage, retrieval and models", dur: 40, rev: true, items: [
      ["PostgreSQL", "postgresql"], ["pgvector", "postgresql"], ["Google Gemini", "gemini"], ["n8n", "n8n"], ["MySQL", "mysql"],
      ["SQLite", "sqlite"], ["NumPy", "numpy"], ["Google Cloud", "googlecloud"] ] },
    { n: "03", title: "Frontend and tooling", sub: "Interfaces, tests and shipping", dur: 50, items: [
      ["React", "react"], ["TypeScript", "typescript"], ["JavaScript", "javascript"], ["Tailwind CSS", "tailwind"], ["Bootstrap", "bootstrap"],
      ["Vite", "vite"], ["HTML5", "html5"], ["CSS3", "css3"], ["pytest", "pytest"], ["Vitest", "vitest"], ["Git", "git"], ["GitHub", "github"], ["VS Code", "vscode"] ] },
  ];
  const stackRoot = $("#stack-rows");
  if (stackRoot) {
    stackRoot.innerHTML = STACK.map((row) => {
      const chips = row.items.map(([label, icon]) =>
        `<span class="chip-tool"><img src="assets/icons/${icon}.svg" alt="" width="22" height="22" loading="lazy" />${label}</span>`).join("");
      return `<div class="stack-row reveal">
        <div class="stack-meta"><span class="n">${row.n}</span><div><h3>${row.title}</h3><p>${row.sub} · ${row.items.length} tools</p></div></div>
        <div class="marquee${row.rev ? " rev" : ""}" style="--dur:${row.dur}s" aria-label="${row.title}: ${row.items.map((i) => i[0]).join(", ")}">
          <div class="marquee-track" aria-hidden="true">${chips}${chips}</div>
        </div></div>`;
    }).join("");
  }
  observeReveals();

  /* ---------- Hero terminal: replay of real test runs ---------- */
  // Each line: [html, delayBeforeMs, typed?]. Numbers are the real results from each repository.
  const TERM = [
    ['<span class="c"># Running every test suite I\'ve shipped</span>', 200],
    ['<span class="p">~/job-application-tracker</span> <span class="w">$ dotnet test</span>', 350, true],
    ['<span class="ok">Passed!</span>  Failed: 0, Passed: <span class="w">47</span>', 450],
    ['<span class="p">~/inventory-management-system</span> <span class="w">$ dotnet test</span>', 250, true],
    ['<span class="ok">Passed!</span>  Failed: 0, Passed: <span class="w">63</span>', 450],
    ['<span class="p">~/ai-resume-intelligence</span> <span class="w">$ pytest -q</span>', 250, true],
    ['<span class="ok">151 passed</span>, <span class="warn">3 skipped</span> <span class="c">(need pgvector)</span>', 450],
    ['<span class="p">~/document-intelligence-chat</span> <span class="w">$ pytest -q &amp;&amp; npm test</span>', 250, true],
    ['<span class="ok">123 passed</span>, <span class="warn">3 skipped</span> · <span class="ok">32 passed</span> <span class="c">(Vitest)</span>', 450],
    ['<span class="p">~/remote-job-radar</span> <span class="w">$ pytest -q</span>', 250, true],
    ['<span class="ok">43 passed</span>', 450],
    ['<span class="hl">━━ 459 passed · 0 failed ━━</span>', 500],
    ['', 300],
    ['<span class="c"># Try to oversell 500 units when only 90 are in stock</span>', 400],
    ['<span class="p">~</span> <span class="w">$ curl -X POST :5090/api/products/4/stock-out -d \'{"quantity":500}\'</span>', 300, true],
    ['<span class="err">HTTP/1.1 409 Conflict</span>', 450],
    ['{ "detail": "Insufficient stock for \'A4 Copy Paper (500 sheets)\': requested 500, but only 90 available." }', 200],
  ];
  const term = $("#term");
  let termRun = 0;
  const typeLine = async (el, html, run) => {
    // Type the visible text, then swap in the coloured HTML.
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const text = tmp.textContent;
    for (let i = 1; i <= text.length; i++) {
      if (run !== termRun) return;
      el.textContent = text.slice(0, i);
      await sleep(14 + Math.random() * 18);
    }
    el.innerHTML = html;
  };
  const playTerminal = async () => {
    const run = ++termRun;
    term.innerHTML = "";
    const caret = document.createElement("span");
    caret.className = "caret";
    for (const [html, delay, typed] of TERM) {
      await sleep(delay);
      if (run !== termRun) return;
      const line = document.createElement("div");
      term.appendChild(line);
      line.after(caret);
      if (typed && !reduceMotion) await typeLine(line, html, run);
      else line.innerHTML = html || "&nbsp;";
    }
    if (run === termRun) { const last = document.createElement("div"); last.innerHTML = '<span class="p">~</span> <span class="w">$</span> '; last.appendChild(caret); term.appendChild(last); }
  };
  if (term) {
    playTerminal();
    $("#term-replay").addEventListener("click", playTerminal);
  }

  /* ---------- Project demo 1: document chat answer types itself ---------- */
  const answer = $("#chat-answer");
  const sources = $("#chat-sources");
  const ANSWER = 'Yes. Up to five unused days can be carried over, but only into the first quarter of the next year <span class="cite">1</span>. Full-time employees get 25 days of paid annual leave each calendar year <span class="cite">1</span>.';
  let chatPlayed = false;
  const playChat = async () => {
    if (chatPlayed) return;
    chatPlayed = true;
    answer.innerHTML = '<span style="color:#a1a1aa">Searching your documents…</span>';
    await sleep(900);
    const tmp = document.createElement("div");
    tmp.innerHTML = ANSWER;
    const words = tmp.textContent.split(" ");
    if (!reduceMotion) {
      for (let i = 1; i <= words.length; i++) { answer.textContent = words.slice(0, i).join(" "); await sleep(45); }
    }
    answer.innerHTML = ANSWER;
    await sleep(200);
    sources.classList.add("show");
  };

  /* ---------- Project demo 2: score ring and bars ---------- */
  let ringPlayed = false;
  const playRing = () => {
    if (ringPlayed) return;
    ringPlayed = true;
    // Same formula as scoring.py: 0.5*82 + 0.2*60 + 0.2*75 + 0.1*100 = 78
    const score = Math.round(0.5 * 82 + 0.2 * 60 + 0.2 * 75 + 0.1 * 100);
    const circ = 2 * Math.PI * 46;
    const fg = $("#ring-fg");
    fg.style.strokeDasharray = circ;
    fg.style.strokeDashoffset = circ * (1 - score / 100);
    $$("#match .bar i").forEach((b) => (b.style.width = `${b.dataset.w}%`));
    const num = $("#ring-num");
    if (reduceMotion) { num.textContent = score; return; }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1500);
      num.textContent = Math.round(score * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const demos = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target.id === "p-docchat") playChat();
      if (e.target.id === "p-resume") playRing();
      demos.unobserve(e.target);
    }),
    { threshold: 0.35 }
  );
  ["p-docchat", "p-resume"].forEach((id) => { const el = document.getElementById(id); if (el) demos.observe(el); });

  /* ---------- Card spotlight follows the cursor ---------- */
  $$(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Toast + copy email ---------- */
  const toast = $("#toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  const EMAIL = "rayyan.ahmad167@gmail.com";
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); showToast("Email copied"); }
    catch { window.location.href = `mailto:${EMAIL}`; }
  };
  $("#copy-email").addEventListener("click", copyEmail);

  /* ---------- Command palette (Ctrl/Cmd + K) ---------- */
  const go = (hash) => () => { closeCmdk(); document.querySelector(hash)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); };
  const open = (url) => () => { closeCmdk(); window.open(url, "_blank", "noopener"); };
  const COMMANDS = [
    { group: "Projects", label: "Document Intelligence Chat", hint: "RAG · React", run: go("#p-docchat") },
    { group: "Projects", label: "AI Resume Intelligence", hint: "Gemini · pgvector", run: go("#p-resume") },
    { group: "Projects", label: "Inventory Management System", hint: ".NET 10", run: go("#p-inventory") },
    { group: "Projects", label: "Remote Job Radar", hint: "n8n · Django", run: go("#p-radar") },
    { group: "Projects", label: "Job Application Tracker", hint: "GitHub", run: open("https://github.com/Rayyan167/job-application-tracker") },
    { group: "Projects", label: "GitHub Repository Health Analyzer", hint: "GitHub", run: open("https://github.com/Rayyan167/Github-Repo-Analyzer") },
    { group: "Sections", label: "Stack", run: go("#stack") },
    { group: "Sections", label: "Selected work", run: go("#work") },
    { group: "Sections", label: "Approach", run: go("#principles") },
    { group: "Sections", label: "About", run: go("#about") },
    { group: "Sections", label: "Contact", run: go("#contact") },
    { group: "Links", label: "Copy email address", hint: EMAIL, run: () => { closeCmdk(); copyEmail(); } },
    { group: "Links", label: "GitHub profile", hint: "Rayyan167", run: open("https://github.com/Rayyan167") },
    { group: "Links", label: "LinkedIn", run: open("https://www.linkedin.com/in/rayyan-ahmad-6b349321b") },
  ];
  const cmdk = $("#cmdk");
  const q = $("#cmdk-q");
  const list = $("#cmdk-list");
  let filtered = COMMANDS;
  let sel = 0;
  let lastFocus = null;
  const ICON = { Projects: "#i-hash", Sections: "#i-arrow", Links: "#i-arrow" };
  const render = () => {
    const term = q.value.trim().toLowerCase();
    filtered = COMMANDS.filter((c) => `${c.label} ${c.hint || ""} ${c.group}`.toLowerCase().includes(term));
    sel = Math.min(sel, Math.max(0, filtered.length - 1));
    if (!filtered.length) { list.innerHTML = '<div class="cmdk-empty">No results. Try "RAG" or ".NET".</div>'; return; }
    let html = "";
    let group = "";
    filtered.forEach((c, i) => {
      if (c.group !== group) { group = c.group; html += `<div class="cmdk-group">${group}</div>`; }
      html += `<button class="cmdk-item${i === sel ? " sel" : ""}" role="option" aria-selected="${i === sel}" data-i="${i}"><svg><use href="${ICON[c.group]}"/></svg>${c.label}${c.hint ? `<span class="hint">${c.hint}</span>` : ""}</button>`;
    });
    list.innerHTML = html;
    list.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
  };
  const openCmdk = () => {
    lastFocus = document.activeElement;
    cmdk.classList.add("open");
    q.value = "";
    sel = 0;
    render();
    setTimeout(() => q.focus(), 10);
    document.body.style.overflow = "hidden";
  };
  function closeCmdk() {
    if (!cmdk.classList.contains("open")) return;
    cmdk.classList.remove("open");
    document.body.style.overflow = "";
    lastFocus?.focus?.();
  }
  $$("[data-cmdk-open]").forEach((b) => b.addEventListener("click", openCmdk));
  q.addEventListener("input", () => { sel = 0; render(); });
  list.addEventListener("click", (e) => { const b = e.target.closest(".cmdk-item"); if (b) filtered[Number(b.dataset.i)].run(); });
  list.addEventListener("mousemove", (e) => {
    const b = e.target.closest(".cmdk-item");
    if (b && Number(b.dataset.i) !== sel) { sel = Number(b.dataset.i); $$(".cmdk-item", list).forEach((x, i) => x.classList.toggle("sel", i === sel)); }
  });
  cmdk.addEventListener("click", (e) => { if (e.target === cmdk) closeCmdk(); });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmdk.classList.contains("open") ? closeCmdk() : openCmdk(); return; }
    if (!cmdk.classList.contains("open")) { if (e.key === "Escape") closeMenu(); return; }
    if (e.key === "Escape") { e.preventDefault(); closeCmdk(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); render(); }
    else if (e.key === "Enter" && filtered[sel]) { e.preventDefault(); filtered[sel].run(); }
  });
})();
