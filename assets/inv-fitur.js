/* SEKARA fitur demo: kalender, cerita, lightbox, menu bawah */
(function(){
"use strict";
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
var tema=(document.body.className.match(/tema-(\w+)/)||[])[1]||"elegan";

/* 1. Kalender: semua data dibaca dari isi halaman */
var BLN="januari februari maret april mei juni juli agustus september oktober november desember".split(" ");
var pad=function(n){return("0"+n).slice(-2)};
var pasangan=($("#cover h1")||{}).textContent||"";
$$(".event").forEach(function(ev){
  var p=$$("p",ev),txt=ev.textContent;
  var d=txt.match(/(\d{1,2}) ([A-Za-z]+) (\d{4})/),j=txt.match(/(\d{2})\.(\d{2})\s*[–-]\s*(\d{2})\.(\d{2})/);
  var b=d?BLN.indexOf(d[2].toLowerCase())+1:0;
  if(!b||!j)return;
  var hari=d[3]+pad(b)+pad(d[1]);
  var lokasi=p.slice(2).map(function(x){return x.textContent.trim()}).join(", ");
  var a=el("a","btn btn-ghost sk-kal","Simpan ke kalender");
  a.href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent($("h3",ev).textContent+" "+pasangan+" (data contoh)")+
    "&dates="+hari+"T"+j[1]+j[2]+"00/"+hari+"T"+j[3]+j[4]+"00&ctz=Asia/Jakarta&location="+encodeURIComponent(lokasi);
  a.target="_blank";a.rel="noopener";ev.appendChild(a);
});

/* 2. Cerita perjalanan */
var C={
 elegan:["Perjalanan kami",["Pertama bertemu","Sebuah perkenalan sederhana di acara seorang sahabat."],["Lamaran","Kedua keluarga bertemu dan menyampaikan restu."],["Hari bahagia","Kami mengikat janji di hadapan orang-orang tercinta."]],
 islami:["Jalan menuju halal",["Ta'aruf","Berkenalan dengan cara yang baik, didampingi keluarga."],["Khitbah","Niat baik disampaikan dan diterima dengan syukur."],["Akad","Insya Allah, kami memulai ibadah bersama."]],
 genz:["Lore kami",["Awal ketemu","Niatnya cuma pinjam charger, eh keterusan ngobrol."],["Dilamar","Deg-degan parah, tapi jawabannya jelas: gas!"],["Hari H","Resmi satu tim. Kamu wajib jadi saksinya."]],
 budaya:["Lampahing tresna",["Pepanggihan","Bertemu pertama kali dalam suasana hajatan keluarga."],["Lamaran","Keluarga sowan membawa niat tulus."],["Dhaup","Dua keluarga dipersatukan dalam adat dan doa."]],
 chibi:["Cerita kita",["Halo pertama!","Tak sengaja rebutan es krim rasa terakhir."],["Mau nggak?","Ada cincin, ada bunga, ada pipi merah."],["Hore!","Hari paling gemas akhirnya tiba."]]}[tema];
var gal=$(".gallery"),galSec=gal&&gal.closest("section");
if(C&&galSec){
  var s=el("section","sk-cerita"),ol=el("ol");
  s.appendChild(el("h2","",C[0]));s.appendChild(el("p","muted","Cerita berikut adalah data contoh."));
  C.slice(1).forEach(function(m,i){var li=el("li");li.style.setProperty("--i",i);li.appendChild(el("h3","",m[0]));li.appendChild(el("p","",m[1]));ol.appendChild(li)});
  s.appendChild(ol);galSec.parentNode.insertBefore(s,galSec);
  if(!still&&"IntersectionObserver"in window){
    ol.classList.add("tunggu");
    var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){ol.classList.add("gambar");io.disconnect()}},{threshold:.3});io.observe(ol);
  }
}

/* 3. Galeri layar penuh */
var figs=$$(".gallery figure");
if(figs.length){
  var box=el("div","sk-lb"),isi=el("div","sk-lb-art"),cap=el("p"),i=0,asal,x0=null;
  box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Galeri");
  var tombol=function(c,t,l,f){var b=el("button",c,t);b.type="button";b.setAttribute("aria-label",l);b.onclick=f;box.appendChild(b);return b};
  box.appendChild(isi);box.appendChild(cap);
  var tampil=function(n){i=(n+figs.length)%figs.length;isi.innerHTML="";isi.appendChild($(".art,img",figs[i]).cloneNode(true));cap.textContent=($("figcaption",figs[i])||{}).textContent||""};
  var tutup=function(){box.hidden=true;document.body.style.overflow="";if(asal)asal.focus()};
  var x=tombol("sk-x","✕","Tutup",tutup);
  tombol("sk-prev","‹","Sebelumnya",function(){tampil(i-1)});
  tombol("sk-next","›","Berikutnya",function(){tampil(i+1)});
  document.body.appendChild(box);
  figs.forEach(function(f,n){
    f.tabIndex=0;f.setAttribute("role","button");
    var buka=function(){asal=f;tampil(n);box.hidden=false;document.body.style.overflow="hidden";x.focus()};
    f.addEventListener("click",buka);
    f.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();buka()}});
  });
  document.addEventListener("keydown",function(e){
    if(box.hidden)return;
    if(e.key==="Escape")tutup();else if(e.key==="ArrowLeft")tampil(i-1);else if(e.key==="ArrowRight")tampil(i+1);
    else if(e.key==="Tab"){var b=$$("button",box),k=b.indexOf(document.activeElement);e.preventDefault();b[(k+(e.shiftKey?b.length-1:1))%b.length].focus()}
  });
  box.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});
  box.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)tampil(i+(dx<0?1:-1))},{passive:true});
}

/* 4. Menu bawah (tertutup sampul sampai undangan dibuka) */
var nav=el("nav","sk-nav");nav.setAttribute("aria-label","Menu undangan");
[["Mempelai",".couple","♥"],["Acara",".event-grid","◆"],["Galeri",".gallery","▣"],["RSVP","#rsvp-form","✎"]].forEach(function(m){
  var t=$(m[1]);if(!t)return;var sec=t.closest("section");
  var b=el("button"),ik=el("span","",m[2]);b.type="button";ik.setAttribute("aria-hidden","true");b.appendChild(ik);b.appendChild(el("small","",m[0]));
  b.onclick=function(){$$("button",nav).forEach(function(o){o.classList.remove("aktif")});void b.offsetWidth;b.classList.add("aktif");sec.scrollIntoView({behavior:still?"auto":"smooth",block:"start"})};
  nav.appendChild(b);
});
document.body.appendChild(nav);
})();
