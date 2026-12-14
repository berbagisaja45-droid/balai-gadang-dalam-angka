#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];
const indexPath = path.join(root, "index.html");
if (!fs.existsSync(indexPath)) {
  console.error("FAIL: index.html tidak ditemukan.");
  process.exit(1);
}
const html = fs.readFileSync(indexPath, "utf8");
const refs = [];
for (const match of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) refs.push(match[1]);
const localRefs = [...new Set(refs)].filter(value =>
  value && !value.startsWith("#") &&
  !/^(?:https?:|\/\/|data:|mailto:|tel:|javascript:|blob:)/i.test(value)
);
for (const ref of localRefs) {
  let pathname;
  try { pathname = decodeURIComponent(ref.split(/[?#]/, 1)[0]); }
  catch { errors.push("Referensi lokal memiliki URL encoding tidak valid: " + ref); continue; }
  const target = path.resolve(root, pathname.replace(/^\//, ""));
  if (!target.startsWith(root + path.sep) && target !== root) {
    errors.push("Referensi keluar dari direktori situs: " + ref);
  } else if (!fs.existsSync(target)) {
    errors.push("Aset lokal tidak ditemukan: " + ref);
  }
}
const jsFiles = fs.readdirSync(root).filter(name => name.endsWith(".js"));
if (!jsFiles.length) warnings.push("Tidak ada modul JavaScript di direktori root.");
const gis = {
  map_container: /id=["']bg-map["']/.test(html),
  leaflet_css: /leaflet[^"' ]*\.css/i.test(html),
  leaflet_runtime: /leaflet[^"' ]*\.js/i.test(html),
  map_initialization: /L\.map\s*\(/.test(html),
  geojson_boundary_loader: /L\.geoJSON\s*\(/i.test(html)
};
for (const [check, passed] of Object.entries(gis)) if (!passed) errors.push("Pemeriksaan GIS gagal: " + check);
const securityFiles = ["index.html", ...jsFiles].map(name => path.join(root, name));
const secretPatterns = [
  { name: "private key PEM", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "Supabase secret key", regex: /sb_secret_[A-Za-z0-9_-]{12,}/ },
  { name: "service-role credential", regex: /service_role\s*[:=]\s*["'][^"']{16,}["']/i },
  { name: "GitHub personal access token", regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ }
];
for (const file of securityFiles) {
  const content = fs.readFileSync(file, "utf8");
  for (const pattern of secretPatterns) if (pattern.regex.test(content)) errors.push("Pola rahasia terdeteksi (" + pattern.name + ") pada " + path.relative(root, file));
}
const report = {
  schema_version: "1.0.0",
  generated_at: new Date().toISOString(),
  project: "Balai Gadang Dalam Angka",
  checks: {
    html_present: true,
    local_references_checked: localRefs.length,
    javascript_modules_found: jsFiles.length,
    gis,
    security_patterns_checked: secretPatterns.map(x => x.name)
  },
  status: errors.length ? "failed" : "passed",
  errors,
  warnings,
  limitations: [
    "Pemeriksaan ini tidak membuktikan kebenaran statistik atau legalitas batas administrasi.",
    "Pemeriksaan GIS adalah validasi integrasi statis; ketersediaan layanan BIG/OSM dan hasil peta diuji terpisah saat runtime.",
    "Pemindaian rahasia berbasis pola tidak menggantikan secret scanning penuh."
  ]
};
const outputDir = path.join(root, "artifacts", "quality");
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "site-quality-report.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
