(() => {
  "use strict";

  const VIEWS = [
    {label:"Demografi", view:"v_demografi_publik", fields:["tahun","jumlah_penduduk","jumlah_kk","laki_laki","perempuan","usia_0_14","usia_15_64","usia_65_plus"], required:["tahun","jumlah_penduduk"]},
    {label:"UMKM", view:"v_ekonomi_publik", fields:["tahun","jumlah_umkm","jumlah_kategori"], required:["tahun","jumlah_umkm"]},
    {label:"Fasilitas", view:"v_fasilitas_publik", fields:["tahun","jumlah_fasilitas"], required:["tahun","jumlah_fasilitas"]},
    {label:"Lingkungan", view:"v_lingkungan_publik", fields:["tahun","tutupan_pohon_ha","agroforestri_ha","stok_karbon_tco2e","jumlah_petak"], required:["tahun"]}
  ];
  const NUMERIC = new Set(VIEWS.flatMap(v=>v.fields).filter(f=>f!=="tahun"));
  const css = document.createElement("style");
  css.textContent = \`
    .bg-quality{margin:16px 0 26px;padding:18px;border:1px solid var(--line);border-radius:16px;background:#fff}
    .bg-quality-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap}
    .bg-quality-title{font:800 18px Manrope,sans-serif;margin:0}
    .bg-quality-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}
    .bg-quality-kpi{background:#f7faf7;border:1px solid var(--line);border-radius:11px;padding:12px}
    .bg-quality-kpi b{display:block;font:800 22px Manrope,sans-serif;margin-top:4px}
    .bg-quality-kpi span{font-size:10px;color:var(--muted)}
    .bg-quality-list{display:grid;gap:8px}
    .bg-quality-row{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:10px}
    .bg-quality-row strong{font-size:12px}.bg-quality-row small{display:block;font-size:10px;color:var(--muted);line-height:1.5;margin-top:3px}
    .bg-quality-pill{font-size:10px;font-weight:700;white-space:nowrap;border-radius:30px;padding:5px 8px;background:#edf3ef;color:#52675e}
    .bg-quality-pill.pass{background:#e8f5ed;color:#237447}.bg-quality-pill.warn{background:#fff5df;color:#88631d}.bg-quality-pill.fail{background:#fdeceb;color:#a33b32}
    .bg-quality-note{font-size:10px;line-height:1.6;color:var(--muted);margin:12px 0 0}
    @media(max-width:700px){.bg-quality-summary{grid-template-columns:1fr 1fr}.bg-quality-row{flex-direction:column}}
  \`;
  document.head.append(css);

  const el = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value !== undefined) n.textContent = value;
    return n;
  };
  const fmt = n => Number(n).toLocaleString("id-ID", {maximumFractionDigits:2});
  const numeric = value => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
  const unique = values => [...new Set(values)];

  function init() {
    const anchor = document.getElementById("bg-data-intelligence") || document.getElementById("dashboard-statistik");
    if (!anchor || document.getElementById("bg-quality-engine")) return;

    const panel = el("section","bg-quality");
    panel.id = "bg-quality-engine";
    panel.setAttribute("aria-labelledby","bg-quality-heading");
    const head = el("div","bg-quality-head");
    const intro = el("div");
    const heading = el("h3","bg-quality-title","Mesin Audit Kualitas Data");
    heading.id = "bg-quality-heading";
    intro.append(heading,el("p","sub","Audit baca-saja untuk kelengkapan, validitas, konsistensi agregat, dan cakupan tahun pada statistik publik. Tidak ada perubahan atau penulisan ke database."));
    const run = el("button","btn secondary","Jalankan audit");
    run.type = "button";
    run.setAttribute("aria-controls","bg-quality-results");
    head.append(intro,run);
    panel.append(head);

    const kpis = el("div","bg-quality-summary");
    const kpiDefs = [["coverage","View terbaca"],["checks","Aturan diperiksa"],["warnings","Peringatan"],["failures","Kegagalan"]];
    const kpiNodes = {};
    kpiDefs.forEach(([id,label])=>{
      const box=el("div","bg-quality-kpi");
      box.append(el("span","",label));
      const value=el("b","","—");
      box.append(value); kpiNodes[id]=value; kpis.append(box);
    });
    panel.append(kpis);
    const list=el("div","bg-quality-list");
    list.id="bg-quality-results";
    list.setAttribute("aria-live","polite");
    panel.append(list);
    const stamp=el("p","bg-quality-note","Audit belum dijalankan.");
    panel.append(stamp);
    anchor.insertAdjacentElement("afterend",panel);

    let runSequence=0;
    function addResult(title,detail,state) {
      const row=el("div","bg-quality-row");
      const body=el("div");
      body.append(el("strong","",title),el("small","",detail));
      const label=state==="pass"?"LULUS":state==="warn"?"PERLU CEK":"GAGAL";
      row.append(body,el("span","bg-quality-pill "+state,label));
      list.append(row);
    }

    async function audit() {
      const sequence=++runSequence;
      run.disabled=true;
      run.textContent="Mengaudit…";
      list.replaceChildren();
      Object.values(kpiNodes).forEach(n=>n.textContent="—");
      let reads=0, checks=0, warnings=0, failures=0;
      const record=(title,detail,state)=>{
        checks++;
        if(state==="warn") warnings++;
        if(state==="fail") failures++;
        addResult(title,detail,state);
      };
      try {
        const cfg=window.BG_CONFIG||{};
        if(!window.supabase||!cfg.url||!cfg.anonKey) throw new Error("Konfigurasi Supabase belum tersedia.");
        const db=window.supabase.createClient(cfg.url,cfg.anonKey);
        const outcomes=await Promise.all(VIEWS.map(async spec=>{
          const {data,error}=await db.from(spec.view).select(spec.fields.join(",")).order("tahun",{ascending:true});
          return error?{spec,error:error.message}:{spec,data:data||[]};
        }));
        if(sequence!==runSequence) return;
        const datasets={};

        outcomes.forEach(outcome=>{
          const {spec}=outcome;
          if(outcome.error){
            record(spec.label+" · akses view gagal",outcome.error,"fail");
            return;
          }
          reads++;
          const rows=outcome.data;
          datasets[spec.label]=rows;
          if(!rows.length){
            record(spec.label+" · observasi kosong","View dapat dibaca, tetapi belum mengembalikan baris data.","warn");
            return;
          }

          const badYears=rows.filter(r=>!numeric(r.tahun)||!Number.isInteger(Number(r.tahun))||Number(r.tahun)<1900||Number(r.tahun)>2200);
          if(badYears.length) record(spec.label+" · validitas tahun",badYears.length+" baris memiliki tahun kosong atau tidak valid.","fail");
          else record(spec.label+" · validitas tahun",rows.length+" baris memiliki tahun integer yang valid.","pass");

          const years=rows.filter(r=>numeric(r.tahun)).map(r=>Number(r.tahun));
          const duplicates=unique(years.filter((y,i)=>years.indexOf(y)!==i));
          if(duplicates.length) record(spec.label+" · tahun duplikat","Tahun berulang: "+duplicates.join(", ")+". Pastikan unit observasi memang satu baris per tahun.","warn");
          else record(spec.label+" · keunikan tahun","Tidak ditemukan tahun duplikat pada view ini.","pass");

          const missingRequired=spec.required.map(field=>({field,count:rows.filter(r=>r[field]===null||r[field]===undefined||r[field]==="").length})).filter(x=>x.count>0);
          if(missingRequired.length) record(spec.label+" · kelengkapan wajib",missingRequired.map(x=>x.field+": "+x.count+" kosong").join("; "),"warn");
          else record(spec.label+" · kelengkapan wajib","Seluruh kolom wajib terisi pada baris yang dikembalikan.","pass");

          const validYears=unique(years).sort((a,b)=>a-b);
          if(validYears.length>1){
            const gaps=[];
            for(let y=validYears[0]+1;y<validYears[validYears.length-1];y++) if(!validYears.includes(y)) gaps.push(y);
            if(gaps.length) record(spec.label+" · kontinuitas tahun","Ada celah tahun dalam rentang: "+gaps.join(", ")+". Konfirmasi apakah tahun tersebut memang belum tersedia.","warn");
            else record(spec.label+" · kontinuitas tahun","Tidak ada celah tahun di antara tahun minimum dan maksimum.","pass");
          }

          const numericFields=spec.fields.filter(f=>NUMERIC.has(f));
          numericFields.forEach(field=>{
            const missing=rows.filter(r=>r[field]===null||r[field]===undefined||r[field]==="").length;
            const malformed=rows.filter(r=>r[field]!==null&&r[field]!==undefined&&r[field]!==""&&!numeric(r[field])).length;
            const negative=rows.filter(r=>numeric(r[field])&&Number(r[field])<0).length;
            if(malformed) record(spec.label+" · format "+field,malformed+" nilai bukan numerik.","fail");
            else if(negative) record(spec.label+" · nilai "+field,negative+" nilai negatif ditemukan.","fail");
            else if(missing) record(spec.label+" · kelengkapan "+field,missing+" dari "+rows.length+" baris kosong.","warn");
            else record(spec.label+" · validasi "+field,"Nilai numerik terisi dan tidak negatif.","pass");
          });
        });

        const demo=datasets.Demografi||[];
        demo.forEach(row=>{
          const total=numeric(row.jumlah_penduduk)?Number(row.jumlah_penduduk):null;
          const groups=[
            {name:"komposisi jenis kelamin",fields:["laki_laki","perempuan"]},
            {name:"struktur umur",fields:["usia_0_14","usia_15_64","usia_65_plus"]}
          ];
          groups.forEach(group=>{
            const vals=group.fields.map(f=>row[f]);
            const present=vals.filter(v=>v!==null&&v!==undefined&&v!=="").length;
            if(present===0){
              record("Demografi "+row.tahun+" · "+group.name,"Seluruh komponen belum tersedia; agregat tidak dapat diuji.","warn");
            } else if(present!==vals.length){
              record("Demografi "+row.tahun+" · "+group.name,present+" dari "+vals.length+" komponen terisi; pemeriksaan agregat tidak lengkap.","warn");
            } else if(vals.some(v=>!numeric(v))){
              record("Demografi "+row.tahun+" · "+group.name,"Terdapat komponen dengan format bukan numerik.","fail");
            } else if(total===null){
              record("Demografi "+row.tahun+" · "+group.name,"Total penduduk tidak tersedia; pembanding agregat tidak dapat diuji.","warn");
            } else {
              const sum=vals.reduce((s,v)=>s+Number(v),0);
              const delta=Math.abs(sum-total);
              if(delta>0.5) record("Demografi "+row.tahun+" · "+group.name,"Jumlah komponen "+fmt(sum)+" berbeda dari total "+fmt(total)+" (selisih "+fmt(delta)+").","warn");
              else record("Demografi "+row.tahun+" · "+group.name,"Jumlah komponen sesuai dengan total penduduk.","pass");
            }
          });
        });

        kpiNodes.coverage.textContent=reads+"/"+VIEWS.length;
        kpiNodes.checks.textContent=fmt(checks);
        kpiNodes.warnings.textContent=fmt(warnings);
        kpiNodes.failures.textContent=fmt(failures);
        if(!warnings&&!failures) addResult("Ringkasan audit","Tidak ditemukan masalah menurut aturan yang dijalankan. Hasil ini bukan sertifikasi sumber, metodologi, maupun akurasi lapangan.","pass");
        stamp.textContent="Audit terakhir: "+new Date().toLocaleString("id-ID")+". Cakupan: "+reads+" dari "+VIEWS.length+" view. Data yang kosong atau tahun yang berlubang perlu ditafsirkan bersama metadata sumber dan periode pelaporan.";
      } catch(error) {
        if(sequence!==runSequence) return;
        kpiNodes.coverage.textContent=reads+"/"+VIEWS.length;
        kpiNodes.checks.textContent=fmt(checks);
        kpiNodes.warnings.textContent=fmt(warnings);
        kpiNodes.failures.textContent=fmt(failures+1);
        addResult("Audit tidak dapat diselesaikan",error.message,"fail");
        stamp.textContent="Periksa konfigurasi Supabase, izin SELECT, dan ketersediaan view publik. Tidak ada data yang diubah.";
      } finally {
        if(sequence===runSequence){
          run.disabled=false;
          run.textContent="Jalankan ulang audit";
        }
      }
    }
    run.addEventListener("click",audit);
    audit();
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();