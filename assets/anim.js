(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anim");

  // Ornamen kecil di tepi hero, di belakang teks
  var hero = document.querySelector(".hero");
  [["♥", 5, 8, 26, "#ff7aa2"], ["✦", 90, 12, 24, "#ffb86b"], ["✿", 3, 72, 22, "#b9a7ff"],
   ["♥", 93, 66, 18, "#ff7aa2"], ["✦", 16, 3, 14, "#ffd93d"], ["★", 80, 88, 16, "#ffb86b"]
  ].forEach(function (h, i) {
    var s = document.createElement("span");
    s.className = "hias";
    s.setAttribute("aria-hidden", "true");
    s.textContent = h[0];
    s.style.cssText = "left:" + h[1] + "%;top:" + h[2] + "%;font-size:" + h[3] + "px;color:" + h[4] + ";animation-delay:-" + i * 1.3 + "s";
    hero.appendChild(s);
  });

  // Muncul saat di-scroll, sekali saja; yang terlihat bersamaan muncul bergantian
  var observer = new IntersectionObserver(function (entries) {
    var urutan = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.animationDelay = urutan++ * 0.12 + "s";
      e.target.classList.add("tampil");
      observer.unobserve(e.target);
      // Lepas kelas sesudah selesai agar efek hover/sentuh bekerja normal
      e.target.addEventListener("animationend", function selesai(ev) {
        if (ev.target !== e.target) return;
        e.target.classList.remove("muncul", "tampil");
        e.target.style.animationDelay = "";
        e.target.removeEventListener("animationend", selesai);
      });
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".card,.price-card,.step,details").forEach(function (el) {
    el.classList.add("muncul");
    observer.observe(el);
  });

  // Sorot judul bagian saat menu diklik
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function () {
      var t = document.querySelector(a.getAttribute("href"));
      if (!t) return;
      t.classList.remove("tujuan");
      void t.offsetWidth;
      t.classList.add("tujuan");
    });
  });
})();
