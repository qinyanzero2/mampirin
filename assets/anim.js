(function () {
  "use strict";

  // ================= v2 =================
  var diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function buat(tag, kelas, teks) {
    var el = document.createElement(tag);
    el.className = kelas;
    if (teks) el.textContent = teks;
    return el;
  }
  var wrap = document.querySelector(".hero .wrap");
  var tombol = wrap.querySelectorAll(":scope > .btn");
  var aksi = buat("div", "aksi");
  wrap.appendChild(aksi);
  tombol.forEach(function (b) { aksi.appendChild(b); });

  // Etalase: data diambil dari kartu tema yang sudah ada
  var etalase = buat("div", "etalase"), hp = buat("a", "hp"), titik = buat("div", "titik");
  var layar = [], dot = [], aktif = 0, timer = null, tampak = true, ditahan = false;
  document.querySelectorAll("#tema .card").forEach(function (card, i) {
    var img = card.querySelector("img"), nama = card.querySelector("h3").textContent;
    var s = buat("span", "layar");
    s.style.backgroundImage = 'url("' + img.getAttribute("src") + '")';
    var g = buat("img", "");
    g.src = img.getAttribute("src");
    g.alt = img.alt;
    s.appendChild(g);
    s.appendChild(buat("strong", "", nama));
    hp.appendChild(s);
    layar.push({ el: s, href: card.querySelector("a").getAttribute("href"), nama: nama });
    var d = buat("button", "");
    d.type = "button";
    d.setAttribute("aria-label", "Tampilkan " + nama);
    d.addEventListener("click", function () { pilih(i); putar(); });
    titik.appendChild(d);
    dot.push(d);
  });
  function pilih(i) {
    aktif = i;
    layar.forEach(function (l, n) {
      l.el.classList.toggle("aktif", n === i);
      dot[n].setAttribute("aria-current", n === i ? "true" : "false");
    });
    hp.href = layar[i].href;
    hp.setAttribute("aria-label", "Buka contoh " + layar[i].nama);
  }
  function putar() {
    clearInterval(timer);
    if (diam) return;
    timer = setInterval(function () {
      if (tampak && !ditahan && !document.hidden) pilih((aktif + 1) % layar.length);
    }, 3000);
  }
  // Tahan pergantian saat disentuh/difokus agar tautan tidak berubah di bawah jari
  ["pointerenter", "pointerdown", "focusin"].forEach(function (n) { etalase.addEventListener(n, function () { ditahan = true; }); });
  ["pointerleave", "pointercancel", "focusout"].forEach(function (n) { etalase.addEventListener(n, function () { ditahan = false; }); });
  etalase.appendChild(hp);
  etalase.appendChild(titik);
  wrap.appendChild(etalase);
  pilih(0);
  putar();

  // Pita promo
  var promo = "Promo 3 pelanggan pertama · Dasar Rp29 ribu · Lengkap Rp69 ribu · Premium Rp99 ribu · Custom mulai Rp249 ribu (di luar promo)";
  var pita = buat("div", "pita"), rel = buat("div", "rel");
  for (var k = 0; k < 4; k++) {
    var t = buat("span", "", promo);
    if (k) t.setAttribute("aria-hidden", "true");
    rel.appendChild(t);
  }
  pita.appendChild(rel);
  document.querySelector(".hero").after(pita);
  pita.addEventListener("click", function () { pita.classList.toggle("henti"); });

  // WhatsApp melayang: meneruskan klik ke tombol pesan hero (ditangani app.js)
  var wa = buat("button", "btn btn-wa wa-layang", "Pesan lewat WhatsApp");
  wa.type = "button";
  wa.addEventListener("click", function () { tombol[0].click(); });
  document.body.appendChild(wa);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      tampak = e[0].isIntersecting;
      wa.classList.toggle("ada", !tampak && e[0].boundingClientRect.top < 0);
    }).observe(document.querySelector(".hero"));
    var kilau = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("kilau");
        kilau.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll(".card").forEach(function (c) {
      kilau.observe(c);
      c.addEventListener("pointerdown", function () { c.classList.add("kilau"); kilau.unobserve(c); });
    });
  } else {
    wa.classList.add("ada");
  }

  if (diam || !("IntersectionObserver" in window)) return;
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
