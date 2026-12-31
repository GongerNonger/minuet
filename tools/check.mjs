// End-to-end check against the live function. Run: node tools/check.mjs   (rows it makes use @example.com and are removed)
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { createRequire } from "node:module";
const { chromium } = createRequire("C:/tmp/spice-eyes/package.json")("playwright");
const API = "https://tgmyjmrqntsojwbdgxjo.supabase.co/functions/v1/waitlist", O = "http://localhost:4173", T = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", png: "image/png" };
const srv = createServer(async (q, r) => { let p = decodeURIComponent(new URL(q.url, O).pathname); if (p.endsWith("/")) p += "index.html"; if (p.includes("..")) { r.writeHead(400); return r.end(); } try { const b = await readFile("." + p); r.writeHead(200, { "content-type": T[p.split(".").pop()] || "text/plain" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(4173);
let bad = 0; const ok = (n, c, x = "") => { if (!c) bad++; console.log(c ? "ok  " : "FAIL", n, c ? "" : x); };
const id = Date.now().toString(36), good = { action: "join", email: `check-${id}-api@example.com`, age: 22, gender: "woman", seeking: ["men"], area: "provo", phone: "iphone", consent: true, ms: 9000, variant: "a", utm: { source: "check" } };
const call = async (b, origin = O) => { const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json", ...(origin ? { origin } : {}) }, body: typeof b === "string" ? b : JSON.stringify(b) }); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const b = await chromium.launch(), left = [];
try {
  const r1 = await call(good); left.push(r1.d.manage); ok("join by API", r1.s === 200 && r1.d.code, JSON.stringify(r1));
  const r2 = await call({ ...good, email: good.email.toUpperCase() }); ok("repeat looks the same", r2.s === 200 && Object.keys(r2.d).join() === Object.keys(r1.d).join(), JSON.stringify(r2));
  const cases = [["under 18", { age: 17 }, "under18"], ["bad email", { email: "nope" }, "email"], ["text age", { age: "22" }, "age"], ["bad gender", { gender: "x" }, "fields"], ["no consent", { consent: false }, "fields"], ["nobody to meet", { seeking: ["cats"] }, "fields"], ["unknown action", { action: "list" }, "action"]];
  for (const [n, c, e] of cases) { const r = await call({ ...good, email: `check-${id}-x@example.com`, ...c }); ok("rejects " + n, r.s === 400 && r.d.error === e, JSON.stringify(r)); }
  ok("rejects other sites", (await call(good, "https://evil.example")).s === 403); ok("rejects junk", (await call("{")).s === 400);
  ok("bad removal token", (await call({ action: "leave", token: "abc" })).s === 400);
  for (const [w, h, n] of [[1280, 860, "desktop"], [390, 844, "phone"]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
    await p.goto(`${O}/?v=${n === "phone" ? "b" : "a"}&ref=${r2.d.code}&utm_source=check`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `shots/${n}.png` }); await p.screenshot({ path: `shots/${n}_full.png`, fullPage: true });
    ok(n + " has no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.click("#go"); ok(n + " empty form explains", (await p.textContent("#err")).includes("email"));
    await p.fill("#email", `check-${id}-${n}@example.com`); await p.fill("#age", "16"); await p.click("#go"); ok(n + " blocks 16", (await p.textContent("#err")).includes("18"));
    await p.fill("#age", "24"); await p.selectOption("#gender", "man"); await p.check("#s1"); await p.selectOption("#area", "orem"); await p.selectOption("#phone", "android"); await p.check("#consent"); await p.waitForTimeout(3500); await p.click("#go");
    await p.waitForSelector("#done:not([hidden])", { timeout: 12000 }).catch(() => {}); ok(n + " joins", await p.isVisible("#done"), await p.textContent("#err"));
    ok(n + " invite link", /\?ref=[0-9a-f]{10}&/.test(await p.inputValue("#link"))); await p.waitForTimeout(1200); await p.screenshot({ path: `shots/${n}_done.png` });
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.screenshot({ path: `shots/${n}_lit.png` });
    await p.goto(await p.getAttribute("#leave", "href")); await p.click("#msg button"); await p.waitForFunction(() => document.getElementById("msg").textContent.startsWith("Done")); ok(n + " removal link", true); ok(n + " no page errors", !errs.length, errs.join(" | ")); await p.close();
  }
} finally { for (const t of left) if (t) await call({ action: "leave", token: t }); await b.close(); srv.close(); }
console.log(bad ? bad + " failed" : "all passed"); process.exitCode = bad ? 1 : 0;
