// Records the last git commit date of each page's source files in
// src/content/lastmod.json, which the sitemap reads for <lastmod>. Vercel
// builds have no git history, so the file is generated locally (this runs
// before every `npm run build`) and committed. Without git, or for a file git
// does not know, the existing JSON is kept as it is.
// Usage: node scripts/gen-lastmod.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const out = "src/content/lastmod.json";
const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
try { git("rev-parse", "--is-inside-work-tree"); } catch { console.log("gen-lastmod: no git, keeping", out); process.exit(0); }

const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === "page.tsx") files.push(p); } };
walk("src/app");
for (const f of fs.readdirSync("src/content")) if (/\.(ts|json)$/.test(f) && f !== "lastmod.json") files.push(path.join("src/content", f));

const prev = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, "utf8")) : {};
const dates = {};
for (const f of files.sort()) {
  const key = f.split(path.sep).join("/");
  const d = git("log", "-1", "--format=%cI", "--", f);
  if (d) dates[key] = d; else if (prev[key]) dates[key] = prev[key];
}
fs.writeFileSync(out, JSON.stringify(dates, null, 1) + "\n");
console.log(`gen-lastmod: ${Object.keys(dates).length} files dated in ${out}`);
