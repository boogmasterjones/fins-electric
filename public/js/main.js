/* Fins Electric ("Breaker Room"): one small script for every page. No libraries.
   Motion always plays (owner decision 2026-10-26); loops pause off screen and in background tabs (SITE_RULES 7.3).
   Nothing above the first screen is ever hidden for an entrance, so the headline and hero photo paint at once. */
(function () {
  "use strict";
  var d = document, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var phoneMQ = w.matchMedia("(max-width: 860px)");
  var fine = w.matchMedia("(hover: hover) and (pointer: fine)");
  var IO = "IntersectionObserver" in w;
  var SHOT = /[?&]shot\b/.test(location.search); // screenshots: everything in its finished state
  var gtagEvent = function (name, params) { if (typeof w.gtag === "function") w.gtag("event", name, params); };
  var pageLabel = location.pathname.replace(/\W+/g, "_").replace(/^_+|_+$/g, "") || "home";

  /* ---------- menu and drop-downs ---------- */
  var menuBtn = $(".menu-btn");
  var setMenu = function (open) {
    d.body.classList.toggle("menu-open", open);
    if (menuBtn) { menuBtn.setAttribute("aria-expanded", String(open)); menuBtn.setAttribute("aria-label", open ? "Close the menu" : "Open the menu"); }
  };
  var closeDrops = function (except) { $$(".nav-drop.open").forEach(function (n) { if (n !== except) { n.classList.remove("open"); $("button", n).setAttribute("aria-expanded", "false"); } }); };
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!d.body.classList.contains("menu-open")); });
  $$(".nav-drop > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var item = b.parentElement, open = !item.classList.contains("open");
      closeDrops(item);
      item.classList.toggle("open", open);
      b.setAttribute("aria-expanded", String(open));
    });
  });
  d.addEventListener("click", function (e) {
    if (!e.target.closest(".nav-drop")) closeDrops();
    if (d.body.classList.contains("menu-open") && !e.target.closest(".nav") && !e.target.closest(".menu-btn")) setMenu(false);
    if (e.target.closest(".nav a")) setMenu(false);
  });
  d.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeDrops();
    if (d.body.classList.contains("menu-open")) { setMenu(false); if (menuBtn) menuBtn.focus(); }
  });

  /* ---------- the phone call bar: shows once the hero (and its own Call button) has scrolled away, hides over a form ---------- */
  var bar = $("[data-callbar]"), heroEl = $("[data-hero]") || $(".hero");
  var formOnScreen = false, ticking = false;
  var onScroll = function () {
    ticking = false;
    var heroEnd = heroEl ? heroEl.getBoundingClientRect().bottom : 400;
    if (bar) bar.classList.toggle("on", heroEnd < 80 && !formOnScreen);
  };
  w.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (IO) {
    var formIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target._on = e.isIntersecting; });
      formOnScreen = $$(".quote-form, .foot-cta").some(function (f) { return f._on; });
      onScroll();
    });
    $$(".quote-form, .foot-cta").forEach(function (f) { formIO.observe(f); });
  }
  requestAnimationFrame(onScroll);

  /* ---------- quick, early reveals (400-600 ms) for what is below the first screen; children of [data-stagger] step in ---------- */
  var vh = w.innerHeight;
  var revealEls = [];
  $$("[data-reveal]").forEach(function (el) { revealEls.push(el); });
  $$("[data-stagger]").forEach(function (p) { Array.prototype.forEach.call(p.children, function (c, i) { c.style.setProperty("--i", String(Math.min(i, 6))); revealEls.push(c); }); });
  $$(".sec-head").forEach(function (el) { if (revealEls.indexOf(el) < 0 && !el.querySelector("[data-reveal]")) revealEls.push(el); });
  if (IO && !SHOT) requestAnimationFrame(function () {
    var rvIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.95) return; // on screen at load: leave it shown
      el.classList.add("rv");
      rvIO.observe(el);
    });
  });

  /* ---------- count-ups (the Google rating), once, when they arrive ---------- */
  var count = function (el) {
    /* a live Google number (data-rv, set by /reviews-live.js) wins: count to what is on the page, and stop if it changes mid-count */
    var live = el.hasAttribute("data-rv") ? parseFloat(el.textContent) : NaN, last = null;
    var to = live > 0 ? live : parseFloat(el.getAttribute("data-count")), dec = Number(el.getAttribute("data-dec") || 0), t0 = performance.now(), dur = 1100, from = Math.max(0, to - 1.5);
    var step = function (t) { if (last !== null && el.textContent !== last) return; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = last = (from + (to - from) * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if (IO && !SHOT) {
    var cIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cIO.unobserve(e.target); count(e.target); } }); }, { threshold: 0.6 });
    $$("[data-count]").forEach(function (el) { if (!isNaN(parseFloat(el.getAttribute("data-count")))) cIO.observe(el); });
  }

  /* ---------- AMBIENT: the glint across the brushed metal pauses off screen and in background tabs ---------- */
  var amb = $$("[data-amb]");
  if (IO) {
    var ambIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._vis = e.isIntersecting; e.target.classList.toggle("paused", !e.isIntersecting || d.hidden); }); });
    amb.forEach(function (el) { ambIO.observe(el); });
  }
  d.addEventListener("visibilitychange", function () { amb.forEach(function (el) { el.classList.toggle("paused", d.hidden || el._vis === false); }); });

  /* ---------- SIGNATURE: the power path draws once when it comes into view ---------- */
  $$("[data-pp].pp-anim").forEach(function (pp) {
    if (!IO || SHOT) return; // the finished drawing stays as is
    var r = pp.getBoundingClientRect();
    var inHero = !!pp.closest(".hero");
    if (!inHero && r.top < w.innerHeight * 0.85) return; // already on screen at load: leave it drawn
    pp.classList.add("armed");
    var go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { pp.classList.add("play"); }); }); };
    if (inHero) { setTimeout(go, 400); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(go, 100); } }, { threshold: 0.45 });
    io.observe(pp.querySelector(".pp-svg") || pp);
  });

  /* ---------- accordions that start open on desktop start closed on phones ---------- */
  if (phoneMQ.matches) $$("details[data-closed-phone]").forEach(function (el) { el.removeAttribute("open"); });

  /* ---------- photo carousel: arrows, keys, swipe/drag, gentle autoplay with Pause ---------- */
  $$("[data-strip]").forEach(function (strip) {
    var track = $("[data-track]", strip), shots = Array.prototype.slice.call(track.children);
    var counter = $("[data-count]", strip), pb = $("[data-pause]", strip);
    var n = shots.length, cur = 0, paused = false, hover = false, visible = false, gliding = 0;
    var period = Number(strip.getAttribute("data-autoplay")) || 0;
    if (!n) return;
    var pad = function (k) { return (k < 10 ? "0" : "") + k; };
    var setCur = function (k) { cur = (k + n) % n; if (counter) counter.innerHTML = pad(cur + 1) + "<span> / " + pad(n) + "</span>"; };
    var left = function (i) { return shots[i].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft || "0"); };
    var atEnd = function () { return track.scrollLeft + track.clientWidth >= track.scrollWidth - 8; };
    var go = function (k) {
      if (k >= n || (k > cur && atEnd())) k = 0;
      setCur(k);
      gliding = Date.now();
      track.scrollTo({ left: left(cur), behavior: "smooth" });
    };
    $("[data-prev]", strip).addEventListener("click", function () { go(cur - 1); });
    $("[data-next]", strip).addEventListener("click", function () { go(cur + 1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    });
    var st;
    track.addEventListener("scroll", function () {
      clearTimeout(st);
      st = setTimeout(function () {
        if (Date.now() - gliding < 900) return;
        var x = track.scrollLeft, best = 0, bd = 1e9;
        shots.forEach(function (_f, i) { var dd = Math.abs(left(i) - x); if (dd < bd) { bd = dd; best = i; } });
        setCur(best);
      }, 140);
    }, { passive: true });
    var setPaused = function (p) { paused = p; if (pb) { pb.textContent = p ? "Play" : "Pause"; pb.setAttribute("aria-pressed", String(p)); } };
    if (pb) pb.addEventListener("click", function () { setPaused(!paused); });
    var drag = null;
    track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; drag = { x: e.clientX, l: track.scrollLeft, moved: false }; track.classList.add("dragging"); });
    w.addEventListener("pointermove", function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; track.scrollLeft = drag.l - dx; });
    w.addEventListener("pointerup", function () { if (!drag) return; var moved = drag.moved; drag = null; track.classList.remove("dragging"); if (moved) { gliding = 0; track.dispatchEvent(new Event("scroll")); } });
    track.addEventListener("dragstart", function (e) { e.preventDefault(); });
    ["pointerenter", "focusin", "touchstart"].forEach(function (ev) { strip.addEventListener(ev, function () { hover = true; }, { passive: true }); });
    ["pointerleave", "focusout"].forEach(function (ev) { strip.addEventListener(ev, function () { hover = false; }); });
    strip.addEventListener("touchend", function () { setTimeout(function () { hover = false; }, 4000); }, { passive: true });
    if (IO) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(strip);
    setCur(0);
    if (period && !SHOT) setInterval(function () { if (!paused && !hover && visible && !d.hidden) go(cur + 1); }, period);
  });

  /* ---------- light glare and a small tilt on cards that follow the pointer (mouse only) ---------- */
  if (fine.matches) {
    $$("[data-glare]").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        c.style.setProperty("--rx", ((y - 0.5) * -3).toFixed(2) + "deg"); c.style.setProperty("--ry", ((x - 0.5) * 3).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", function () { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); });
    });
  }

  /* ---------- phones: the footer's link lists open as accordions ---------- */
  $$(".ftr-tog").forEach(function (b) {
    b.addEventListener("click", function () { var nav = b.closest(".ftr-acc"), open = nav.classList.toggle("open"); b.setAttribute("aria-expanded", String(open)); });
  });

  /* ---------- GA4: every phone link fires call_click with the page and its placement (SITE_RULES 2.7, 6.3);
     the online-booking links fire book_click ---------- */
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a"); if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("tel:") === 0) {
      var sec = a.closest("section[id], header, footer, nav");
      var where = a.getAttribute("data-cta") || (sec ? (sec.id || sec.tagName.toLowerCase()) : "content");
      gtagEvent("call_click", { event_category: "engagement", event_label: pageLabel + "_" + where });
    } else if (a.hasAttribute("data-book")) {
      gtagEvent("book_click", { event_category: "lead", event_label: pageLabel + "_" + a.getAttribute("data-book") });
    }
  });

  /* ---------- the quote form: opens step by step; page field; quote_form_submit after a valid submit ---------- */
  $$(".quote-form").forEach(function (form) {
    var pageField = form.querySelector('[name="page"]');
    if (pageField) pageField.value = location.pathname + location.search;
    form.addEventListener("submit", function (e) {
      if (e.defaultPrevented) return;
      if (form.checkValidity()) gtagEvent("quote_form_submit", { event_category: "lead", event_label: location.pathname });
    });
    var opts = $$(".qf-option input", form);
    var markOpts = function () { opts.forEach(function (i) { i.parentNode.classList.toggle("is-on", i.checked); }); };
    form.addEventListener("change", markOpts); markOpts();

    var steps = $$(".qf-step", form);
    if (steps.length < 2) return;
    var LABELS = ["Your name and number", "Where you are", "What you need", "Anything else"];
    var progress = d.createElement("div"); progress.className = "qf-progress"; progress.setAttribute("aria-live", "polite");
    var pLabel = d.createElement("span"), pTrack = d.createElement("span"), pBar = d.createElement("span");
    pTrack.className = "qf-progress-track"; pBar.className = "qf-progress-bar";
    pTrack.appendChild(pBar); progress.appendChild(pLabel); progress.appendChild(pTrack);
    form.insertBefore(progress, steps[0]);
    // A hidden required field would block submission without a visible error, so required is lifted while a step is hidden.
    var setHidden = function (step, hidden) {
      step.hidden = hidden;
      $$("[required], [data-was-required]", step).forEach(function (f) {
        if (hidden) { f.setAttribute("data-was-required", ""); f.removeAttribute("required"); }
        else if (f.hasAttribute("data-was-required")) { f.removeAttribute("data-was-required"); f.setAttribute("required", ""); }
      });
    };
    steps.forEach(function (st, i) { if (i > 0) setHidden(st, true); });
    var filled = function (el) { return !!el && el.value.trim() !== ""; };
    var done = function (i) {
      if (i === 0) { var ph = form.querySelector('[name="phone"]'); return filled(form.querySelector('[name="name"]')) && (ph ? ph.value.replace(/\D/g, "").length >= 10 : false); }
      if (i === 1) return true;
      if (i === 2) return !!form.querySelector('[name="service[]"]:checked');
      return true;
    };
    var shown = function () { return steps.filter(function (st) { return !st.hidden; }).length; };
    var update = function () { var k = shown(); pLabel.textContent = "Step " + k + " of " + steps.length + " · " + (LABELS[k - 1] || ""); pBar.style.width = Math.round(k / steps.length * 100) + "%"; };
    var reveal = function (st) { setHidden(st, false); st.classList.add("is-entering"); st.addEventListener("animationend", function () { st.classList.remove("is-entering"); }, { once: true }); };
    var sync = function () { for (var i = 0; i < steps.length - 1; i++) { if (steps[i].hidden) break; if (done(i) && steps[i + 1].hidden) reveal(steps[i + 1]); } update(); };
    form.addEventListener("input", sync);
    form.addEventListener("change", sync);
    form.addEventListener("submit", function (e) {
      var svc = form.querySelector('[name="service[]"]:checked');
      if (steps.some(function (st) { return st.hidden; })) {
        e.preventDefault();
        steps.forEach(function (st) { if (st.hidden) reveal(st); }); update();
        setTimeout(function () { form.reportValidity(); }, 0);
      } else if (!svc) {
        e.preventDefault();
        var first = form.querySelector('[name="service[]"]');
        if (first) { first.setCustomValidity("Pick at least one, or choose “Repair or something else”."); first.reportValidity(); form.addEventListener("change", function () { first.setCustomValidity(""); }, { once: true }); }
      }
    }, true);
    update(); sync();
  });
})();
