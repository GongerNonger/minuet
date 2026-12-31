// Share image: node tools/og.mjs
import { createRequire } from "node:module"; import { readFileSync } from "node:fs";
const { chromium } = createRequire("C:/tmp/spice-eyes/package.json")("playwright");
const svg = readFileSync("index.html", "utf8").match(/<svg id="duo"[\s\S]*?<\/svg>/)[0].replace('id="duo"', 'id="duo" class="lit"');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600&family=Young+Serif&display=swap"><style>${readFileSync("style.css", "utf8")} body{height:630px;display:grid;grid-template-columns:1.1fr 1fr;align-items:center;padding:0 60px 0 80px}h1{font-size:80px}p{font-size:30px}#duo{max-height:590px}*{transition:none!important;animation:none!important}</style><div><div class="logo" style="font-size:44px;margin-bottom:28px">Minuet</div><h1>Fewer matches. Better ones.</h1><p>Join the Provo and Orem waitlist</p></div>${svg}`, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: "og.png" }); await b.close();
