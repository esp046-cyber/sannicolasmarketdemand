/* San Nicolas Market Guide — SPA (hash router, offline-first). No dependencies. */
(function () {
  "use strict";
  var P = window.SN_PRODUCTS || [], G = window.SN_GUIDES || [];
  var app = document.getElementById("app");
  var overlay = document.getElementById("overlay");

  /* ---------- storage (safe) ---------- */
  var mem = {};
  function sget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return mem[k] !== undefined ? mem[k] : d; } }
  function sset(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function bms() { var b = sget("sn.bm", {}); b.p = b.p || []; b.g = b.g || []; return b; }
  function isBm(t, id) { return bms()[t].indexOf(id) > -1; }
  function toggleBm(t, id) { var b = bms(), i = b[t].indexOf(id); if (i > -1) b[t].splice(i, 1); else b[t].push(id); sset("sn.bm", b); }
  function chk(id) { return (sget("sn.chk", {})[id]) || []; }
  function setChk(id, arr) { var c = sget("sn.chk", {}); c[id] = arr; sset("sn.chk", c); }
  function guideDone(g) { var c = chk(g.id), n = 0; for (var i = 0; i < g.checklist.length; i++) if (c[i]) n++; return n; }

  /* ---------- helpers ---------- */
  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function hay(o) { return JSON.stringify(o).toLowerCase(); }
  var pHay = P.map(hay), gHay = G.map(hay);
  var pCats = uniq(P.map(function (x) { return x.category; }));
  var gPillars = uniq(G.map(function (x) { return x.pillar; }));
  var pillarNo = function (p) { return gPillars.indexOf(p) + 1; };
  function pid(id) { return P.filter(function (x) { return x.id === id; })[0]; }
  function gid(id) { return G.filter(function (x) { return x.id === id; })[0]; }
  function setNav(k) {
    var l = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < l.length; i++) { if (l[i].dataset.nav === k) l[i].setAttribute("aria-current", "page"); else l[i].removeAttribute("aria-current"); }
  }
  function bmBtn(t, id) {
    var on = isBm(t, id);
    return '<button class="bm" type="button" data-bm="' + t + ':' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? "Remove bookmark" : "Bookmark") + '">' + (on ? "★" : "☆") + "</button>";
  }
  function pCard(x) {
    return '<div class="card"><a class="card" style="border:0;box-shadow:none;padding:0;background:none" href="#/products/' + x.id + '">' +
      '<span class="num">#' + x.id + " · " + e(x.category) + "</span><h3>" + e(x.title) + "</h3>" +
      '<div class="pills"><span class="pill ' + e(x.demandLevel) + '">' + e(x.demandLevel) + " demand</span></div>" +
      '<p class="meta">Startup: ' + e(x.startupCapitalPHP) + "<br>Monthly potential: " + e(x.monthlyRevenuePotentialPHP) + "</p></a>" + bmBtn("p", x.id) + "</div>";
  }
  function gCard(x) {
    var n = guideDone(x), t = x.checklist.length;
    return '<div class="card"><a class="card" style="border:0;box-shadow:none;padding:0;background:none" href="#/guides/' + x.id + '">' +
      '<span class="num">Guide ' + x.id + " · Pillar " + pillarNo(x.pillar) + "</span><h3>" + e(x.title) + "</h3>" +
      '<div class="pills"><span class="pill ' + e(x.difficulty) + '">' + e(x.difficulty) + '</span><span class="pill">' + e(x.estimatedTime) + "</span></div>" +
      '<p class="meta">' + e(x.objective) + '</p><div class="progress" role="img" aria-label="' + n + " of " + t + ' tasks done"><i style="width:' + Math.round(n / t * 100) + '%"></i></div></a>' + bmBtn("g", x.id) + "</div>";
  }
  function bindBm() {} /* bookmarks use one delegated handler, registered once below */
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-bm]"); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    var s = b.dataset.bm.split(":"); toggleBm(s[0], +s[1]);
    var on = isBm(s[0], +s[1]); b.setAttribute("aria-pressed", on); b.textContent = on ? "★" : "☆"; b.setAttribute("aria-label", on ? "Remove bookmark" : "Bookmark");
    if (location.hash === "#/saved") render();
  });

  /* ---------- views ---------- */
  function home() {
    setNav("home");
    var done = 0, total = 0; G.forEach(function (g) { done += guideDone(g); total += g.checklist.length; });
    var starts = [1, 16, 31, 136].map(gid).filter(Boolean);
    app.innerHTML =
      '<section class="hero"><div class="eyebrow">San Nicolas, Batangas · 2026</div><h1>Market Demand &amp; Business Execution Guide</h1>' +
      "<p>50 long-term business ideas and 150 step-by-step guides grounded in Taal Lake fisheries, agri-food, heritage tourism and everyday resilience. Works fully offline once opened.</p>" +
      '<p><a class="btn" style="background:#fff;color:#08394A" href="#/products">Browse businesses</a> <a class="btn alt" style="color:#fff;border-color:#fff" href="#/guides">Open guides</a></p></section>' +
      '<div class="stats"><div class="stat"><b>50</b><span>Businesses &amp; services</span></div><div class="stat"><b>150</b><span>How-to guides</span></div><div class="stat"><b>18</b><span>Barangays covered</span></div><div class="stat"><b>' + done + "/" + total + "</b><span>Your checklist tasks done</span></div></div>" +
      '<div class="section-h"><h2>Browse by category</h2></div><div class="grid">' +
      pCats.map(function (c) { var n = P.filter(function (x) { return x.category === c; }).length; return '<a class="card" href="#/products?cat=' + encodeURIComponent(c) + '"><h3>' + e(c) + '</h3><span class="meta">' + n + " ideas</span></a>"; }).join("") + "</div>" +
      '<div class="section-h"><h2>10 operating pillars</h2></div><div class="grid">' +
      gPillars.map(function (c, i) { return '<a class="card" href="#/guides?pillar=' + encodeURIComponent(c) + '"><span class="num">Pillar ' + (i + 1) + "</span><h3>" + e(c) + '</h3><span class="meta">15 guides</span></a>'; }).join("") + "</div>" +
      '<div class="section-h"><h2>Start here</h2></div><div class="grid">' + starts.map(gCard).join("") + "</div>";
    bindBm(app);
  }

  function qs() { var o = {}, q = (location.hash.split("?")[1] || ""); q.split("&").forEach(function (p) { if (!p) return; var s = p.split("="); o[s[0]] = decodeURIComponent(s[1] || ""); }); return o; }

  function products() {
    setNav("products");
    var q = qs(), cat = q.cat || "", dem = q.dem || "", term = q.q || "";
    app.innerHTML = "<h1>50 Businesses &amp; Services</h1>" +
      '<div class="controls"><label class="sr-only" for="s">Search businesses</label><input id="s" type="search" placeholder="Search e.g. tilapia, solar, GCash" value="' + e(term) + '">' +
      '<label class="sr-only" for="d">Demand level</label><select id="d"><option value="">All demand levels</option>' + ["High", "Growing", "Niche-Steady"].map(function (d) { return '<option' + (d === dem ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></div>" +
      '<div class="chips" role="group" aria-label="Category filter"><button class="chip" type="button" data-cat="" aria-pressed="' + (!cat) + '">All</button>' +
      pCats.map(function (c) { return '<button class="chip" type="button" data-cat="' + e(c) + '" aria-pressed="' + (c === cat) + '">' + e(c) + "</button>"; }).join("") + '</div><p class="meta" id="cnt" role="status"></p><div class="grid" id="list"></div>';
    function draw() {
      var t = document.getElementById("s").value.toLowerCase().trim(), d = document.getElementById("d").value;
      var r = P.filter(function (x, i) { return (!cat || x.category === cat) && (!d || x.demandLevel === d) && (!t || pHay[i].indexOf(t) > -1); });
      document.getElementById("cnt").textContent = r.length + " of " + P.length + " shown";
      document.getElementById("list").innerHTML = r.length ? r.map(pCard).join("") : '<p class="empty">No matches. Try a different word or clear filters.</p>';
    }
    draw();
    document.getElementById("s").addEventListener("input", draw);
    document.getElementById("d").addEventListener("change", draw);
    app.querySelector(".chips").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-cat]"); if (!b) return;
      cat = b.dataset.cat; var c = app.querySelectorAll(".chip"); for (var i = 0; i < c.length; i++) c[i].setAttribute("aria-pressed", c[i].dataset.cat === cat); draw();
    });
    bindBm(document.getElementById("list"));
  }

  function productDetail(id) {
    setNav("products");
    var x = pid(id); if (!x) return notFound();
    var rel = [gPillars[0], gPillars[2], gPillars[3], gPillars[9]].map(function (p) { return G.filter(function (g) { return g.pillar === p; })[0]; }).filter(Boolean);
    app.innerHTML = '<a class="back" href="#/products">← All businesses</a><article class="detail">' + bmBtn("p", x.id) +
      '<span class="num">#' + x.id + " · " + e(x.category) + "</span><h1>" + e(x.title) + '</h1><div class="pills"><span class="pill ' + e(x.demandLevel) + '">' + e(x.demandLevel) + " demand</span></div>" +
      '<div class="kv"><div><b>Startup capital</b>' + e(x.startupCapitalPHP) + "</div><div><b>Monthly revenue potential</b>" + e(x.monthlyRevenuePotentialPHP) + "</div><div><b>Target barangays / buyers</b>" + e(x.targetBarangaysOrBuyers) + "</div></div>" +
      "<h2>Why it lasts 5+ years</h2><p>" + e(x.longTermMoat) + "</p>" +
      '<h2>How to start</h2><ol class="steps">' + x.howToStartSteps.map(function (s) { return "<li>" + e(s) + "</li>"; }).join("") + "</ol>" +
      '<h2>Risks &amp; mitigation</h2><div class="callout">' + e(x.keyRisksAndMitigation) + "</div>" +
      "<h2>Using AI in 2026</h2><ul>" + x.aiToolsUsage.map(function (s) { return "<li>" + e(s) + "</li>"; }).join("") + "</ul>" +
      '<p><a class="btn" href="#/planner?p=' + x.id + '">Build an AI plan prompt</a></p>' +
      '<h2>Guides to read next</h2><div class="grid">' + rel.map(gCard).join("") + "</div></article>";
    bindBm(app);
  }

  function guides() {
    setNav("guides");
    var q = qs(), pil = q.pillar || "", dif = q.dif || "", term = q.q || "";
    app.innerHTML = "<h1>150 Practical Guides</h1>" +
      '<div class="controls"><label class="sr-only" for="s">Search guides</label><input id="s" type="search" placeholder="Search e.g. permit, cold chain, GCash" value="' + e(term) + '">' +
      '<label class="sr-only" for="d">Difficulty</label><select id="d"><option value="">All levels</option>' + ["Beginner", "Intermediate", "Advanced"].map(function (d) { return '<option' + (d === dif ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></div>" +
      '<div class="chips" role="group" aria-label="Pillar filter"><button class="chip" type="button" data-pil="" aria-pressed="' + (!pil) + '">All pillars</button>' +
      gPillars.map(function (c, i) { return '<button class="chip" type="button" data-pil="' + e(c) + '" aria-pressed="' + (c === pil) + '">' + (i + 1) + ". " + e(c) + "</button>"; }).join("") + '</div><p class="meta" id="cnt" role="status"></p><div class="grid" id="list"></div>';
    function draw() {
      var t = document.getElementById("s").value.toLowerCase().trim(), d = document.getElementById("d").value;
      var r = G.filter(function (x, i) { return (!pil || x.pillar === pil) && (!d || x.difficulty === d) && (!t || gHay[i].indexOf(t) > -1); });
      document.getElementById("cnt").textContent = r.length + " of " + G.length + " shown";
      document.getElementById("list").innerHTML = r.length ? r.map(gCard).join("") : '<p class="empty">No matches. Try a different word or clear filters.</p>';
    }
    draw();
    document.getElementById("s").addEventListener("input", draw);
    document.getElementById("d").addEventListener("change", draw);
    app.querySelector(".chips").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-pil]"); if (!b) return;
      pil = b.dataset.pil; var c = app.querySelectorAll(".chip"); for (var i = 0; i < c.length; i++) c[i].setAttribute("aria-pressed", c[i].dataset.pil === pil); draw();
    });
    bindBm(document.getElementById("list"));
  }

  function guideDetail(id) {
    setNav("guides");
    var g = gid(id); if (!g) return notFound();
    var c = chk(id), prev = gid(id - 1), next = gid(id + 1);
    app.innerHTML = '<a class="back" href="#/guides">← All guides</a><article class="detail">' + bmBtn("g", g.id) +
      '<span class="num">Guide ' + g.id + " · Pillar " + pillarNo(g.pillar) + ": " + e(g.pillar) + "</span><h1>" + e(g.title) + '</h1><div class="pills"><span class="pill ' + e(g.difficulty) + '">' + e(g.difficulty) + '</span><span class="pill">' + e(g.estimatedTime) + "</span></div>" +
      "<p><b>Objective:</b> " + e(g.objective) + '</p><div class="cols"><div><h2>Steps</h2><ol class="steps">' + g.steps.map(function (s) { return "<li>" + e(s) + "</li>"; }).join("") + '</ol><div class="callout"><b>Local pro tip:</b> ' + e(g.proTip) + "</div></div>" +
      '<div><h2>Your checklist</h2><div id="chk">' + g.checklist.map(function (t, i) { return '<label class="check"><input type="checkbox" data-i="' + i + '"' + (c[i] ? " checked" : "") + "><span>" + e(t) + "</span></label>"; }).join("") + '</div><div class="progress" aria-hidden="true"><i id="bar" style="width:0"></i></div><p class="meta" id="bartxt" role="status"></p><p class="meta">Saved on this device only.</p></div></div>' +
      '<p style="display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap">' + (prev ? '<a class="btn alt sm" href="#/guides/' + prev.id + '">← Previous</a>' : "<span></span>") + (next ? '<a class="btn alt sm" href="#/guides/' + next.id + '">Next →</a>' : "") + "</p></article>";
    function bar() { var n = guideDone(g); document.getElementById("bar").style.width = Math.round(n / g.checklist.length * 100) + "%"; document.getElementById("bartxt").textContent = n + " of " + g.checklist.length + " tasks done"; }
    bar();
    document.getElementById("chk").addEventListener("change", function (ev) {
      var i = +ev.target.dataset.i, a = chk(id).slice(); a[i] = ev.target.checked; setChk(id, a); bar();
    });
    bindBm(app);
  }

  function saved() {
    setNav("saved");
    var b = bms(), ps = b.p.map(pid).filter(Boolean), gs = b.g.map(gid).filter(Boolean);
    app.innerHTML = "<h1>Saved</h1>" +
      (ps.length || gs.length ? "" : '<p class="empty">Nothing saved yet. Tap ☆ on any business or guide to keep it here.</p>') +
      (ps.length ? '<h2>Businesses</h2><div class="grid">' + ps.map(pCard).join("") + "</div>" : "") +
      (gs.length ? '<h2 style="margin-top:24px">Guides</h2><div class="grid">' + gs.map(gCard).join("") + "</div>" : "") +
      '<h2 style="margin-top:32px">Progress</h2><p class="meta">Checklists are stored in this browser. Clearing site data erases them.</p>';
    bindBm(app);
  }

  function planner() {
    setNav("planner");
    var q = qs(), sel = +q.p || 0;
    app.innerHTML = "<h1>AI Plan Prompt Builder</h1><p>Build a ready-to-paste prompt for any free AI chat assistant. It runs entirely on your device and nothing is sent anywhere. Do not paste customer names, ID numbers or e-wallet numbers into an AI tool.</p>" +
      '<div class="detail"><label class="f" for="pp">Business idea</label><select id="pp"><option value="0">Custom idea (type below)</option>' + P.map(function (x) { return '<option value="' + x.id + '"' + (x.id === sel ? " selected" : "") + ">" + x.id + ". " + e(x.title) + "</option>"; }).join("") + "</select>" +
      '<label class="f" for="pc">Custom idea (if not listed)</label><input id="pc" type="text" placeholder="e.g. Pandesal delivery in Bancoro">' +
      '<label class="f" for="pb">Barangay / location</label><select id="pb">' + ["Poblacion", "Bancoro", "Bangin", "Sinturisan", "Calangay", "Balete", "Maabud North", "Maabud South", "Abelo", "Munlawin", "Santo Niño", "Baluk-baluk", "Talang", "Tagudtod", "Hipit", "Pansipit", "Alas-as", "Pulang-Bato"].map(function (b) { return "<option>" + b + "</option>"; }).join("") + "</select>" +
      '<label class="f" for="pcap">Capital available (₱)</label><input id="pcap" type="text" inputmode="numeric" placeholder="e.g. 30000">' +
      '<label class="f" for="pg">Main goal</label><select id="pg"><option>Validate demand before spending</option><option>Prepare permits and costing</option><option>Create a 30-day launch plan</option><option>Write Facebook posts and a price list</option><option>Make an ashfall and typhoon continuity plan</option></select>' +
      '<p style="margin-top:16px"><button class="btn" id="mk" type="button">Generate prompt</button></p>' +
      '<pre class="out" id="out" aria-live="polite">Your prompt will appear here.</pre><p><button class="btn alt" id="cp" type="button" disabled>Copy prompt</button></p></div>';
    document.getElementById("mk").addEventListener("click", function () {
      var id = +document.getElementById("pp").value, x = pid(id), idea = x ? x.title : (document.getElementById("pc").value.trim() || "a small local business");
      var cap = document.getElementById("pcap").value.trim(), loc = document.getElementById("pb").value, goal = document.getElementById("pg").value;
      var t = "You are a practical business coach for micro-entrepreneurs in San Nicolas, Batangas, Philippines (2026).\n" +
        "Business idea: " + idea + (x ? " (category: " + x.category + ")" : "") + "\nLocation: Barangay " + loc + ", San Nicolas, Batangas (near Taal Lake)\n" +
        "Capital available: " + (cap ? "₱" + cap : "not decided yet") + (x ? "\nTypical startup range for this idea: " + x.startupCapitalPHP : "") + "\nGoal: " + goal + "\n\n" +
        "Please give me:\n1) A simple step-by-step plan in plain Taglish that I can follow this week.\n2) A basic cost and price computation in pesos, with break-even in units per day.\n3) Which permits to check with the San Nicolas Business Permit and Licensing Office, DTI Negosyo Center and BIR (tell me to verify current fees, do not invent numbers).\n4) Three risks including Taal ashfall, typhoon and BATELEC 1 power outages, with a cheap fix for each.\n5) Two short Facebook post drafts and a reply template for customer messages.\nIf you are unsure about any local rule or price, say so clearly.";
      document.getElementById("out").textContent = t; document.getElementById("cp").disabled = false;
    });
    document.getElementById("cp").addEventListener("click", function () {
      var t = document.getElementById("out").textContent, b = this;
      function ok() { b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy prompt"; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
      function fb() { var r = document.createRange(); r.selectNodeContents(document.getElementById("out")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); ok(); } catch (er) { b.textContent = "Press Ctrl/Cmd+C"; } }
    });
  }

  function notFound() { app.innerHTML = '<p class="empty">That page was not found. <a href="#/">Go home</a></p>'; }

  /* ---------- router ---------- */
  function render() {
    var h = (location.hash || "#/").replace(/^#/, ""), path = h.split("?")[0], m;
    if (path === "/" || path === "") home();
    else if (path === "/products") products();
    else if ((m = path.match(/^\/products\/(\d+)$/))) productDetail(+m[1]);
    else if (path === "/guides") guides();
    else if ((m = path.match(/^\/guides\/(\d+)$/))) guideDetail(+m[1]);
    else if (path === "/saved") saved();
    else if (path === "/planner") planner();
    else notFound();
    window.scrollTo(0, 0);
    document.title = (path === "/" ? "" : "") + "San Nicolas, Batangas 2026 Market Demand & Business Execution Guide";
  }
  window.addEventListener("hashchange", render);

  /* ---------- theme ---------- */
  document.getElementById("themeBtn").addEventListener("click", function () {
    var n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("sn.theme", n); } catch (er) {}
  });

  /* ---------- offline detector ---------- */
  function net() { document.body.classList.toggle("is-offline", !navigator.onLine); }
  window.addEventListener("online", net); window.addEventListener("offline", net); net();

  /* ---------- install banner ---------- */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (ev) {
    ev.preventDefault(); deferred = ev;
    if (sget("sn.installDismissed", false)) return;
    var d = document.createElement("div"); d.className = "install"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Install app");
    d.innerHTML = '<span>Install this guide on your phone</span><button class="btn" type="button" id="ins">Install</button><button class="x" type="button" id="insx" aria-label="Dismiss">✕</button>';
    overlay.appendChild(d);
    d.querySelector("#ins").addEventListener("click", function () { deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; d.remove(); }); });
    d.querySelector("#insx").addEventListener("click", function () { sset("sn.installDismissed", true); d.remove(); });
  });
  window.addEventListener("appinstalled", function () { var i = overlay.querySelector(".install"); if (i) i.remove(); });

  /* ---------- service worker + update toast ---------- */
  function updateToast(reg) {
    if (overlay.querySelector(".toast")) return;
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
    t.innerHTML = '<span>A new version is ready.</span><button class="btn" type="button">Refresh</button>';
    t.querySelector("button").addEventListener("click", function () { if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" }); else location.reload(); });
    overlay.appendChild(t);
  }
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).then(function (reg) {
        if (reg.waiting && navigator.serviceWorker.controller) updateToast(reg);
        reg.addEventListener("updatefound", function () {
          var w = reg.installing; if (!w) return;
          w.addEventListener("statechange", function () { if (w.state === "installed" && navigator.serviceWorker.controller) updateToast(reg); });
        });
      }).catch(function () {});
      var reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () { if (reloaded) return; reloaded = true; location.reload(); });
    });
  }

  render();
})();
