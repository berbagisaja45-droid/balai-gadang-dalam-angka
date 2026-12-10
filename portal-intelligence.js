(() => {
  "use strict";
  const boot = () => {
    if (document.getElementById("bg-intelligence")) return;
    const nav = document.querySelector("nav .navin");
    const main = document.querySelector("main");
    if (!nav || !main) return;

    const style = document.createElement("style");
    style.textContent = `
      .bg-intel-trigger{position:fixed;right:18px;bottom:18px;z-index:1000;border:0;border-radius:999px;padding:12px 16px;background:#103e32;color:#fff;font:700 12px "DM Sans",sans-serif;box-shadow:0 8px 28px #102f2440;cursor:pointer}
      .bg-intel-trigger:focus-visible,.bg-intel-result:focus-visible,.bg-intel-close:focus-visible{outline:3px solid #d8a84e;outline-offset:3px}
      .bg-intel-backdrop{position:fixed;inset:0;z-index:1100;background:#071b16a8;display:none;align-items:flex-start;justify-content:center;padding: min(14vh,100px) 16px 24px}
      .bg-intel-backdrop.open{display:flex}
      .bg-intel-dialog{width:min(650px,100%);max-height: min(72vh,650px);overflow:hidden;background:#fff;border:1px solid #dce8df;border-radius:18px;box-shadow:0 24px 80px #061b1680;display:flex;flex-direction:column}
      .bg-intel-head{display:flex;gap:10px;align-items:center;padding:14px;border-bottom:1px solid #e5ece7}
      .bg-intel-input{flex:1;min-width:0;border:0;outline:0;font:15px "DM Sans",sans-serif;color:#17352e;padding:8px}
      .bg-intel-close{border:1px solid #e5ece7;background:#f6f8f5;color:#52675e;border-radius:9px;padding:8px 10px;cursor:pointer}
      .bg-intel-results{overflow:auto;padding:8px}
      .bg-intel-result{width:100%;text-align:left;display:block;border:0;background:#fff;border-radius:10px;padding:12px;cursor:pointer;color:#17352e}
      .bg-intel-result:hover,.bg-intel-result[aria-selected="true"]{background:#e7f2ec}
      .bg-intel-result strong{display:block;font:700 13px "Manrope",sans-serif}
      .bg-intel-result small{display:block;color:#71817a;font:11px "DM Sans",sans-serif;margin-top:4px;line-height:1.5}
      .bg-intel-empty{padding:22px;text-align:center;color:#71817a;font-size:12px}
      .bg-intel-foot{border-top:1px solid #e5ece7;padding:10px 14px;color:#71817a;font:10px "DM Sans",sans-serif}
      @media(max-width:560px){.bg-intel-trigger{right:12px;bottom:12px}.bg-intel-backdrop{padding:8vh 10px 16px}.bg-intel-dialog{max-height:82vh}}
      @media(prefers-reduced-motion:no-preference){.bg-intel-dialog{animation:bgIntelIn .14s ease-out}@keyframes bgIntelIn{from{opacity:.7;transform:translateY(8px)}to{opacity:1;transform:none}}}
    `;
    document.head.append(style);

    const trigger = document.createElement("button");
    trigger.className = "bg-intel-trigger";
    trigger.type = "button";
    trigger.textContent = "⌕ Jelajahi portal";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", "bg-intelligence");
    document.body.append(trigger);

    const backdrop = document.createElement("div");
    backdrop.className = "bg-intel-backdrop";
    backdrop.id = "bg-intelligence";
    backdrop.innerHTML = '<section class="bg-intel-dialog" role="dialog" aria-modal="true" aria-labelledby="bg-intel-title"><div class="bg-intel-head"><span id="bg-intel-title" aria-hidden="true">⌕</span><input class="bg-intel-input" type="search" autocomplete="off" placeholder="Cari data, layanan, UMKM, berita, atau bagian portal…" aria-label="Cari di seluruh portal"><button class="bg-intel-close" type="button">Tutup</button></div><div class="bg-intel-results" role="listbox" aria-label="Hasil pencarian"></div><div class="bg-intel-foot">Tekan Ctrl/⌘ + K untuk membuka · Esc untuk menutup · Enter untuk memilih</div></section>';
    document.body.append(backdrop);

    const input = backdrop.querySelector("input");
    const results = backdrop.querySelector(".bg-intel-results");
    const close = backdrop.querySelector(".bg-intel-close");
    let entries = [];
    let selected = 0;
    let previousFocus = null;

    function refreshIndex() {
      const links = [...nav.querySelectorAll('a[href^="#"]')];
      entries = links.map(a => {
        const id = a.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        const heading = target?.querySelector("h1,h2,h3,h4");
        const title = (a.textContent || heading?.textContent || id).trim();
        const excerpt = (target?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240);
        return { id, title, excerpt, haystack: (title + " " + excerpt + " " + id).toLocaleLowerCase("id-ID") };
      });
    }

    function render(query) {
      const q = query.trim().toLocaleLowerCase("id-ID");
      const found = (q ? entries.filter(x => x.haystack.includes(q)) : entries).slice(0, 12);
      results.replaceChildren();
      selected = 0;
      if (!found.length) {
        const empty = document.createElement("div");
        empty.className = "bg-intel-empty";
        empty.textContent = "Tidak ditemukan. Coba kata kunci lain.";
        results.append(empty);
        return;
      }
      found.forEach((item, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "bg-intel-result";
        button.setAttribute("role", "option");
        button.setAttribute("aria-selected", i === selected ? "true" : "false");
        const title = document.createElement("strong");
        title.textContent = item.title;
        const desc = document.createElement("small");
        desc.textContent = item.excerpt || "Buka bagian " + item.title;
        button.append(title, desc);
        button.addEventListener("click", () => navigate(item.id));
        results.append(button);
      });
    }

    function navigate(id) {
      closeDialog();
      if (location.hash === "#" + id) document.dispatchEvent(new HashChangeEvent("hashchange"));
      else location.hash = id;
      const link = nav.querySelector('a[href="#' + CSS.escape(id) + '"]');
      if (link) link.focus({ preventScroll: true });
    }

    function openDialog() {
      previousFocus = document.activeElement;
      refreshIndex();
      backdrop.classList.add("open");
      input.value = "";
      render("");
      document.body.style.overflow = "hidden";
      input.focus();
    }

    function closeDialog() {
      backdrop.classList.remove("open");
      document.body.style.overflow = "";
      if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    }

    trigger.addEventListener("click", openDialog);
    close.addEventListener("click", closeDialog);
    input.addEventListener("input", () => render(input.value));
    backdrop.addEventListener("click", e => { if (e.target === backdrop) closeDialog(); });
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        backdrop.classList.contains("open") ? closeDialog() : openDialog();
      } else if (e.key === "Escape" && backdrop.classList.contains("open")) {
        closeDialog();
      } else if (e.key === "Enter" && backdrop.classList.contains("open")) {
        const first = results.querySelector(".bg-intel-result");
        if (first) first.click();
      } else if (e.key === "Tab" && backdrop.classList.contains("open")) {
        const focusable = [input, close];
        const index = focusable.indexOf(document.activeElement);
        if (e.shiftKey && index <= 0) { e.preventDefault(); close.focus(); }
        else if (!e.shiftKey && index === focusable.length - 1) { e.preventDefault(); input.focus(); }
      }
    });

    document.addEventListener("portal:pagechange", () => {
      if (!backdrop.classList.contains("open")) refreshIndex();
    });
    refreshIndex();
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
