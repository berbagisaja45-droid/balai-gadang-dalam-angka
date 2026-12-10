(() => {
  "use strict";

  const SOURCES = [
    {
      id: "dlh-rw",
      name: "DLH Padang · Statistik RW",
      group: "Lingkungan & kewilayahan",
      scope: "Kelurahan Balai Gadang · kode 1371111001",
      url: "https://lomba.dlh.padang.go.id/index.php/Statistik/getRW/1371111001",
      purpose: "Memeriksa statistik RT/RW dan capaian program Padang Rancak.",
      caveat: "Periksa definisi indikator, periode, dan cakupan sebelum mengimpor."
    },
    {
      id: "dasawisma",
      name: "Dasawisma TP-PKK Kota Padang",
      group: "Keluarga & kesejahteraan",
      scope: "Portal kota; cakupan Balai Gadang perlu difilter",
      url: "https://dasawisma.padang.go.id/",
      purpose: "Kandidat data agregat keluarga, demografi, kesehatan, dan sanitasi.",
      caveat: "Gunakan agregat wilayah; jangan menyalin identitas pribadi warga."
    },
    {
      id: "satudata",
      name: "Satu Data Kota Padang",
      group: "Statistik sektoral",
      scope: "Kota Padang; kelurahan jika tersedia",
      url: "https://satudata.padang.go.id/",
      purpose: "Menelusuri dataset sektoral DLH dan indikator pembangunan.",
      caveat: "Pastikan metadata, satuan, tahun, dan metode pengumpulan."
    }
  ];

  const style = document.createElement("style");
  style.textContent = `
    .bg-dataintel{margin:16px 0 26px;padding:18px;border:1px solid var(--line);border-radius:16px;background:#fff}
    .bg-dataintel-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}
    .bg-dataintel-title{font:800 18px Manrope,sans-serif;margin:0;color:var(--ink)}
    .bg-dataintel-desc{font-size:12px;line-height:1.65;color:var(--muted);max-width:720px;margin:7px 0 0}
    .bg-dataintel-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px;margin-top:15px}
    .bg-dataintel-source{border:1px solid var(--line);border-radius:12px;padding:14px;min-width:0;background:#fbfdfb}
    .bg-dataintel-source h4{font:700 13px Manrope,sans-serif;margin:0 0 6px}
    .bg-dataintel-source p{font-size:11px;line-height:1.55;color:var(--muted);margin:6px 0}
    .bg-dataintel-meta{font-size:10px;color:#60756a}
    .bg-dataintel-status{display:inline-flex;align-items:center;gap:6px;border-radius:30px;padding:5px 8px;background:#f1f4f2;color:#66756d;font-size:10px;margin:8px 0}
    .bg-dataintel-status.ok{background:#e8f5ed;color:#237447}
    .bg-dataintel-status.warn{background:#fff5df;color:#88631d}
    .bg-dataintel-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
    .bg-dataintel-actions a,.bg-dataintel-actions button{border:1px solid #dce8df;border-radius:8px;padding:8px 10px;font:700 10px "DM Sans",sans-serif;text-decoration:none;cursor:pointer;background:#fff;color:var(--green)}
    .bg-dataintel-foot{font-size:10px;line-height:1.6;color:var(--muted);margin:13px 0 0}
    @media(max-width:760px){.bg-dataintel-list{grid-template-columns:1fr}}
  `;
  document.head.append(style);

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function init() {
    const dashboard = document.getElementById("dashboard-statistik");
    if (!dashboard || document.getElementById("bg-data-intelligence")) return;

    const panel = make("section", "bg-dataintel");
    panel.id = "bg-data-intelligence";
    const head = make("div", "bg-dataintel-head");
    const copy = make("div");
    copy.append(
      make("h3", "bg-dataintel-title", "Pusat Sumber Data & Kualitas"),
      make("p", "bg-dataintel-desc", "Katalog sumber eksternal untuk memperkaya statistik Balai Gadang. Pemeriksaan ini hanya menguji apakah sumber dapat dijangkau dari browser; tidak mengunduh, menyimpan, atau mengimpor data.")
    );
    const testAll = make("button", "btn secondary", "Uji semua sumber");
    testAll.type = "button";
    head.append(copy, testAll);
    panel.append(head);

    const list = make("div", "bg-dataintel-list");
    const cards = new Map();

    function setStatus(id, label, kind, detail) {
      const card = cards.get(id);
      if (!card) return;
      const status = card.querySelector(".bg-dataintel-status");
      const note = card.querySelector("[data-check-note]");
      status.className = "bg-dataintel-status" + (kind ? " " + kind : "");
      status.textContent = label;
      note.textContent = detail || "";
    }

    SOURCES.forEach(source => {
      const card = make("article", "bg-dataintel-source");
      card.append(
        make("h4", "", source.name),
        make("div", "bg-dataintel-meta", source.group + " · " + source.scope)
      );
      const status = make("div", "bg-dataintel-status", "Belum diuji");
      const purpose = make("p", "", source.purpose);
      const caveat = make("p", "", "Catatan: " + source.caveat);
      const note = make("p", "bg-dataintel-meta", "Pemeriksaan belum dijalankan.");
      note.dataset.checkNote = "true";
      const actions = make("div", "bg-dataintel-actions");
      const open = make("a", "", "Buka sumber ↗");
      open.href = source.url;
      open.target = "_blank";
      open.rel = "noopener noreferrer";
      const check = make("button", "", "Uji koneksi");
      check.type = "button";
      check.addEventListener("click", () => probe(source));
      actions.append(open, check);
      card.append(status, purpose, caveat, note, actions);
      list.append(card);
      cards.set(source.id, card);
    });
    panel.append(list);
    panel.append(make("p", "bg-dataintel-foot", "Standar publikasi: simpan URL sumber, waktu akses, periode data, unit observasi, definisi variabel, satuan, cakupan wilayah, dan status verifikasi. Hasil uji koneksi bukan bukti bahwa isi data valid atau lengkap."));
    dashboard.insertAdjacentElement("afterend", panel);

    async function probe(source) {
      const card = cards.get(source.id);
      const button = [...card.querySelectorAll("button")].find(x => x.textContent === "Uji koneksi");
      button.disabled = true;
      button.textContent = "Menguji…";
      setStatus(source.id, "Sedang diuji", "", "Mengirim permintaan terbatas (maks. 8 detik)...");
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(source.url, {
          method: "GET",
          mode: "cors",
          cache: "no-store",
          credentials: "omit",
          signal: controller.signal,
          headers: { "Accept": "application/json, text/plain, text/html;q=0.9, */*;q=0.8" }
        });
        const type = response.headers.get("content-type") || "tipe konten tidak diketahui";
        const length = response.headers.get("content-length");
        const detail = "HTTP " + response.status + " · " + type + (length ? " · " + length + " byte (header)" : "") + " · " + new Date().toLocaleString("id-ID");
        setStatus(source.id, response.ok ? "Sumber merespons" : "Respons HTTP " + response.status, response.ok ? "ok" : "warn", detail);
        try { await response.body?.cancel(); } catch (_) {}
      } catch (error) {
        const reason = error.name === "AbortError"
          ? "Waktu uji habis. Sumber lambat atau tidak merespons dalam 8 detik."
          : "Browser tidak dapat membaca respons (kemungkinan CORS, jaringan, atau pembatasan server). Gunakan tombol Buka sumber untuk pemeriksaan manual.";
        setStatus(source.id, "Belum dapat diverifikasi", "warn", reason + " · " + new Date().toLocaleString("id-ID"));
      } finally {
        clearTimeout(timeout);
        button.disabled = false;
        button.textContent = "Uji koneksi";
      }
    }

    testAll.addEventListener("click", async () => {
      testAll.disabled = true;
      testAll.textContent = "Menguji sumber…";
      for (const source of SOURCES) await probe(source);
      testAll.disabled = false;
      testAll.textContent = "Uji semua sumber";
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
