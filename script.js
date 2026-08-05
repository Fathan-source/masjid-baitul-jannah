(function () {
  "use strict";

  /* ---------- helpers ---------- */
  var STORAGE_KEY = "mbj-site-data";

  function deepMerge(base, extra) {
    if (Array.isArray(base) || Array.isArray(extra)) return extra;
    var out = {};
    Object.keys(base).forEach(function (k) {
      out[k] = base[k];
    });
    Object.keys(extra).forEach(function (k) {
      var b = base[k], e = extra[k];
      if (e && typeof e === "object" && !Array.isArray(e) &&
          b && typeof b === "object" && !Array.isArray(b)) {
        out[k] = deepMerge(b, e);
      } else {
        out[k] = e;
      }
    });
    return out;
  }

  function getData() {
    var base = window.SITE_DATA || { site: {} };
    var raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var saved = JSON.parse(raw);
        if (saved._v !== base._v) {
          try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
          return base;
        }
        return deepMerge(base, saved);
      } catch (e) { /* ignore */ }
    }
    return base;
  }

  function setData(obj) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch (e) { return false; }
    return true;
  }

  function clearData() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toMinutes(hhmm) {
    var parts = String(hhmm || "").split(":");
    var h = parseInt(parts[0], 10) || 0;
    var m = parseInt(parts[1], 10) || 0;
    return h * 60 + m;
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function fmtDate(iso, opts) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("id-ID", opts || { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function fmtDateShort(iso) {
    return fmtDate(iso, { weekday: "long", day: "numeric", month: "long" });
  }

  /* ---------- nav + menu ---------- */
  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var menu = document.querySelector("[data-nav-links]");
    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        var open = menu.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      menu.addEventListener("click", function (e) {
        if (e.target.closest("a")) {
          menu.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    var path = location.pathname.split("/").pop() || "index.html";
    var active = document.querySelector('.nav__link[data-page-link="' + path + '"]');
    if (active) active.classList.add("is-active");
  }

  /* ---------- back to top ---------- */
  function initBackToTop() {
    var btn = document.querySelector("[data-backtotop]");
    if (!btn) return;
    var onScroll = function () {
      btn.classList.toggle("is-visible", window.scrollY > 300);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- footer fill ---------- */
  function fillFooter() {
    var d = getData().site;
    var el;
    if ((el = document.querySelector("[data-ft-about]"))) {
      el.textContent = d.nama + ". " + d.alamat;
    }
    if ((el = document.querySelector("[data-ft-lokasi]"))) el.textContent = d.lokasi;
    if ((el = document.querySelector("[data-ft-addr]"))) el.textContent = d.alamat;
    if ((el = document.querySelector("[data-ft-telp]"))) {
      el.textContent = d.telp;
      el.href = "tel:" + d.telp.replace(/[^0-9+]/g, "");
    }
    if ((el = document.querySelector("[data-ft-email]"))) {
      el.textContent = d.email;
      el.href = "mailto:" + d.email;
    }
    if ((el = document.querySelector("[data-ft-year]"))) el.textContent = new Date().getFullYear();
    if ((el = document.querySelector("[data-ft-name]"))) el.textContent = d.singkatan;
    if ((el = document.querySelector("[data-takmir-sub]"))) el.textContent = d.periodeTakmir;
    var socs = document.querySelectorAll("[data-ft-social]");
    var socHtml = "";
    if (d.facebook || d.instagram || d.youtube) {
      socHtml =
        (d.facebook ? '<a href="' + esc(d.facebook) + '" aria-label="Facebook"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13 22v-8h2.6l.4-3H13V9c0-.87.24-1.46 1.5-1.46H16V4.86C15.7 4.82 14.77 4.7 13.7 4.7c-2.4 0-4 1.45-4 4.1V11H7v3h2.7v8h3.3z"/></svg></a>' : "") +
        (d.instagram ? '<a href="' + esc(d.instagram) + '" aria-label="Instagram"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37a4 4 0 1 1-7.9 1.26 4 4 0 0 1 7.9-1.26z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg></a>' : "") +
        (d.youtube ? '<a href="' + esc(d.youtube) + '" aria-label="YouTube"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.9 4.9 12 4.9 12 4.9s-6.9 0-8.5.3a2.8 2.8 0 0 0-2 2A29.7 29.7 0 0 0 1.2 12c0 1.6.1 3.2.3 4.8a2.8 2.8 0 0 0 2 2c1.6.3 8.5.3 8.5.3s6.9 0 8.5-.3a2.8 2.8 0 0 0 2-2c.2-1.6.3-3.2.3-4.8 0-1.6-.1-3.2-.3-4.8zM9.8 15.2V8.8l5.8 3.2-5.8 3.2z"/></svg></a>' : "");
    }
    Array.prototype.forEach.call(socs, function (el) { el.innerHTML = socHtml; });
  }

  /* ---------- PRAYER CARD + countdown ---------- */
  var PRAYER_ORDER = [
    { key: "imsyak", label: "Imsyak" },
    { key: "subuh", label: "Subuh" },
    { key: "terbit", label: "Syuruq" },
    { key: "dzuhur", label: "Dzuhur" },
    { key: "ashar", label: "Ashar" },
    { key: "maghrib", label: "Maghrib" },
    { key: "isya", label: "Isya" }
  ];

  function prayerForToday() {
    var j = getData().jadwalShalat || {};
    var today = j.tanggal.filter(function (t) { return t.tanggal === todayISO(); });
    return today.length ? today[0] : (j.default || {});
  }

  function renderPrayerCard() {
    var mount = document.querySelector("[data-prayer-card]");
    if (!mount) return;
    var p = prayerForToday();
    var today = fmtDate(todayISO());

    mount.innerHTML =
      '<div class="prayer__card">' +
        '<div class="prayer__head">' +
          '<div class="prayer__date">' + esc(today) +
            '<small>Jadwal Shalat hari ini</small>' +
          '</div>' +
          '<div class="prayer__next"><span id="prayer-next-name">—</span>' +
            '<span class="prayer__countdown" id="prayer-countdown" role="timer">--:--:--</span></div>' +
        '</div>' +
        '<div class="prayer__grid">' +
          PRAYER_ORDER.map(function (o) {
            return '<div class="prayer__cell" data-prayer="' + o.key + '">' +
              '<div class="prayer__name">' + o.label + "</div>" +
              '<div class="prayer__time">' + esc(p[o.key] || "--:--") + "</div>" +
            "</div>";
          }).join("") +
        "</div>" +
      "</div>";

    var countEl = document.getElementById("prayer-countdown");
    var nameEl = document.getElementById("prayer-next-name");
    var cells = Array.prototype.slice.call(mount.querySelectorAll("[data-prayer]"));

    function tick() {
      var now = new Date();
      var nowMin = now.getHours() * 60 + now.getMinutes() +
                    now.getSeconds() / 60;
      var next = null, nextKey = null;
      for (var i = 0; i < PRAYER_ORDER.length; i++) {
        var t = toMinutes(p[PRAYER_ORDER[i].key]);
        if (t >= 0 && t > nowMin) { next = t; nextKey = PRAYER_ORDER[i].key; break; }
      }
      var tomorrow = false;
      if (next === null) { next = toMinutes(p.subuh) + 1440; nextKey = "subuh"; tomorrow = true; }

      cells.forEach(function (c) { c.classList.remove("is-next"); });
      var cell = mount.querySelector('[data-prayer="' + nextKey + '"]');
      if (cell) cell.classList.add("is-next");

      var label = PRAYER_ORDER.filter(function (o) { return o.key === nextKey; })[0].label;
      nameEl.textContent = "Menuju Shalat " + label + (tomorrow ? " (besok)" : "");

      var secLeft = Math.max(0, Math.round((next - nowMin) * 60));
      var hh = Math.floor(secLeft / 3600);
      var mm = Math.floor((secLeft % 3600) / 60);
      var ss = secLeft % 60;
      countEl.textContent = pad(hh) + ":" + pad(mm) + ":" + pad(ss);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- render pengumuman ---------- */
  function renderPengumuman() {
    var mount = document.querySelector("[data-pengumuman]");
    if (!mount) return;
    var list = getData().pengumuman || [];
    if (!list.length) { mount.innerHTML = '<p class="text-muted">Belum ada pengumuman.</p>'; return; }
    mount.innerHTML = list.map(function (p) {
      return '<div class="row reveal">' +
        '<div class="row__tag">' + esc(fmtDateShort(p.tanggal).split(",")[0]) + "</div>" +
        '<div class="row__main">' +
          '<div class="row__name">' + esc(p.judul) + "</div>" +
          '<div class="row__meta">' + esc(fmtDateShort(p.tanggal)) + "</div>" +
          (p.isi ? '<p class="row__desc">' + esc(p.isi) + "</p>" : "") +
        "</div>" +
      "</div>";
    }).join("");
  }

  /* ---------- render kajian ---------- */
  function renderKajian(mountSel, max) {
    var mount = document.querySelector(mountSel);
    if (!mount) return;
    var k = (getData().kajian || {});
    var rutin = (k.rutin || []).slice(0, max || 999);
    if (!rutin.length) { mount.innerHTML = '<p class="text-muted">Belum ada jadwal kajian.</p>'; return; }
    mount.innerHTML = rutin.map(function (r) {
      return '<div class="card card--hover reveal">' +
        '<div class="card__title">' + esc(r.judul) + "</div>" +
        '<div class="card__meta">' +
          '<span class="chip">' + esc(r.hari) + "</span>" +
          '<span class="chip chip--gold">' + esc(r.waktu) + "</span>" +
        "</div>" +
        '<div class="card__body"><p>' + (r.ustadz ? "Pemateri: " + esc(r.ustadz) : "") +
        (r.tempat ? "<br>Tempat: " + esc(r.tempat) : "") + "</p></div>" +
      "</div>";
    }).join("");
  }

  /* ---------- render kegiatan ---------- */
  function renderKegiatan(mountSel, max) {
    var mount = document.querySelector(mountSel);
    if (!mount) return;
    var list = (getData().kegiatan || []).slice(0, max || 999);
    if (!list.length) { mount.innerHTML = '<p class="text-muted">Belum ada jadwal kegiatan.</p>'; return; }
    mount.innerHTML = list.map(function (k) {
      return '<div class="row reveal">' +
        '<div class="row__tag">' + esc(k.hari) + '</div>' +
        '<div class="row__main">' +
          '<div class="row__name">' + esc(k.nama) + (k.ket ? "<small>" + esc(k.ket) + "</small>" : "") + "</div>" +
          '<div class="row__meta">' + (k.tempat ? "Lokasi: " + esc(k.tempat) : "") + "</div>" +
        "</div>" +
        '<div class="row__time">' + esc(k.waktu) + "</div>" +
      "</div>";
    }).join("");
  }

  /* ---------- render jadwal shalat table ---------- */
  function renderShalatTable() {
    var mount = document.querySelector("[data-shalat-table]");
    if (!mount) return;
    var j = getData().jadwalShalat || {};
    var rows = j.tanggal || [];
    if (!rows.length) {
      mount.innerHTML = '<p class="text-muted">Belum ada data. Tambah lewat admin.html.</p>';
      return;
    }
    var thead =
      "<thead><tr>" +
        "<th>Tanggal</th>" +
        PRAYER_ORDER.map(function (o) { return "<th>" + o.label + "</th>"; }).join("") +
      "</tr></thead>";
    var tbody = "<tbody>" + rows.map(function (r) {
      var isToday = r.tanggal === todayISO();
      var cells = PRAYER_ORDER.map(function (o) { return "<td>" + esc(r[o.key] || "--:--") + "</td>"; }).join("");
      return '<tr class="' + (isToday ? "is-today" : "") + '"><td>' + esc(fmtDateShort(r.tanggal)) + "</td>" + cells + "</tr>";
    }).join("") + "</tbody>";

    mount.innerHTML =
      '<div class="table-wrap"><table class="table">' + thead + tbody + "</table></div>" +
      '<p class="text-muted note-sm mt-5">' + esc(j.catatan || "") + "</p>";
  }

  /* ---------- render kajian page (rutin + khusus) ---------- */
  function renderKajianPage() {
    renderKajian("[data-kajian-rutin]");
    var mount = document.querySelector("[data-kajian-khusus]");
    if (!mount) return;
    var list = (getData().kajian || {}).khusus || [];
    if (!list.length) { mount.innerHTML = '<p class="text-muted">Belum ada kajian khusus.</p>'; return; }
    mount.innerHTML = list.map(function (r) {
      return '<div class="card card--hover reveal">' +
        '<div class="card__meta">' +
          '<span class="chip">' + esc(fmtDateShort(r.tanggal)) + "</span>" +
          '<span class="chip chip--gold">' + esc(r.waktu) + "</span>" +
        "</div>" +
        '<div class="card__title">' + esc(r.judul) + "</div>" +
        '<div class="card__body"><p>' +
          (r.ustadz ? "Pemateri: " + esc(r.ustadz) + "<br>" : "") +
          (r.tempat ? "Tempat: " + esc(r.tempat) + "<br>" : "") +
          (r.catatan ? esc(r.catatan) : "") +
        "</p></div>" +
      "</div>";
    }).join("");
  }

  /* ---------- render takmir ---------- */
  function renderTakmir() {
    var mount = document.querySelector("[data-takmir]");
    if (!mount) return;
    var t = getData().takmir || {};
    var blocks = [];
    if (t.pelindung && t.pelindung.length) {
      blocks.push({ label: "Pelindung", names: t.pelindung });
    }
    if (t.penasehat && t.penasehat.length) {
      blocks.push({ label: "Penasehat", names: t.penasehat });
    }
    (t.struktur || []).forEach(function (s) {
      blocks.push({ label: s.jabatan, names: s.anggota });
    });
    if (!blocks.length) { mount.innerHTML = '<p class="text-muted">Belum ada data takmir.</p>'; return; }
    mount.innerHTML = blocks.map(function (b) {
      return '<div class="takmir-card reveal"><h3>' + esc(b.label) + "</h3>" +
        b.names.map(function (n) { return "<p>" + esc(n) + "</p>"; }).join("") +
      "</div>";
    }).join("");
  }

  /* ---------- render info (rekening dll) ---------- */
  function renderInfo() {
    var mount = document.querySelector("[data-info]");
    if (!mount) return;
    var list = getData().info || [];
    if (!list.length) return;
    mount.innerHTML = list.map(function (i) {
      var logo = i.logo ? '<img class="card__logo" src="' + esc(i.logo) + '" alt="" loading="lazy">' : "";
      return '<div class="card card--hover reveal card--center">' +
        logo +
        '<div class="card__title">' + esc(i.judul) + "</div>" +
        '<div class="card__body"><p>' + esc(i.isi).replace(/\n/g, "<br>") + "</p></div>" +
      "</div>";
    }).join("");
  }

  /* ---------- signage (jadwal.html) ---------- */
  function waLink(num) {
    var d = String(num || "").replace(/\D/g, "");
    if (d.slice(0, 2) === "62") return "https://wa.me/" + d;
    if (d.charAt(0) === "0") return "https://wa.me/62" + d.slice(1);
    return "https://wa.me/" + d;
  }

  function renderSignageClock() {
    var tEl = document.querySelector("[data-clock-time]");
    var dEl = document.querySelector("[data-clock-date]");
    if (!tEl && !dEl) return;
    function tick() {
      var n = new Date();
      tEl.textContent = pad(n.getHours()) + ":" + pad(n.getMinutes()) + ":" + pad(n.getSeconds());
      dEl.textContent = n.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
    tick();
    setInterval(tick, 1000);
  }

  function renderSignagePrayers() {
    var mount = document.querySelector("[data-signage-prayers]");
    var dateEl = document.querySelector("[data-signage-date]");
    if (!mount) return;
    var p = prayerForToday();
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    var nextKey = null;
    for (var i = 0; i < PRAYER_ORDER.length; i++) {
      var t = toMinutes(p[PRAYER_ORDER[i].key]);
      if (t >= 0 && t > nowMin) { nextKey = PRAYER_ORDER[i].key; break; }
    }
    if (nextKey === null) nextKey = "subuh";
    if (dateEl) dateEl.textContent = fmtDate(todayISO(), { weekday: "long", day: "numeric", month: "long" });
    mount.innerHTML = PRAYER_ORDER.map(function (o) {
      var cls = o.key === nextKey ? " is-next" : "";
      return '<div class="signage__prayer' + cls + '">' +
        '<span class="signage__prayer-name">' + o.label + "</span>" +
        '<span class="signage__prayer-time">' + esc(p[o.key] || "--:--") + "</span>" +
      "</div>";
    }).join("");
  }

  function renderTakmirPreview() {
    var mount = document.querySelector("[data-takmir-preview]");
    if (!mount) return;
    var t = getData().takmir || {};
    var list = (t.struktur || []).slice(0, 4);
    if (!list.length) { mount.innerHTML = '<p class="text-muted">Belum ada data takmir.</p>'; return; }
    mount.innerHTML = list.map(function (s) {
      return '<div class="takmir-mini__item">' +
        '<span class="takmir-mini__role">' + esc(s.jabatan) + "</span>" +
        '<span class="takmir-mini__names">' + (s.anggota || []).map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("") + "</span>" +
      "</div>";
    }).join("");
  }

  function renderSekretaris() {
    var mount = document.querySelector("[data-sekretaris]");
    if (!mount) return;
    var d = getData();
    var t = d.takmir || {};
    var wa = (d.site || {}).waSekretaris || (d.site || {}).telp || "";
    var sec = (t.struktur || []).filter(function (s) { return /sekretaris/i.test(s.jabatan); });
    if (!sec.length) { mount.innerHTML = '<p class="text-muted">Belum ada data sekretaris.</p>'; return; }
    var href = waLink(wa);
    mount.innerHTML = sec.map(function (s) {
      return (s.anggota || []).map(function (n) {
        return '<div class="sekretaris__row">' +
          '<span class="sekretaris__name">' + esc(n) + "</span>" +
          '<a class="sekretaris__wa" href="' + href + '" target="_blank" rel="noopener">' +
            '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.83 14.13c-.25.7-1.45 1.33-2 1.38-.51.05-1.17.07-1.88-.12-.43-.11-.99-.32-1.71-.63-3.01-1.3-4.98-4.34-5.13-4.54-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.21 1.05-2.51.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.32-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.46 1.51.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.51.23.58.35.08.12.08.72-.17 1.41z"/></svg>' +
            esc(wa) +
          "</a>" +
        "</div>";
      }).join("");
    }).join("");
  }

  function renderSignageRekening() {
    var mount = document.querySelector("[data-signage-rekening]");
    if (!mount) return;
    var list = getData().info || [];
    if (!list.length) { mount.innerHTML = '<p class="text-muted">Belum ada data rekening.</p>'; return; }
    mount.innerHTML = list.map(function (i) {
      return '<div class="signage__bank">' +
        "<b>" + esc(i.judul) + "</b>" +
        "<p>" + esc(i.isi).replace(/\n/g, "<br>") + "</p>" +
      "</div>";
    }).join("");
  }

  function renderSignageKajian() {
    var mount = document.querySelector("[data-signage-kajian]");
    if (!mount) return;
    var rutin = (getData().kajian || {}).rutin || [];
    if (!rutin.length) { mount.innerHTML = '<p class="text-muted">Belum ada jadwal kajian.</p>'; return; }
    mount.innerHTML = rutin.map(function (r) {
      return '<div class="signage__kajian">' +
        '<div class="signage__kajian-day">' + esc(r.hari) + " &middot; " + esc(r.waktu) + "</div>" +
        '<div class="signage__kajian-title">' + esc(r.judul) + "</div>" +
        '<div class="signage__kajian-meta">' +
          (r.ustadz ? esc(r.ustadz) : "") +
          (r.tempat ? " &middot; " + esc(r.tempat) : "") +
        "</div>" +
      "</div>";
    }).join("");
  }

  /* ---------- contact form ---------- */
  function initContactForm() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["nama", "wa", "pesan"].forEach(function (id) {
        var field = document.getElementById("cf-" + id);
        var err = document.getElementById("err-" + id);
        if (!field) return;
        if (!field.value.trim()) { err.textContent = "Wajib diisi."; ok = false; }
        else err.textContent = "";
      });
      if (ok) {
        var note = form.querySelector("[data-form-note]");
        note.textContent = "Terima kasih, pesan sudah kami terima. InsyaAllah dibalas lewat WhatsApp.";
        note.style.color = "var(--brand)";
        form.reset();
        setTimeout(function () { note.textContent = ""; }, 6000);
      }
    });
  }

  /* ---------- init ---------- */
  function init() {
    initNav();
    initBackToTop();
    fillFooter();

    var page = document.body.getAttribute("data-page") || "";
    switch (page) {
      case "home":
        renderPrayerCard();
        renderPengumuman();
        renderKajian("[data-kajian-home]", 3);
        renderKegiatan("[data-kegiatan-home]", 5);
        renderInfo();
        break;
      case "jadwal":
        renderSignageClock();
        renderSignagePrayers();
        renderTakmirPreview();
        renderSekretaris();
        renderSignageRekening();
        renderSignageKajian();
        renderShalatTable();
        break;
      case "kajian":
        renderKajianPage();
        break;
      case "kegiatan":
        renderKegiatan("[data-kegiatan-all]");
        break;
      case "takmir":
        renderTakmir();
        break;
      case "kontak":
        renderInfo();
        initContactForm();
        break;
    }

    initReveal();
  }

  document.addEventListener("DOMContentLoaded", init);

  window.MBJ = {
    getData: getData,
    setData: setData,
    clearData: clearData,
    esc: esc,
    todayISO: todayISO,
    fmtDate: fmtDate,
    fmtDateShort: fmtDateShort
  };
})();
