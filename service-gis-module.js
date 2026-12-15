(() => {
  "use strict";
  const services = [
    {name:"Padang Command Center",type:"Darurat",detail:"Nomor darurat terpadu Kota Padang, 24 jam.",phone:"112",url:"https://sigap.padang.go.id/",priority:true},
    {name:"PSC 119",type:"Kesehatan",detail:"Kegawatdaruratan medis dan koordinasi ambulans.",phone:"119",url:"https://dinkes.padang.go.id/"},
    {name:"BPBD Kota Padang",type:"Kebencanaan",detail:"Koordinasi penanggulangan bencana dan evakuasi.",phone:"(0751) 778775",url:"https://bpbd.padang.go.id/kontak"},
    {name:"Puskesmas Air Dingin",type:"Kesehatan",detail:"Pusat pelayanan kesehatan tingkat pertama di kawasan Balai Gadang.",phone:"(0751) 499654",url:"https://www.google.com/maps/search/?api=1&query=Puskesmas+Air+Dingin+Balai+Gadang"},
    {name:"Polsek Koto Tangah",type:"Keamanan",detail:"Layanan keamanan dan ketertiban wilayah kecamatan.",phone:"(0751) 480530",url:"https://www.google.com/maps/search/?api=1&query=Polsek+Koto+Tangah+Padang"},
    {name:"Pos Damkar Sektor 3",type:"Darurat",detail:"Pos pemadam kebakaran dan penyelamatan kawasan Koto Tangah.",phone:"(0751) 28558",url:"https://www.google.com/maps/search/?api=1&query=Pos+Damkar+Sektor+3+Koto+Tangah"},
    {name:"Lapor Padang",type:"Pengaduan",detail:"Kanal pengaduan pelayanan publik Pemerintah Kota Padang.",phone:"0811-6911-2112",url:"https://lapor.padang.go.id/"},
    {name:"Kantor Lurah Balai Gadang",type:"Administrasi",detail:"Pelayanan administrasi pemerintahan kelurahan.",url:"https://www.google.com/maps/search/?api=1&query=Kantor+Lurah+Balai+Gadang+Padang"}
  ];
  const css=document.createElement("style");
  css.textContent=`
    .bg-service{margin:12px 0 18px}
    .bg-service-alert{border:1px solid #f0d7a6;background:#fff8e9;border-radius:12px;padding:13px 15px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .bg-service-alert b{font:800 15px Manrope;color:#744e13}
    .bg-service-alert p{margin:4px 0 0;font-size:11px;color:#765f39;line-height:1.6}
    .bg-service-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
    .bg-service-tools input,.bg-service-tools select,.bg-service-form input,.bg-service-form select,.bg-service-form textarea{border:1px solid var(--line);border-radius:9px;padding:10px 12px;background:#fff;color:var(--ink);font:12px "DM Sans",sans-serif;min-width:0}
    .bg-service-tools input{flex:1;min-width:180px}
    .bg-service-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .bg-service-card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px;min-width:0}
    .bg-service-card h3{font:800 14px Manrope;margin:8px 0 5px}
    .bg-service-card p{font-size:11px;line-height:1.65;color:var(--muted);margin:5px 0}
    .bg-service-card .bg-service-phone{font-weight:800;color:var(--green);font-size:15px}
    .bg-service-type{font-size:10px;color:var(--green);font-weight:700}
    .bg-service-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .bg-service-form label{display:flex;flex-direction:column;gap:5px;font-size:11px;color:var(--muted);font-weight:700}
    .bg-service-form .wide{grid-column:1/-1}
    .bg-service-form textarea{min-height:110px;resize:vertical}
    .bg-service-help{font-size:11px;color:var(--muted);line-height:1.7}
    .bg-gis-panel{border:1px solid var(--line);background:#fff;border-radius:14px;padding:15px;margin:12px 0}
    .bg-gis-map{height:420px;width:100%;border-radius:11px;background:#eef3ef}
    .bg-gis-layers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
    .bg-gis-layer{display:flex;gap:9px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:10px;font-size:11px;line-height:1.5}
    .bg-gis-layer input{margin-top:2px}
    .bg-gis-layer b{display:block;font-size:11px}
    .bg-gis-layer small{display:block;color:var(--muted);margin-top:3px}
    .bg-gis-note{font-size:11px;line-height:1.7;color:var(--muted);margin:10px 0}
    .bg-gis-links{display:flex;gap:8px;flex-wrap:wrap}
    .bg-gis-links a{font-size:11px}
    @media(max-width:760px){.bg-service-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:520px){.bg-service-grid,.bg-gis-layers,.bg-service-form{grid-template-columns:1fr}.bg-service-form .wide{grid-column:auto}.bg-gis-map{height:320px}}
  `;
  document.head.append(css);
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function serviceInit(){
    const section=document.getElementById("layanan-publik");if(!section||document.getElementById("bg-service-hub"))return;
    const host=el("div","bg-service");host.id="bg-service-hub";
    const alert=el("div","bg-service-alert"),copy=el("div");
    copy.append(el("b","","Darurat? Jangan gunakan formulir pengaduan."),el("p","","Untuk keadaan yang mengancam jiwa, kebakaran, kecelakaan, atau bencana: hubungi 112. Untuk kegawatdaruratan medis: 119."));
    const emergency=el("a","btn","Hubungi 112");emergency.href="tel:112";alert.append(copy,emergency);host.append(alert);
    const heading=el("div","section-head"),intro=el("div");intro.append(el("h2","","Direktori Layanan Terpadu"),el("div","sub","","Cari instansi berdasarkan jenis layanan dan akses kanal resminya."));heading.append(intro);host.append(heading);
    const tools=el("div","bg-service-tools"),search=el("input"),filter=el("select");
    search.type="search";search.placeholder="Cari layanan atau instansi…";search.setAttribute("aria-label","Cari layanan");
    [["all","Semua layanan"],...([...new Set(services.map(x=>x.type))].map(x=>[x,x]))].forEach(([v,t])=>{const o=el("option","",t);o.value=v;filter.append(o);});tools.append(search,filter);host.append(tools);
    const grid=el("div","bg-service-grid");host.append(grid);
    function render(){grid.replaceChildren();const q=search.value.trim().toLowerCase();const rows=services.filter(x=>(filter.value==="all"||x.type===filter.value)&&[x.name,x.type,x.detail,x.phone||""].join(" ").toLowerCase().includes(q));if(!rows.length){grid.append(el("div","placeholder","Tidak ada layanan yang cocok."));return;}rows.forEach(x=>{const c=el("article","bg-service-card");c.append(el("span","bg-service-type",x.type.toUpperCase()),el("h3","",x.name),el("p","",x.detail));if(x.phone)c.append(el("p","bg-service-phone",x.phone));const a=el("a","btn secondary","Buka kanal / lokasi");a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";c.append(a);grid.append(c);});}
    search.addEventListener("input",render);filter.addEventListener("change",render);render();
    const formHead=el("div","section-head"),fh=el("div");fh.append(el("h2","","Siapkan Draf Pengaduan"),el("div","sub","","Susun kronologi secara ringkas, salin, lalu kirim melalui kanal resmi."));formHead.append(fh);host.append(formHead);
    const form=el("form","card bg-service-form");
    const field=(label,name,type,required)=>{const l=el("label","",label),i=el("input");i.name=name;i.type=type||"text";i.required=!!required;l.append(i);return l;};
    const cat=el("label","","Kategori pengaduan"),sel=el("select");sel.name="category";["Infrastruktur / jalan","Drainase / banjir","Sampah / lingkungan","Pelayanan administrasi","Fasilitas umum","Keamanan","Lainnya"].forEach(v=>{const o=el("option","",v);sel.append(o);});cat.append(sel);
    const desc=el("label","wide","Uraian kejadian / masalah"),area=el("textarea");area.name="description";area.required=true;area.placeholder="Jelaskan apa yang terjadi, lokasi umum, waktu kejadian, dan dampak. Jangan masukkan NIK, alamat rumah lengkap, atau data sensitif.";desc.append(area);
    const loc=field("Lokasi umum (RW/RT atau nama jalan)","location","text",true),date=field("Tanggal kejadian","date",null,false);
    const consent=el("p","bg-service-help wide","Draf dibuat di perangkat ini saja. Portal tidak mengirim atau menyimpan pengaduan. Jangan gunakan untuk keadaan darurat; jangan cantumkan data pribadi atau tuduhan yang belum terverifikasi.");
    const actions=el("div","actions wide"),copyBtn=el("button","btn","Salin draf pengaduan");copyBtn.type="button";const openBtn=el("a","btn secondary","Buka Lapor Padang");openBtn.href="https://lapor.padang.go.id/";openBtn.target="_blank";openBtn.rel="noopener noreferrer";actions.append(copyBtn,openBtn);
    const feedback=el("p","bg-service-help wide","Isi lokasi dan uraian, lalu salin draf. Kirim sendiri melalui kanal resmi.");form.append(cat,loc,date,desc,consent,actions,feedback);
    copyBtn.addEventListener("click",async()=>{if(!form.reportValidity())return;const data=new FormData(form);const text=["DRAF PENGADUAN PELAYANAN PUBLIK","Kategori: "+data.get("category"),"Lokasi umum: "+data.get("location"),"Tanggal: "+(data.get("date")||"Tidak dicantumkan"),"Uraian:",data.get("description"),"","Draf disusun melalui Portal Balai Gadang Dalam Angka."].join("\\n");try{await navigator.clipboard.writeText(text);feedback.textContent="Draf berhasil disalin. Silakan tempel dan tinjau kembali sebelum dikirim melalui Lapor Padang.";}catch(_){feedback.textContent="Penyalinan otomatis tidak tersedia pada browser ini. Silakan salin isi formulir secara manual.";}});host.append(form);
    const existing=section.querySelector(".grid");if(existing)existing.after(host);else section.append(host);
  }
  function gisInit(){
    const nav=document.querySelector("nav .navin"),main=document.querySelector("main");if(!nav||!main||document.getElementById("gis-rw"))return;
    const link=el("a","","GIS per RW");link.href="#gis-rw";const before=nav.querySelector('a[href="#peta"]');if(before)nav.insertBefore(link,before);else nav.append(link);
    const section=el("section","");section.id="gis-rw";
    const head=el("div","section-head"),intro=el("div");intro.append(el("h2","","GIS Kewilayahan, Fasilitas & Risiko"),el("div","sub","","Peta referensi Balai Gadang dan katalog layer lintas sektor."));head.append(intro);section.append(head);
    const panel=el("div","bg-gis-panel");
    const map=el("div","bg-gis-map");map.id="bg-gis-map";panel.append(map);
    const status=el("p","bg-gis-note","Menyiapkan peta dasar…");status.setAttribute("role","status");panel.append(status);
    const layers=el("div","bg-gis-layers");
    const layerDefs=[
      ["rw","Batas RW/RT","Menunggu GeoJSON resmi dengan metadata dan tanggal pemutakhiran."],
      ["facilities","Fasilitas umum","Lokasi hanya ditampilkan setelah koordinat dan nama fasilitas diverifikasi."],
      ["hazard","Kebencanaan","Layer risiko, titik kejadian, dan jalur evakuasi perlu sumber resmi serta validasi BPBD."],
      ["environment","Lingkungan & karbon","Layer tutupan lahan, rehabilitasi, hotspot, dan MRV diintegrasikan setelah pemeriksaan sumber."],
      ["umkm","UMKM","Titik usaha hanya tampil jika pemilik menyetujui publikasi lokasi."],
      ["tourism","Wisata","Destinasi terverifikasi dan berstatus publikasi akan ditautkan ke Smart Tourism."]
    ];
    layerDefs.forEach(([id,title,desc])=>{const label=el("label","bg-gis-layer"),input=el("input");input.type="checkbox";input.disabled=true;input.setAttribute("aria-label",title+" (belum tersedia)");const body=el("span","");body.append(el("b","",title),el("small","",desc));label.append(input,body);layers.append(label);});panel.append(layers);
    const links=el("div","bg-gis-links");
    const dlh=el("a","btn secondary","Data RW/RT – DLH Kota Padang");dlh.href="https://lomba.dlh.padang.go.id/index.php/Statistik/getRW/1371111001";dlh.target="_blank";dlh.rel="noopener noreferrer";
    const big=el("a","btn secondary","Referensi batas wilayah – BIG");big.href="https://geoservices.big.go.id/gis/rest/services/PKLP/BatasWilayah/MapServer/1";big.target="_blank";big.rel="noopener noreferrer";
    const osm=el("a","btn secondary","Peta dasar – OpenStreetMap");osm.href="https://www.openstreetmap.org/";osm.target="_blank";osm.rel="noopener noreferrer";links.append(dlh,big,osm);panel.append(links);
    const note=el("p","bg-gis-note","Penting: halaman ini tidak menggambar poligon RW/RT, titik fasilitas, atau zona bahaya secara perkiraan. Layer administratif dan tematik akan diaktifkan setelah file spasial resmi (GeoJSON/GeoPackage/Shapefile) atau layanan peta instansi tersedia dan diverifikasi.");panel.append(note);section.append(panel);
    const peta=document.getElementById("peta");if(peta)main.insertBefore(section,peta);else main.append(section);
    let mapInstance=null;
    function bootMap(){
      if(!window.L){status.textContent="Pustaka Leaflet belum tersedia. Peta dasar belum dapat dimuat.";return;}
      if(mapInstance)return;
      mapInstance=L.map(map).setView([-0.80,100.35],11);window.__BG_RW_MAP=mapInstance;
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(mapInstance);
      const url="https://geoservices.big.go.id/gis/rest/services/PKLP/BatasWilayah/MapServer/1/query";
      const params=new URLSearchParams({where:"WADMKD='Balai Gadang' AND WADMKC='Koto Tangah'",outFields:"NAMOBJ,WADMKD,WADMKC,WADMKK,WADMPR",returnGeometry:"true",outSR:"4326",f:"geojson"});
      fetch(url+"?"+params.toString()).then(r=>{if(!r.ok)throw new Error("Layanan BIG tidak merespons");return r.json();}).then(data=>{if(!data.features?.length)throw new Error("Fitur batas Balai Gadang tidak ditemukan");const boundary=L.geoJSON(data,{style:{color:"#176b50",weight:3,fillColor:"#3a9470",fillOpacity:.1}}).addTo(mapInstance);mapInstance.fitBounds(boundary.getBounds(),{padding:[15,15]});status.textContent="Batas referensi kelurahan dimuat dari layanan BIG. Batas ini bukan poligon RW/RT dan perlu dicocokkan dengan dokumen administrasi terbaru.";}).catch(err=>{status.textContent="Peta dasar aktif; batas referensi gagal dimuat: "+err.message;});
      setTimeout(()=>mapInstance.invalidateSize(),300);
    }
    document.addEventListener("portal:pagechange",e=>{if(e.detail?.page==="gis-rw")setTimeout(bootMap,100);});
    if(location.hash==="#gis-rw")setTimeout(bootMap,150);
  }
  function boot(){serviceInit();gisInit();}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
