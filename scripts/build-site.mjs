#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "_site");
const excluded = new Set([".git", ".github", "node_modules", "scripts", "tests", "artifacts", "_site"]);
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
function copyTree(source, destination) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (source === root && excluded.has(entry.name)) continue;
    if (entry.name.startsWith(".") && entry.name !== ".nojekyll") continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(to, { recursive: true });
      copyTree(from, to);
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to);
    }
  }
}
copyTree(root, output);
if (!fs.existsSync(path.join(output, "index.html"))) throw new Error("Build gagal: index.html tidak ada di _site.");
fs.writeFileSync(path.join(output, ".nojekyll"), "");
const files = [];
function inventory(dir, prefix = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) inventory(path.join(dir, entry.name), relative);
    else files.push(relative);
  }
}
inventory(output);
const manifest = {
  project: "Balai Gadang Dalam Angka",
  built_at: new Date().toISOString(),
  file_count: files.length,
  entrypoint: "index.html"
};
fs.writeFileSync(path.join(output, "build-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("Production build ready:", JSON.stringify(manifest));
