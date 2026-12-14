// Verhoogt de appversie in één keer overal: APPV in index.html, ?v= op elk lokaal script/stylesheet en CACHE in sw.js.
// Gebruik: node tools/bump_version.js   (of: node tools/bump_version.js 60 voor een vast nummer)
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const idx = path.join(ROOT, "index.html"), swf = path.join(ROOT, "sw.js");
let html = fs.readFileSync(idx, "utf8"), sw = fs.readFileSync(swf, "utf8");
const cur = +html.match(/const APPV = "(\d+)"/)[1];
const next = process.argv[2] ? +process.argv[2] : cur + 1;
if (!(next > cur)) { console.error(`Nieuwe versie (${next}) moet hoger zijn dan ${cur}`); process.exit(1); }
html = html.replace(/const APPV = "\d+"/, `const APPV = "${next}"`)
  .replace(/((?:src|href)="(?!https?:)[^"]+\.(?:js|css))\?v=\d+"/g, `$1?v=${next}"`);
sw = sw.replace(/eva-sportplan-v\d+/, `eva-sportplan-v${next}`);
fs.writeFileSync(idx, html); fs.writeFileSync(swf, sw);
console.log(`Versie ${cur} → ${next} (APPV, ?v= en sw.js)`);
