(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return; // isi tetap lengkap, tanpa gerak otomatis

  // ---------- Partikel khas tema ----------
  var glyphs = ["♥", "✦"];
  if (document.body.classList.contains("tema-elegan")) glyphs = ["❀", "✦", "❀"];
  else if (document.body.classList.contains("tema-islami")) glyphs = ["✦", "✧", "✦"];
  else if (document.body.classList.contains("tema-budaya")) glyphs = ["❀", "✿", "❀"];
  else if (document.body.classList.contains("tema-chibi")) glyphs = ["♥", "♡", "♥"];
  else if (document.body.classList.contains("tema-genz")) glyphs = ["★", "♥", "✦"];

  var layer = document.createElement("div");
  layer.className = "sekara-particles";
  layer.setAttribute("aria-hidden", "true");
  var COUNT = 16;
  for (var i = 0; i < COUNT; i++) {
    var p = document.createElement("span");
    p.textContent = glyphs[i % glyphs.length];
    p.style.setProperty("--x", (Math.random() * 96 + 1) + "vw");
    p.style.setProperty("--s", (11 + Math.random() * 15) + "px");
    p.style.setProperty("--d", (11 + Math.random() * 9) + "s");
    p.style.setProperty("--delay", (-Math.random() * 18) + "s");
    p.style.setProperty("--sway", (Math.random() * 70 - 35) + "px");
    p.style.setProperty("--o", (0.35 + Math.random() * 0.4).toFixed(2));
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  document.addEventListener("visibilitychange", function () {
    layer.classList.toggle("paused", document.hidden);
  });

  // ---------- Ledakan kecil ----------
  function burst(x, y, count, big) {
    for (var j = 0; j < count; j++) {
      var el = document.createElement("span");
      el.className = "sekara-burst";
      el.setAttribute("aria-hidden", "true");
      el.textContent = glyphs[j % glyphs.length];
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.fontSize = ((big ? 16 : 12) + Math.random() * (big ? 18 : 10)) + "px";
      el.style.color = getComputedStyle(document.body).getPropertyValue("--inv-accent") || "#ffb86b";
      document.body.appendChild(el);
      var angle = Math.random() * Math.PI * 2;
      var dist = (big ? 90 : 55) + Math.random() * (big ? 130 : 70);
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist - (big ? 70 : 40);
      var anim = el.animate([
        { transform: "translate(-50%,-50%) scale(.4) rotate(0deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1.15) rotate(" + (Math.random() * 220 - 110) + "deg)", opacity: 0 }
      ], { duration: (big ? 1300 : 900) + Math.random() * 500, easing: "cubic-bezier(.15,.8,.3,1)" });
      (function (node, a) {
        a.onfinish = function () { node.remove(); };
        setTimeout(function () { node.remove(); }, 2200);
      })(el, anim);
    }
  }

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
