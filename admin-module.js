(() => {
  "use strict";
  const cfg=window.BG_CONFIG||{};
  if(!window.supabase||!cfg.url||!cfg.anonKey)return;
  const db=window.supabase.createClient(cfg.url,cfg.anonKey);
  const root=document.getElementById("bg-admin-app");if(!root)return;
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
  const field=(label,name,type="text",required=false)=>{const wrap=el("label","bg-admin-field",label);const input=el("input");input.name=name;input.type=type;input.required=required;wrap.append(input);return wrap;};
  const area=(label,name)=>{const wrap=el("label","bg-admin-field",label);const input=el("textarea");input.name=name;input.rows=4;wrap.append(input);return wrap;};
  const select=(label,name,opts)=>{const wrap=el("label","bg-admin-field",label);const s=el("select");s.name=name;opts.forEach(([v,t])=>{const o=el("option");o.value=v;o.textContent=t;s.append(o);});wrap.append(s);return wrap;};
  const message=el("p","sub","");root.replaceChildren();
  const login=el("form","card");login.append(el("h2","","Admin Panel Balai Gadang"));
  login.append(el("p","sub","Masuk menggunakan akun staf yang sudah terdaftar di Supabase Auth dan memiliki peran admin, data_entry, atau verifikator."));
  login.append(field("Email staf","email","email",true),field("Password","password","password",true));
  const submit=el("button","btn","Masuk");submit.type="submit";login.append(submit,message);
  const forgot=el("button","btn secondary","Lupa Password?");forgot.type="button";forgot.style.marginTop="10px";login.append(forgot);root.append(login);
  forgot.addEventListener("click",async()=>{
    const email=login.elements.email.value.trim();
    if(!email){message.textContent="Masukkan email staf terlebih dahulu.";login.elements.email.focus();return;}
    forgot.disabled=true;message.textContent="Mengirim tautan pemulihan ke email…";
    try{
      const redirectTo=location.origin+location.pathname+"?reset=1";
      const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo});
      if(error)throw error;
      message.textContent="Jika email terdaftar, tautan pemulihan telah dikirim. Periksa Kotak Masuk dan Spam Gmail.";
    }catch(err){message.textContent=err.message||"Gagal mengirim tautan pemulihan.";}
    finally{forgot.disabled=false;}
  });
  function showPasswordRecovery(){
    root.replaceChildren();
    const form=el("form","card");form.append(el("h2","","Buat Password Baru"));
    form.append(el("p","sub","Masukkan password baru untuk akun pengelola Balai Gadang."));
    const pw=field("Password baru (minimal 8 karakter)","new_password","password",true);pw.querySelector("input").minLength=8;
    const confirm=field("Ulangi password baru","confirm_password","password",true);confirm.querySelector("input").minLength=8;
    form.append(pw,confirm);
    const save=el("button","btn","Simpan Password Baru");save.type="submit";const status=el("p","sub","");form.append(save,status);root.append(form);
    form.addEventListener("submit",async e=>{
      e.preventDefault();const a=form.elements.new_password.value,b=form.elements.confirm_password.value;
      if(a.length<8){status.textContent="Password minimal 8 karakter.";return;}
      if(a!==b){status.textContent="Kedua password belum sama.";return;}
      save.disabled=true;status.textContent="Memperbarui password…";
      try{
        const {error}=await db.auth.updateUser({password:a});if(error)throw error;
        status.textContent="Password berhasil diperbarui. Silakan masuk menggunakan password baru.";
        await db.auth.signOut();
        setTimeout(()=>location.replace(location.pathname+"#admin"),1200);
      }catch(err){status.textContent=err.message||"Gagal memperbarui password.";}
      finally{save.disabled=false;}
    });
  }
  db.auth.onAuthStateChange((event)=>{
    if(event==="PASSWORD_RECOVERY")showPasswordRecovery();
  });
  if(new URLSearchParams(location.hash.slice(1)).get("type")==="recovery"){
    db.auth.getSession().then(({data})=>{if(data.session)showPasswordRecovery();});
  }
  login.addEventListener("submit",async e=>{
    e.preventDefault();submit.disabled=true;message.textContent="Memeriksa akun…";
    try{
      const fd=new FormData(login);const {data,error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(error)throw error;
      const {data:profile,error:pe}=await db.from("app_profiles").select("full_name,role").eq("id",data.user.id).single();if(pe)throw pe;
      if(!["admin","data_entry","verifikator","lpm_verifier"].includes(profile.role)){await db.auth.signOut();throw new Error("Akun tidak memiliki peran pengelola portal.");}
      renderWorkspace(profile);
    }catch(err){message.textContent=err.message||"Login gagal.";submit.disabled=false;}
  });
  async function renderWorkspace(profile){
    root.replaceChildren();
    const top=el("div","card");top.append(el("h2","","Panel Pengelola"),el("p","sub",(profile.full_name||"Petugas")+" · "+profile.role));
    const out=el("button","btn secondary","Keluar");out.onclick=async()=>{await db.auth.signOut();location.reload();};top.append(out);root.append(top);
    const tabs=el("div","actions");const newsTab=el("button","btn","Kelola Berita");const umkmTab=el("button","btn secondary","Kelola UMKM");const agendaTab=el("button","btn secondary","Agenda & Pengumuman");tabs.append(newsTab,umkmTab);if(["admin","verifikator"].includes(profile.role))tabs.append(agendaTab);const auditTab=el("button","btn secondary","Audit Aktivitas");if(profile.role==="admin"||profile.role==="verifikator")tabs.append(auditTab);const usersTab=el("button","btn secondary","Kelola Pengguna");if(profile.role==="admin")tabs.append(usersTab);const submissionsTab=el("button","btn secondary","Pendataan RW");if(["admin","data_entry"].includes(profile.role))tabs.append(submissionsTab);const importTab=el("button","btn secondary","Import & Validasi Excel");if(["admin","data_entry"].includes(profile.role))tabs.append(importTab);const reviewTab=el("button","btn secondary","Verifikasi Data");if(["admin","verifikator","lpm_verifier"].includes(profile.role))tabs.append(reviewTab);const monitorTab=el("button","btn secondary","Monitoring Pendataan RW");if(["admin","verifikator"].includes(profile.role))tabs.append(monitorTab);root.append(tabs);
    const work=el("div","");root.append(work);
    function showNews(){
      work.replaceChildren();const form=el("form","card");form.append(el("h3","","Tambah Berita Kelurahan"));
      form.append(field("Judul berita","title","text",true),field("Slug (huruf kecil dan tanda hubung)","slug","text",true),field("Kategori","category"),area("Ringkasan","excerpt"),area("Isi berita","content"),field("URL foto sampul","cover_image_url","url"),field("URL video YouTube (opsional)","youtube_url","url"),field("Nama sumber","source_name"),field("URL sumber","source_url","url"));
      const st=profile.role==="admin"||profile.role==="verifikator"?[["draft","Draft"],["review","Perlu ditinjau"],["published","Publikasikan"]]:[["draft","Draft"],["review","Kirim untuk ditinjau"]];
      form.append(select("Status","status",st));const b=el("button","btn","Simpan berita");b.type="submit";form.append(b);const msg=el("p","sub","");form.append(msg);work.append(form);
      form.addEventListener("submit",async e=>{e.preventDefault();b.disabled=true;const d=Object.fromEntries(new FormData(form));d.created_by=(await db.auth.getUser()).data.user.id;if(d.status==="published")d.published_at=new Date().toISOString();else d.published_at=null;try{const {error}=await db.from("berita_kelurahan").insert(d);if(error)throw error;msg.textContent="Berita tersimpan.";form.reset();loadNews(list);}catch(err){msg.textContent=err.message;}finally{b.disabled=false;}});
      const list=el("div","card");list.append(el("h3","","Daftar berita"));work.append(list);loadNews(list);
    }
    async function loadNews(list){if(!list)return;const {data,error}=await db.from("berita_kelurahan").select("id,title,status,published_at").order("created_at",{ascending:false}).limit(50);if(error){list.append(el("p","sub",error.message));return;}data.forEach(row=>{const line=el("div","bg-admin-row");line.append(el("span","",row.title+" · "+row.status));if(profile.role==="admin"||profile.role==="verifikator"){const s=el("select");[["draft","Draft"],["review","Review"],["published","Published"],["archived","Arsip"]].forEach(([v,t])=>{const o=el("option");o.value=v;o.textContent=t;s.append(o);});s.value=row.status;s.onchange=async()=>{const patch={status:s.value,published_at:s.value==="published"?(row.published_at||new Date().toISOString()):null,updated_at:new Date().toISOString()};const {error}=await db.from("berita_kelurahan").update(patch).eq("id",row.id);if(error){alert(error.message);s.value=row.status;}};line.append(s);}list.append(line);});}
    function showUmkm(){
      work.replaceChildren();const form=el("form","card");form.append(el("h3","","Tambah Profil UMKM"));
      form.append(field("Kode usaha unik","kode_usaha","text",true),field("Nama usaha","nama_usaha","text",true),field("Nama pemilik (opsional)","pemilik"),field("Kategori","kategori","text",true),field("Produk unggulan","produk_unggulan"),area("Deskripsi","deskripsi"),field("Alamat / lokasi","alamat"),field("Nomor telepon","telepon"),field("WhatsApp (format internasional tanpa +)","whatsapp"),field("URL foto usaha","foto_url","url"),field("Latitude","latitude","number"),field("Longitude","longitude","number"),field("Tahun pendataan","tahun","number",true),field("Kelompok lokasi / RW","kelompok_lokasi"));
      const statusOpts=profile.role==="admin"||profile.role==="verifikator"?[["draft","Draft"],["review","Review"],["verified","Terverifikasi"]]:[["draft","Draft"],["review","Review"]];
      form.append(select("Status verifikasi","status_verifikasi",statusOpts));const b=el("button","btn","Simpan UMKM");b.type="submit";form.append(b);const msg=el("p","sub","");form.append(msg);work.append(form);
      form.addEventListener("submit",async e=>{e.preventDefault();b.disabled=true;const d=Object.fromEntries(new FormData(form));d.tahun=Number(d.tahun);d.latitude=d.latitude?Number(d.latitude):null;d.longitude=d.longitude?Number(d.longitude):null;try{const {error}=await db.from("umkm").insert(d);if(error)throw error;msg.textContent="Data UMKM tersimpan.";form.reset();}catch(err){msg.textContent=err.message;}finally{b.disabled=false;}});
      const list=el("div","card");list.append(el("h3","","Daftar data UMKM"));work.append(list);
      async function loadUmkm(){
        const {data,error}=await db.from("umkm").select("id,nama_usaha,kode_usaha,status_verifikasi").order("created_at",{ascending:false}).limit(100);
        list.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        if(error){list.append(el("p","sub",error.message));return;}
        data.forEach(x=>{
          const line=el("div","bg-admin-row");line.append(el("span","", (x.nama_usaha||x.kode_usaha)+" · "+x.status_verifikasi));
          if(profile.role==="admin"||profile.role==="verifikator"){
            const s=el("select");[["draft","Draft"],["review","Review"],["verified","Terverifikasi"],["rejected","Ditolak"]].forEach(([v,t])=>{const o=el("option");o.value=v;o.textContent=t;s.append(o);});
            s.value=x.status_verifikasi;s.onchange=async()=>{const {error}=await db.from("umkm").update({status_verifikasi:s.value,updated_at:new Date().toISOString()}).eq("id",x.id);if(error){alert(error.message);s.value=x.status_verifikasi;}else line.querySelector("span").textContent=(x.nama_usaha||x.kode_usaha)+" · "+s.value;};line.append(s);
          }
          list.append(line);
        });
      }
      loadUmkm();
    }
    function showAgenda(){
      work.replaceChildren();
      const panel=el("div","two");
      const agendaForm=el("form","card");
      agendaForm.append(el("h3","","Tambah Agenda Kegiatan"));
      agendaForm.append(field("Judul kegiatan","judul","text",true),field("Kategori","kategori"),area("Deskripsi kegiatan","deskripsi"),field("Lokasi","lokasi"),field("Mulai kegiatan","mulai_pada","datetime-local",true),field("Selesai kegiatan (opsional)","selesai_pada","datetime-local"));
      agendaForm.append(select("Status publikasi","status",[["draft","Draft"],["published","Publikasikan"],["archived","Arsip"]]));
      const ab=el("button","btn","Simpan agenda");ab.type="submit";const am=el("p","sub","");agendaForm.append(ab,am);
      agendaForm.addEventListener("submit",async e=>{
        e.preventDefault();ab.disabled=true;
        const d=Object.fromEntries(new FormData(agendaForm));
        d.mulai_pada=new Date(d.mulai_pada).toISOString();
        d.selesai_pada=d.selesai_pada?new Date(d.selesai_pada).toISOString():null;
        try{const {error}=await db.from("agenda_kelurahan").insert(d);if(error)throw error;am.textContent="Agenda berhasil disimpan.";agendaForm.reset();loadAgenda();}
        catch(err){am.textContent=err.message||"Gagal menyimpan agenda.";}
        finally{ab.disabled=false;}
      });
      const announcementForm=el("form","card");
      announcementForm.append(el("h3","","Tambah Pengumuman"));
      announcementForm.append(field("Judul pengumuman","judul","text",true),field("Kategori","kategori"),area("Isi pengumuman","isi"),select("Prioritas","prioritas",[["normal","Normal"],["penting","Penting"],["mendesak","Mendesak"]]),field("Mulai berlaku","berlaku_mulai","datetime-local"),field("Berlaku sampai (opsional)","berlaku_sampai","datetime-local"));
      announcementForm.append(select("Status publikasi","status",[["draft","Draft"],["published","Publikasikan"],["archived","Arsip"]]));
      const pb=el("button","btn","Simpan pengumuman");pb.type="submit";const pm=el("p","sub","");announcementForm.append(pb,pm);
      announcementForm.addEventListener("submit",async e=>{
        e.preventDefault();pb.disabled=true;
        const d=Object.fromEntries(new FormData(announcementForm));
        d.berlaku_mulai=d.berlaku_mulai?new Date(d.berlaku_mulai).toISOString():new Date().toISOString();
        d.berlaku_sampai=d.berlaku_sampai?new Date(d.berlaku_sampai).toISOString():null;
        try{const {error}=await db.from("pengumuman_kelurahan").insert(d);if(error)throw error;pm.textContent="Pengumuman berhasil disimpan.";announcementForm.reset();loadAnnouncements();}
        catch(err){pm.textContent=err.message||"Gagal menyimpan pengumuman.";}
        finally{pb.disabled=false;}
      });
      panel.append(agendaForm,announcementForm);work.append(panel);
      const lists=el("div","two");const agendaList=el("div","card");const annList=el("div","card");
      agendaList.append(el("h3","","Daftar Agenda"));annList.append(el("h3","","Daftar Pengumuman"));
      lists.append(agendaList,annList);work.append(lists);
      async function loadAgenda(){
        agendaList.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        const {data,error}=await db.from("agenda_kelurahan").select("id,judul,status,mulai_pada").order("mulai_pada",{ascending:false}).limit(100);
        if(error){agendaList.append(el("p","sub",error.message));return;}
        (data||[]).forEach(x=>{
          const line=el("div","bg-admin-row");line.append(el("span","",x.judul+" · "+new Date(x.mulai_pada).toLocaleString("id-ID")+" · "+x.status));
          const s=el("select");[["draft","Draft"],["published","Terbit"],["archived","Arsip"]].forEach(([v,t])=>{const o=el("option");o.value=v;o.textContent=t;s.append(o);});s.value=x.status;
          s.onchange=async()=>{const {error}=await db.from("agenda_kelurahan").update({status:s.value,updated_at:new Date().toISOString()}).eq("id",x.id);if(error){alert(error.message);s.value=x.status;}else loadAgenda();};
          line.append(s);agendaList.append(line);
        });
      }
      async function loadAnnouncements(){
        annList.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        const {data,error}=await db.from("pengumuman_kelurahan").select("id,judul,status,prioritas,berlaku_mulai").order("berlaku_mulai",{ascending:false}).limit(100);
        if(error){annList.append(el("p","sub",error.message));return;}
        (data||[]).forEach(x=>{
          const line=el("div","bg-admin-row");line.append(el("span","",x.judul+" · "+x.prioritas+" · "+x.status));
          const s=el("select");[["draft","Draft"],["published","Terbit"],["archived","Arsip"]].forEach(([v,t])=>{const o=el("option");o.value=v;o.textContent=t;s.append(o);});s.value=x.status;
          s.onchange=async()=>{const {error}=await db.from("pengumuman_kelurahan").update({status:s.value,updated_at:new Date().toISOString()}).eq("id",x.id);if(error){alert(error.message);s.value=x.status;}else loadAnnouncements();};
          line.append(s);annList.append(line);
        });
      }
      loadAgenda();loadAnnouncements();
    }
    function showSubmissions(){
      work.replaceChildren();
      const form=el("form","card");form.append(el("h3","","Formulir Pendataan RW"));
      form.append(el("p","sub","Simpan sebagai Draft kapan saja. Draft tersimpan di akun dan dapat dilanjutkan kembali dari perangkat mana pun setelah login."));
      form.append(field("Nama lengkap pengisi","submitter_name","text",true));
      form.append(select("Jenis data","category",[["umkm","UMKM"],["fasilitas","Fasilitas umum"],["demografi","Demografi"],["lingkungan","Lingkungan"]]));
      form.append(field("Judul / nama data","title","text",true),field("RW sumber data","source_rw"),area("Catatan / sumber data","submitter_note"));
      const payloadWrap=el("div","card");payloadWrap.style.margin="12px 0";
      const category=form.querySelector('select[name="category"]');
      function renderFields(){
        payloadWrap.replaceChildren(el("h4","","Rincian data"));
        const specs={
          umkm:[["nama_usaha","Nama usaha","text"],["kategori","Kategori usaha","text"],["pemilik","Nama pemilik","text"],["produk_unggulan","Produk unggulan","text"],["alamat","Alamat","text"],["telepon","Telepon","text"],["whatsapp","WhatsApp","text"]],
          fasilitas:[["nama_publik","Nama fasilitas","text"],["kategori","Kategori fasilitas","text"],["kelompok_lokasi","Lokasi / RW","text"],["tahun","Tahun pendataan","number"]],
          demografi:[["tahun","Tahun data","number"],["jumlah_penduduk","Jumlah penduduk","number"],["jumlah_kk","Jumlah KK","number"],["laki_laki","Laki-laki","number"],["perempuan","Perempuan","number"],["sumber","Sumber data","text"]],
          lingkungan:[["tahun","Tahun data","number"],["tutupan_pohon_ha","Tutupan pohon (ha)","number"],["agroforestri_ha","Agroforestri (ha)","number"],["stok_karbon_tco2e","Stok karbon (tCO2e)","number"],["jumlah_petak","Jumlah petak","number"],["sumber","Sumber data","text"]]
        };
        (specs[category.value]||[]).forEach(([n,l,t])=>payloadWrap.append(field(l,n,t)));
      }
      category.addEventListener("change",renderFields);renderFields();form.append(payloadWrap);
      const actions=el("div","actions");
      const save=el("button","btn secondary","Simpan Draft");save.type="button";
      const send=el("button","btn","Kirim ke Verifikasi LPM");send.type="submit";
      const msg=el("p","sub","");actions.append(save,send);form.append(actions,msg);work.append(form);
      let editingId=null;
      function collect(){
        const payload={};payloadWrap.querySelectorAll("input").forEach(i=>{if(i.value.trim()!=="")payload[i.name]=i.type==="number"?Number(i.value):i.value.trim();});
        return {category:category.value,title:form.elements.title.value.trim(),source_rw:form.elements.source_rw.value.trim()||null,submitter_name:form.elements.submitter_name.value.trim(),submitter_note:form.elements.submitter_note.value.trim()||null,payload};
      }
      async function saveRecord(status){
        const d=collect();if(!d.submitter_name||!d.title){msg.textContent="Isi nama pengisi dan judul/nama data terlebih dahulu.";return;}
        save.disabled=true;send.disabled=true;
        try{
          const user=(await db.auth.getUser()).data.user;
          if(editingId){
            const {error}=await db.from("data_submissions").update({...d,status}).eq("id",editingId);if(error)throw error;
          }else{
            const {data,error}=await db.from("data_submissions").insert({...d,status,submitted_by:user.id}).select("id").single();if(error)throw error;editingId=data.id;
          }
          msg.textContent=status==="draft"?"Draft tersimpan. Anda dapat melanjutkan nanti dari bagian Draft Saya.":"Data terkirim ke antrean verifikasi perangkat LPM.";
          if(status==="submitted"){editingId=null;form.reset();renderFields();}
          loadMine();
        }catch(err){msg.textContent="Gagal menyimpan: "+err.message;}
        finally{save.disabled=false;send.disabled=false;}
      }
      save.onclick=()=>saveRecord("draft");
      form.addEventListener("submit",e=>{e.preventDefault();saveRecord("submitted");});
      const history=el("div","card");history.append(el("h3","","Draft dan Riwayat Data Saya"));work.append(history);
      async function loadMine(){
        history.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        const {data,error}=await db.from("data_submissions").select("id,category,title,source_rw,status,submitted_at,review_note,submitter_name,payload").order("submitted_at",{ascending:false}).limit(100);
        if(error){history.append(el("p","sub",error.message));return;}
        (data||[]).forEach(x=>{
          const row=el("div","bg-admin-row");row.append(el("span","",x.title+" · "+x.category+" · "+x.status+" · "+(x.submitter_name||"")));
          if(x.status==="draft"||x.status==="revision"){
            const edit=el("button","btn secondary","Lanjutkan");edit.type="button";
            edit.onclick=()=>{editingId=x.id;form.elements.submitter_name.value=x.submitter_name||"";category.value=x.category;renderFields();form.elements.title.value=x.title;form.elements.source_rw.value=x.source_rw||"";form.elements.submitter_note.value=x.submitter_note||"";Object.entries(x.payload||{}).forEach(([k,v])=>{const input=payloadWrap.querySelector('[name="'+k+'"]');if(input)input.value=v;});msg.textContent="Draft dimuat. Lanjutkan pengisian, lalu Simpan Draft atau Kirim ke Verifikasi LPM.";window.scrollTo({top:0,behavior:"smooth"});};
            row.append(edit);
          }
          if(x.review_note)row.append(el("p","sub","Catatan pemeriksa: "+x.review_note));
          history.append(row);
        });
      }
      loadMine();
    }
    function showImport(){
      work.replaceChildren();
      const panel=el("div","card");panel.append(el("h3","","Import Excel dan Pemeriksaan Kualitas Data"));
      panel.append(el("p","sub","Unggah .xlsx, .xls, atau .csv. Baris yang lolos pemeriksaan akan dikirim sebagai usulan data berstatus submitted untuk diverifikasi perangkat LPM. Tidak ada data yang langsung dipublikasikan."));
      const category=select("Kategori data","category",[["umkm","UMKM"],["fasilitas","Fasilitas umum"],["demografi","Demografi"],["lingkungan","Lingkungan"]]);
      const submitter=field("1. Nama lengkap pengisi","submitter_name","text",true);
      const submitterInput=submitter.querySelector("input");submitterInput.placeholder="Contoh: Ahmad Fauzi";submitterInput.autocomplete="name";submitterInput.style.minHeight="44px";
      const rw=field("2. RW sumber data","source_rw","text",true);
      const rwInput=rw.querySelector("input");rwInput.placeholder="Contoh: RW 03";rwInput.style.minHeight="44px";
      const source=area("Sumber / catatan data","submitter_note");
      const file=el("input");file.type="file";file.accept=".xlsx,.xls,.csv";file.required=true;file.style.minHeight="44px";
      const fileLabel=el("label","bg-admin-field","3. Pilih file Excel / CSV");fileLabel.append(file);
      const instruction=el("p","sub","Isi nama petugas dan RW terlebih dahulu. Setelah itu pilih file, lalu tekan Periksa File.");
      const preview=el("div","");const check=el("button","btn secondary","Periksa File");check.type="button";const send=el("button","btn","Kirim Baris Valid ke Verifikasi LPM");send.type="button";send.disabled=true;
      const msg=el("p","sub","Format kolom harus menggunakan nama field yang dijelaskan pada template.");
      panel.append(category,submitter,rw,source,instruction,fileLabel,check,preview,send,msg);work.append(panel);
      let validRows=[],report=[];let importSummary=null;
      const requiredBy={
        umkm:["nama_usaha","kategori"],
        fasilitas:["nama_publik","kategori","tahun"],
        demografi:["tahun","jumlah_penduduk"],
        lingkungan:["tahun"]
      };
      const numeric=new Set(["tahun","jumlah_penduduk","jumlah_kk","laki_laki","perempuan","tutupan_pohon_ha","agroforestri_ha","stok_karbon_tco2e","jumlah_petak"]);
      const titleKey={umkm:"nama_usaha",fasilitas:"nama_publik",demografi:"tahun",lingkungan:"tahun"};
      check.onclick=async()=>{
        preview.replaceChildren();send.disabled=true;validRows=[];report=[];
        const missing=[];
        if(!submitterInput.value.trim())missing.push("Nama lengkap pengisi");
        if(!rwInput.value.trim())missing.push("RW sumber data");
        if(!file.files[0])missing.push("File Excel / CSV");
        if(missing.length){
          msg.textContent="Belum lengkap: "+missing.join(", ")+". Isi kolom yang ditandai, kemudian tekan Periksa File.";
          if(!submitterInput.value.trim())submitterInput.focus();else if(!rwInput.value.trim())rwInput.focus();else file.focus();
          return;
        }
        msg.textContent="Membaca file…";
        try{
          if(!window.XLSX){await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";s.onload=resolve;s.onerror=reject;document.head.append(s);});}
          const bytes=await file.files[0].arrayBuffer();const wb=XLSX.read(bytes,{type:"array"});const raw=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:"",raw:false});
          if(!raw.length)throw new Error("Sheet pertama kosong.");
          const selectedCategory=category.querySelector("select").value;
          const rwKey=rwInput.value.trim().toLowerCase();
          const existingKeys=new Set();
          const tableByCategory={umkm:"umkm",fasilitas:"fasilitas_umum",demografi:"demografi_tahunan",lingkungan:"lingkungan_tahunan"};
          const fieldsByCategory={umkm:"nama_usaha,kelompok_lokasi",fasilitas:"nama_publik,kelompok_lokasi,tahun",demografi:"tahun",lingkungan:"tahun"};
          const {data:existing,error:existingError}=await db.from(tableByCategory[selectedCategory]).select(fieldsByCategory[selectedCategory]).limit(5000);
          if(existingError)throw new Error("Tidak dapat memeriksa duplikasi pada database: "+existingError.message);
          (existing||[]).forEach(x=>{
            let k="";
            if(selectedCategory==="umkm")k=String(x.nama_usaha||"").trim().toLowerCase()+"|"+String(x.kelompok_lokasi||"").trim().toLowerCase();
            else if(selectedCategory==="fasilitas")k=String(x.nama_publik||"").trim().toLowerCase()+"|"+String(x.kelompok_lokasi||"").trim().toLowerCase()+"|"+String(x.tahun||"");
            else k=String(x.tahun||"");
            existingKeys.add(k);
          });
          const seen=new Set();
          raw.forEach((r,i)=>{
            const clean={};Object.entries(r).forEach(([k,v])=>clean[String(k).trim().toLowerCase()]=typeof v==="string"?v.trim():v);
            const missing=requiredBy[category.querySelector("select").value].filter(k=>clean[k]===""||clean[k]==null);
            const bad=Object.entries(clean).filter(([k,v])=>numeric.has(k)&&v!==""&&!Number.isFinite(Number(String(v).replace(",",".")))).map(([k])=>k);
            const title=String(clean[titleKey[category.querySelector("select").value]]||"Baris "+(i+2));
            const key=category.querySelector("select").value+"|"+rw.querySelector("input").value.trim().toLowerCase()+"|"+title.toLowerCase();
            const duplicate=seen.has(key);seen.add(key);
            let dbDuplicate=false;
            if(selectedCategory==="umkm")dbDuplicate=existingKeys.has(String(clean.nama_usaha||"").trim().toLowerCase()+"|"+rwKey);
            else if(selectedCategory==="fasilitas")dbDuplicate=existingKeys.has(String(clean.nama_publik||"").trim().toLowerCase()+"|"+String(clean.kelompok_lokasi||rwInput.value).trim().toLowerCase()+"|"+String(clean.tahun||""));
            else dbDuplicate=existingKeys.has(String(clean.tahun||""));
            const numericNegative=Object.entries(clean).filter(([k,v])=>numeric.has(k)&&v!==""&&Number(v)<0).map(([k])=>k);
            const yearValue=Number(clean.tahun);
            const implausibleYear=clean.tahun!=null&&String(clean.tahun).trim()!==""&&(!Number.isInteger(yearValue)||yearValue<1900||yearValue>new Date().getFullYear()+1);
            const consistency=[];
            if(selectedCategory==="demografi"){
              const pop=Number(clean.jumlah_penduduk||0),gender=Number(clean.laki_laki||0)+Number(clean.perempuan||0);
              const ages=Number(clean.usia_0_14||0)+Number(clean.usia_15_64||0)+Number(clean.usia_65_plus||0);
              if(gender>pop&&pop>0)consistency.push("Jumlah laki-laki + perempuan melebihi jumlah penduduk");
              if(ages>pop&&pop>0)consistency.push("Jumlah kelompok umur melebihi jumlah penduduk");
            }
            const errors=[...(missing.length?["Kolom wajib kosong: "+missing.join(", ")]:[]),...(bad.length?["Angka tidak valid: "+bad.join(", ")]:[]),...(numericNegative.length?["Nilai tidak boleh negatif: "+numericNegative.join(", ")]:[]),...(implausibleYear?["Tahun tidak wajar"]:[]),...consistency,...(duplicate?["Duplikat dalam file"]:[]),...(dbDuplicate?["Kemungkinan duplikat dengan data yang sudah ada di database"]:[])];
            const payload={};Object.entries(clean).forEach(([k,v])=>{if(v!=="")payload[k]=numeric.has(k)?Number(String(v).replace(",",".")):String(v);});
            report.push({row:i+2,title,errors});if(!errors.length)validRows.push({title,category:category.querySelector("select").value,source_rw:rw.querySelector("input").value.trim(),submitter_name:submitter.querySelector("input").value.trim(),submitter_note:source.querySelector("textarea").value.trim()||null,payload,status:"submitted"});
          });
          const ok=report.filter(x=>!x.errors.length).length,bad=report.length-ok;importSummary={total:report.length,valid:ok,invalid:bad};
          const summary=el("div","note",report.length+" baris dibaca · "+ok+" lolos · "+bad+" perlu diperbaiki.");
          preview.append(summary);
          const table=el("div","tablewrap");const t=el("table");const head=el("thead");const hr=el("tr");["Baris","Identitas","Hasil pemeriksaan"].forEach(x=>hr.append(el("th","",x)));head.append(hr);t.append(head);const body=el("tbody");
          report.slice(0,100).forEach(x=>{const tr=el("tr");tr.append(el("td","",x.row),el("td","",x.title),el("td","",x.errors.length?x.errors.join("; "):"Lolos"));body.append(tr);});t.append(body);table.append(t);preview.append(table);
          send.disabled=!validRows.length;msg.textContent="Periksa dan perbaiki baris bermasalah pada file sumber. Hanya baris yang lolos yang dapat dikirim.";
        }catch(err){msg.textContent="Gagal membaca file: "+err.message;}
      };
      send.onclick=async()=>{
        if(!validRows.length)return;
        if(!confirm("Kirim "+validRows.length+" baris valid sebagai usulan ke verifikasi LPM?"))return;
        send.disabled=true;msg.textContent="Mengirim usulan…";
        try{
          const user=(await db.auth.getUser()).data.user;
          const rows=validRows.map(x=>({...x,submitted_by:user.id}));
          const {error}=await db.from("data_submissions").insert(rows);if(error)throw error;
          const log={category:rows[0].category,file_name:file.files[0]?.name||"file tidak diketahui",submitter_name:submitterInput.value.trim(),source_rw:rwInput.value.trim(),total_rows:importSummary?.total||rows.length,valid_rows:importSummary?.valid||rows.length,invalid_rows:importSummary?.invalid||0,submitted_rows:rows.length,submitted_by:user.id};
          const {error:logError}=await db.from("import_audit_log").insert(log);
          msg.textContent=rows.length+" baris berhasil dikirim ke antrean verifikasi LPM. Data belum dipublikasikan."+(logError?" Riwayat impor gagal disimpan: "+logError.message:" Riwayat impor tercatat.");
          validRows=[];preview.replaceChildren();loadImportHistory();
        }catch(err){msg.textContent="Gagal mengirim: "+err.message;send.disabled=false;}
      };
      const history=el("div","card");history.append(el("h3","","Riwayat Import Data"));work.append(history);
      async function loadImportHistory(){
        history.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        const {data,error}=await db.from("import_audit_log").select("file_name,category,submitter_name,source_rw,total_rows,valid_rows,invalid_rows,submitted_rows,created_at").order("created_at",{ascending:false}).limit(100);
        if(error){history.append(el("p","sub","Riwayat belum dapat dimuat: "+error.message));return;}
        if(!data?.length){history.append(el("p","sub","Belum ada riwayat impor."));return;}
        data.forEach(x=>{const row=el("div","bg-admin-row");row.style.flexDirection="column";row.style.alignItems="stretch";row.append(el("strong","",x.file_name+" · "+x.category.toUpperCase()));row.append(el("span","", "Pengisi: "+x.submitter_name+" · "+x.source_rw+" · "+new Date(x.created_at).toLocaleString("id-ID")));row.append(el("span","sub","Dibaca "+x.total_rows+" · Lolos "+x.valid_rows+" · Bermasalah "+x.invalid_rows+" · Dikirim "+x.submitted_rows));history.append(row);});
      }
      loadImportHistory();
    }
    function showMonitoring(){
      work.replaceChildren();
      const panel=el("div","card");panel.append(el("h3","","Monitoring Pendataan per RW"));
      panel.append(el("p","sub","Pantau usulan data yang masuk, status verifikasi, publikasi, dan akun petugas. RW tanpa kiriman tidak otomatis berarti belum memiliki petugas."));
      const refresh=el("button","btn secondary","Perbarui Monitoring");refresh.onclick=load;panel.append(refresh);
      const status=el("p","sub","Memuat data…");panel.append(status);work.append(panel);
      const metrics=el("div","grid");work.append(metrics);
      const mapCard=el("div","card");const mapBrand=el("div","");mapBrand.style.cssText="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px";const mapLogo=el("img","");mapLogo.src="assets/balai-gadang-logo.svg?v=fullbanner3";mapLogo.alt="Balai Gadang — The Green Gateway of Padang";mapLogo.style.cssText="width:min(100%,320px);height:auto;max-height:76px;object-fit:contain;object-position:left center";mapBrand.append(mapLogo);mapBrand.append(el("h3","","Peta Progres Pendataan RW"));mapCard.append(mapBrand);
      mapCard.append(el("p","sub","Peta skematik 14 RW untuk memantau progres pendataan, bukan batas/poligon administratif. Posisi kotak tidak menunjukkan lokasi geografis. Peta geografis akurat memerlukan koordinat atau shapefile resmi tiap RW."));
      mapCard.append(el("div","sub","Hijau: ada usulan · Kuning: menunggu verifikasi · Biru: sudah diverifikasi/terbit · Abu-abu: belum ada usulan tercatat"));
      const grid=el("div","");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;margin-top:14px";
      mapCard.append(grid);work.append(mapCard);
      const tableCard=el("div","card");tableCard.append(el("h3","","Rekap per RW"));work.append(tableCard);
      const accountsCard=el("div","card");accountsCard.append(el("h3","","Akun Petugas Terdaftar"));work.append(accountsCard);
      async function load(){
        metrics.replaceChildren();tableCard.querySelectorAll(".monitor-content").forEach(n=>n.remove());accountsCard.querySelectorAll(".monitor-content").forEach(n=>n.remove());
        status.textContent="Memuat usulan dan akun…";
        const [{data:subs,error:se},{data:profiles,error:pe}]=await Promise.all([
          db.from("data_submissions").select("id,category,source_rw,status,submitted_at,published_at,submitter_name,submitted_by").order("submitted_at",{ascending:false}).limit(5000),
          db.from("app_profiles").select("id,full_name,role").order("full_name",{ascending:true}).limit(1000)
        ]);
        if(se){status.textContent="Gagal memuat usulan: "+se.message;return;}
        if(pe){status.textContent="Gagal memuat akun petugas: "+pe.message;return;}
        const rows=subs||[],users=profiles||[];
        const rwMap=new Map();
        for(let n=1;n<=14;n++){const rw="RW "+String(n).padStart(2,"0");rwMap.set(rw,{rw,total:0,umkm:0,fasilitas:0,demografi:0,lingkungan:0,submitted:0,lpm_verified:0,verified:0,published:0,rejected:0});}
        rows.forEach(x=>{
          const rw=String(x.source_rw||"Belum dicantumkan").trim();
          if(!rwMap.has(rw))rwMap.set(rw,{rw,total:0,umkm:0,fasilitas:0,demografi:0,lingkungan:0,submitted:0,lpm_verified:0,verified:0,published:0,rejected:0});
          const z=rwMap.get(rw);z.total++;if(z[x.category]!=null)z[x.category]++;
          if(x.status==="submitted")z.submitted++;
          if(x.status==="lpm_verified")z.lpm_verified++;
          if(x.status==="verified")z.verified++;
          if(x.status==="rejected")z.rejected++;
          if(x.published_at)z.published++;
        });
        grid.replaceChildren();
        [...rwMap.values()].forEach(x=>{
          const tile=el("div","");tile.style.cssText="border:1px solid #dbe7df;border-radius:12px;padding:12px;background:"+(x.published>0?"#e4f3e9":x.lpm_verified>0||x.verified>0?"#e8f1fb":x.submitted>0?"#fff4d8":x.total>0?"#e9f4ed":"#f1f3f2");
          tile.append(el("strong","",x.rw),el("div","",x.total+" usulan"),el("div","sub",x.published>0?"Sudah terbit":x.lpm_verified>0?"Diverifikasi LPM":x.verified>0?"Disetujui admin":x.submitted>0?"Menunggu LPM":x.total>0?"Ada usulan":"Belum ada usulan tercatat"));grid.append(tile);
        });
        const kpis=[
          ["Total usulan",rows.length],["Menunggu LPM",rows.filter(x=>x.status==="submitted").length],
          ["Diverifikasi LPM",rows.filter(x=>x.status==="lpm_verified").length],
          ["Siap / disetujui",rows.filter(x=>x.status==="verified").length],
          ["Sudah dipublikasi",rows.filter(x=>!!x.published_at).length],
          ["Akun petugas input",users.filter(x=>x.role==="data_entry").length]
        ];
        kpis.forEach(([label,value])=>{const box=el("div","card");box.append(el("p","sub",label),el("h2","",Number(value).toLocaleString("id-ID")));metrics.append(box);});
        const t=el("table","monitor-content");const h=el("thead"),hr=el("tr");
        ["RW","Usulan","UMKM","Fasilitas","Demografi","Lingkungan","Menunggu LPM","Diverifikasi LPM","Disetujui","Terbit","Ditolak"].forEach(x=>hr.append(el("th","",x)));h.append(hr);t.append(h);
        const body=el("tbody");
        [...rwMap.values()].sort((a,b)=>a.rw.localeCompare(b.rw,"id")).forEach(x=>{
          const tr=el("tr");[x.rw,x.total,x.umkm,x.fasilitas,x.demografi,x.lingkungan,x.submitted,x.lpm_verified,x.verified,x.published,x.rejected].forEach(v=>tr.append(el("td","",String(v))));body.append(tr);
        });
        if(!rwMap.size){const tr=el("tr");tr.append(el("td","","Belum ada usulan pendataan."));body.append(tr);}
        t.append(body);tableCard.append(t);
        const at=el("div","monitor-content");
        users.filter(x=>["admin","data_entry","verifikator","lpm_verifier"].includes(x.role)).forEach(x=>{
          const row=el("div","bg-admin-row");row.append(el("strong","",x.full_name||"Nama belum diisi"),el("span","sub",x.role));at.append(row);
        });
        if(!at.childNodes.length)at.append(el("p","sub","","Belum ada akun petugas yang terdaftar."));
        accountsCard.append(at);
        status.textContent="Diperbarui "+new Date().toLocaleString("id-ID")+". Total "+rows.length+" usulan. RW yang tercatat memiliki usulan: "+[...rwMap.values()].filter(x=>x.total>0).length+" dari 14 RW. Akun terdaftar: "+users.length+".";
      }
      load();
    }
    function showReview(){
      work.replaceChildren();const list=el("div","card");
      const isLpm=profile.role==="lpm_verifier";
      list.append(el("h3","","Verifikasi Data oleh Perangkat LPM"));
      list.append(el("p","sub",isLpm?"Perangkat LPM memeriksa data, mengisi identitas pemeriksa, lalu memberi keputusan verifikasi.":"Admin dapat memeriksa hasil verifikasi LPM dan memberi persetujuan akhir sebelum publikasi."));
      const refresh=el("button","btn secondary","Muat Ulang");refresh.onclick=load;list.append(refresh);
      const status=el("p","sub","Memuat usulan…");list.append(status);work.append(list);
      async function load(){
        list.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        const {data,error}=await db.from("data_submissions").select("id,category,title,source_rw,payload,submitter_note,submitter_name,status,submitted_at,review_note,lpm_verifier_name,lpm_verifier_position,lpm_verification_note,lpm_verified_at,published_at,published_table").order("submitted_at",{ascending:false}).limit(200);
        if(error){status.textContent="Gagal memuat: "+error.message;return;}
        status.textContent=(data||[]).length+" usulan ditemukan.";
        (data||[]).forEach(x=>{
          const row=el("div","bg-admin-row");row.style.flexDirection="column";row.style.alignItems="stretch";
          row.append(el("strong","",x.title+" · "+x.category.toUpperCase()+" · "+(x.source_rw||"RW belum dicantumkan")));
          row.append(el("p","sub","Pengisi: "+(x.submitter_name||"Tidak dicantumkan")+" · Status: "+x.status+" · "+new Date(x.submitted_at).toLocaleString("id-ID")));
          const pre=el("pre","",JSON.stringify({rincian:x.payload,catatan_pengisi:x.submitter_note},null,2));pre.style.whiteSpace="pre-wrap";row.append(pre);
          if(isLpm&&x.status==="submitted"){
            const name=field("Nama perangkat LPM pemeriksa","lpm_name","text",true);
            const position=field("Jabatan / unsur LPM","lpm_position","text",true);
            const note=area("Catatan verifikasi LPM","lpm_note");
            const verify=el("button","btn","Verifikasi sebagai Perangkat LPM");verify.type="button";
            verify.onclick=async()=>{
              const n=name.querySelector("input").value.trim(),p=position.querySelector("input").value.trim(),v=note.querySelector("textarea").value.trim();
              if(!n||!p){alert("Nama dan jabatan perangkat LPM wajib diisi.");return;}
              verify.disabled=true;
              const {error}=await db.rpc("lpm_verify_submission",{p_submission_id:x.id,p_verifier_name:n,p_verifier_position:p,p_note:v||null});
              if(error){alert(error.message);verify.disabled=false;}else load();
            };
            row.append(name,position,note,verify);
          } else if(!isLpm&&x.status==="lpm_verified"&&!x.published_at){
            row.append(el("p","sub","Diverifikasi oleh "+x.lpm_verifier_name+" · "+x.lpm_verifier_position+" · "+new Date(x.lpm_verified_at).toLocaleString("id-ID")+(x.lpm_verification_note?" · Catatan: "+x.lpm_verification_note:"")));
            const approve=el("button","btn secondary","Setujui untuk Publikasi");approve.type="button";
            approve.onclick=async()=>{
              if(!confirm("Setujui data yang telah diverifikasi perangkat LPM ini?"))return;
              approve.disabled=true;
              const {error}=await db.from("data_submissions").update({status:"verified",reviewed_by:(await db.auth.getUser()).data.user.id,reviewed_at:new Date().toISOString(),review_note:"Disetujui setelah verifikasi perangkat LPM."}).eq("id",x.id);
              if(error){alert(error.message);approve.disabled=false;}else load();
            };
            row.append(approve);
          } else if(!isLpm&&x.status==="verified"&&!x.published_at){
            const publish=el("button","btn","Terbitkan ke Data Portal");publish.type="button";
            publish.onclick=async()=>{
              if(!confirm("Terbitkan data yang sudah diverifikasi LPM ke portal publik?"))return;
              publish.disabled=true;
              const {data:result,error}=await db.rpc("publish_verified_submission",{p_submission_id:x.id});
              if(error){alert(error.message);publish.disabled=false;}else{alert("Data diterbitkan ke "+result.table_name+".");load();}
            };row.append(publish);
          }
          list.append(row);
        });
      }
      load();
    }
    function showUsers(){
      work.replaceChildren();
      const card=el("div","card");card.append(el("h3","","Manajemen Pengguna dan Peran"));
      card.append(el("p","sub","Daftar akun yang sudah dibuat di Supabase Auth dan memiliki profil aplikasi. Admin dapat mengubah nama dan peran. Pembuatan akun/login tetap dilakukan melalui Supabase Auth; jangan membagikan password."));
      const refresh=el("button","btn secondary","Muat Ulang");refresh.onclick=load;card.append(refresh);
      const status=el("p","sub","Memuat akun…");card.append(status);work.append(card);
      async function load(){
        status.textContent="Memuat akun…";
        card.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        const {data,error}=await db.from("app_profiles").select("id,full_name,role,created_at").order("created_at",{ascending:true});
        if(error){status.textContent="Gagal memuat pengguna: "+error.message;return;}
        status.textContent=(data||[]).length+" akun terdaftar.";
        (data||[]).forEach(user=>{
          const row=el("div","bg-admin-row");
          const info=el("div","");
          info.append(el("strong","",user.full_name||"Tanpa nama"));
          info.append(el("p","sub","UID: "+user.id));
          info.append(el("p","sub","Terdaftar: "+new Date(user.created_at).toLocaleString("id-ID")));
          const name=el("input");name.type="text";name.value=user.full_name||"";name.placeholder="Nama petugas";name.setAttribute("aria-label","Nama petugas");
          const role=el("select");
          [["admin","Admin"],["verifikator","Admin/verifikator portal"],["lpm_verifier","Perangkat LPM (verifikasi)"],["data_entry","Petugas input data"]].forEach(([v,t])=>{const o=el("option");o.value=v;o.textContent=t;role.append(o);});
          role.value=user.role;
          const save=el("button","btn","Simpan perubahan");save.type="button";
          const result=el("p","sub","");
          save.onclick=async()=>{
            if(user.id===(await db.auth.getUser()).data.user.id && role.value!=="admin"){result.textContent="Peran akun yang sedang digunakan tidak dapat diturunkan dari sesi ini.";return;}
            save.disabled=true;result.textContent="Menyimpan…";
            const {error}=await db.from("app_profiles").update({full_name:name.value.trim(),role:role.value}).eq("id",user.id);
            if(error){result.textContent="Gagal: "+error.message;}
            else{result.textContent="Perubahan tersimpan.";user.full_name=name.value.trim();user.role=role.value;}
            save.disabled=false;
          };
          const controls=el("div","");controls.append(name,role,save,result);
          row.append(info,controls);card.append(row);
        });
      }
      load();
    }
    function showAudit(){
      work.replaceChildren();
      const list=el("div","card");list.append(el("h3","","Riwayat Aktivitas Pengelola"));
      list.append(el("p","sub","Catatan otomatis untuk perubahan berita, UMKM, agenda, dan pengumuman. Data lama dan baru disimpan untuk keperluan pemeriksaan."));
      const refresh=el("button","btn secondary","Muat Ulang");refresh.onclick=load;list.append(refresh);
      const status=el("p","sub","Memuat riwayat…");list.append(status);work.append(list);
      async function load(){
        status.textContent="Memuat riwayat…";
        const {data,error}=await db.from("admin_audit_log").select("id,actor_id,action,table_name,record_id,old_data,new_data,created_at").order("created_at",{ascending:false}).limit(100);
        list.querySelectorAll(".bg-admin-row").forEach(n=>n.remove());
        if(error){status.textContent="Tidak dapat memuat audit log: "+error.message;return;}
        status.textContent=data.length+" aktivitas terakhir.";
        (data||[]).forEach(x=>{
          const row=el("div","bg-admin-row");
          const when=new Date(x.created_at).toLocaleString("id-ID");
          const actor=x.actor_id===null?"Sistem":x.actor_id;
          const details=el("div","");
          details.append(el("strong","",when+" · "+x.action.toUpperCase()+" · "+x.table_name));
          details.append(el("p","sub","Aktor: "+actor+" | ID data: "+(x.record_id||"-")));
          const toggle=el("button","btn secondary","Lihat perubahan");toggle.type="button";
          const pre=el("pre","",JSON.stringify({sebelum:x.old_data,sesudah:x.new_data},null,2));pre.style.whiteSpace="pre-wrap";pre.style.overflowWrap="anywhere";pre.hidden=true;
          toggle.onclick=()=>{pre.hidden=!pre.hidden;toggle.textContent=pre.hidden?"Lihat perubahan":"Sembunyikan perubahan";};
          details.append(toggle,pre);row.append(details);list.append(row);
        });
      }
      load();
    }
    function activateTab(active){
      [newsTab,umkmTab,agendaTab].filter(Boolean).forEach(t=>t.className=t===active?"btn":"btn secondary");
    }
    newsTab.onclick=()=>{activateTab(newsTab);showNews();};
    umkmTab.onclick=()=>{activateTab(umkmTab);showUmkm();};
    if(agendaTab)agendaTab.onclick=()=>{activateTab(agendaTab);showAgenda();};
    if(auditTab)auditTab.onclick=()=>{activateTab(auditTab);showAudit();};
    if(usersTab)usersTab.onclick=()=>{activateTab(usersTab);showUsers();};
    if(submissionsTab)submissionsTab.onclick=()=>{activateTab(submissionsTab);showSubmissions();};if(importTab)importTab.onclick=()=>{activateTab(importTab);showImport();};
    if(reviewTab)reviewTab.onclick=()=>{activateTab(reviewTab);showReview();};
    if(monitorTab)monitorTab.onclick=()=>{activateTab(monitorTab);showMonitoring();};
    showNews();
  }
  db.auth.getSession().then(async({data})=>{if(!data.session)return;const {data:p}=await db.from("app_profiles").select("full_name,role").eq("id",data.session.user.id).single();if(p&&["admin","data_entry","verifikator","lpm_verifier"].includes(p.role))renderWorkspace(p);});
})();