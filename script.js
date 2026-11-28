/* ============================================================
   SALON TEMPLATE — script.js
   Per business: keep OPEN_HOUR / CLOSE_HOUR in sync with the
   hours table in index.html. Sunday hours differ (see SUN_*).
   ============================================================ */
(function () {
  "use strict";

  /* ---------- config: opening hours (24h, IST) ---------- */
  var OPEN_HOUR = 10, OPEN_MIN = 30;    // Mon–Sat open
  var CLOSE_HOUR = 20, CLOSE_MIN = 0;  // Mon–Sat close
  var SUN_OPEN_HOUR = 10, SUN_CLOSE_HOUR = 20; // Sunday

  /* ---------- preloader ---------- */
  var preloader = document.getElementById("preloader");
  var preBar = document.getElementById("preloaderBar");
  var preCount = document.getElementById("preloaderCount");
  var progress = 0;
  var preTimer = setInterval(function () {
    progress = Math.min(progress + Math.random() * 16 + 6, 92);
    if (preBar) preBar.style.width = progress + "%";
    if (preCount) preCount.textContent = Math.floor(progress) + "%";
  }, 110);
  function finishPreload() {
    clearInterval(preTimer);
    if (preBar) preBar.style.width = "100%";
    if (preCount) preCount.textContent = "100%";
    setTimeout(function () {
      if (preloader) preloader.classList.add("is-done");
    }, 220);
  }
  window.addEventListener("load", finishPreload);
  setTimeout(finishPreload, 3200); // safety: never trap the visitor

  /* ---------- nav: scrolled state + scroll progress ---------- */
  var nav = document.getElementById("nav");
  var navProgress = document.getElementById("navProgress");
  var heroBg = document.querySelector(".hero__bg");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-scrolled", y > 40);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (navProgress) navProgress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    /* subtle hero parallax */
    if (heroBg && y < window.innerHeight) {
      heroBg.style.transform = "translateY(" + y * 0.22 + "px)";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById("navBurger");
  var navLinks = document.getElementById("navLinks");
  function closeMenu() {
    if (navLinks) navLinks.classList.remove("is-open");
    if (burger) {
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Open menu");
    }
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";
  }
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("menu-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* ---------- reset the mobile menu when leaving the mobile breakpoint ---------- */
  var mobileMq = window.matchMedia("(max-width: 720px)");
  function onBreakpointChange(e) { if (!e.matches) closeMenu(); }
  if (typeof mobileMq.addEventListener === "function") {
    mobileMq.addEventListener("change", onBreakpointChange);
  } else if (typeof mobileMq.addListener === "function") {
    mobileMq.addListener(onBreakpointChange); // older Safari
  }

  /* ---------- custom cursor (fine pointers only) ---------- */
  var dot = document.getElementById("cursorDot");
  var ring = document.getElementById("cursorRing");
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches && dot && ring) {
    var rx = -100, ry = -100, tx = -100, ty = -100;
    document.addEventListener("mousemove", function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + "px"; dot.style.top = ty + "px";
    });
    (function ringLoop() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(ringLoop);
    })();
    document.querySelectorAll("a, button, .slot--gal").forEach(function (el) {
      el.addEventListener("mouseenter", function () { ring.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { ring.classList.remove("is-hover"); });
    });
  }

  /* ---------- live Open / Closed status (IST) ---------- */
  var pill = document.getElementById("statusPill");
  var statusText = document.getElementById("statusText");
  function fmt(h, m) {
    var suffix = h >= 12 ? "PM" : "AM";
    var hr = h % 12; if (hr === 0) hr = 12;
    return hr + (m ? ":" + ("0" + m).slice(-2) : "") + " " + suffix;
  }
  function updateStatus() {
    if (!pill || !statusText) return;
    var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    var isSunday = now.getDay() === 0;
    var openH = isSunday ? SUN_OPEN_HOUR : OPEN_HOUR;
    var closeH = isSunday ? SUN_CLOSE_HOUR : CLOSE_HOUR;
    var mins = now.getHours() * 60 + now.getMinutes();
    var openMins = openH * 60 + (isSunday ? 0 : OPEN_MIN);
    var closeMins = closeH * 60 + (isSunday ? 0 : CLOSE_MIN);
    var isOpen = mins >= openMins && mins < closeMins;
    pill.classList.toggle("is-open", isOpen);
    pill.classList.toggle("is-closed", !isOpen);
    statusText.textContent = isOpen
      ? "Open Now · Closes " + fmt(closeH, isSunday ? 0 : CLOSE_MIN)
      : "Closed · Opens " + fmt(openH, isSunday ? 0 : OPEN_MIN) + (mins >= closeMins ? " Tomorrow" : " Today");
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- marquee: duplicate track for a seamless loop ---------- */
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- reviews marquee: duplicate tracks for a seamless loop ---------- */
  document.querySelectorAll(".reviews-track").forEach(function (t) {
    t.innerHTML += t.innerHTML;
  });

  /* ---------- reduced motion preference ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- stagger grid children as they reveal ---------- */
  function staggerGrids() {
    document.querySelectorAll(".cards > *, .gallery__grid > *").forEach(function (el) {
      if (!el.hasAttribute("data-rise")) return;
      var idx = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = (idx % 4) * 90 + "ms";
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", staggerGrids);
  } else {
    staggerGrids();
  }

  /* ---------- scroll parallax drift on about + gallery photos ---------- */
  var driftImgs = Array.prototype.slice.call(
    document.querySelectorAll(".about__media img, .gallery__grid .slot img"));
  var driftTicking = false;
  function updateDrift() {
    driftTicking = false;
    var vh = window.innerHeight;
    driftImgs.forEach(function (img) {
      var rect = img.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      img.style.transform = "scale(1.14) translateY(" + (progress * -14) + "px)";
    });
  }
  function requestDrift() {
    if (!driftTicking) { driftTicking = true; requestAnimationFrame(updateDrift); }
  }
  if (!reduceMotion && driftImgs.length) {
    window.addEventListener("scroll", requestDrift, { passive: true });
    window.addEventListener("resize", requestDrift);
    updateDrift();
  }

  /* ---------- scroll reveal ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll("[data-rise]").forEach(function (el) { revealIO.observe(el); });

  /* ---------- animated counters ---------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimal") || "0", 10);
    var dur = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = decimals
        ? val.toFixed(decimals)
        : Math.floor(val).toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counterIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll(".counter__num").forEach(function (el) { counterIO.observe(el); });

  /* ---------- price menu tabs ---------- */
  var tabFemale = document.getElementById("tabFemale");
  var tabMale = document.getElementById("tabMale");
  var panelFemale = document.getElementById("panelFemale");
  var panelMale = document.getElementById("panelMale");
  function selectTab(which) {
    var female = which === "female";
    tabFemale.classList.toggle("is-active", female);
    tabMale.classList.toggle("is-active", !female);
    tabFemale.setAttribute("aria-selected", String(female));
    tabMale.setAttribute("aria-selected", String(!female));
    panelFemale.classList.toggle("is-active", female);
    panelMale.classList.toggle("is-active", !female);
    panelFemale.hidden = !female;
    panelMale.hidden = female;
  }
  if (tabFemale && tabMale) {
    tabFemale.addEventListener("click", function () { selectTab("female"); });
    tabMale.addEventListener("click", function () { selectTab("male"); });
  }

  /* ---------- gallery lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxSlot = document.getElementById("lightboxSlot");
  var lightboxLabel = document.getElementById("lightboxLabel");
  var lightboxCaption = document.getElementById("lightboxCaption");
  function openLightbox(btn) {
    if (!lightbox) return;
    var sourceImg = btn.querySelector("img");
    if (sourceImg) {
      lightboxSlot.style.backgroundImage = "url('" + sourceImg.src + "')";
      lightboxSlot.style.backgroundSize = "cover";
      lightboxSlot.style.backgroundPosition = "center";
      if (lightboxLabel) lightboxLabel.style.display = "none";
    }
    if (lightboxCaption) lightboxCaption.textContent = btn.getAttribute("data-caption") || "";
    if (lightboxLabel && !sourceImg) lightboxLabel.textContent = btn.getAttribute("data-slot") || "PHOTO";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll(".slot--gal").forEach(function (btn) {
    btn.addEventListener("click", function () { openLightbox(btn); });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeLightbox(); closeMenu(); }
  });

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById("footerYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
