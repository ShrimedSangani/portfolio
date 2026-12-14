/* Home page: hero letters, nav state, project status filter, local time, roadmap mind map. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- Hero name: split into letters ----------
  var n = 0;
  $$("[data-chars]").forEach(function (el) {
    var t = el.textContent; el.textContent = "";
    t.split("").forEach(function (c) {
      var s = document.createElement("span"); s.className = "ch"; s.textContent = c; s.style.setProperty("--i", n++); s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
    });
  });

  // ---------- Nav state + scroll progress ----------
  var nav = $("#nav6"), bar = $("#scroll-bar"), lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle("scrolled", y > 30);
    var open = document.documentElement.classList.contains("menu-open");
    // top bar stays visible: every section is sized to sit just below it
    lastY = y;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // ---------- 3D: hero card follows the cursor, widgets tilt toward it ----------
  var fine = window.matchMedia("(pointer: fine)").matches;
  if (fine && !reduce) {
    var hero = $("#home"), art = $(".art3d");
    if (hero && art) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        art.style.setProperty("--ry", (x * 12).toFixed(2) + "deg");
        art.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg");
      });
      hero.addEventListener("pointerleave", function () { art.style.setProperty("--ry", "0deg"); art.style.setProperty("--rx", "0deg"); });
    }
    $$("[data-tilt]").forEach(function (w) {
      w.addEventListener("pointermove", function (e) {
        var r = w.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        w.style.setProperty("--ty", ((x - 0.5) * 18).toFixed(2) + "deg");
        w.style.setProperty("--tx", ((0.5 - y) * 18).toFixed(2) + "deg");
        w.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        w.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      w.addEventListener("pointerleave", function () { w.style.setProperty("--tx", "0deg"); w.style.setProperty("--ty", "0deg"); });
    });
  }

  // ---------- Project filter: All / Completed / In progress ----------
  var cards = $$(".card6"), fbtns = $$(".f6");
  fbtns.forEach(function (b) {
    var f = b.dataset.filter, c = cards.filter(function (x) { return f === "all" || x.dataset.status === f; }).length;
    b.querySelector("sup").textContent = (c < 10 ? "0" : "") + c;
    b.addEventListener("click", function () {
      fbtns.forEach(function (o) { var on = o === b; o.classList.toggle("on", on); o.setAttribute("aria-pressed", on); });
      cards.forEach(function (x) {
        var show = f === "all" || x.dataset.status === f, was = !x.classList.contains("gone");
        x.classList.toggle("gone", !show);
        if (show) { x.classList.add("in"); if (!was && !reduce) { x.classList.remove("pop"); void x.offsetWidth; x.classList.add("pop"); } }
      });
    });
  });

  // ---------- Local time in New Jersey ----------
  var tEl = $("#nj-time");
  function tick() {
    try { tEl.textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) + " local time"; }
    catch (e) { tEl.textContent = "Eastern Time"; }
  }
  if (tEl) { tick(); setInterval(tick, 30000); }

  // ---------- Journey timeline: bars sweep in left-to-right when visible ----------
  var gantt = $("#gantt");
  if (gantt) {
    if (reduce || !("IntersectionObserver" in window)) gantt.classList.add("in");
    else { var gio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { gantt.classList.add("in"); gio.disconnect(); } }); }, { threshold: 0.25 }); gio.observe(gantt); }
  }

  // ---------- Roadmap mind map: curved connectors drawn between nodes ----------
  var mind = $("#mind"), svg = $("#mind-lines");
  if (mind && svg) {
    var NS = "http://www.w3.org/2000/svg";
    var cols = $$(".mcol", mind);
    cols.forEach(function (col, ci) {
      $$(".mnode", col).forEach(function (nd, k) { nd.dataset.col = ci; nd.style.setProperty("--d", (ci * 0.28 + k * 0.08) + "s"); });
    });
    var draw = function () {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var box = { left: 0, top: 0, width: mind.clientWidth, height: mind.clientHeight };
      var R = function (el) {
        var x = 0, y = 0, e = el;
        while (e && e !== mind) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
        return { left: x, top: y, right: x + el.offsetWidth, width: el.offsetWidth, height: el.offsetHeight };
      };
      svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
      var stacked = getComputedStyle(mind).gridTemplateColumns.split(" ").length === 1;
      if (stacked) {
        var all = $$(".mnode", mind), first = R(all[0]), last = R(all[all.length - 1]);
        var gx = first.left - 18, y0 = first.top + first.height / 2, y1 = last.top + last.height / 2;
        var spine = document.createElementNS(NS, "path");
        spine.setAttribute("d", "M" + gx + "," + y0 + " L" + gx + "," + y1);
        svg.appendChild(spine);
        spine.style.setProperty("--len", Math.ceil(y1 - y0));
        all.forEach(function (nd) {
          var r = R(nd), y = r.top + r.height / 2;
          var tk = document.createElementNS(NS, "path");
          tk.setAttribute("d", "M" + gx + "," + y + " L" + r.left + "," + y);
          tk.style.setProperty("--len", 20); svg.appendChild(tk);
          var dot = document.createElementNS(NS, "circle");
          dot.setAttribute("cx", gx); dot.setAttribute("cy", y); dot.setAttribute("r", 5); svg.appendChild(dot);
        });
        return;
      }
      $$(".mnode[data-parent]", mind).forEach(function (child) {
        var c = R(child);
        child.dataset.parent.split(" ").forEach(function (pid, j) {
          var par = document.getElementById(pid); if (!par) return;
          var p = R(par), d;
          var px, py, cx, cy;
          if (!stacked && c.left > p.right + 8) {
            px = p.right - box.left; py = p.top + p.height / 2 - box.top;
            cx = c.left - box.left; cy = c.top + c.height / 2 - box.top;
            var mx = (px + cx) / 2;
            d = "M" + px + "," + py + " C" + mx + "," + py + " " + mx + "," + cy + " " + cx + "," + cy;
          } else {
            px = p.left - box.left; py = p.top + p.height / 2 - box.top;
            cx = c.left - box.left; cy = c.top + c.height / 2 - box.top;
            var gx = Math.min(px, cx) - 16 - j * 7;
            d = "M" + px + "," + py + " C" + gx + "," + py + " " + gx + "," + cy + " " + cx + "," + cy;
          }
          var path = document.createElementNS(NS, "path");
          path.setAttribute("d", d);
          var isNext = child.id === "m-penn";
          svg.appendChild(path);
          var len = Math.ceil(path.getTotalLength());
          path.style.setProperty("--len", len);
          path.style.setProperty("--d", (Number(child.dataset.col) * 0.28) + "s");
          if (isNext) path.classList.add("dash");
          [[px, py], [cx, cy]].forEach(function (pt) {
            var dot = document.createElementNS(NS, "circle");
            dot.setAttribute("cx", pt[0]); dot.setAttribute("cy", pt[1]); dot.setAttribute("r", 4);
            svg.appendChild(dot);
          });
        });
      });
    };
    draw();
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(draw, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    window.addEventListener("load", draw);
    if (reduce || !("IntersectionObserver" in window)) mind.classList.add("in");
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { mind.classList.add("in"); io.disconnect(); } });
      }, { threshold: 0.2 });
      io.observe(mind);
    }
  }
})();
