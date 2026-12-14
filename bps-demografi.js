(() => {
  "use strict";
  const DATA_URL = "data/bps-penduduk-balai-gadang.json";
  const fmt = value => Number(value).toLocaleString("id-ID");
  const byId = id => document.getElementById(id);

  function render(data) {
    const host = byId("bps-balai-gadang-content");
    if (!host) return;
    host.replaceChildren();

    const rows = data.observations.slice().sort((a,b) => a.year-b.year);
    const latest = rows[rows.length - 1];
    const previous = rows[rows.length - 2];
    const delta = previous ? latest.population - previous.population : null;
    const growth = previous ? delta / previous.population * 100 : null;

    const summary = document.createElement("div");
    summary.className = "grid";
    summary.style.margin = "12px 0";
    const metrics = [
      ["Penduduk 2023", fmt(latest.population) + " jiwa"],
      ["Perubahan 2022–2023", (delta >= 0 ? "+" : "") + fmt(delta) + " jiwa"],
      ["Pertumbuhan 2022–2023", (growth >= 0 ? "+" : "") + growth.toLocaleString("id-ID",{maximumFractionDigits:2}) + "%"]
    ];
    metrics.forEach(([label,value]) => {
      const card=document.createElement("div");card.className="card";
      const title=document.createElement("div");title.className="metric-label";title.textContent=label;
      const number=document.createElement("div");number.className="metric";number.style.fontSize="21px";number.textContent=value;
      card.append(title,number);summary.append(card);
    });
    host.append(summary);

    const chart=document.createElement("div");
    chart.setAttribute("role","img");
    chart.setAttribute("aria-label","Grafik jumlah penduduk Balai Gadang tahun 2022 dan 2023");
    const max=Math.max(...rows.map(x=>x.population));
    rows.forEach(row=>{
      const line=document.createElement("div");line.style.margin="14px 0";
      const label=document.createElement("div");label.style.cssText="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px";
      const year=document.createElement("b");year.textContent=String(row.year);
      const value=document.createElement("span");value.textContent=fmt(row.population)+" jiwa";
      label.append(year,value);
      const track=document.createElement("div");track.style.cssText="height:14px;background:#edf3ef;border-radius:20px;overflow:hidden";
      const fill=document.createElement("div");fill.style.cssText="height:100%;width:"+(row.population/max*100)+"%;background:#23815f;border-radius:20px";
      track.append(fill);line.append(label,track);chart.append(line);
    });
    host.append(chart);

    const tableWrap=document.createElement("div");tableWrap.className="tablewrap";
    const table=document.createElement("table");
    const thead=document.createElement("thead"),headRow=document.createElement("tr");
    ["Tahun data","Jumlah penduduk","Perubahan tahunan"].forEach(label=>{const th=document.createElement("th");th.textContent=label;headRow.append(th);});
    thead.append(headRow);table.append(thead);
    const tbody=document.createElement("tbody");
    rows.forEach((row,index)=>{
      const tr=document.createElement("tr");
      const prev=rows[index-1];
      const cells=[String(row.year),fmt(row.population)+" jiwa",prev?((row.population-prev.population>=0?"+":"")+fmt(row.population-prev.population)+" jiwa"):"—"];
      cells.forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td);});
      tbody.append(tr);
    });
    table.append(tbody);tableWrap.append(table);host.append(tableWrap);

    const sourceHeading=document.createElement("h4");sourceHeading.textContent="Sumber dan jejak data";sourceHeading.style.margin="16px 0 6px";host.append(sourceHeading);
    (data.sources||[]).forEach(item=>{
      const p=document.createElement("p");p.className="sub";p.style.lineHeight="1.65";
      p.textContent=item.publisher+" — "+item.publication+"; "+item.table+(item.page?", hlm. "+item.page:"")+". Referensi: "+item.reference_period+". "+item.status+".";
      const a=document.createElement("a");a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Buka sumber "+item.publication+" ↗";a.style.cssText="display:inline-block;margin:0 0 8px;font-size:11px;font-weight:700;color:#176b50";
      host.append(p,a);
    });
    const note=document.createElement("p");note.className="note";note.style.marginTop="10px";
    note.textContent=(data.notes||[]).join(" ");
    host.append(note);
  }

  async function init(){
    const host=byId("bps-balai-gadang-content");
    if(!host)return;
    try{
      const response=await fetch(DATA_URL,{cache:"no-store"});
      if(!response.ok)throw new Error("HTTP "+response.status);
      render(await response.json());
    }catch(error){
      host.textContent="Data BPS belum dapat dimuat: "+error.message+". Muat ulang halaman atau periksa ketersediaan berkas dataset.";
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
