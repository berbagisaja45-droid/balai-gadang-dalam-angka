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
    const analysis=el("div","di-panel");
    analysis.append(el("h3","","Analisis demografi antar-RW — 2024"));
    analysis.append(el("p","di-muted","Indikator turunan dihitung dari Tabel 1.3. Pangsa menggunakan total 18.841 jiwa; rasio jenis kelamin adalah jumlah laki-laki per 100 perempuan. Ini analisis komposisi, bukan kepadatan karena luas tiap RW belum tersedia."));
    const stats=el("div","di-grid");
    [["52,48%","Proporsi perempuan"],["47,52%","Proporsi laki-laki"],["14,91%","Pangsa penduduk RW IX"],["37,53%","Gabungan pangsa RW IX, VIII, VII"]].forEach(([v,l])=>{
      const card=el("div","di-panel");card.append(el("h2","",v),el("p","di-muted",l));stats.append(card);
    });
    analysis.append(stats);
    const table=el("table","");
    table.style.cssText="width:100%;border-collapse:collapse;font-size:12px;margin-top:12px;";
    const thead=el("thead",""),hr=el("tr","");
    ["Peringkat","RW","Penduduk","Pangsa","Laki-laki/100 perempuan"].forEach(label=>{
      const th=el("th","",label);th.style.cssText="text-align:left;padding:8px;border-bottom:1px solid var(--line);";hr.append(th);
    });
    thead.append(hr);table.append(thead);
    const tbody=el("tbody","");
    const ranking=[["IX",2810,"14,91%","94,06"],["VIII",2382,"12,64%","110,42"],["VII",1880,"9,98%","98,31"],["VI",1795,"9,53%","99,00"],["XI",1309,"6,95%","77,37"],["XII",1309,"6,95%","95,96"],["II",1191,"6,32%","84,94"],["X",1184,"6,28%","90,05"],["IV",1093,"5,80%","97,65"],["I",999,"5,30%","49,33"],["XIV",790,"4,19%","90,82"],["III",776,"4,12%","76,36"],["V",726,"3,85%","80,15"],["XIII",597,"3,17%","95,74"]];
    ranking.forEach((row,i)=>{
      const tr=el("tr","");[String(i+1),row[0],row[1].toLocaleString("id-ID"),row[2],row[3]].forEach(value=>{
        const td=el("td","",value);td.style.cssText="padding:8px;border-bottom:1px solid var(--line);";tr.append(td);
      });tbody.append(tr);
    });
    table.append(tbody);analysis.append(table);
    const download=el("a","btn secondary","Unduh indikator demografi turunan per RW (CSV)");
    download.href="data/analisis_demografi_rw_2024.csv";download.target="_blank";download.rel="noopener noreferrer";analysis.append(download);
    analysis.append(el("p","di-muted","Interpretasi awal: RW IX, VIII, dan VII menampung sekitar 37,53% penduduk berdasarkan tabel. RW VIII satu-satunya RW dengan rasio laki-laki lebih dari 100 per 100 perempuan pada data ini. Perbedaan komposisi tidak menjelaskan penyebab tanpa data umur, migrasi, pekerjaan, dan periode pembanding."));
    section.append(analysis);
    const economyPanel=el("div","di-panel");
    economyPanel.append(el("h3","","Ekonomi Lokal & Ekosistem Kampus III"));
    economyPanel.append(el("p","di-muted","Data awal rumah kos, perkembangan usaha, dan direktori kandidat usaha sekitar Balai Gadang. Angka historis dan angka portal dipisahkan dari daftar usaha aktif."));
    const ecoStats=el("div","di-grid");
    [["14.208","Rumah terdata pada SIKASPER"],["153","Rumah kos menurut SIKASPER"],["31","Pelaku usaha mulai 2010–2015 (historis)"],["110","Pelaku usaha mulai 2015–2023 (historis)"]].forEach(([v,l])=>{
      const card=el("div","di-panel");card.append(el("h2","",v),el("p","di-muted",l));ecoStats.append(card);
    });
    economyPanel.append(ecoStats);
    const econLinks=el("div","actions");
    [
      ["CSV indikator ekonomi lokal","data/indikator_ekonomi_lokal.csv"],
      ["CSV kandidat usaha lokal","data/kandidat_usaha_lokal.csv"]
    ].forEach(([label,path])=>{const a=el("a","btn secondary",label);a.href=path;a.target="_blank";a.rel="noopener noreferrer";econLinks.append(a);});
    [["Peta rumah dan kos SIKASPER","https://sikasper.padang.go.id/map/fungsi/5/34/Jasa%20Kos-Kosan"],["Kajian dampak ekonomi Kampus III (2023)","https://kronologi.ppj.unp.ac.id/index.php/jk/article/download/741/427"]].forEach(([label,url])=>{const a=el("a","btn secondary",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";econLinks.append(a);});
    economyPanel.append(econLinks);
    economyPanel.append(el("p","di-muted","Perhatian: 153 rumah kos dari SIKASPER berbeda dari angka penelitian BAB III (32 unit pada Tabel 1.4). Perbedaan definisi, waktu, dan cakupan belum terjelaskan. Keduanya ditampilkan sebagai sumber terpisah, tidak dijumlahkan."));
    section.append(economyPanel);
    const servicePanel=el("div","di-panel");
    servicePanel.append(el("h3","","Layanan Publik & Fasilitas Komunitas"));
    servicePanel.append(el("p","di-muted","Inventaris awal fasilitas pendidikan, kesehatan, rumah ibadah, dan layanan komunitas. Listing peta adalah kandidat yang perlu diperiksa terhadap data instansi dan verifikasi lapangan."));
    const serviceLinks=el("div","actions");
    const serviceCsv=el("a","btn secondary","Unduh kandidat fasilitas publik (CSV)");serviceCsv.href="data/kandidat_fasilitas_publik.csv";serviceCsv.target="_blank";serviceCsv.rel="noopener noreferrer";serviceLinks.append(serviceCsv);
    [["Data sekolah resmi — Sekolah Kita","https://sekolah.data.kemendikdasmen.go.id/"],["Artikel dokumentasi Posyandu ILP RW 07 (2025)","https://rumahjurnal.or.id/index.php/JUDISTIRA/article/view/1431"]].forEach(([label,url])=>{const a=el("a","btn secondary",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";serviceLinks.append(a);});
    servicePanel.append(serviceLinks);
    servicePanel.append(el("p","di-muted","Bukti layanan spesifik yang sudah ditemukan: kegiatan Posyandu ILP di RW 07 pada 3 Februari 2025. Artikel tersebut mendokumentasikan kegiatan dan peserta; tidak membuktikan jumlah posyandu permanen atau total fasilitas kesehatan kelurahan."));
    section.append(servicePanel);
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
