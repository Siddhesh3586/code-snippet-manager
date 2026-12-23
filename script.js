"use strict";
/* SnippetVault — private code snippet manager. Everything lives in localStorage. */

var STORAGE_KEY = "snippetvault-v1";

var LANG_COLORS = {
  "JavaScript": "#c9930a", "TypeScript": "#2f6db3", "Python": "#2e7d6b",
  "SQL": "#7a4fa3", "HTML": "#c65a2e", "CSS": "#2e6f8e", "Java": "#a33e2e",
  "Bash": "#4a5d23", "Git": "#8c4a2f", "Other": "#6f6350"
};
var EXT = { "JavaScript":"js","TypeScript":"ts","Python":"py","SQL":"sql","HTML":"html",
  "CSS":"css","Java":"java","Bash":"sh","Git":"txt","Other":"txt" };

function sampleSnippets() {
  var now = Date.now();
  return [
    { id:"s1", title:"Debounce function", lang:"JavaScript", tags:["utils","performance"],
      note:"Search input ya resize pe baar-baar call rokne ke liye — rukne ke baad hi chalega.",
      code:"function debounce(fn, wait = 300) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), wait);\n  };\n}\n\n// Usage:\nconst onSearch = debounce((q) => fetchResults(q), 400);\ninput.addEventListener('input', (e) => onSearch(e.target.value));",
      fav:true, copies:6, createdAt:now - 864e5 * 9, updatedAt:now - 864e5 * 2 },
    { id:"s2", title:"Indian number format (₹ lakh-crore)", lang:"JavaScript", tags:["utils","india","money"],
      note:"₹12,34,567 jaisa Indian format — toLocaleString('en-IN') ka sahi istemal.",
      code:"const inr = (n) =>\n  '₹' + Number(n).toLocaleString('en-IN', {\n    maximumFractionDigits: 0\n  });\n\ninr(1234567); // ₹12,34,567\ninr(85000);   // ₹85,000",
      fav:true, copies:9, createdAt:now - 864e5 * 8, updatedAt:now - 864e5 * 1 },
    { id:"s3", title:"Top 5 customers by revenue", lang:"SQL", tags:["sql","reports"],
      note:"Orders table se sabse zyada kharcha karne wale customers — JOIN + GROUP BY + LIMIT.",
      code:"SELECT c.name,\n       COUNT(o.id)      AS total_orders,\n       SUM(o.amount)    AS revenue\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nWHERE o.status = 'paid'\nGROUP BY c.id, c.name\nORDER BY revenue DESC\nLIMIT 5;",
      fav:false, copies:4, createdAt:now - 864e5 * 7, updatedAt:now - 864e5 * 7 },
    { id:"s4", title:"Read CSV without pandas", lang:"Python", tags:["python","files"],
      note:"Jab pandas install nahi karna — built-in csv module se rows as dicts.",
      code:"import csv\n\nwith open('data.csv', newline='', encoding='utf-8') as f:\n    rows = list(csv.DictReader(f))\n\nprint(f\"{len(rows)} rows loaded\")\nfor row in rows[:3]:\n    print(row['name'], row['amount'])",
      fav:false, copies:2, createdAt:now - 864e5 * 6, updatedAt:now - 864e5 * 5 },
    { id:"s5", title:"Perfectly centered card (flex + grid)", lang:"CSS", tags:["css","layout"],
      note:"Interview ka favourite sawaal — do tareeke, dono ek line ke aas-paas.",
      code:"/* Flexbox way */\n.parent {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 100dvh;\n}\n\n/* Grid way — sabse chhota */\n.parent-grid {\n  display: grid;\n  place-items: center;\n  min-height: 100dvh;\n}",
      fav:true, copies:7, createdAt:now - 864e5 * 5, updatedAt:now - 864e5 * 3 },
    { id:"s6", title:"Fetch with timeout + error handling", lang:"JavaScript", tags:["api","async"],
      note:"API slow ho toh hamesha ke liye latka na rahe — AbortController se 8 second ki limit.",
      code:"async function fetchJSON(url, ms = 8000) {\n  const ctrl = new AbortController();\n  const id = setTimeout(() => ctrl.abort(), ms);\n  try {\n    const res = await fetch(url, { signal: ctrl.signal });\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    return await res.json();\n  } finally {\n    clearTimeout(id);\n  }\n}",
      fav:false, copies:5, createdAt:now - 864e5 * 4, updatedAt:now - 864e5 * 4 },
    { id:"s7", title:"Git: last commit undo (code safe)", lang:"Git", tags:["git","rescue"],
      note:"Galat commit ho gaya? Code working tree mein wapas, commit gayab.",
      code:"# Last commit undo karo, changes rakho:\ngit reset --soft HEAD~1\n\n# Sirf message badalna hai toh:\ngit commit --amend -m \"sahi wala message\"\n\n# Kya hua tha, dekhna hai toh:\ngit log --oneline -5",
      fav:false, copies:3, createdAt:now - 864e5 * 3, updatedAt:now - 864e5 * 3 },
    { id:"s8", title:"Responsive image, sahi tareeke se", lang:"HTML", tags:["html","performance"],
      note:"Mobile pe chhoti, desktop pe badi image — srcset + lazy loading, layout shift bhi nahi.",
      code:"<img\n  src=\"hero-800.jpg\"\n  srcset=\"hero-480.jpg 480w,\n          hero-800.jpg 800w,\n          hero-1400.jpg 1400w\"\n  sizes=\"(max-width: 600px) 100vw, 800px\"\n  width=\"800\" height=\"450\"\n  loading=\"lazy\"\n  alt=\"Product ka saaf photo\">",
      fav:false, copies:1, createdAt:now - 864e5 * 2, updatedAt:now - 864e5 * 2 }
  ];
}

/* ---------- state ---------- */
var state = load();
var ui = { query:"", lang:"All", favOnly:false, sort:"recent", activeId:null, editingId:null };

function load() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.snippets)) return parsed;
    }
  } catch (e) { /* fresh start below */ }
  return { snippets: sampleSnippets(), sampleMode: true };
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
}

/* ---------- helpers ---------- */
function $(id) { return document.getElementById(id); }
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function lineCount(code) { return code ? code.split("\n").length : 0; }
function langColor(lang) { return LANG_COLORS[lang] || LANG_COLORS.Other; }
function fmtDate(ts) {
  return new Date(ts).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
}
function uid() { return "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

var TOKEN_RE = /(\/\/.*$|#.*$|--.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(\d+(?:\.\d+)?)\b|\b(const|let|var|function|return|if|else|for|while|new|await|async|try|catch|finally|throw|class|import|from|export|def|print|with|as|in|of|SELECT|FROM|WHERE|JOIN|ON|GROUP|BY|ORDER|DESC|ASC|LIMIT|INSERT|UPDATE|DELETE|CREATE|TABLE|public|static|void|int|display|flex|grid)\b/g;
function highlight(code) {
  /* single-pass tokeniser on the RAW code, escaping each piece as we go —
     never run regexes over already-generated HTML (that mangles span tags) */
  return code.split("\n").map(function (line, i) {
    var html = "", last = 0, m;
    TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(line)) !== null) {
      html += esc(line.slice(last, m.index));
      var cls = m[1] ? "tok-com" : m[2] ? "tok-str" : m[3] ? "tok-num" : "tok-kw";
      html += '<span class="' + cls + '">' + esc(m[0]) + "</span>";
      last = m.index + m[0].length;
      if (m[1]) break; /* comment runs to end of line */
    }
    html += esc(line.slice(last));
    return '<div class="code-line"><span class="line-no">' + (i + 1) +
      '</span><code>' + (html || " ") + "</code></div>";
  }).join("");
}

function visibleSnippets() {
  var q = ui.query.trim().toLowerCase();
  var list = state.snippets.filter(function (s) {
    if (ui.lang !== "All" && s.lang !== ui.lang) return false;
    if (ui.favOnly && !s.fav) return false;
    if (!q) return true;
    var hay = (s.title + " " + s.lang + " " + s.tags.join(" ") + " " + s.note + " " + s.code).toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  });
  list.sort(function (a, b) {
    if (ui.sort === "title") return a.title.localeCompare(b.title);
    if (ui.sort === "copies") return (b.copies || 0) - (a.copies || 0);
    if (ui.sort === "lines") return lineCount(b.code) - lineCount(a.code);
    return b.updatedAt - a.updatedAt;
  });
  return list;
}
function activeSnippet() {
  return state.snippets.find(function (s) { return s.id === ui.activeId; }) || null;
}

/* ---------- render ---------- */
function countUp(el, target) {
  var start = null, dur = 700;
  function step(t) {
    if (!start) start = t;
    var p = Math.min(1, (t - start) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function renderStats() {
  var langs = {};
  var lines = 0, favs = 0;
  state.snippets.forEach(function (s) {
    langs[s.lang] = true; lines += lineCount(s.code); if (s.fav) favs++;
  });
  countUp($("statTotal"), state.snippets.length);
  countUp($("statLangs"), Object.keys(langs).length);
  countUp($("statFavs"), favs);
  countUp($("statLines"), lines);
  $("sampleNote").hidden = !state.sampleMode;
}

function renderChips() {
  var counts = {};
  state.snippets.forEach(function (s) { counts[s.lang] = (counts[s.lang] || 0) + 1; });
  var langs = Object.keys(counts).sort();
  var html = '<button class="chip" type="button" data-lang="All" aria-pressed="' +
    (ui.lang === "All") + '">Sab (' + state.snippets.length + ")</button>";
  langs.forEach(function (lang) {
    html += '<button class="chip" type="button" data-lang="' + esc(lang) + '" aria-pressed="' +
      (ui.lang === lang) + '"><span class="dot" style="background:' + langColor(lang) +
      '"></span>' + esc(lang) + " (" + counts[lang] + ")</button>";
  });
  $("langChips").innerHTML = html;
  Array.prototype.forEach.call($("langChips").children, function (btn) {
    btn.addEventListener("click", function () {
      ui.lang = btn.getAttribute("data-lang");
      renderAll();
    });
  });
}

function renderList() {
  var list = visibleSnippets();
  if (list.length && !list.some(function (s) { return s.id === ui.activeId; })) {
    ui.activeId = list[0].id;
  }
  if (!list.length) ui.activeId = null;
  $("showing").textContent = list.length === state.snippets.length
    ? "Vault mein kul " + state.snippets.length + " snippets"
    : list.length + " / " + state.snippets.length + " snippets dikh rahe hain";
  $("emptyState").hidden = list.length > 0;
  $("snippetList").innerHTML = list.map(function (s, i) {
    return '<button class="card' + (s.id === ui.activeId ? " active" : "") +
      '" type="button" data-id="' + s.id + '" style="--i:' + i + ";--lang:" + langColor(s.lang) +
      '" aria-pressed="' + (s.id === ui.activeId) + '">' +
      '<span class="card-top"><span class="lang-badge" style="background:' + langColor(s.lang) + '">' +
      esc(s.lang) + "</span>" + (s.fav ? '<span class="fav-star" aria-label="Favourite">★</span>' : "") + "</span>" +
      "<h3>" + esc(s.title) + "</h3>" +
      (s.note ? "<p>" + esc(s.note) + "</p>" : "") +
      '<span class="card-meta">' +
      s.tags.map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") +
      "<span>" + lineCount(s.code) + " lines</span><span>·</span><span>" +
      (s.copies || 0) + " baar copy</span></span></button>";
  }).join("");
  Array.prototype.forEach.call($("snippetList").children, function (card) {
    card.addEventListener("click", function () {
      ui.activeId = card.getAttribute("data-id");
      renderList(); renderDetail();
      if (window.innerWidth <= 900) $("detail").scrollIntoView({ behavior:"smooth", block:"start" });
    });
  });
}

function renderDetail() {
  var s = activeSnippet();
  var box = $("detail");
  if (!s) {
    box.innerHTML = '<div class="detail-empty"><div class="big-mark">{;}</div>' +
      "<h2>Vault khaali hai</h2><p>Ek snippet chuno ya naya save karo — code yahan chamkega.</p></div>";
    return;
  }
  box.innerHTML =
    '<div class="detail-head"><span class="lang-badge" style="background:' + langColor(s.lang) + '">' +
    esc(s.lang) + "</span>" +
    s.tags.map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") +
    "</div><h2>" + esc(s.title) + "</h2>" +
    (s.note ? '<p class="note">' + esc(s.note) + "</p>" : "") +
    '<div class="detail-actions">' +
    '<button class="primary-btn" id="copyBtn" type="button">⧉ Code copy karo</button>' +
    '<button class="ghost-btn" id="favBtn" type="button" aria-pressed="' + !!s.fav + '">' +
    (s.fav ? "★ Favourite hai" : "☆ Favourite banao") + "</button>" +
    '<button class="ghost-btn" id="editBtn" type="button">✎ Edit</button>' +
    '<button class="ghost-btn" id="downloadBtn" type="button">⬇ .' + (EXT[s.lang] || "txt") + " file</button>" +
    '<button class="ghost-btn danger" id="deleteBtn" type="button">Hatao</button></div>' +
    '<div class="code-wrap" tabindex="0" aria-label="Snippet code"><pre>' + highlight(s.code) + "</pre></div>" +
    '<div class="detail-meta"><span>' + lineCount(s.code) + " lines</span><span>" +
    s.code.length.toLocaleString("en-IN") + " characters</span><span>" +
    (s.copies || 0) + " baar copy hua</span><span>Saved " + fmtDate(s.createdAt) + "</span></div>";

  $("copyBtn").addEventListener("click", function () { copyCode(s); });
  $("favBtn").addEventListener("click", function () {
    s.fav = !s.fav; s.updatedAt = Date.now(); save(); renderAll();
    toast(s.fav ? "★ Favourites mein add ho gaya" : "Favourites se hat gaya");
  });
  $("editBtn").addEventListener("click", function () { openModal(s); });
  $("downloadBtn").addEventListener("click", function () { downloadSnippet(s); });
  $("deleteBtn").addEventListener("click", function () { deleteSnippet(s); });
}

function renderInsights() {
  var counts = {}, tagCounts = {}, champion = null;
  state.snippets.forEach(function (s) {
    counts[s.lang] = (counts[s.lang] || 0) + 1;
    s.tags.forEach(function (t) { tagCounts[t] = (tagCounts[t] || 0) + 1; });
    if (!champion || (s.copies || 0) > (champion.copies || 0)) champion = s;
  });
  var max = Math.max.apply(null, Object.keys(counts).map(function (k) { return counts[k]; }).concat([1]));
  $("langBars").innerHTML = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })
    .map(function (lang) {
      return '<div class="bar-row"><span>' + esc(lang) + '</span><span class="bar-track">' +
        '<span class="bar-fill" data-w="' + Math.round(counts[lang] / max * 100) +
        '" style="background:' + langColor(lang) + '"></span></span><span>' + counts[lang] + "</span></div>";
    }).join("") || '<p class="champion">Abhi koi snippet nahi.</p>';
  requestAnimationFrame(function () {
    Array.prototype.forEach.call(document.querySelectorAll(".bar-fill"), function (el) {
      el.style.width = el.getAttribute("data-w") + "%";
    });
  });
  var tags = Object.keys(tagCounts).sort(function (a, b) { return tagCounts[b] - tagCounts[a]; }).slice(0, 14);
  $("tagCloud").innerHTML = tags.map(function (t) {
    return '<button class="tag" type="button" data-tag="' + esc(t) + '">#' + esc(t) +
      " · " + tagCounts[t] + "</button>";
  }).join("") || '<p class="champion">Tags lagao, yahan cloud banega.</p>';
  Array.prototype.forEach.call($("tagCloud").children, function (btn) {
    if (btn.tagName !== "BUTTON") return;
    btn.addEventListener("click", function () {
      ui.query = btn.getAttribute("data-tag");
      $("searchInput").value = ui.query;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  $("champion").innerHTML = champion && champion.copies > 0
    ? "<b>" + esc(champion.title) + "</b> — " + champion.copies +
      " baar copy hua. Ye wala code sach mein kaam ka hai."
    : "Abhi tak koi snippet copy nahi hua. Ek copy karo, yahan champion dikhega.";
}

function renderAll() { renderStats(); renderChips(); renderList(); renderDetail(); renderInsights(); }

/* ---------- actions ---------- */
var toastTimer = null, undoFn = null;
function toast(msg, undo) {
  $("toastText").textContent = msg;
  undoFn = undo || null;
  $("toastAction").hidden = !undo;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { $("toast").hidden = true; undoFn = null; }, undo ? 6000 : 3200);
}
$("toastAction").addEventListener("click", function () {
  if (undoFn) undoFn();
  $("toast").hidden = true; undoFn = null;
});

function copyText(text, done) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
  } else { fallbackCopy(text); done(); }
}
function fallbackCopy(text) {
  var ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) { /* ignore */ }
  document.body.removeChild(ta);
}
function copyCode(s) {
  copyText(s.code, function () {
    s.copies = (s.copies || 0) + 1; save();
    renderList(); renderDetail(); renderInsights();
    toast("⧉ Copy ho gaya — ab kahin bhi paste kar do");
  });
}
function downloadSnippet(s) {
  var name = s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "snippet";
  var blob = new Blob([s.code], { type: "text/plain;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name + "." + (EXT[s.lang] || "txt");
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  toast("⬇ File download ho gayi");
}
function deleteSnippet(s) {
  var idx = state.snippets.indexOf(s);
  state.snippets.splice(idx, 1);
  if (ui.activeId === s.id) ui.activeId = null;
  save(); renderAll();
  toast('"' + s.title + '" hata diya', function () {
    state.snippets.splice(Math.min(idx, state.snippets.length), 0, s);
    ui.activeId = s.id; save(); renderAll();
  });
}

/* ---------- modal ---------- */
function openModal(snippet) {
  ui.editingId = snippet ? snippet.id : null;
  $("modalTitle").textContent = snippet ? "Snippet edit karo" : "Naya snippet";
  $("saveBtn").textContent = snippet ? "Changes save karo" : "Vault mein save karo";
  $("fTitle").value = snippet ? snippet.title : "";
  $("fLang").value = snippet ? snippet.lang : "JavaScript";
  $("fTags").value = snippet ? snippet.tags.join(", ") : "";
  $("fNote").value = snippet ? snippet.note : "";
  $("fCode").value = snippet ? snippet.code : "";
  $("formError").hidden = true;
  $("modalBackdrop").hidden = false;
  setTimeout(function () { $("fTitle").focus(); }, 60);
}
function closeModal() { $("modalBackdrop").hidden = true; ui.editingId = null; }

$("snippetForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var title = $("fTitle").value.trim();
  var code = $("fCode").value.replace(/\s+$/, "");
  var err = $("formError");
  if (!title || !code.trim()) {
    err.textContent = "Title aur code dono chahiye — bina code ke vault mein kya rakhenge?";
    err.hidden = false; return;
  }
  var tags = $("fTags").value.split(",").map(function (t) {
    return t.trim().toLowerCase().replace(/^#/, "");
  }).filter(Boolean).filter(function (t, i, a) { return a.indexOf(t) === i; }).slice(0, 6);
  var now = Date.now();
  if (ui.editingId) {
    var s = state.snippets.find(function (x) { return x.id === ui.editingId; });
    if (s) {
      s.title = title; s.lang = $("fLang").value; s.tags = tags;
      s.note = $("fNote").value.trim(); s.code = code; s.updatedAt = now;
      ui.activeId = s.id;
    }
    save(); closeModal(); renderAll();
    toast("✎ Snippet update ho gaya");
  } else {
    var fresh = { id: uid(), title: title, lang: $("fLang").value, tags: tags,
      note: $("fNote").value.trim(), code: code, fav: false, copies: 0,
      createdAt: now, updatedAt: now };
    if (state.sampleMode) { state.snippets = [fresh]; state.sampleMode = false; }
    else state.snippets.unshift(fresh);
    ui.activeId = fresh.id; ui.lang = "All"; ui.query = ""; $("searchInput").value = "";
    save(); closeModal(); renderAll();
    toast("🔐 Vault mein save ho gaya — " + title);
  }
});
$("modalClose").addEventListener("click", closeModal);
$("modalCancel").addEventListener("click", closeModal);
$("modalBackdrop").addEventListener("click", function (e) {
  if (e.target === $("modalBackdrop")) closeModal();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && !$("modalBackdrop").hidden) closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault(); $("searchInput").focus(); $("searchInput").select();
  }
});

/* ---------- toolbar & misc ---------- */
$("searchInput").addEventListener("input", function (e) { ui.query = e.target.value; renderList(); renderDetail(); });
$("favToggle").addEventListener("click", function () {
  ui.favOnly = !ui.favOnly;
  $("favToggle").setAttribute("aria-pressed", String(ui.favOnly));
  renderList(); renderDetail();
});
$("sortSelect").addEventListener("change", function (e) { ui.sort = e.target.value; renderList(); renderDetail(); });
["newBtn", "heroNewBtn", "emptyNewBtn"].forEach(function (id) {
  $(id).addEventListener("click", function () { openModal(null); });
});
$("surpriseBtn").addEventListener("click", function () {
  if (!state.snippets.length) { toast("Vault khaali hai — pehle ek snippet save karo"); return; }
  var pick = state.snippets[Math.floor(Math.random() * state.snippets.length)];
  ui.lang = "All"; ui.query = ""; ui.favOnly = false;
  $("searchInput").value = ""; $("favToggle").setAttribute("aria-pressed", "false");
  ui.activeId = pick.id; renderAll();
  $("detail").scrollIntoView({ behavior: "smooth", block: "center" });
  toast("🎲 Aaj ka random snippet: " + pick.title);
});
$("exportBtn").addEventListener("click", function () {
  var blob = new Blob([JSON.stringify(state.snippets, null, 2)], { type: "application/json" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "snippetvault-export.json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  toast("⬇ Poora vault JSON mein export ho gaya");
});
$("copySummaryBtn").addEventListener("click", function () {
  var langs = {};
  state.snippets.forEach(function (s) { langs[s.lang] = (langs[s.lang] || 0) + 1; });
  var lines = ["SnippetVault summary — " + state.snippets.length + " snippets"];
  Object.keys(langs).sort().forEach(function (l) { lines.push("• " + l + ": " + langs[l]); });
  state.snippets.slice(0, 10).forEach(function (s) { lines.push("- [" + s.lang + "] " + s.title); });
  copyText(lines.join("\n"), function () { toast("⧉ Vault summary copy ho gayi"); });
});
$("restoreBtn").addEventListener("click", function () {
  var previous = state;
  state = { snippets: sampleSnippets(), sampleMode: true };
  ui.activeId = null; ui.lang = "All"; ui.query = ""; $("searchInput").value = "";
  save(); renderAll();
  toast("Samples wapas aa gaye", function () { state = previous; save(); renderAll(); });
});

renderAll();
