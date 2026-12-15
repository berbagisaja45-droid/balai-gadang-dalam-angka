(() => {
  "use strict";
  const tracks = [
    {id:"tata-kelola",icon:"🏛️",name:"Tata Kelola & Layanan",tag:"Pemerintahan",goal:"Membuat layanan kelurahan lebih mudah ditemukan, dipahami, dan ditindaklanjuti.",items:["Katalog layanan dan persyaratan","Alur pengaduan dan tindak lanjut","Direktori kontak resmi dan jam layanan","Standar publikasi informasi dan arsip"],next:"Validasi daftar layanan, penanggung jawab, kanal resmi, dan standar waktu layanan bersama kelurahan."},
    {id:"wilayah",icon:"🗺️",name:"GIS & Informasi Kewilayahan",tag:"Ruang",goal:"Membangun gambaran spasial wilayah yang dapat dipakai untuk perencanaan dan koordinasi.",items:["Peta referensi RW/RT dan batas administrasi","Inventaris fasilitas dan infrastruktur","Peta titik rawan dan jalur evakuasi","Formulir koreksi objek peta oleh petugas"],next:"Tetapkan daftar layer, pemilik data, sumber geometri, dan prosedur verifikasi lapangan."},
    {id:"lingkungan",icon:"🌿",name:"Lingkungan, Karbon & Ketahanan",tag:"Lingkungan",goal:"Menghubungkan perlindungan lanskap, pengelolaan karbon, pengurangan risiko, dan ekonomi hijau.",items:["Tutupan lahan dan pemantauan vegetasi","Rehabilitasi, agroforestri, dan madu galo-galo","Inventarisasi aset karbon dan MRV","Pencegahan karhutla dan verifikasi hotspot"],next:"Sinkronkan layer GIS dengan modul Balai Gadang Carbon dan tetapkan protokol bukti lapangan."},
    {id:"ekonomi",icon:"🛍️",name:"Ekonomi Lokal & UMKM",tag:"Ekonomi",goal:"Memperkuat keterlihatan pelaku usaha dan menghubungkan produk lokal dengan pasar.",items:["Direktori UMKM dengan persetujuan pemilik","Katalog produk dan kanal pemesanan","Pemetaan sentra usaha dan kebutuhan pelatihan","Kemitraan kampus, komunitas, dan pelaku usaha"],next:"Susun formulir profil usaha, persetujuan publikasi, kategori produk, dan mekanisme pembaruan."},
    {id:"wisata",icon:"🧭",name:"Wisata, Budaya & Identitas",tag:"Sosial-budaya",goal:"Mengembangkan informasi kunjungan yang menghormati adat, lingkungan, dan keselamatan.",items:["Direktori destinasi dan pengelola","Rute kunjungan dan informasi akses","Kalender budaya dan agenda komunitas","Panduan keselamatan dan etika pengunjung"],next:"Konfirmasi pengelola, status akses, titik lokasi, foto berizin, dan informasi keselamatan setiap destinasi."},
    {id:"kesiapsiagaan",icon:"🚨",name:"Kesiapsiagaan & Kebencanaan",tag:"Ketahanan",goal:"Mendukung kesiapsiagaan warga melalui informasi risiko, kontak, dan prosedur yang jelas.",items:["Daftar kontak darurat terverifikasi","Peta titik kumpul dan jalur evakuasi","Pelaporan kejadian dan verifikasi lapangan","Edukasi kesiapsiagaan berbasis komunitas"],next:"Validasi kontak dan lokasi bersama instansi berwenang sebelum ditampilkan sebagai informasi operasional."},
    {id:"pengetahuan",icon:"🎓",name:"Pendidikan & Kolaborasi",tag:"Kolaborasi",goal:"Menjadikan kampus, sekolah, komunitas, dan peneliti mitra pembelajaran serta inovasi wilayah.",items:["Bank kegiatan pengabdian dan riset","Peluang magang dan relawan","Dokumentasi praktik baik masyarakat","Repositori peta, panduan, dan materi edukasi"],next:"Petakan calon mitra, mekanisme izin, serta tata kelola dokumentasi dan hak penggunaan materi."}
  ];
  const phases = [
    {period:"2026–2028",title:"Fondasi & integrasi",desc:"Validasi data dasar, tata kelola konten, layanan digital, inventaris GIS, dan prosedur operasional."},
    {period:"2029–2032",title:"Perluasan & kolaborasi",desc:"Perluasan layanan, integrasi program lintas sektor, kemitraan, dan pemantauan hasil."},
    {period:"2033–2036",title:"Konsolidasi & ketahanan",desc:"Evaluasi dampak, pemeliharaan aset digital, pembiayaan berkelanjutan, dan replikasi praktik baik."}
  ];
  const css = document.createElement("style");
  css.textContent = `
    .bg2036{margin:18px 0 28px;min-width:0}
    .bg2036-hero{padding:22px;border-radius:16px;background:linear-gradient(120deg,#103e32,#287454);color:#fff}
    .bg2036-hero h2{font:800 clamp(22px,3vw,30px) Manrope;margin:0 0 8px;color:#fff}
    .bg2036-hero p{max-width:820px;color:#e0eee5;font-size:13px;line-height:1.8;margin:0}
    .bg2036-meta{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
    .bg2036-chip{font-size:10px;padding:6px 9px;border:1px solid #ffffff55;border-radius:30px;color:#f0f7f2}
    .bg2036-head{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap;margin:22px 0 12px}
    .bg2036-head h3{font:800 17px Manrope;margin:0}
    .bg2036-head p{font-size:11px;color:var(--muted);margin:5px 0 0}
    .bg2036-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
    .bg2036-tools input,.bg2036-tools select{border:1px solid var(--line);border-radius:9px;padding:10px 12px;background:#fff;color:var(--ink);font:12px "DM Sans",sans-serif}
    .bg2036-tools input{flex:1;min-width:190px}
    .bg2036-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .bg2036-track{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;min-width:0}
    .bg2036-track-top{display:flex;gap:10px;align-items:flex-start}
    .bg2036-icon{width:38px;height:38px;flex:0 0 38px;display:grid;place-items:center;border-radius:11px;background:var(--green2);font-size:19px}
    .bg2036-track h4{font:800 14px Manrope;margin:1px 0 5px}
    .bg2036-tag{font-size:10px;color:var(--green);font-weight:700}
    .bg2036-track p{font-size:11px;line-height:1.65;color:var(--muted)}
    .bg2036-track ul{padding-left:18px;margin:10px 0;color:#40594e;font-size:11px;line-height:1.8}
    .bg2036-next{background:#f7faf7;border-radius:9px;padding:10px;font-size:11px;line-height:1.6;color:#52675e}
    .bg2036-status{display:inline-block;border-radius:20px;padding:4px 8px;background:#fff3dc;color:#805d1c;font-size:10px;font-weight:700;margin-top:10px}
    .bg2036-roadmap{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .bg2036-phase{border:1px solid var(--line);border-radius:12px;padding:14px;background:#fff}
    .bg2036-phase b{font:800 13px Manrope;color:var(--green)}
    .bg2036-phase h4{font:800 13px Manrope;margin:7px 0}
    .bg2036-phase p{font-size:11px;color:var(--muted);line-height:1.65;margin:0}
    .bg2036-principles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
    .bg2036-principle{background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px;font-size:11px;line-height:1.6}
    .bg2036-principle b{display:block;font:700 12px Manrope;margin-bottom:4px}
    .bg2036-empty{grid-column:1/-1;padding:22px;border:1px dashed #cbd9d0;border-radius:12px;text-align:center;color:var(--muted);font-size:12px}
    @media(max-width:760px){.bg2036-grid{grid-template-columns:1fr}.bg2036-roadmap{grid-template-columns:1fr 1fr}.bg2036-principles{grid-template-columns:1fr 1fr}}
    @media(max-width:480px){.bg2036-roadmap,.bg2036-principles{grid-template-columns:1fr}}
  `;
  document.head.append(css);
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function init(){
    const main=document.querySelector("main"),nav=document.querySelector("nav .navin");
    if(!main||!nav||document.getElementById("pembangunan-2036"))return;
    const navLink=el("a","", "Pembangunan 2036");navLink.href="#pembangunan-2036";
    const mapLink=nav.querySelector('a[href="#peta"]');if(mapLink)nav.insertBefore(navLink,mapLink);else nav.append(navLink);
    const section=el("section","bg2036");section.id="pembangunan-2036";
    const hero=el("div","bg2036-hero");
    hero.append(el("h2","","Balai Gadang 2036"),el("p","","Pusat rancangan program lintas sektor untuk membangun Balai Gadang yang hijau, tangguh bencana, inklusif, berbudaya, dan memiliki ekonomi lokal yang kuat. Halaman ini adalah kerangka perencanaan; bukan laporan capaian atau penetapan program resmi."));
    const chips=el("div","bg2036-meta");["Smart Green Village","Disaster Resilience","Sustainable Local Economy","Landscape & Carbon"].forEach(x=>chips.append(el("span","bg2036-chip",x)));hero.append(chips);section.append(hero);
    const head=el("div","bg2036-head"),heading=el("div");
    heading.append(el("h3","","Portofolio Program Strategis"),el("p","","Pilih bidang atau cari kata kunci untuk menelusuri rancangan program."));head.append(heading);section.append(head);
    const tools=el("div","bg2036-tools"),search=el("input");search.type="search";search.placeholder="Cari program, kegiatan, atau keluaran…";search.setAttribute("aria-label","Cari portofolio program");
    const filter=el("select");filter.setAttribute("aria-label","Filter bidang");[["all","Semua bidang"],...([...new Set(tracks.map(x=>x.tag))].map(x=>[x,x]))].forEach(([v,t])=>{const o=el("option","",t);o.value=v;filter.append(o);});tools.append(search,filter);section.append(tools);
    const grid=el("div","bg2036-grid");grid.setAttribute("aria-live","polite");section.append(grid);
    function render(){
      grid.replaceChildren();const q=search.value.trim().toLocaleLowerCase("id-ID");
      const rows=tracks.filter(t=>(filter.value==="all"||t.tag===filter.value)&&[t.name,t.goal,t.tag,...t.items,t.next].join(" ").toLocaleLowerCase("id-ID").includes(q));
      if(!rows.length){grid.append(el("div","bg2036-empty","Tidak ada bidang yang cocok dengan pencarian."));return;}
      rows.forEach(t=>{
        const card=el("article","bg2036-track"),top=el("div","bg2036-track-top");
        top.append(el("span","bg2036-icon",t.icon));
        const title=el("div");title.append(el("h4","",t.name),el("span","bg2036-tag",t.tag));top.append(title);card.append(top,el("p","",t.goal));
        const list=el("ul");t.items.forEach(item=>list.append(el("li","",item)));card.append(list);
        const next=el("div","bg2036-next");next.append(el("b","","Langkah pengembangan berikutnya: "),document.createTextNode(t.next));card.append(next,el("span","bg2036-status","RANCANGAN · BELUM DIVERIFIKASI"));grid.append(card);
      });
    }
    search.addEventListener("input",render);filter.addEventListener("change",render);render();
    const roadmapHead=el("div","bg2036-head"),rh=el("div");rh.append(el("h3","","Peta Jalan 2026–2036"),el("p","","Tahapan indikatif yang perlu diselaraskan dengan dokumen perencanaan dan keputusan pemerintah setempat."));roadmapHead.append(rh);section.append(roadmapHead);
    const roadmap=el("div","bg2036-roadmap");phases.forEach(p=>{const c=el("article","bg2036-phase");c.append(el("b","",p.period),el("h4","",p.title),el("p","",p.desc));roadmap.append(c);});section.append(roadmap);
    const principlesHead=el("div","bg2036-head"),ph=el("div");ph.append(el("h3","","Prinsip Pelaksanaan"),el("p","","Pagar mutu agar portal tetap dapat dipercaya dan bermanfaat."));principlesHead.append(ph);section.append(principlesHead);
    const principles=el("div","bg2036-principles");
    [["Berbasis bukti","Setiap proyek memiliki sumber, lokasi, penanggung jawab, dan bukti kegiatan."],["Partisipatif","Libatkan RT/RW, tokoh adat, kelompok warga, UMKM, dan komunitas."],["Aman & inklusif","Lindungi data pribadi, aksesibilitas, keselamatan, dan kelompok rentan."],["Terukur","Tetapkan keluaran, jadwal, risiko, kebutuhan biaya, dan evaluasi berkala."]].forEach(([a,b])=>{const c=el("div","bg2036-principle");c.append(el("b","",a),document.createTextNode(b));principles.append(c);});section.append(principles);
    const note=el("div","note");note.style.marginTop="14px";note.textContent="Catatan tata kelola: seluruh bidang dan tahapan di halaman ini merupakan rancangan kerja untuk dibahas. Jangan menandai program sebagai berjalan, selesai, atau didanai sebelum ada dokumen keputusan, penanggung jawab, jadwal, dan bukti pelaksanaan yang dapat diperiksa.";section.append(note);
    const peta=document.getElementById("peta");if(peta)main.insertBefore(section,peta);else main.append(section);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
