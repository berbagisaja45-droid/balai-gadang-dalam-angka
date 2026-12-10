(() => {
  "use strict";

  const VIEWS = [
    ["Demografi", "v_demografi_publik", ["tahun","jumlah_penduduk","jumlah_kk","laki_laki","perempuan","usia_0_14","usia_15_64","usia_65_plus"]],
    ["UMKM", "v_ekonomi_publik", ["tahun","jumlah_umkm","jumlah_kategori"]],
    ["Fasilitas", "v_fasilitas_publik", ["tahun","jumlah_fasilitas"]],
    ["Lingkungan", "v_lingkungan_publik", ["tahun","tutupan_pohon_ha","agroforestri_ha","stok_karbon_tco2e","jumlah_petak"]]
  ];

  const css = document.createElement("style");
  css.textContent = `
    .bg-quality{margin:16px 0 26px;padding:18px;border:1px solid var(--line);border-radius:16px;background:#fff}
    .bg-quality-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap}
    .bg-quality-title{font:800 18px Manrope,sans-serif;margin:0}
    .bg-quality-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}
    .bg-quality-kpi{background:#f7faf7;border:1px solid var(--line);border-radius:11px;padding:12px}
    .bg-quality-kpi b{display:block;font:800 22px Manrope,sans-serif;margin-top:4px}
    .bg-quality-kpi span{font-size:10px;color:var(--muted)}
    .bg-quality-list{display:grid;gap:8px}
    .bg-quality-row{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:10px}
    .bg-quality-row strong{font-size:12px}.bg-quality-row small{display:block;font-size:10px;color:var(--muted);line-height:1.5;margin-top:3px}
    .bg-quality-pill{font-size:10px;font-weight:700;white-space:nowrap;border-radius:30px;padding:5px 8px;background:#edf3ef;color:#52675e}
    .bg-quality-pill.pass{background:#e8f5ed;color:#237447}.bg-quality-pill.warn{background:#fff5df;color:#88631d}.bg-quality-pill.fail{background:#fdeceb;color:#a33b32}
    .bg-quality-note{font-size:10px;line-height:1.6;color:var(--muted);margin:12px 0 0}
    @media(max-width:600px){.bg-quality-summary{grid-template-columns:1fr 1fr}.bg-quality-row{flex-direction:column}}
  `;
  document.head.append(css);

  const el = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value !== undefined) n.textContent = value;
    return n;
  };
  const fmt = n => Number(n).toLocaleString("id-ID", { maximumFractionDigits: 2 });

  function init() {
    const anchor = document.getElementById("bg-data-intelligence") || document.getElementById("dashboard-statistik");
    if (!anchor || document.getElementById("bg-quality-engine")) return;

    const panel = el("section", "bg-quality");
    panel.id = "bg-quality-engine";
    const head = el("div", "bg-quality-head");
    const intro = el("div");
    intro.append(el("h3", "bg-quality-title", "Mesin Audit Kualitas Data"));
    intro.append(el("p", "sub", "Pemeriksaan konsistensi statistik publik yang berstatus verified. Pemeriksaan bersifat baca-saja dan tidak mengubah database."));
    const run = el("button", "btn secondary", "Jalankan audit");
    run.type = "button";
    head.append(intro, run);
    panel.append(head);

    const kpis = el("div", "bg-quality-summary");
    const kpiDefs = [["coverage","View terbaca"],["checks","Pemeriksaan"],["issues","Temuan"]];
    const kpiNodes = {};
    kpiDefs.forEach(([id,label]) => {
      const box = el("div","bg-quality-kpi");
      box.append(el("span","",label));
      const value = el("b","","—");
      box.append(value);
      kpiNodes[id] = value;
      kpis.append(box);
    });
    panel.append(kpis);
    const list = el("div","bg-quality-list");
    panel.append(list);
    const stamp = el("p","bg-quality-note","Audit belum dijalankan.");
    panel.append(stamp);
    anchor.insertAdjacentElement("afterend", panel);

    function addResult(title, detail, state) {
      const row = el("div","bg-quality-row");
      const text = el("div");
      text.append(el("strong","",title),el("small","",detail));
      const pill = el("span","bg-quality-pill "+state, state==="pass"?"LULUS":state==="warn"?"PERLU CEK":"GAGAL");
      row.append(text,pill);
      list.append(row);
    }

    async function audit() {
      run.disabled = true;
      run.textContent = "Mengaudit…";
      list.replaceChildren();
      Object.values(kpiNodes).forEach(n => n.textContent = "—");
      let reads = 0, checks = 0, issues = 0;
      const datasets = {};
      try {
        const cfg = window.BG_CONFIG || {};
        if (!window.supabase || !cfg.url || !cfg.anonKey) throw new Error("Konfigurasi Supabase belum tersedia.");
        const db = window.supabase.createClient(cfg.url, cfg.anonKey);
        const outcomes = await Promise.all(VIEWS.map(async ([label,view,fields]) => {
          const {data,error} = await db.from(view).select(fields.join(",")).order("tahun",{ascending:true});
          if (error) return {label,view,error:error.message};
          return {label,view,data:data||[]};
        }));

        outcomes.forEach(result => {
          checks++;
          if (result.error) {
            issues++;
            addResult(result.label+" · "+result.view, "View tidak dapat dibaca: "+result.error, "fail");
            return;
          }
          reads++;
          const rows = result.data;
          const years = rows.map(r=>Number(r.tahun));
          const duplicateYears = years.filter((y,i)=>years.indexOf(y)!==i);
          if (!rows.length) {
            issues++;
            addResult(result.label, "View terbaca tetapi belum memiliki observasi terverifikasi.", "warn");
          } else if (duplicateYears.length) {
            issues++;
            addResult(result.label, "Tahun duplikat terdeteksi: "+[...new Set(duplicateYears)].join(", "), "fail");
          } else {
            addResult(result.label, rows.length+" observasi; rentang "+Math.min(...years)+"–"+Math.max(...years)+".", "pass");
          }
          datasets[result.label] = rows;
        });

        const demo = datasets.Demografi || [];
        demo.forEach(row => {
          const total = Number(row.jumlah_penduduk);
          const sex = [row.laki_laki,row.perempuan];
          if (sex.every(v=>v!=null) && sex.reduce((s,v)=>s+Number(v),0)!==total) {
            issues++; checks++;
            addResult("Demografi "+row.tahun+" · komposisi jenis kelamin","Jumlah laki-laki + perempuan tidak sama dengan total penduduk.","warn");
          } else if (sex.some(v=>v!=null)) {
            checks++;
            addResult("Demografi "+row.tahun+" · komposisi jenis kelamin","Komposisi tersedia dan lolos pemeriksaan penjumlahan.","pass");
          }
          const age = [row.usia_0_14,row.usia_15_64,row.usia_65_plus];
          if (age.every(v=>v!=null) && age.reduce((s,v)=>s+Number(v),0)!==total) {
            issues++; checks++;
            addResult("Demografi "+row.tahun+" · struktur umur","Jumlah tiga kelompok umur tidak sama dengan total penduduk.","warn");
          } else if (age.some(v=>v!=null)) {
            checks++;
            addResult("Demografi "+row.tahun+" · struktur umur","Struktur umur tersedia; pemeriksaan agregat selesai.","pass");
          }
        });

        Object.entries(datasets).forEach(([label,rows]) => rows.forEach(row => {
          Object.entries(row).forEach(([field,value]) => {
            if (field!=="tahun" && value!=null && Number(value)<0) {
              issues++; checks++;
              addResult(label+" · "+field+" ("+row.tahun+")","Nilai negatif ditemukan: "+value,"fail");
            }
          });
        }));

        kpiNodes.coverage.textContent = reads+"/"+VIEWS.length;
        kpiNodes.checks.textContent = fmt(checks);
        kpiNodes.issues.textContent = fmt(issues);
        if (!issues) addResult("Ringkasan audit","Tidak ditemukan pelanggaran pada aturan pemeriksaan yang dijalankan. Ini bukan sertifikasi atas sumber atau metode pengumpulan.","pass");
        stamp.textContent = "Audit terakhir: "+new Date().toLocaleString("id-ID")+". Pemeriksaan hanya mencakup view publik yang berhasil dibaca dan aturan konsistensi dasar; kelengkapan, validitas sumber, serta akurasi lapangan tetap memerlukan verifikasi.";
      } catch(error) {
        kpiNodes.coverage.textContent = reads+"/"+VIEWS.length;
        kpiNodes.checks.textContent = fmt(checks);
        kpiNodes.issues.textContent = "—";
        addResult("Audit tidak dapat diselesaikan",error.message,"fail");
        stamp.textContent = "Periksa konfigurasi Supabase, izin SELECT, dan kebijakan view publik.";
      } finally {
        run.disabled = false;
        run.textContent = "Jalankan ulang audit";
      }
    }

    run.addEventListener("click",audit);
    audit();
  }

  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
