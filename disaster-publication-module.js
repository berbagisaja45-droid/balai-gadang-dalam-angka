/* GIS RW/RT intake, Disaster Intelligence, and publication consent workflow.
   Browser-only drafts: no personal data is uploaded or persisted by this module. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const node = (tag, cls, value) => { const n=document.createElement(tag); if(cls)n.className=cls; if(value!==undefined)n.textContent=value; return n; };
  const style=node("style");
  style.textContent=`
    .di-panel{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;margin:14px 0}
    .di-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
    .di-field{display:flex;flex-direction:column;gap:5px;font-size:11px;font-weight:700;color:var(--muted)}
    .di-field input,.di-field select,.di-field textarea{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:9px;padding:10px;background:#fff;color:var(--ink);font:12px "DM Sans",sans-serif}
    .di-field textarea{min-height:90px}.di-wide{grid-column:1/-1}
    .di-muted{font-size:11px;line-height:1.7;color:var(--muted)}
    .di-checks{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px;margin:12px 0}
    .di-check{border:1px solid var(--line);border-radius:9px;padding:10px;font-size:12px;display:flex;gap:8px;align-items:flex-start}
    .di-status{padding:10px 12px;border-radius:9px;background:#f1f6f2;color:#315b43;font-size:11px;line-height:1.6;margin:10px 0}
    .di-file{display:block;border:1px dashed #8ca99a;padding:14px;border-radius:10px;margin:10px 0}
    @media(max-width:560px){.di-wide{grid-column:auto}}
  `;
  document.head.append(style);

  function addDisasterSection(){
    const nav=document.querySelector("nav .navin"),main=document.querySelector("main");
    if(!nav||!main||$("disaster-intelligence"))return;
    const link=node("a","","Disaster Intelligence");link.href="#disaster-intelligence";const anchor=nav.querySelector('a[href="#gis-rw"]');if(anchor)anchor.after(link);else nav.append(link);
    const section=node("section","");section.id="disaster-intelligence";
    const head=node("div","section-head"),h=node("div");h.append(node("h2","","Disaster Intelligence Balai Gadang"),node("div","sub","Pencatatan kejadian, verifikasi lapangan, dan kesiapsiagaan berbasis bukti."));head.append(h);section.append(head);
    const risk=node("div","di-panel");risk.append(node("h3","","Peta risiko dan sumber resmi"),node("p","di-muted","Belum ada poligon risiko tingkat RW yang terverifikasi. Risiko skala kelurahan/kota tidak boleh diturunkan menjadi zona RW tanpa data spasial dan validasi BPBD."));
    const links=node("div","actions");
    [["BPBD Kota Padang","https://bpbd.padang.go.id/"],["InaRISK BNPB","https://inarisk.bnpb.go.id/"],["BMKG","https://www.bmkg.go.id/"]].forEach(([t,u])=>{const a=node("a","btn secondary",t);a.href=u;a.target="_blank";a.rel="noopener noreferrer";links.append(a);});
    risk.append(links);section.append(risk);
    const report=node("form","di-panel");report.append(node("h3","","Laporan kejadian / temuan lapangan"));
    const grid=node("div","di-grid");
    function field(label,name,type="text",required=false,wide=false){const l=node("label","di-field"+(wide?" di-wide":""),label),i=node(type==="textarea"?"textarea":"input");i.name=name;if(type!=="textarea")i.type=type;i.required=required;l.append(i);grid.append(l);return i;}
    const category=node("label","di-field","Jenis kejadian"),select=node("select");select.name="category";["Banjir/genangan","Longsor/gerakan tanah","Kebakaran/karhutla","Pohon tumbang/cuaca ekstrem","Kerusakan infrastruktur","Pencemaran/sampah","Kejadian lain"].forEach(x=>{const o=node("option","",x);select.append(o);});category.append(select);grid.append(category);
    field("Tanggal dan waktu kejadian","occurred_at","datetime-local",true);
    field("Lokasi umum (RW/RT, jalan, atau landmark)","location","text",true);
    field("Koordinat (opsional; hanya jika diketahui dan aman dipublikasikan)","coordinates");
    field("Ringkasan dan dampak","description","textarea",true,true);
    field("Sumber informasi / nomor laporan resmi (jika ada)","source_ref","text",false,true);
    report.append(grid);
    const caution=node("p","di-muted","Jangan masukkan NIK, nomor telepon korban, identitas anak, atau data sensitif. Formulir ini hanya membuat berkas draf di perangkat; bukan kanal darurat dan tidak mengirim laporan ke BPBD.");
    report.append(caution);
    const actions=node("div","actions"),save=node("button","btn","Unduh draf laporan JSON");save.type="button";actions.append(save);report.append(actions);
    const status=node("p","di-status","Status awal: DRAF — menunggu pemeriksaan petugas. Laporan tidak otomatis menjadi kejadian terverifikasi.");status.setAttribute("role","status");report.append(status);
    save.addEventListener("click",()=>{if(!report.reportValidity())return;const obj={schema:"balai-gadang-incident-draft-v1",created_at:new Date().toISOString(),status:"draft_pending_field_verification",fields:Object.fromEntries(new FormData(report).entries()),verification:{verified:false,verified_by:null,verified_at:null,evidence:[]}};download(obj,"laporan-kejadian-draft.json");status.textContent="Draf JSON diunduh. Petugas berwenang harus memeriksa lokasi, bukti, duplikasi, dan status sebelum publikasi.";});
    section.append(report);
    const readiness=node("div","di-panel");readiness.append(node("h3","","Daftar periksa kesiapsiagaan warga"));
    const checks=["Nomor darurat 112 diketahui anggota keluarga","Titik kumpul keluarga ditentukan","Jalur evakuasi dan alternatif dikenali","Dokumen penting tersimpan aman","Obat dan kebutuhan khusus tersedia","Kontak keluarga di luar wilayah disepakati","Informasi peringatan resmi dipantau"];
    const checkgrid=node("div","di-checks");checks.forEach(x=>{const l=node("label","di-check"),i=node("input");i.type="checkbox";l.append(i,document.createTextNode(x));checkgrid.append(l);});readiness.append(checkgrid,node("p","di-muted","Checklist bersifat edukasi umum. Rute, titik kumpul, dan prosedur lokal harus mengikuti arahan resmi BPBD dan aparat setempat."));section.append(readiness);
    const gis=$("gis-rw");if(gis)gis.after(section);else main.append(section);
  }

  function addGeoJsonIntake(){
    const section=$("gis-rw");if(!section||$("rw-geojson-intake"))return;
    const panel=node("div","di-panel");panel.id="rw-geojson-intake";panel.append(node("h3","","Impor GeoJSON batas RW/RT terverifikasi"));
    panel.append(node("p","di-muted","Unggah GeoJSON dari kelurahan, kecamatan, Pemko, atau instansi berwenang. Pemeriksaan format dan atribut dilakukan di browser. Impor ini tidak mengesahkan batas secara hukum; metadata sumber dan persetujuan instansi tetap wajib."));
    const label=node("label","di-field di-file","Pilih berkas GeoJSON / JSON"),input=node("input");input.type="file";input.accept=".geojson,.json,application/geo+json,application/json";label.append(input);panel.append(label);
    const meta=node("div","di-grid");
    const src=node("label","di-field","Instansi / penerbit sumber"),srcInput=node("input");srcInput.placeholder="Contoh: Pemerintah Kelurahan Balai Gadang";srcInput.required=true;src.append(srcInput);
    const date=node("label","di-field","Tanggal / edisi data"),dateInput=node("input");dateInput.type="date";dateInput.required=true;date.append(dateInput);
    const method=node("label","di-field","Status dokumen"),methodSelect=node("select");["Diterbitkan / disahkan instansi","Data kerja / perlu konfirmasi","Survei partisipatif / belum disahkan"].forEach((v,i)=>{const o=node("option","",v);o.value=["official","working","community_unverified"][i];methodSelect.append(o);});method.append(methodSelect);
    meta.append(src,date,method);panel.append(meta);
    const result=node("p","di-status","Belum ada berkas dimuat.");result.setAttribute("role","status");panel.append(result);
    let overlay=null,objectUrl=null;
    input.addEventListener("change",async()=>{if(overlay&&window.__BG_RW_MAP){window.__BG_RW_MAP.removeLayer(overlay);overlay=null;}const file=input.files?.[0];if(!file)return;
      try{if(file.size>15*1024*1024)throw new Error("Ukuran berkas melebihi 15 MB.");const data=JSON.parse(await file.text());if(data.type!=="FeatureCollection"||!Array.isArray(data.features)||!data.features.length)throw new Error("Berkas harus berupa GeoJSON FeatureCollection yang berisi fitur.");
        const allowed=new Set(["Polygon","MultiPolygon"]);const bad=data.features.filter(f=>!f.geometry||!allowed.has(f.geometry.type));if(bad.length)throw new Error("Semua fitur harus berupa Polygon atau MultiPolygon.");
        const props=data.features.map(f=>f.properties||{});const keys=[...new Set(props.flatMap(p=>Object.keys(p)))];const idKeys=["rw","no_rw","nomor_rw","nama_rw","rt","no_rt","nomor_rt","nama_rt","wilayah"];
        if(!keys.some(k=>idKeys.includes(k.toLowerCase())))throw new Error("Atribut RW/RT tidak terdeteksi. Periksa nama kolom atribut.");
        const featureCount=data.features.length;result.textContent="GeoJSON valid secara struktur: "+featureCount+" poligon. Atribut: "+keys.slice(0,12).join(", ")+". Sumber/edisi wajib diisi; verifikasi administrasi belum dilakukan.";
        const map=document.getElementById("bg-gis-map");if(window.L&&map){if(!window.__BG_RW_MAP){const maps=Object.values(window).filter(v=>v&&typeof v.addLayer==="function"&&typeof v.fitBounds==="function");window.__BG_RW_MAP=maps.find(m=>m.getContainer?.()===map)||null;}
          const m=window.__BG_RW_MAP;if(m){overlay=L.geoJSON(data,{style:{color:"#176b50",weight:2,fillColor:"#78b99a",fillOpacity:.22},onEachFeature:(f,l)=>{const p=f.properties||{};const title=p.nama_rw||p.rw||p.no_rw||p.nama_rt||p.rt||"Wilayah";l.bindPopup(String(title));}}).addTo(m);m.fitBounds(overlay.getBounds(),{padding:[15,15]});}}
        panel.dataset.geojsonValid="true";panel.dataset.featureCount=String(featureCount);
        const exportBtn=node("button","btn secondary","Unduh manifest verifikasi");exportBtn.type="button";if(!panel.querySelector("[data-manifest]")){exportBtn.dataset.manifest="true";exportBtn.addEventListener("click",()=>download({schema:"bg-rw-geojson-manifest-v1",file_name:file.name,feature_count:featureCount,source:srcInput.value,edition_date:dateInput.value,source_status:methodSelect.value,validation:"structural_only",legal_boundary_verified:false,review_required:true}, "manifest-geojson-rw.json"));panel.append(exportBtn);}
      }catch(e){panel.dataset.geojsonValid="false";result.textContent="Berkas ditolak: "+e.message;}
    });
    panel.append(node("p","di-muted","Catatan: untuk saat ini GeoJSON tampil hanya pada sesi browser ini. Agar menjadi layer permanen, berkas harus diperiksa, disetujui, diberi versi, lalu dimasukkan ke repositori/data resmi."));
    section.append(panel);
  }

  function addPublicationWorkflow(){
    const nav=document.querySelector("nav .navin"),main=document.querySelector("main");if(!nav||!main||$("publikasi-komunitas"))return;
    const link=node("a","","Usulan Publikasi");link.href="#publikasi-komunitas";const before=nav.querySelector('a[href="#wisata"]');if(before)before.after(link);else nav.append(link);
    const section=node("section","");section.id="publikasi-komunitas";
    const head=node("div","section-head"),wrap=node("div");wrap.append(node("h2","","Pendaftaran Profil UMKM & Pengelola Wisata"),node("div","sub","Alur usulan profil, persetujuan pemilik, pemeriksaan admin, dan publikasi."));head.append(wrap);section.append(head);
    const panel=node("form","di-panel");panel.append(node("h3","","Formulir usulan profil publik"));
    const grid=node("div","di-grid");
    function add(label,name,type="text",required=false,wide=false){const l=node("label","di-field"+(wide?" di-wide":""),label),i=node("input");i.name=name;i.type=type;i.required=required;l.append(i);grid.append(l);return i;}
    const type=node("label","di-field","Jenis profil"),select=node("select");select.name="profile_type";[["umkm","UMKM / usaha warga"],["tourism","Destinasi / pengelola wisata"]].forEach(([v,t])=>{const o=node("option","",t);o.value=v;select.append(o);});type.append(select);grid.append(type);
    add("Nama usaha / destinasi","public_name","text",true);add("Nama pemilik / pengelola (kontak internal)","contact_person","text",true);add("Nomor WhatsApp (kontak internal)","private_contact","tel",true);add("Alamat / lokasi umum yang boleh dipublikasikan","public_location","text",true);
    add("Produk unggulan / daya tarik","offer","text",true);add("Deskripsi publik","public_description","text",true);add("URL foto (opsional; wajib memiliki izin)","photo_url","url");
    const consent=node("label","di-check di-wide"),checkbox=node("input");checkbox.type="checkbox";checkbox.required=true;consent.append(checkbox,document.createTextNode("Saya pemilik/pengelola atau mendapat kuasa, menyetujui publikasi nama usaha/destinasi, deskripsi, lokasi umum, dan materi foto yang hak penggunaannya saya miliki. Saya memahami nomor kontak pada formulir ini bersifat internal dan tidak boleh tampil publik tanpa persetujuan terpisah."));grid.append(consent);
    panel.append(grid,node("p","di-muted","Form ini hanya menghasilkan draf JSON di perangkat. Data kontak tidak dikirim ke server. Admin harus memeriksa identitas/otorisasi, kebenaran informasi, izin foto, keamanan lokasi, dan persetujuan sebelum menginput ke Supabase."));
    const actions=node("div","actions"),btn=node("button","btn","Unduh usulan untuk ditinjau admin");btn.type="button";actions.append(btn);panel.append(actions);
    const status=node("p","di-status","Status: DRAFT — belum dikirim, belum diverifikasi, dan belum dipublikasikan.");panel.append(status);
    btn.addEventListener("click",()=>{if(!panel.reportValidity())return;const f=Object.fromEntries(new FormData(panel).entries());f.owner_publication_consent=checkbox.checked;const record={schema:"bg-community-publication-proposal-v1",submitted_at:null,status:"draft_pending_admin_review",public_fields:{type:f.profile_type,name:f.public_name,location:f.public_location,offer:f.offer,description:f.public_description,photo_url:f.photo_url||null},private_review_fields:{contact_person:f.contact_person,private_contact:f.private_contact},consent:{owner_or_authorized_representative:true,public_profile:true,photo_rights_confirmed:Boolean(f.photo_url),timestamp_local:new Date().toISOString()},moderation:{identity_checked:false,content_checked:false,photo_rights_checked:false,location_checked:false,approved_by:null,approved_at:null}};download(record,"usulan-publikasi-komunitas.json");status.textContent="Berkas usulan diunduh. Admin harus melakukan pemeriksaan dan persetujuan secara terpisah; berkas ini belum masuk database.";});
    section.append(panel);const demografi=$("demografi");if(demografi)demografi.before(section);else main.append(section);
  }
  function download(obj,name){const blob=new Blob([JSON.stringify(obj,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function boot(){addDisasterSection();addGeoJsonIntake();addPublicationWorkflow();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
  document.addEventListener("portal:pagechange",()=>{if(location.hash==="#gis-rw")addGeoJsonIntake();});
})();