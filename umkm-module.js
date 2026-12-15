(() => {
  "use strict";
  const start=()=>{
    const cfg=window.BG_CONFIG||{};
    const host=document.getElementById("bg-umkm-list");if(!host)return;
    const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
    if(!window.supabase||!cfg.url||!cfg.anonKey){host.replaceChildren(el("div","placeholder","Direktori UMKM memerlukan koneksi data. Informasi usaha tidak ditampilkan dari data yang belum diverifikasi."));return;}
    const db=window.supabase.createClient(cfg.url,cfg.anonKey);
    const style=document.createElement("style");style.textContent=`
      .bg-umkm-tools{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
      .bg-umkm-tools input,.bg-umkm-tools select{border:1px solid var(--line);border-radius:9px;padding:10px 12px;background:#fff;color:var(--ink);font:12px "DM Sans",sans-serif}
      .bg-umkm-tools input{flex:1;min-width:190px}
      .bg-umkm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
      .bg-umkm-card{border:1px solid var(--line);border-radius:13px;overflow:hidden;background:#fff;display:flex;flex-direction:column}
      .bg-umkm-card img{width:100%;height:165px;object-fit:cover}
      .bg-umkm-body{padding:14px;display:flex;flex-direction:column;gap:7px;flex:1}
      .bg-umkm-body h3{font:800 14px Manrope;margin:0}
      .bg-umkm-body p{font-size:11px;line-height:1.6;color:var(--muted);margin:0}
      .bg-umkm-map{height:300px;border-radius:11px;margin-top:14px}
      @media(max-width:520px){.bg-umkm-map{height:250px}}
    `;document.head.append(style);
    db.from("umkm").select("id,kode_usaha,kategori,kelompok_lokasi,tahun,nama_usaha,deskripsi,alamat,telepon,whatsapp,produk_unggulan,foto_url,latitude,longitude").eq("status_verifikasi","verified").order("nama_usaha",{ascending:true}).then(({data,error})=>{
      host.replaceChildren();
      if(error){host.append(el("div","placeholder","Direktori UMKM belum dapat dimuat. Periksa konfigurasi akses data."));return;}
      const rows=data||[];
      const tools=el("div","bg-umkm-tools"),search=el("input"),filter=el("select");
      search.type="search";search.placeholder="Cari nama usaha, produk, atau lokasi…";search.setAttribute("aria-label","Cari UMKM");
      [["all","Semua kategori"],...([...new Set(rows.map(x=>x.kategori).filter(Boolean))].sort().map(x=>[x,x]))].forEach(([v,t])=>{const o=el("option","",t);o.value=v;filter.append(o);});
      tools.append(search,filter);host.append(tools);
      const count=el("p","sub",rows.length+" UMKM terverifikasi");host.append(count);
      const grid=el("div","bg-umkm-grid");host.append(grid);
      function render(){
        grid.replaceChildren();const q=search.value.trim().toLocaleLowerCase("id-ID");
        const visible=rows.filter(x=>(filter.value==="all"||x.kategori===filter.value)&&[x.nama_usaha,x.deskripsi,x.produk_unggulan,x.alamat,x.kelompok_lokasi,x.kategori].join(" ").toLocaleLowerCase("id-ID").includes(q));
        count.textContent=visible.length+" dari "+rows.length+" UMKM terverifikasi";
        if(!visible.length){grid.append(el("div","placeholder","Belum ada UMKM yang cocok dengan pencarian ini."));return;}
        visible.forEach(x=>{
          const card=el("article","bg-umkm-card");
          if(x.foto_url){const img=el("img");img.src=x.foto_url;img.alt=x.nama_usaha||"Foto UMKM";img.loading="lazy";img.onerror=()=>img.remove();card.append(img);}
          const body=el("div","bg-umkm-body");
          body.append(el("span","status",x.kategori||"UMKM"),el("h3","",x.nama_usaha||"Usaha warga"),el("p","",x.deskripsi||x.produk_unggulan||"Informasi produk belum tersedia."),el("p","",x.alamat||x.kelompok_lokasi||"Balai Gadang"));
          if(x.produk_unggulan)body.append(el("p","", "Produk unggulan: "+x.produk_unggulan));
          if(x.whatsapp){const a=el("a","btn","Hubungi melalui WhatsApp");a.href="https://wa.me/"+String(x.whatsapp).replace(/\D/g,"");a.target="_blank";a.rel="noopener noreferrer";body.append(a);}
          if(x.latitude!==null&&x.latitude!==undefined&&x.latitude!==""&&x.longitude!==null&&x.longitude!==undefined&&x.longitude!==""&&Number.isFinite(Number(x.latitude))&&Number.isFinite(Number(x.longitude))){const a=el("a","btn secondary","Lihat lokasi");a.href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(x.latitude+","+x.longitude);a.target="_blank";a.rel="noopener noreferrer";body.append(a);}
          card.append(body);grid.append(card);
        });
      }
      search.addEventListener("input",render);filter.addEventListener("change",render);render();
      const located=rows.filter(x=>Number.isFinite(Number(x.latitude))&&Number.isFinite(Number(x.longitude)));
      if(located.length&&window.L){
        const mapHost=el("div","bg-umkm-map");mapHost.id="bg-umkm-map";host.append(el("h3","","Peta UMKM yang menyetujui publikasi lokasi"),mapHost);
        const map=L.map(mapHost).setView([Number(located[0].latitude),Number(located[0].longitude)],12);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
        const markers=located.map(x=>L.marker([Number(x.latitude),Number(x.longitude)]).bindPopup(String(x.nama_usaha||"UMKM")));
        markers.forEach(m=>m.addTo(map));if(markers.length>1)map.fitBounds(L.featureGroup(markers).getBounds(),{padding:[18,18]});
        setTimeout(()=>map.invalidateSize(),250);
      }
      if(!rows.length)host.append(el("div","placeholder","Belum ada profil UMKM yang lolos verifikasi publikasi. Data usaha akan muncul setelah diverifikasi oleh pengelola."));
    }).catch(()=>{host.replaceChildren(el("div","placeholder","Terjadi kendala saat memuat direktori UMKM."));});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
