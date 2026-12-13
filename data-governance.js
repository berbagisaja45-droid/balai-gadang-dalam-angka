(() => {
  "use strict";

  const REGISTRY = [
    {id:"dlh-rw",name:"DLH Padang · Statistik RW",domain:"lomba.dlh.padang.go.id",url:"https://lomba.dlh.padang.go.id/index.php/Statistik/getRW/1371111001",topic:"Lingkungan & kewilayahan",scope:"Balai Gadang · kode 1371111001",purpose:"Kandidat statistik RW dan capaian program lingkungan.",status:"candidate",caveat:"Struktur respons, definisi indikator, periode, dan otoritas penerbit harus diverifikasi sebelum dipakai."},
    {id:"dasawisma",name:"Dasawisma TP-PKK Kota Padang",domain:"dasawisma.padang.go.id",url:"https://dasawisma.padang.go.id/",topic:"Keluarga & kesejahteraan",scope:"Kota Padang; cakupan kelurahan perlu diperiksa",purpose:"Kandidat agregat keluarga, demografi, kesehatan, dan sanitasi.",status:"candidate",caveat:"Gunakan hanya agregat; jangan mengumpulkan atau menampilkan identitas pribadi rumah tangga."},
    {id:"satudata",name:"Satu Data Kota Padang",domain:"satudata.padang.go.id",url:"https://satudata.padang.go.id/",topic:"Statistik sektoral",scope:"Kota Padang; Balai Gadang jika tersedia",purpose:"Katalog dataset sektoral dan metadata pembangunan.",status:"candidate",caveat:"Validasi produsen data, metadata, satuan, periode, lisensi, dan tingkat wilayah."}
  ];

  const REQUIRED = [
    ["source_name","Nama instansi/penerbit"],
    ["dataset_title","Judul dataset atau tabel"],
    ["source_url","URL dokumen/dataset yang spesifik"],
    ["reference_period","Periode referensi data"],
    ["geographic_scope","Cakupan geografis dan kode wilayah"],
    ["unit_of_observation","Unit observasi"],
    ["indicator_definition","Definisi operasional indikator"],
    ["unit","Satuan ukur"],
    ["collection_method","Metode pengumpulan/perhitungan"],
    ["publication_date","Tanggal publikasi"],
    ["retrieved_at","Tanggal pengambilan"],
    ["license","Lisensi atau ketentuan penggunaan"],
    ["verification_status","Status verifikasi dan pemeriksa"]
  ];

  const css=document.createElement("style");
  css.textContent=\`
    .bg-governance{margin:16px 0 26px;padding:18px;border:1px solid var(--line);border-radius:16px;background:#fff}
    .bg-gov-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
    .bg-gov-title{font:800 18px Manrope,sans-serif;margin:0}
    .bg-gov-desc{font-size:12px;line-height:1.65;color:var(--muted);max-width:760px;margin:7px 0}
    .bg-gov-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:14px 0}
    .bg-gov-stat{border:1px solid var(--line);background:#f8faf8;border-radius:11px;padding:11px}
    .bg-gov-stat b{display:block;font:800 21px Manrope,sans-serif;margin-top:3px}
    .bg-gov-stat span{font-size:10px;color:var(--muted)}
    .bg-gov-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
    .bg-gov-search{flex:1;min-width:190px;padding:10px 12px;border:1px solid var(--line);border-radius:9px;font:inherit}
    .bg-gov-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .bg-gov-source{border:1px solid var(--line);border-radius:12px;padding:13px;min-width:0}
    .bg-gov-source h4{font:700 13px Manrope,sans-serif;margin:0 0 5px}
    .bg-gov-source p{font-size:11px;line-height:1.55;color:var(--muted);margin:6px 0}
    .bg-gov-meta{font-size:10px;color:var(--muted);overflow-wrap:anywhere}
    .bg-gov-status{display:inline-block;font-size:10px;font-weight:700;border-radius:20px;padding:4px 8px;background:#fff3dc;color:#865f17;margin:4px 0}
    .bg-gov-source a{font-size:11px;font-weight:700;color:var(--accent,#246b4b);overflow-wrap:anywhere}
    .bg-gov-schema{margin-top:17px;border-top:1px solid var(--line);padding-top:13px}
    .bg-gov-schema h4{font:700 13px Manrope,sans-serif;margin:0 0 8px}
    .bg-gov-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
    .bg-gov-field{border:1px solid var(--line);border-radius:8px;padding:8px;font-size:10px;line-height:1.45}
    .bg-gov-field code{display:block;font-size:10px;color:#246b4b;overflow-wrap:anywhere}
    .bg-gov-note{font-size:10px;line-height:1.6;color:var(--muted);margin:12px 0 0}
    @media(max-width:700px){.bg-gov-list{grid-template-columns:1fr}.bg-gov-fields{grid-template-columns:repeat(2,minmax(0,1fr))}.bg-gov-stats{grid-template-columns:1fr 1fr}}
  \`;
  document.head.append(css);

  const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  function init(){
    const anchor=document.getElementById("bg-quality-engine")||document.getElementById("bg-data-intelligence")||document.getElementById("dashboard-statistik");
    if(!anchor||document.getElementById("bg-data-governance"))return;
    const panel=el("section","bg-governance");
    panel.id="bg-data-governance";
    panel.setAttribute("aria-labelledby","bg-gov-heading");
    const head=el("div","bg-gov-head");
    const intro=el("div");
    const title=el("h3","bg-gov-title","Data Provenance & Evidence Registry");
    title.id="bg-gov-heading";
    intro.append(title,el("p","bg-gov-desc","Pusat kendali asal-usul data. Setiap indikator yang akan dipublikasikan harus dapat ditelusuri ke penerbit, dataset, periode, definisi, satuan, metode, lisensi, dan bukti verifikasi."));
    head.append(intro);
    panel.append(head);

    const stats=el("div","bg-gov-stats");
    [["sources","Sumber terdaftar"],["candidate","Menunggu verifikasi"],["fields", "Elemen metadata wajib"]].forEach(([key,label])=>{
      const card=el("div","bg-gov-stat");card.append(el("span","",label));
      const value=el("b","",String(key==="sources"?REGISTRY.length:key==="candidate"?REGISTRY.filter(s=>s.status==="candidate").length:REQUIRED.length));
      card.append(value);stats.append(card);
    });
    panel.append(stats);

    const tools=el("div","bg-gov-tools");
    const search=el("input","bg-gov-search");
    search.type="search";search.placeholder="Cari sumber, topik, cakupan…";search.setAttribute("aria-label","Cari sumber data");
    tools.append(search);
    const list=el("div","bg-gov-list");
    list.setAttribute("aria-live","polite");
    function render(){
      list.replaceChildren();
      const q=search.value.trim().toLocaleLowerCase("id");
      const matches=REGISTRY.filter(s=>[s.name,s.domain,s.topic,s.scope,s.purpose].join(" ").toLocaleLowerCase("id").includes(q));
      if(!matches.length){list.append(el("p","bg-gov-note","Tidak ada sumber yang cocok."));return;}
      matches.forEach(s=>{
        const card=el("article","bg-gov-source");
        card.append(el("h4","",s.name),el("span","bg-gov-status","KANDIDAT · BELUM TERVERIFIKASI"));
        card.append(el("p","",s.purpose),el("div","bg-gov-meta","Topik: "+s.topic+" · Cakupan: "+s.scope),el("p","",s.caveat));
        const a=el("a","",s.url);a.href=s.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Buka sumber resmi ↗";
        card.append(a);list.append(card);
      });
    }
    search.addEventListener("input",render);
    panel.append(tools,list);

    const schema=el("div","bg-gov-schema");
    schema.append(el("h4","","Standar metadata minimum sebelum publikasi"));
    const fields=el("div","bg-gov-fields");
    REQUIRED.forEach(([key,label])=>{
      const item=el("div","bg-gov-field");
      item.append(el("code","",key),el("span","",label));
      fields.append(item);
    });
    schema.append(fields);
    schema.append(el("p","bg-gov-note","Status kandidat hanya berarti sumber telah dicatat sebagai titik penelusuran. Ini bukan konfirmasi bahwa endpoint aktif, datanya telah diunduh, atau isinya telah divalidasi. Jangan memasukkan data pribadi warga ke dalam registry publik. Registry ini bersifat katalog statis dan belum menyimpan bukti atau metadata ke database."));
    panel.append(schema);
    anchor.insertAdjacentElement("afterend",panel);
    render();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();