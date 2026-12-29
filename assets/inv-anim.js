(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return; // isi tetap lengkap, tanpa gerak otomatis

  // ---------- Partikel canvas khas tema ----------
  // Bentuk kelopak/hati/bunga/bintang diadaptasi dari paket Claude
  // (paket-animasi-sekara), digabung ke animasi yang sudah live.
  var THEMES = {
    "tema-elegan": { colors: ["#ffffff", "#f3e3b0", "#c9a24d"], shape: "petal" },
    "tema-islami": { colors: ["#e9c86a", "#fff3c4", "#d4af37"], shape: "star8" },
    "tema-genz": { colors: ["#ff4fa3", "#43e8ff", "#ffe34d", "#a6ff4d"], shape: "star" },
    "tema-budaya": { colors: ["#fffdf2", "#f1e7c6", "#d4af37"], shape: "flower" },
    "tema-chibi": { colors: ["#ff6fa5", "#ff9ec4", "#b9a4ff", "#8fe3c8"], shape: "heart" }
  };
  var theme = THEMES["tema-elegan"];
  Object.keys(THEMES).forEach(function (k) {
    if (document.body.classList.contains(k)) theme = THEMES[k];
  });

  var canvas = document.createElement("canvas");
  canvas.className = "sekara-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, parts = [], raf = 0, last = 0;
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    if (ctx) ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  size();
  window.addEventListener("resize", size);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function drawShape(shape, r) {
    ctx.beginPath();
    if (shape === "petal") ctx.ellipse(0, 0, r, r * 0.55, 0, 0, 7);
    else if (shape === "heart") {
      ctx.moveTo(0, r * 0.8);
      ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.6, -r * 1.3, 0, -r * 0.4);
      ctx.bezierCurveTo(r * 0.6, -r * 1.3, r * 1.6, -r * 0.2, 0, r * 0.8);
    } else if (shape === "flower") {
      for (var i = 0; i < 5; i++) {
        var a = i * 1.2566;
        ctx.moveTo(0, 0);
        ctx.ellipse(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.55, r * 0.3, a, 0, 7);
      }
    } else {
      var n = shape === "star8" ? 16 : 10;
      for (var j = 0; j < n; j++) {
        var ang = j * 6.2832 / n, q = j % 2 ? r * 0.45 : r;
        ctx.lineTo(Math.cos(ang) * q, Math.sin(ang) * q);
      }
    }
    ctx.fill();
  }
  function add(part) { if (parts.length < 90) { parts.push(part); run(); } }
  function ambient(y) {
    add({ x: rnd(0, W), y: y, vx: rnd(-0.25, 0.25), vy: rnd(0.3, 0.75),
      r: rnd(5, 9), a: rnd(0, 6.28), va: rnd(-0.02, 0.02),
      c: theme.colors[parts.length % theme.colors.length],
      life: Infinity, al: rnd(0.5, 0.85) });
  }
  function burst(px, py, count, big) {
    if (!ctx) return;
    for (var i = 0; i < count; i++) {
      var ang = rnd(0, 6.28), sp = rnd(1, big ? 6 : 3.5);
      add({ x: px, y: py, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.5,
        g: 0.07, r: rnd(4, big ? 9 : 7), a: 0, va: rnd(-0.1, 0.1),
        c: theme.colors[i % theme.colors.length], life: 75, al: 0.95 });
    }
  }
  function frame(now) {
    var k = Math.min((now - last) / 16.7 || 1, 3);
    last = now;
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter(function (p) {
      p.vy += (p.g || 0) * k; p.x += p.vx * k; p.y += p.vy * k;
      p.a += p.va * k; p.life -= k;
      if (p.life === Infinity && p.y > H + 12) { p.y = -12; p.x = rnd(0, W); }
      if (p.life <= 0) return false;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.globalAlpha = p.al * Math.min(1, p.life / 20);
      ctx.fillStyle = p.c; drawShape(theme.shape, p.r); ctx.restore();
      return true;
    });
    raf = parts.length ? requestAnimationFrame(frame) : 0;
  }
  function run() {
    if (ctx && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else run();
  });
  if (ctx) for (var n = 0; n < 18; n++) ambient(rnd(0, H));

  // Ketuk di mana saja (selain kolom isian) keluar hati/bintang
  var lastTap = 0;
  document.addEventListener("pointerdown", function (e) {
    if (e.target.closest("input,select,textarea,label")) return;
    var now = Date.now();
    if (now - lastTap < 90) return;
    lastTap = now;
    burst(e.clientX, e.clientY, 6, false);
  }, { passive: true });

  // ---------- Bagian muncul saat di-scroll (mulai setelah cover dibuka) ----------
  var sections = document.querySelectorAll(".inv section");
  var observing = false;
  function startReveal() {
    if (observing) return;
    observing = true;
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    sections.forEach(function (s) {
      s.classList.add("reveal");
      io.observe(s);
    });
    // Jaga-jaga: bagian yang sudah lewat layar jangan tertinggal tak terlihat
    setTimeout(function () {
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top < window.innerHeight) s.classList.add("in");
      });
    }, 6000);
  }

  // Cover dibuka: ledakan besar + mulai reveal
  var openBtn = document.getElementById("open-invitation");
  if (openBtn) {
    openBtn.addEventListener("click", function () {
      var r = openBtn.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 26, true);
      setTimeout(startReveal, 350);
    });
  } else {
    startReveal();
  }

  // ---------- Countdown pop saat detik berganti ----------
  var detik = document.querySelector("[data-cd-detik]");
  if (detik && "MutationObserver" in window) {
    new MutationObserver(function () {
      detik.classList.remove("pop");
      void detik.offsetWidth;
      detik.classList.add("pop");
    }).observe(detik, { childList: true });
  }

  // ---------- Confetti saat RSVP demo dikirim ----------
  var form = document.getElementById("rsvp-form");
  if (form) {
    form.addEventListener("submit", function () {
      burst(window.innerWidth / 2, window.innerHeight * 0.45, 30, true);
    });
  }
})();
