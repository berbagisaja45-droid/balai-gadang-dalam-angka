(() => {
  "use strict";
  const DATA_URL = "data/bps-penduduk-balai-gadang.json";
  const fmt = value => Number(value).toLocaleString("id-ID");
  const pct = value => Number(value).toLocaleString("id-ID",{maximumFractionDigits:2}) + "%";
  const byId = id => document.getElementById(id);

  function node(tag, text, className) {
    const el=document.createElement(tag);
    if(text!==undefined) el.textContent=text;
    if(className) el.className=className;
    return el;
  }

  function render(data) {
    const host = byId("bps-balai-gadang-content");
    if (!host) return;
    host.replaceChildren();

    const rows = data.observations.slice().sort((a,b) => a.year-b.year);
    if (!rows.length) {
      host.textContent="Belum ada observasi penduduk yang dapat ditampilkan.";
      return;
    }
    const latest = rows[rows.length - 1];
    const previous = rows[rows.length - 2];
    const delta = previous ? latest.population - previous.population : null;
    const growth = previous ? delta / previous.population * 100 : null;

    const summary = node("div",undefined,"grid");
    summary.style.margin="12px 0";
    const metrics = [
      ["Penduduk "+latest.year, fmt(latest.population)+" jiwa"],
      [previous ? "Perubahan "+previous.year+"–"+latest.year : "Perubahan tahunan", delta===null?"—":(delta>=0?"+":"")+fmt(delta)+" jiwa"],
      [previous ? "Pertumbuhan "+previous.year+"–"+latest.year : "Pertumbuhan tahunan", growth===null?"—":(growth>=0?"+":"")+pct(growth)]
    ];
    metrics.forEach(([label,value]) => {
      const card=node("div",undefined,"card");
      card.append(node("div",label,"metric-label"));
      const number=node("div",value,"metric");
      number.style.fontSize="21px";
      card.append(number);summary.append(card);
    });
    host.append(summary);

    const chart=node("div");
    chart.setAttribute("role","img");
    chart.setAttribute("aria-label","Grafik jumlah penduduk Balai Gadang "+rows[0].year+" sampai "+latest.year);
    const min=Math.min(...rows.map(x=>x.population));
    const max=Math.max(...rows.map(x=>x.population));
    rows.forEach(row=>{
      const line=node("div");line.style.margin="14px 0";
      const label=node("div");label.style.cssText="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px";
      label.append(node("b",String(row.year)),node("span",fmt(row.population)+" jiwa"));
      const track=node("div");track.style.cssText="height:14px;background:#edf3ef;border-radius:20px;overflow:hidden";
      const fill=node("div");fill.style.cssText="height:100%;width:"+((max===min?100:(row.population-min)/(max-min)*100))+"%;background:#23815f;border-radius:20px";
      track.append(fill);line.append(label,track);chart.append(line);
    });
    const chartTitle=node("h4","Perkembangan jumlah penduduk");
    chartTitle.style.margin="18px 0 4px";
    host.append(chartTitle,chart);

    const tableWrap=node("div",undefined,"tablewrap");
    tableWrap.style.marginTop="14px";
    const table=node("table"),thead=node("thead"),headRow=node("tr");
    ["Tahun data","Jumlah penduduk","Perubahan tahunan","Pertumbuhan tahunan"].forEach(label=>headRow.append(node("th",label)));
    thead.append(headRow);table.append(thead);
    const tbody=node("tbody");
    rows.forEach((row,index)=>{
      const prev=rows[index-1],change=prev?row.population-prev.population:null;
      const tr=node("tr");
      [String(row.year),fmt(row.population)+" jiwa",change===null?"—":(change>=0?"+":"")+fmt(change)+" jiwa",prev?pct(change/prev.population*100):"—"].forEach(value=>tr.append(node("td",value)));
      tbody.append(tr);
    });
    table.append(tbody);tableWrap.append(table);host.append(tableWrap);

    const sexRows=rows.filter(row=>row.sex && Number.isFinite(row.sex.male) && Number.isFinite(row.sex.female));
    if(sexRows.length){
      const sexTitle=node("h4","Komposisi penduduk menurut jenis kelamin");
      sexTitle.style.margin="20px 0 5px";
      const sexDesc=node("p","Hanya tahun dengan rincian laki-laki dan perempuan yang tersedia pada sumber resmi yang ditampilkan.","sub");
      host.append(sexTitle,sexDesc);
      const sexTableWrap=node("div",undefined,"tablewrap");
      const sexTable=node("table"),sexHead=node("thead"),sexHeadRow=node("tr");
      ["Tahun","Laki-laki","Perempuan","Total terinci","Proporsi perempuan"].forEach(label=>sexHeadRow.append(node("th",label)));
      sexHead.append(sexHeadRow);sexTable.append(sexHead);
      const sexBody=node("tbody");
      sexRows.forEach(row=>{
        const total=row.sex.male+row.sex.female;
        const tr=node("tr");
        [String(row.year),fmt(row.sex.male),fmt(row.sex.female),fmt(total),pct(row.sex.female/total*100)].forEach(value=>tr.append(node("td",value)));
        sexBody.append(tr);
      });
      sexTable.append(sexBody);sexTableWrap.append(sexTable);host.append(sexTableWrap);
    }

    const sourceHeading=node("h4","Sumber dan jejak data");
    sourceHeading.style.margin="18px 0 6px";host.append(sourceHeading);
    (data.sources||[]).forEach(item=>{
      const p=node("p",item.publisher+" — "+item.publication+"; "+item.table+(item.page?", hlm. "+item.page:"")+". Referensi: "+item.reference_period+". "+item.status+".","sub");
      p.style.lineHeight="1.65";
      const a=node("a","Buka sumber "+item.publication+" ↗");
      a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";
      a.style.cssText="display:inline-block;margin:0 0 8px;font-size:11px;font-weight:700;color:#176b50";
      host.append(p,a);
    });
    const note=node("p",(data.notes||[]).join(" "),"note");
    note.style.marginTop="10px";host.append(note);
  }

  async function init(){
    const host=byId("bps-balai-gadang-content");
    if(!host)return;
    try{
      const response=await fetch(DATA_URL,{cache:"no-store"});
      if(!response.ok)throw new Error("HTTP "+response.status);
      render(await response.json());
    }catch(error){
      host.textContent="Data demografi belum dapat dimuat: "+error.message+". Muat ulang halaman atau periksa ketersediaan berkas dataset.";
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
