(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const el = (tag, cls, text) => {
    const n=document.createElement(tag);
    if(cls) n.className=cls;
    if(text!==undefined) n.textContent=text;
    return n;
  };
  function addLink(parent,label,url,note){
    const card=el("article","di-panel");
    const a=el("a","",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    a.style.cssText="font-weight:800;color:var(--green,#176b50);";
    card.append(a);
    if(note)card.append(el("p","di-muted",note));
    parent.append(card);
  }
  function boot(){
    const main=$("main"),nav=$("nav .navin");
    if(!main||!nav||$("section#pengayaan-data"))return;
    const link=el("a","","Data Pengayaan");link.href="#pengayaan-data";
    const anchor=nav.querySelector('a[href="#bencana"]')||nav.querySelector('a[href="#gis-rw"]');
    if(anchor)anchor.after(link);else nav.append(link);
    const section=el("section","");section.id="pengayaan-data";
    const head=el("div","section-head"),wrap=el("div");
    wrap.append(el("h2","","Pusat Data Pengayaan Balai Gadang"),el("div","sub","Katalog sumber resmi, cakupan data, dan antrean integrasi. Dataset tingkat Kota Padang tidak ditampilkan seolah-olah merupakan data tingkat kelurahan."));
    head.append(wrap);section.append(head);
    const intro=el("div","di-panel");
    intro.append(el("h3","","Prinsip pengayaan data"),el("p","di-muted","Setiap data harus menyimpan nama indikator, nilai atau berkas sumber, tahun/periode, cakupan geografis, instansi penerbit, URL sumber, tanggal akses, metode ekstraksi, dan status verifikasi. Data tanpa rincian Balai Gadang hanya menjadi konteks Kota Padang/Kecamatan Koto Tangah."));
    section.append(intro);
    const bpbd=el("div","di-panel");
    bpbd.append(el("h3","","Dataset Kejadian BPBD Kota Padang — 2021–2022"));
    bpbd.append(el("p","di-muted","Hasil ekstraksi langsung dari dua rekapitulasi resmi BPBD Kota Padang. Cakupan seluruh Kota Padang; bukan data khusus Kelurahan Balai Gadang. Angka bulanan dan jenis kejadian tersedia pada berkas CSV."));
    const summary=el("div","di-grid");
    [["2021","452","360 pohon tumbang"],["2022","485","400 pohon tumbang"]].forEach(([year,total,detail])=>{
      const card=el("div","di-panel");card.append(el("div","sub","TAHUN "+year),el("h2","",total+" kejadian"),el("p","di-muted",detail));summary.append(card);
    });
    bpbd.append(summary);
    const dataLink=el("a","btn secondary","Unduh CSV hasil ekstraksi 2021–2022");
    dataLink.href="https://raw.githubusercontent.com/berbagisaja45-droid/balai-gadang-dalam-angka/main/data/bpbd_kota_padang_2021_2022.csv";
    dataLink.target="_blank";dataLink.rel="noopener noreferrer";bpbd.append(dataLink);
    const refs=el("div","actions");
    [["Rekap resmi BPBD 2021","https://bpbd.padang.go.id/assets/files/ea6b70dbd1c8d5f1a9b59b2bb2ea754b.pdf"],["Rekap resmi BPBD 2022","https://bpbd.padang.go.id/assets/files/4d95f32cbb6c519da5d0c5d0be7450cf.pdf"]].forEach(([label,url])=>{
      const a=el("a","btn secondary",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";refs.append(a);
    });
    bpbd.append(refs);
    bpbd.append(el("p","di-muted","Catatan kualitas: kategori merupakan klasifikasi sebagaimana tertulis pada dokumen sumber. Perbedaan definisi antar-tahun tidak diseragamkan. Data tidak boleh dipakai sebagai hitungan kejadian Balai Gadang tanpa bukti alamat/kelurahan pada rekam kejadian individual."));
    section.append(bpbd);
    const monografi=el("div","di-panel");
    monografi.append(el("h3","","Monografi Balai Gadang — data per RW dan RT"));
    monografi.append(el("p","di-muted","Transkripsi Tabel 1.2 dan Tabel 1.3 dari dokumen BAB III penelitian yang diunggah. Data mencakup 14 RW, 58 RT, dan penduduk per RW tahun 2024. Status tetap perlu konfirmasi ke kantor kelurahan."));
    const metrics=el("div","di-grid");
    [["14","RW terdata"],["58","RT tercantum"],["18.841","Penduduk dalam Tabel 1.3"],["5.209","Kepala keluarga (narasi dokumen)"]].forEach(([v,l])=>{
      const card=el("div","di-panel");card.append(el("h2","",v),el("p","di-muted",l));metrics.append(card);
    });
    monografi.append(metrics);
    const datasets=el("div","actions");
    [
      ["Unduh penduduk per RW","data/penduduk_rw_2024.csv"],
      ["Unduh daftar 58 RT","data/daftar_rt_rw.csv"],
      ["Unduh inventaris rumah kos","data/inventaris_rumah_kos.csv"],
      ["Baca catatan metodologi","data/monografi_babai_gadang_README.md"]
    ].forEach(([label,path])=>{
      const a=el("a","btn secondary",label);a.href=path;a.target="_blank";a.rel="noopener noreferrer";datasets.append(a);
    });
    monografi.append(datasets);
    monografi.append(el("p","di-muted","Peringatan: bagian naratif halaman 49 menyebut sekitar 17.850 jiwa, sedangkan Tabel 1.3 halaman 52 berjumlah 18.841. Portal menggunakan angka tabel secara eksplisit dan mempertahankan catatan perbedaan. Tidak dibuat peta RW/RT karena tabel tidak memuat koordinat atau poligon."));
    section.append(monografi);
    const grid=el("div","di-grid");
    const groups=[
      {title:"Kebencanaan & kesiapsiagaan",items:[
        ["Arsip kejadian BPBD 2021","https://bpbd.padang.go.id/publikasidata/kategori/Bencana","BPBD Kota Padang menampilkan arsip rekap kejadian tahun 2021."],
        ["Arsip kejadian BPBD 2022","https://bpbd.padang.go.id/publikasidata/kategori/Bencana","BPBD Kota Padang menampilkan arsip rekap kejadian tahun 2022."],
        ["Jenis kejadian bencana — Satu Data","https://satudata.padang.go.id/tr/dataset/jenis-kejadian-bencana-di-kota-padang","Dataset pemerintah kota; periksa unduhan dan metadata sebelum agregasi."],
        ["Dokumentasi kejadian Balai Gadang, Maret 2025","https://padang.go.id/berita/sapu-bersih-hambatan-bpbd-kota-padang-sigap-atasi-pohon-tumbang-di-jalan-bypass","Berita resmi menyebut pohon tumbang di Jalan Raya By Pass Km 19, Kelurahan Balai Gadang. Catat sebagai satu laporan kejadian terdokumentasi, bukan statistik lengkap."]
      ]},
      {title:"Lingkungan & persampahan",items:[
        ["Katalog dataset DLH Kota Padang","https://satudata.padang.go.id/tr/dataset/?_organization_limit=0&organization=dlh","Katalog DLH memuat indikator persampahan, IKLH, kualitas air, udara, dan lahan; cakupan harus diperiksa per dataset."],
        ["Website resmi DLH Kota Padang","https://dlh.padang.go.id/","Sumber layanan lingkungan, bank sampah, pengujian laboratorium, dan informasi program."]
      ]},
      {title:"Fasilitas kesehatan, sanitasi & layanan dasar",items:[
        ["Jumlah klinik kesehatan Kota Padang 2025","https://satudata.padang.go.id/tl/dataset/?_organization_limit=0&page=24","Katalog Satu Data menampilkan dataset jumlah klinik kesehatan 2025; periksa tabel dan unit wilayah."],
        ["Jumlah puskesmas, pustu dan posyandu 2025","https://satudata.padang.go.id/tl/dataset/?_organization_limit=0&page=24","Dataset fasilitas kesehatan primer 2025; jangan dianggap jumlah Balai Gadang sebelum cakupan tabel dipastikan."],
        ["Akses sanitasi rumah tangga 2025","https://satudata.padang.go.id/sk/dataset/?page=2&res_format=PDF","Dataset jumlah KK dengan akses fasilitas sanitasi tahun 2025."],
        ["Pengawasan tempat dan fasilitas umum 2025","https://satudata.padang.go.id/sk/dataset/?page=2&res_format=PDF","Persentase pengawasan TFU menurut kecamatan dan puskesmas; indikator tingkat wilayah sesuai tabel."],
        ["Kualitas sarana air minum 2025","https://satudata.padang.go.id/sv/dataset/?_tags_limit=0&license_id=notspecified&organization=dinkes&res_format=PDF","Dataset sarana air minum yang memenuhi syarat kualitas; cakupan mengikuti tabel resmi."]
      ]},
      {title:"Risiko banjir & data kebencanaan lintas sumber",items:[
        ["Luas permukiman rawan banjir 2025","https://satudata.padang.go.id/sk/dataset/?page=2&res_format=PDF","Dataset Satu Data mencantumkan luas kawasan permukiman rawan banjir di wilayah sungai kewenangan kabupaten/kota tahun 2025."],
        ["Portal Data BNPB — kejadian Sumatera Barat","https://data.bnpb.go.id/dataset/?organization=data-integrasi-provinsi-sumbar&q=kejadian","Katalog memuat data kejadian menurut kabupaten/kota dan kecamatan; verifikasi kelurahan dan tahun pada setiap berkas."]
      ]},
      {title:"Peta dasar & tutupan lahan",items:[
        ["ESA WorldCover","https://esa-worldcover.org/en","Sumber tutupan lahan global. Versi dan tahun citra harus dicatat; hasil klasifikasi bukan survei lapangan."],
        ["BIG — Indeks Peta RBI","https://tanahair.indonesia.go.id/portal-web","Portal geospasial untuk menelusuri referensi peta dasar dan data geospasial."]
      ]}
    ];
    groups.forEach(group=>{
      const col=el("div","di-panel");col.append(el("h3","",group.title));
      group.items.forEach(item=>addLink(col,item[0],item[1],item[2]));
      grid.append(col);
    });
    section.append(grid);
    const known=el("div","di-panel");
    known.append(el("h3","","Catatan kejadian lokal yang sudah memiliki rujukan"),el("p","","17 Maret 2025 — Pemerintah Kota Padang mendokumentasikan pohon tumbang di Jalan Raya By Pass Km 19, Tanjung Aur, Kelurahan Balai Gadang. Informasi ini dapat masuk sebagai rekam kejadian dengan atribut sumber berita, tanggal publikasi, lokasi tekstual, jenis kejadian, dan status koordinat belum diverifikasi."));
    const source=el("a","","Buka berita resmi Pemerintah Kota Padang");source.href="https://padang.go.id/berita/sapu-bersih-hambatan-bpbd-kota-padang-sigap-atasi-pohon-tumbang-di-jalan-bypass";source.target="_blank";source.rel="noopener noreferrer";known.append(source);
    section.append(known);
    const backlog=el("div","di-panel");backlog.append(el("h3","","Antrean integrasi data tingkat kelurahan"),el("ul","",""));
    const ul=backlog.querySelector("ul");
    [
      "BPBD: ekstrak tabel rekap kejadian 2021–2022, identifikasi kolom lokasi dan koordinat; saring Balai Gadang/Koto Tangah hanya bila tercantum.",
      "Fasilitas: inventaris sekolah, PAUD, posyandu, puskesmas/klinik, rumah ibadah, kantor layanan, titik evakuasi; setiap titik perlu sumber dan pemeriksaan lapangan.",
      "Lingkungan: inventaris bank sampah, TPS, titik rawan sampah, sungai/drainase, ruang terbuka hijau, vegetasi dan tutupan lahan.",
      "UMKM dan wisata: tampilkan hanya profil yang telah diverifikasi serta menyetujui publikasi informasi/lokasi.",
      "Jangan mengubah indikator tingkat kota menjadi nilai kelurahan melalui pembagian proporsional atau perkiraan."
    ].forEach(t=>ul.append(el("li","",t)));
    section.append(backlog);
    const note=el("p","di-muted","Status katalog: sumber telah ditemukan, tetapi berkas mentah, metadata rinci, dan ekstraksi per Kelurahan Balai Gadang masih harus diverifikasi. Tidak ada angka agregat yang dibuat otomatis.");
    section.append(note);
    const demografi=$("section#demografi");
    if(demografi)demografi.before(section);else main.append(section);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
