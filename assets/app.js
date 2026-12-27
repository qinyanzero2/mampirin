(function () {
  "use strict";

  // ---------- Tombol WhatsApp ----------
  var waNumber = (window.SEKARA_WA_NUMBER || window.MAMPIRIN_WA_NUMBER || "").replace(/[^0-9]/g, "");
  document.querySelectorAll("[data-wa]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      if (!waNumber) {
        showToast("Nomor WhatsApp segera hadir. Terima kasih sudah berkunjung!");
        return;
      }
      var tema = btn.getAttribute("data-wa") || "";
      var pesan;
      if (tema.indexOf("paket ") === 0) {
        pesan = "Halo SEKARA, saya mau pesan undangan digital " + tema + ". Mohon info langkah berikutnya ya.";
      } else if (tema) {
        pesan = "Halo SEKARA, saya mau pesan undangan digital tema " + tema + ". Mohon info langkah berikutnya ya.";
      } else {
        pesan = "Halo SEKARA, saya mau pesan undangan digital. Mohon info langkah berikutnya ya.";
      }
      window.open("https://wa.me/" + waNumber + "?text=" + encodeURIComponent(pesan), "_blank", "noopener");
    });
  });

  // ---------- Toast kecil ----------
  var toastTimer = null;
  function showToast(text) {
    var toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 3200);
  }
  window.sekaraToast = showToast;

  // ---------- Nama tamu dari tautan (?to=Nama) ----------
  var params = new URLSearchParams(window.location.search);
  var guest = params.get("to");
  if (guest) {
    document.querySelectorAll("[data-guest-name]").forEach(function (el) {
      el.textContent = guest;
    });
  }

  // ---------- Sampul undangan ----------
  var cover = document.getElementById("cover");
  var openBtn = document.getElementById("open-invitation");
  if (cover && openBtn) {
    document.body.classList.add("locked");
    openBtn.addEventListener("click", function () {
      cover.classList.add("opened");
      document.body.classList.remove("locked");
      startMusic();
      setTimeout(function () { cover.style.display = "none"; }, 900);
    });
  }

  // ---------- Hitung mundur ----------
  var countdown = document.querySelector("[data-countdown]");
  if (countdown) {
    var target = new Date(countdown.getAttribute("data-countdown")).getTime();
    var fields = {
      hari: countdown.querySelector("[data-cd-hari]"),
      jam: countdown.querySelector("[data-cd-jam]"),
      menit: countdown.querySelector("[data-cd-menit]"),
      detik: countdown.querySelector("[data-cd-detik]")
    };
    function tick() {
      var diff = Math.max(0, target - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor(diff % 86400000 / 3600000);
      var m = Math.floor(diff % 3600000 / 60000);
      var s = Math.floor(diff % 60000 / 1000);
      if (fields.hari) fields.hari.textContent = d;
      if (fields.jam) fields.jam.textContent = String(h).padStart(2, "0");
      if (fields.menit) fields.menit.textContent = String(m).padStart(2, "0");
      if (fields.detik) fields.detik.textContent = String(s).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }

  // ---------- Salin nomor amplop digital ----------
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      function done() { showToast("Nomor contoh tersalin."); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* abaikan */ }
    document.body.removeChild(ta);
  }

  // ---------- RSVP demo (tidak tersimpan) ----------
  var rsvpForm = document.getElementById("rsvp-form");
  if (rsvpForm) {
    rsvpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("rsvp-name") || {}).value || "Tamu";
      var status = (document.getElementById("rsvp-status") || {}).value || "hadir";
      var box = document.getElementById("rsvp-result");
      if (box) {
        box.hidden = false;
        box.textContent = "Terima kasih, " + name + "! Konfirmasi \"" + status + "\" tercatat di tampilan demo ini saja dan tidak tersimpan. Pada undangan asli pelanggan, RSVP tersimpan dan bisa direkap.";
      }
      showToast("Ini demo: RSVP tidak tersimpan.");
    });
  }

  // ---------- Musik kotak musik sederhana (dibuat di browser) ----------
  var audioCtx = null;
  var musicTimer = null;
  var musicOn = false;
  var melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 587.33, 523.25, 0, 0, 0];
  function playNote(freq, when) {
    if (!freq) return;
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.12, when + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.9);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(when);
    osc.stop(when + 1);
  }
  function scheduleLoop() {
    if (!musicOn || !audioCtx) return;
    var start = audioCtx.currentTime + 0.05;
    melody.forEach(function (freq, i) { playNote(freq, start + i * 0.42); });
    musicTimer = setTimeout(scheduleLoop, melody.length * 420 + 600);
  }
  function startMusic() {
    var btn = document.getElementById("music-toggle");
    if (!btn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      musicOn = true;
      btn.textContent = "Musik: nyala";
      btn.setAttribute("aria-pressed", "true");
      clearTimeout(musicTimer);
      scheduleLoop();
    } catch (e) { /* browser tidak mendukung, abaikan */ }
  }
  var musicBtn = document.getElementById("music-toggle");
  if (musicBtn) {
    musicBtn.addEventListener("click", function () {
      if (musicOn) {
        musicOn = false;
        clearTimeout(musicTimer);
        musicBtn.textContent = "Musik: mati";
        musicBtn.setAttribute("aria-pressed", "false");
      } else {
        startMusic();
      }
    });
  }
})();
