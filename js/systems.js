/* Systems blueprint: data-flow diagrams for each project.
   Positions are in a 960 x 360 drawing. Code comes from js/snippets.js,
   which is generated from exact line ranges in each repository. */
(() => {
  "use strict";

  const SYSTEMS = {
    inventory: {
      sheet: "01", name: "Stock-out without overselling", start: "svc",
      nodes: [
        { id: "req", x: 110, y: 190, t: "POST /stock-out", s: "API endpoint",
          d: "A client asks to ship a quantity of one product. The request DTO is validated first, so zero or negative quantities never reach the service.",
          why: "The service still re-checks the quantity, for callers that skip the DTO, such as tests and the seeder." },
        { id: "svc", x: 320, y: 190, t: "StockService", s: "read · compute", code: "inv_read",
          d: "Reads the product with tracking on, so EF Core remembers the row's xmin version. The new quantity is computed with long arithmetic so a huge number can't overflow.",
          why: "Reading <b>inside the retry loop</b> means a retry always works on fresh data." },
        { id: "conflict", x: 320, y: 315, t: "409 Conflict", s: "not enough stock", code: "inv_conflict", alt: true,
          d: "If the result would be negative, nothing is saved and the API answers 409 with a message that says exactly what was requested and what is available.",
          why: "409 means the request is valid but <b>conflicts with the current state</b>, which is what lets a client show a useful message." },
        { id: "save", x: 545, y: 190, t: "SaveChangesAsync", s: "one transaction", code: "inv_save",
          d: "The stock update and its movement record are written in one call, which is one transaction. Either both are saved or neither is.",
          why: "The history can always explain the current stock level: <b>no update without its movement row</b>." },
        { id: "retry", x: 545, y: 62, t: "Retry, up to 3×", s: "on an xmin conflict", code: "inv_retry",
          d: "If another request changed the product between the read and the write, the UPDATE matches 0 rows and EF Core throws. The service clears its stale copies and tries again.",
          why: "On the last attempt the error is not caught, and the middleware turns it into a 409, so <b>a lost race never oversells</b>." },
        { id: "db", x: 790, y: 190, t: "PostgreSQL", s: "xmin · CHECK ≥ 0", code: "inv_db", store: true,
          d: "xmin, PostgreSQL's row version column, is the concurrency token. CHECK constraints reject negative stock even if a bug or a manual SQL statement tries it.",
          why: "Rules live in the service <b>and</b> in the database: the last line of defence." },
      ],
      edges: [["req", "svc"], ["svc", "save"], ["save", "db"], ["svc", "conflict", { alt: true }], ["save", "retry", { label: "conflict" }], ["retry", "svc"]],
    },

    docchat: {
      sheet: "02", name: "Ask your PDFs, get cited answers", start: "retrieve",
      nodes: [
        { id: "upload", x: 95, y: 95, t: "Upload PDF", s: "owned by the user",
          d: "A signed-in user uploads a PDF. Every document has an owner from the start, and every later query is filtered by it." },
        { id: "extract", x: 280, y: 95, t: "PyMuPDF", s: "text per page",
          d: "Text is extracted page by page and keeps its page number, so a citation can point at the exact page." },
        { id: "chunk", x: 465, y: 95, t: "Chunk", s: "1000 chars · 200 overlap", code: "doc_chunk",
          d: "Each page is split into overlapping chunks. Chunks that are too short to mean anything are dropped.",
          why: "Chunks never cross a page boundary, which is what keeps <b>page citations exact</b>." },
        { id: "embed", x: 650, y: 95, t: "Embed", s: "Gemini embeddings",
          d: "Every chunk is turned into a vector with Gemini and stored next to its text in PostgreSQL." },
        { id: "store", x: 855, y: 185, t: "pgvector", s: "HNSW · cosine", code: "doc_store", store: true,
          d: "Vectors live in PostgreSQL with pgvector. An HNSW index with cosine distance makes nearest-neighbour search fast.",
          why: "A filtered HNSW scan can return fewer than k rows, so the code turns on <b>iterative scan</b> for that query." },
        { id: "question", x: 95, y: 275, t: "Question", s: "selected documents",
          d: "The user asks a question about the documents selected for that conversation." },
        { id: "qembed", x: 280, y: 275, t: "Embed question", s: "same model",
          d: "The question is embedded with the same model, so it sits in the same vector space as the chunks." },
        { id: "retrieve", x: 465, y: 275, t: "Retrieve", s: "owner-scoped · top 5", code: "doc_retrieve",
          d: "The query is filtered to the user's own, fully processed documents before any ranking, then ordered by cosine distance. Matches below 0.55 similarity are dropped.",
          why: "Ownership is enforced <b>in the query itself</b>, so another user's text can't be retrieved, whatever IDs the client sends." },
        { id: "answer", x: 650, y: 275, t: "Answer", s: "cites pages",
          d: "Gemini answers only from the retrieved chunks and cites the page each fact came from. When the chunks don't contain the answer, it says so." },
      ],
      edges: [["upload", "extract"], ["extract", "chunk"], ["chunk", "embed"], ["embed", "store"], ["question", "qembed"], ["qembed", "retrieve"], ["store", "retrieve"], ["retrieve", "answer"]],
    },

    resume: {
      sheet: "03", name: "A score you can trace", start: "score",
      nodes: [
        { id: "resume", x: 95, y: 95, t: "Resume", s: "PDF or DOCX",
          d: "The candidate's resume is uploaded and its text is extracted." },
        { id: "extract", x: 290, y: 95, t: "Gemini extract", s: "structured JSON",
          d: "Gemini turns the resume text into structured JSON: skills, experience and education." },
        { id: "validate", x: 485, y: 95, t: "Pydantic", s: "strict schema",
          d: "The JSON is validated against a strict Pydantic schema before anything is saved.",
          why: "A malformed or manipulated model reply is <b>rejected, not stored</b>." },
        { id: "jd", x: 95, y: 275, t: "Job description", s: "pasted text",
          d: "The job description the resume is compared against." },
        { id: "reqs", x: 290, y: 275, t: "Requirements", s: "required · preferred",
          d: "Gemini extracts the job's requirements into the same kind of validated schema: required skills, preferred skills, experience and education." },
        { id: "match", x: 680, y: 185, t: "Match skills", s: "exact, then ≥ 0.80", code: "res_match",
          d: "Each requirement is matched exactly first. If there is no exact match, the closest resume skill by embedding similarity counts only if it reaches the 0.80 threshold.",
          why: "Every match carries an <b>explanation</b>, and a semantic match earns partial credit only." },
        { id: "score", x: 868, y: 185, t: "Score", s: "50 · 20 · 20 · 10", code: "res_score",
          d: "The total is a weighted sum in plain Python. If a category doesn't apply to the job, its weight is shared out proportionally among the rest.",
          why: "<b>The LLM never picks the number.</b> The same inputs always give the same score." },
      ],
      edges: [["resume", "extract"], ["extract", "validate"], ["validate", "match"], ["jd", "reqs"], ["reqs", "match"], ["match", "score"]],
    },

    radar: {
      sheet: "04", name: "Three boards, one clean list", start: "dedupe",
      nodes: [
        { id: "remotive", x: 92, y: 60, t: "Remotive", s: "JSON API", d: "One of three public job sources, read on a schedule." },
        { id: "remoteok", x: 92, y: 180, t: "Remote OK", s: "JSON API", d: "One of three public job sources, read on a schedule." },
        { id: "wwr", x: 92, y: 300, t: "We Work Remotely", s: "RSS feed", d: "One of three public job sources: an RSS feed that n8n parses." },
        { id: "n8n", x: 285, y: 180, t: "n8n workflow", s: "schedule · normalise",
          d: "A scheduled n8n workflow fetches all three boards, converts them into one common format and posts them to the Django API." },
        { id: "ingest", x: 475, y: 180, t: "POST /api/jobs/ingest", s: "validate · trim", code: "rad_ingest",
          d: "Django validates each job with a serializer, trims every field to a safe length and strips HTML from the description.",
          why: "Each insert runs in its own savepoint, so <b>one bad job can't undo the whole batch</b>." },
        { id: "dedupe", x: 665, y: 180, t: "De-duplicate", s: "URL + fingerprint", code: "rad_dedupe",
          d: "A job is a repeat if its URL was seen before, or if the same company has already posted the same title, which catches one job posted on two boards.",
          why: "The fingerprint is a <b>sha256 of normalised company and title</b>, and a unique constraint backs it up if two runs race." },
        { id: "skip", x: 665, y: 305, t: "Duplicate", s: "counted, not saved", alt: true,
          d: "Duplicates are counted on the ingest run record but not saved, so every run reports what it received, created and skipped." },
        { id: "score", x: 862, y: 180, t: "Score", s: "keyword rules", code: "rad_score",
          d: "Weighted keyword rules score each job from 0 to 100, and every point is recorded as a readable reason such as \"+15 python (text)\".",
          why: "A job that matches <b>no skill at all</b> scores 0, whatever else it mentions." },
        { id: "digest", x: 862, y: 305, t: "Daily digest", s: "email via n8n",
          d: "n8n emails the top new matches. Jobs are marked as sent only after the email goes through, and a separate error workflow emails an alert if a run fails." },
      ],
      edges: [["remotive", "n8n"], ["remoteok", "n8n"], ["wwr", "n8n"], ["n8n", "ingest"], ["ingest", "dedupe"], ["dedupe", "score"], ["dedupe", "skip", { alt: true }], ["score", "digest"]],
    },
  };
  window.SYSTEMS = SYSTEMS;

  const root = document.getElementById("blueprint");
  if (!root) return;
  const SN = window.SNIPPETS || {};
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 960, H = 360;
  const svg = document.getElementById("bp-lines");
  const nodesEl = document.getElementById("bp-nodes");
  const canvas = document.getElementById("bp-canvas");
  const detail = document.getElementById("bp-detail");
  const tabs = [...root.querySelectorAll(".bp-tabs button")];
  const KEYS = Object.keys(SYSTEMS);
  let current = null;
  let selected = null;

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* Tiny syntax highlighter for C# and Python: comments, strings, keywords, numbers. */
  const KW = /\b(def|return|if|else|elif|for|in|not|is|None|True|False|with|try|catch|when|throw|await|new|long|int|continue|and|or|var|async|public)\b/g;
  const highlight = (line, plain) => {
    if (plain) return esc(line);
    let code = line, comment = "";
    const m = line.match(/^(\s*)(\/\/|#)(.*)$/) || line.match(/^(.*?\S.*?)(\s+(?:\/\/|#)\s.*)$/);
    if (m && /^\s*(\/\/|#)/.test(line)) { code = ""; comment = line; }
    else if (m && m[2] && /^\s+(\/\/|#)\s/.test(m[2])) { code = m[1]; comment = m[2]; }
    const parts = code.split(/(\$?f?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/);
    const out = parts.map((p, i) => (i % 2 ? `<span class="tk-s">${esc(p)}</span>`
      : esc(p).replace(KW, '<span class="tk-k">$1</span>').replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tk-n">$1</span>'))).join("");
    return out + (comment ? `<span class="tk-c">${esc(comment)}</span>` : "");
  };

  const renderCode = (key) => {
    const sn = SN[key];
    if (!sn) return `<div class="bp-code bp-nocode"><p>This step has no single function to show. Open the repository to see how it's wired.</p></div>`;
    const body = sn.segs.map((seg, si) => {
      const lines = seg.lines.map((l, i) => `<span class="ln">${seg.from + i}</span>${highlight(l, sn.plain)}`).join("\n");
      return (si ? '\n<span class="skip">        ⋮</span>\n' : "") + lines;
    }).join("");
    return `<div class="bp-code"><div class="bp-code-head"><span>${esc(sn.file)}</span><a href="${sn.url}" target="_blank" rel="noopener">View on GitHub<svg width="12" height="12"><use href="#i-arrow"/></svg></a></div><pre><code>${body}</code></pre></div>`;
  };

  const route = (a, b) => {
    if (a.y === b.y || a.x === b.x) return `M${a.x} ${a.y} L${b.x} ${b.y}`;
    return `M${a.x} ${a.y} H${b.x} V${b.y}`;
  };

  const select = (id, focus) => {
    const sys = SYSTEMS[current];
    const idx = sys.nodes.findIndex((n) => n.id === id);
    const n = sys.nodes[idx];
    selected = id;
    nodesEl.querySelectorAll(".bp-node").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    detail.innerHTML = `
      <div class="bp-info">
        <div class="bp-step">Step ${String(idx + 1).padStart(2, "0")} of ${String(sys.nodes.length).padStart(2, "0")}</div>
        <h3>${esc(n.t)}</h3>
        <p>${n.d}</p>
        ${n.why ? `<p class="why">${n.why}</p>` : ""}
        <div class="bp-nav">
          <button type="button" data-step="-1" ${idx === 0 ? "disabled" : ""}>← Prev</button>
          <button type="button" data-step="1" ${idx === sys.nodes.length - 1 ? "disabled" : ""}>Next →</button>
        </div>
      </div>
      ${renderCode(n.code)}`;
    if (focus) nodesEl.querySelector(`[data-id="${id}"]`)?.focus();
  };

  const show = (key) => {
    current = key;
    const sys = SYSTEMS[key];
    const byId = Object.fromEntries(sys.nodes.map((n) => [n.id, n]));
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.sys === key)));
    document.getElementById("bp-sheet").textContent = `SHEET ${sys.sheet} / 04`;
    document.getElementById("bp-name").textContent = sys.name.toUpperCase();

    let lines = "", flows = "", dots = "";
    sys.edges.forEach(([from, to, opt = {}], i) => {
      const a = byId[from], b = byId[to];
      const d = route(a, b);
      const cls = opt.alt ? " alt" : "";
      lines += `<path class="edge${cls}" d="${d}"/>`;
      flows += `<path class="flow${cls}" id="e-${key}-${i}" d="${d}"/>`;
      if (!reduceMotion && !opt.alt) dots += `<circle class="pulse" r="3.2"><animateMotion dur="${2.4 + (i % 3) * 0.4}s" begin="${(i * 0.35).toFixed(2)}s" repeatCount="indefinite"><mpath href="#e-${key}-${i}"/></animateMotion></circle>`;
      if (opt.label) {
        const mx = (a.x + b.x) / 2 + 10, my = (a.y + b.y) / 2;
        lines += `<text class="edge-label" x="${mx}" y="${my}">${esc(opt.label)}</text>`;
      }
    });
    svg.innerHTML = lines + flows + dots;

    nodesEl.innerHTML = sys.nodes.map((n, i) => `
      <button type="button" class="bp-node${n.alt ? " alt" : ""}${n.store ? " store" : ""}" data-id="${n.id}" aria-pressed="false"
        style="left:${(n.x / W) * 100}%;top:${(n.y / H) * 100}%;animation-delay:${i * 0.05}s">
        ${n.code ? '<span class="has-code">{ }</span>' : ""}<b>${esc(n.t)}</b><small>${esc(n.s)}</small>
      </button>`).join("");

    canvas.classList.remove("enter");
    void canvas.offsetWidth;
    canvas.classList.add("enter");
    select(sys.start);
  };

  nodesEl.addEventListener("click", (e) => { const b = e.target.closest(".bp-node"); if (b) select(b.dataset.id); });
  detail.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b) return;
    const nodes = SYSTEMS[current].nodes;
    const i = nodes.findIndex((n) => n.id === selected) + Number(b.dataset.step);
    if (nodes[i]) select(nodes[i].id);
  });
  tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.sys)));
  root.querySelector(".bp-tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = (KEYS.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1) + KEYS.length) % KEYS.length;
    show(KEYS[i]);
    tabs[i].focus();
  });

  // "See the system" buttons in the project cases open the matching sheet.
  document.querySelectorAll("[data-system]").forEach((a) => a.addEventListener("click", () => show(a.dataset.system)));
  window.showSystem = show;

  show("inventory");
})();
