(() => {
  "use strict";
  const $=s=>document.querySelector(s);
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  const places=[
    {name:"Pasar Pagi Balai Gadang 2",kind:"market",layer:"Ekonomi",address:"5965+QHF, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Pasar Pagi Tanjung Aur",kind:"market",layer:"Ekonomi",address:"5965+6WM, Jalan Tanjung Aur Raya, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Ultra Laundry Air Dingin",kind:"laundry",layer:"Ekonomi",address:"Jalan Kenanga, Jalan Raya Air Dingin No.24, Balai Gadang, Padang, Sumatera Barat, Indonesia"},
    {name:"FaZ Laundry Express",kind:"laundry",layer:"Ekonomi",address:"5976+45W, Jalan Empat Lima, Balai Gadang, Padang, Sumatera Barat, Indonesia"},
    {name:"Toko Eoni",kind:"copy",layer:"Ekonomi",address:"597G+CWF, Balai Gadang, Padang, Sumatera Barat, Indonesia"},
    {name:"Ahsyana Computer",kind:"copy",layer:"Ekonomi",address:"Jalan Al Hidayah RT01 RW12, Balai Gadang, Padang, Sumatera Barat, Indonesia"},
    {name:"Rumah Makan Kembar Group",kind:"food",layer:"Ekonomi",address:"Jalan Raya Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Rumah Makan Taman Raya",kind:"food",layer:"Ekonomi",address:"Air Dingin, Kelurahan Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"SMP Perguruan Islam Ar Risalah",kind:"school",layer:"Layanan",address:"59CR+CH5, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"SD Negeri 30 Air Dingin",kind:"school",layer:"Layanan",address:"597J+M84, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"SMA Negeri 13 Padang",kind:"school",layer:"Layanan",address:"Tanjung Aur RT 2 RW 4, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Puskesmas Air Dingin",kind:"health",layer:"Layanan",address:"597H+2GM, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Puskesmas Pembantu Balai Gadang",kind:"health",layer:"Layanan",address:"5965+XHX, Jalan Empat Lima, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Klinik Permata Ibu",kind:"health",layer:"Layanan",address:"597G+F84, Jalan Raya Air Dingin, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Masjid Raya Kanagarian Koto Tangah",kind:"worship",layer:"Layanan",address:"5957+WW5, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"},
    {name:"Masjid Nurul Yaqin Air Dingin",kind:"worship",layer:"Layanan",address:"597G+H5V, Balai Gadang, Koto Tangah, Padang, Sumatera Barat, Indonesia"}
  ];
  const css=el("style");
  css.textContent=".bg-econ-map{height:470px;border-radius:13px;border:1px solid var(--line);background:#eef3ef}.bg-econ-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.bg-econ-tools label{border:1px solid var(--line);border-radius:9px;padding:8px 10px;font-size:11px}.bg-econ-note{font-size:11px;line-height:1.7;color:var(--muted)}.bg-econ-results{max-height:240px;overflow:auto;font-size:12px}.bg-econ-results li{margin:5px 0}";
  document.head.append(css);
  function boot(){
    const main=$("main"),nav=$("nav .navin");if(!main||!nav||$("#peta-ekonomi-layanan"))return;
    const section=el("section","");section.id="peta-ekonomi-layanan";
    const head=el("div","section-head"),h=el("div");h.append(el("h2","","Peta Ekonomi dan Layanan Publik Balai Gadang"),el("div","sub","","Inventaris titik berbasis listing publik, pemetaan alamat otomatis, dan alat ukur jarak dari lokasi pilihan pengguna."));head.append(h);section.append(head);
    const info=el("div","di-panel");info.append(el("p","bg-econ-note","Titik pada peta diperoleh dengan geocoding alamat/Plus Code melalui layanan geocoding publik. Pin hanya muncul jika alamat berhasil dicocokkan. Semua titik merupakan kandidat dari listing publik, bukan hasil survei lapangan atau direktori resmi terverifikasi."));section.append(info);
    const tools=el("div","bg-econ-tools");
    [["Ekonomi",true],["Layanan",true]].forEach(([label,checked])=>{const l=el("label",""),i=el("input");i.type="checkbox";i.checked=checked;i.dataset.layer=label;l.append(i,document.createTextNode(" "+label));tools.append(l);});
    const mapHost=el("div","bg-econ-map");mapHost.id="bg-econ-map";section.append(tools,mapHost);
    const distance=el("div","di-panel");distance.append(el("h3","","Analisis jarak fasilitas dari titik pilihan"));
    distance.append(el("p","bg-econ-note","Klik lokasi pada peta untuk menghitung jarak garis lurus ke fasilitas layanan terdekat. Hasil bukan waktu tempuh jalan dan tidak menggantikan analisis jaringan jalan."));
    const output=el("div","bg-econ-results","Pilih satu titik pada peta.");output.id="bg-econ-distance";distance.append(output);section.append(distance);
    const list=el("div","di-panel");list.append(el("h3","","Daftar titik dan status geocoding"));
    const listHost=el("div","bg-econ-results");listHost.id="bg-econ-list";list.append(listHost);section.append(list);
    const note=el("p","bg-econ-note","Analisis konsentrasi penduduk menggunakan tabel penduduk per RW 2024 yang tersedia di portal. Karena poligon dan centroid RW belum tersedia, data penduduk tidak dipetakan sebagai choropleth dan tidak dipakai untuk mengklaim wilayah RW yang belum terlayani. Untuk analisis kesenjangan spasial diperlukan titik permukiman/centroid RW dan inventaris fasilitas yang lebih lengkap.");section.append(note);
    const link=el("a","","Peta Ekonomi & Layanan");link.href="#peta-ekonomi-layanan";const anchor=nav.querySelector('a[href="#pengayaan-data"]')||nav.lastElementChild;if(anchor)anchor.after(link);else nav.append(link);
    const pengayaan=$("#pengayaan-data");if(pengayaan)pengayaan.before(section);else main.append(section);
    if(!window.L){mapHost.textContent="Pustaka peta belum tersedia.";return;}
    const map=L.map(mapHost).setView([-0.84,100.39],13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
    const groups={Ekonomi:L.layerGroup().addTo(map),Layanan:L.layerGroup().addTo(map)},resolved=[];
    const colors={market:"#b7791f",laundry:"#805ad5",copy:"#3182ce",food:"#c05621",school:"#2b6cb0",health:"#c53030",worship:"#2f855a"};
    const status=el("p","bg-econ-note","Menyiapkan geocoding 16 alamat. Proses dilakukan bertahap agar layanan geocoding tidak dibebani.");listHost.append(status);
    let idx=0;
    async function geocode(p){
      const url="https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q="+encodeURIComponent(p.address);
      const res=await fetch(url,{headers:{"Accept":"application/json"}});if(!res.ok)throw new Error("Geocoding tidak tersedia");const rows=await res.json();if(!rows.length)return null;return {lat:Number(rows[0].lat),lon:Number(rows[0].lon),label:rows[0].display_name};
    }
    function hav(a,b){const R=6371,to=x=>x*Math.PI/180,dLat=to(b.lat-a.lat),dLon=to(b.lon-a.lon),q=Math.sin(dLat/2)**2+Math.cos(to(a.lat))*Math.cos(to(b.lat))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(q));}
    function nearest(point){
      const facilities=resolved.filter(x=>x.layer==="Layanan"&&["school","health","worship"].includes(x.kind));
      const sorted=facilities.map(x=>({...x,distance:hav(point,x)})).sort((a,b)=>a.distance-b.distance).slice(0,5);
      output.replaceChildren();if(!sorted.length){output.textContent="Belum ada titik fasilitas yang berhasil dipetakan.";return;}
      const ul=el("ol","");sorted.forEach(x=>ul.append(el("li","",x.name+" — "+(x.distance*1000).toFixed(0)+" meter (garis lurus)")));output.append(ul);
    }
    map.on("click",e=>nearest({lat:e.latlng.lat,lon:e.latlng.lng}));
    tools.querySelectorAll("input").forEach(i=>i.addEventListener("change",()=>{const g=groups[i.dataset.layer];if(i.checked)g.addTo(map);else map.removeLayer(g);}));
    async function step(){
      if(idx>=places.length){status.textContent="Selesai: "+resolved.length+" dari "+places.length+" alamat berhasil dicocokkan. Alamat gagal cocok tidak diberi pin.";if(resolved.length){const b=L.latLngBounds(resolved.map(x=>[x.lat,x.lon]));map.fitBounds(b.pad(.12));}return;}
      const p=places[idx++];try{const g=await geocode(p);if(g&&Number.isFinite(g.lat)&&Number.isFinite(g.lon)){const item={...p,...g};resolved.push(item);const marker=L.circleMarker([g.lat,g.lon],{radius:7,color:colors[p.kind]||"#555",fillOpacity:.85,weight:2});marker.bindPopup("<b>"+p.name.replace(/[&<>"]/g,"")+"</b><br>"+p.layer+" · "+p.kind+"<br>"+p.address.replace(/[&<>"]/g,""));marker.addTo(groups[p.layer]);listHost.append(el("div","", "✓ "+p.name+" — terpetakan (alamat hasil geocoding)"));}else listHost.append(el("div","", "○ "+p.name+" — belum ditemukan; tidak diberi pin"));}catch(e){listHost.append(el("div","", "○ "+p.name+" — geocoding gagal; tidak diberi pin"));}
      status.textContent="Geocoding "+idx+"/"+places.length+" alamat…";
      setTimeout(step,1100);
    }
    step();setTimeout(()=>map.invalidateSize(),300);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
