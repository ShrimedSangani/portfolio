/* Interactions for the home page and project pages. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- Split headings into words for the reveal ----------
  $$(".split").forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") { walk(n); }
      });
    })(el);
  });

  requestAnimationFrame(function () { requestAnimationFrame(function () { doc.classList.add("is-ready"); }); });

  // ---------- Menu ----------
  var menuBtn = $("#menu-btn");
  if (menuBtn) {
    var setMenu = function (open) {
      doc.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", open);
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuBtn.addEventListener("click", function () { setMenu(!doc.classList.contains("menu-open")); });
    $$("#nav-links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  // ---------- Reveal on scroll ----------
  var revealTargets = $$(".rv, .split:not(.hero .split), .xp-item, .step");
  if ("IntersectionObserver" in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); ro.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach(function (el) { ro.observe(el); });
  } else revealTargets.forEach(function (el) { el.classList.add("in"); });

  // ---------- Rotating words in the hero ----------
  var rot = $(".rot");
  if (rot && !reduce) {
    var words = $$("span", rot), wi = 0;
    setInterval(function () {
      var cur = words[wi]; wi = (wi + 1) % words.length; var nxt = words[wi];
      cur.classList.remove("on"); cur.classList.add("out");
      nxt.classList.remove("out"); nxt.classList.add("on");
      setTimeout(function () { cur.classList.remove("out"); }, 700);
    }, 2400);
  }

  // ---------- Portrait tilt ----------
  var portrait = $("#portrait"), pcard = $("#portrait-card");
  if (portrait && pcard && fine && !reduce) {
    portrait.addEventListener("pointermove", function (e) {
      var r = portrait.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      pcard.style.transform = "rotateY(" + x * 10 + "deg) rotateX(" + -y * 10 + "deg)";
    });
    portrait.addEventListener("pointerleave", function () { pcard.style.transform = ""; });
  }

  // ---------- Magnetic buttons ----------
  if (fine && !reduce) {
    $$(".btn, .round").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + (e.clientX - r.left - r.width / 2) * 0.15 + "px," + (e.clientY - r.top - r.height / 2) * 0.25 + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  // ---------- Hero sensor field (dot grid that lights up near the cursor) ----------
  var field = $("#field");
  if (field && field.getContext && !reduce) {
    var ctx = field.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, dots = [], mx = -999, my = -999, on = true, t0 = performance.now();
    var size = function () {
      W = field.clientWidth; H = field.clientHeight;
      field.width = W * dpr; field.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = []; var g = W < 700 ? 24 : 30;
      for (var y = g / 2; y < H; y += g) for (var x = g / 2; x < W; x += g) dots.push(x, y);
    };
    field.parentElement.addEventListener("pointermove", function (e) { var r = field.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    field.parentElement.addEventListener("pointerleave", function () { mx = my = -999; });
    var draw = function (now) {
      if (!on) return;
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      var scan = ((t * 0.12) % 1.3 - 0.15) * W;
      for (var i = 0; i < dots.length; i += 2) {
        var x = dots[i], y = dots[i + 1];
        var dx = x - mx, dy = y - my, d = Math.sqrt(dx * dx + dy * dy);
        var near = d < 160 ? 1 - d / 160 : 0;
        var sd = Math.abs(x - scan), sweep = sd < 90 ? (1 - sd / 90) * 0.6 : 0;
        var k = Math.max(near, sweep);
        var r = 1.1 + k * 1.6;
        ctx.fillStyle = k > 0.05 ? "rgba(255,90,31," + (0.15 + k * 0.7) + ")" : "rgba(21,23,28,0.13)";
        ctx.beginPath(); ctx.arc(x + (near ? -dx * near * 0.08 : 0), y + (near ? -dy * near * 0.08 : 0), r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    size(); window.addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { var was = on; on = en[0].isIntersecting; if (on && !was) requestAnimationFrame(draw); }).observe(field);
    requestAnimationFrame(draw);
  }

  // ---------- Stacking project cards + chapter index ----------
  var cards = $$(".story-card");
  var chapters = $$("#chapters a");
  var idxProg = $("#index-progress"), stack = $("#stack");
  var desktop = window.matchMedia("(min-width: 1041px)");
  function onStack() {
    if (!cards.length) return;
    var active = 0;
    cards.forEach(function (c, i) {
      var r = c.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.45) active = i;
      if (desktop.matches && !reduce && cards[i + 1]) {
        var nr = cards[i + 1].getBoundingClientRect();
        var overlap = Math.min(1, Math.max(0, (r.bottom - nr.top) / r.height));
        c.style.transform = "scale(" + (1 - overlap * 0.06) + ")";
        c.style.setProperty("--dim", (overlap * 0.35).toFixed(3));
      } else { c.style.transform = ""; c.style.setProperty("--dim", 0); }
    });
    chapters.forEach(function (a, i) { a.classList.toggle("active", i === active); });
    if (idxProg && stack) {
      var sr = stack.getBoundingClientRect();
      var k = Math.min(1, Math.max(0, (window.innerHeight * 0.45 - sr.top) / sr.height));
      idxProg.style.width = k * 100 + "%";
    }
  }
  if (cards.length) {
    var styleTag = document.createElement("style");
    styleTag.textContent = ".story-card::after{content:'';position:absolute;inset:0;background:#15171c;opacity:var(--dim,0);pointer-events:none;border-radius:inherit}";
    document.head.appendChild(styleTag);
    window.addEventListener("scroll", onStack, { passive: true });
    window.addEventListener("resize", onStack);
    onStack();
  }

  // ---------- Progress lines (experience timeline, project story) ----------
  function progressLine(container, bar) {
    if (!container || !bar) return;
    var upd = function () {
      var r = container.getBoundingClientRect();
      var k = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      bar.style.height = k * 100 + "%";
    };
    window.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
  }
  progressLine($("#xp"), $("#xp-progress"));
  progressLine($("#story"), $("#story-progress"));

  // ---------- Section spy (nav on home, tabs on project pages) ----------
  var spyLinks = $$('#nav-links a[href^="#"], .p-tabs a, #rail a');
  if (spyLinks.length && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) spyLinks.forEach(function (a) { if (a.hash) a.classList.toggle("active", a.hash === "#" + en.target.id); });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    spyLinks.forEach(function (a) { var s = a.hash && document.getElementById(a.hash.slice(1)); if (s) so.observe(s); });
  }

  // ---------- Videos: play only while visible ----------
  var vids = $$("video[data-autoplay]");
  if (vids.length && "IntersectionObserver" in window) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !reduce) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.2 });
    vids.forEach(function (v) { vo.observe(v); });
  }

  // ---------- Copy email ----------
  var toast = $("#toast");
  function showToast(m) { if (!toast) return; toast.textContent = m; toast.classList.add("show"); clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove("show"); }, 2000); }
  var copy = $("#copy-email");
  if (copy) copy.addEventListener("click", function () {
    var email = copy.dataset.email;
    var done = function () { copy.textContent = "Copied ✓"; copy.classList.add("ok"); showToast("Email copied"); setTimeout(function () { copy.textContent = "Copy"; copy.classList.remove("ok"); }, 2000); };
    var fallback = function () {
      var ta = document.createElement("textarea"); ta.value = email; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { showToast(email); }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(email).then(done, fallback); else fallback();
  });

  // Email links: also copy the address, so it still works when no email app is set up
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(function () {});
    var ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta);
  }
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener("click", function () {
      var email = a.getAttribute("href").slice(7).split("?")[0];
      copyText(email);
      if (!toast) return;
      toast.textContent = "Email copied: " + email; toast.classList.add("show");
      clearTimeout(showToast.t); showToast.t = setTimeout(function () { toast.classList.remove("show"); }, 4000);
    });
  });
})();

// Project pages: open an image at full size when tapped or clicked
document.querySelectorAll('main.pj .frame img').forEach(function (img) {
  img.addEventListener('click', function () { window.open(img.currentSrc || img.src, '_blank', 'noopener'); });
});

// Phones: menu and footer links land just above each section's title (small gap under the top bar)
(function () {
  var mq = window.matchMedia("(max-width: 600px)");
  function titleOf(sec) {
    if (sec.id === "contact") return sec.querySelector(".otw-inline") || sec.querySelector("h2");
    return sec.querySelector("h2");
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!mq.matches) return;
      var id = a.getAttribute("href").slice(1);
      var sec = id && document.getElementById(id);
      if (!sec || id === "main") return;
      e.preventDefault();
      var y = 0;
      if (id !== "home") {
        var t = titleOf(sec) || sec, bar = document.querySelector(".nav6-bar");
        var barH = bar ? bar.getBoundingClientRect().height : 70;
        var top = 0, n = t; while (n) { top += n.offsetTop; n = n.offsetParent; }
        y = top - barH - 18;
      }
      var menu = document.documentElement.classList.contains("menu-open");
      setTimeout(function () { window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); }, menu ? 60 : 0);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });
})();

// Refresh keeps your place: remember the scroll position and restore it after a reload
(function () {
  var key = "scroll:" + location.pathname;
  var nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0]) || {};
  var isReload = nav.type === "reload" || (performance.navigation && performance.navigation.type === 1);
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  var saved = null;
  try { saved = sessionStorage.getItem(key); } catch (e) {}
  if (isReload && saved !== null) {
    var y = parseInt(saved, 10) || 0;
    var restore = function () { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, y); document.documentElement.style.scrollBehavior = ""; };
    restore();
    requestAnimationFrame(restore);
    window.addEventListener("load", function () { restore(); setTimeout(restore, 150); setTimeout(restore, 500); });
  } else if (location.hash) {
    // normal visit to a link with #section: let the browser jump there
    try { history.scrollRestoration = "auto"; } catch (e) {}
  }
  var t;
  function save() { try { sessionStorage.setItem(key, String(Math.round(window.scrollY))); } catch (e) {} }
  window.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(save, 120); }, { passive: true });
  window.addEventListener("pagehide", save);
  window.addEventListener("beforeunload", save);
})();
