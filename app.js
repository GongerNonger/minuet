{
const $ = (i) => document.getElementById(i), q = new URLSearchParams(location.search), C = window.MINUET, t0 = Date.now();
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
// Which headline this visitor sees: ?v=a or ?v=b wins, otherwise a coin flip that sticks.
let v = q.get("v"); if (v !== "a" && v !== "b") v = store.get("v"); if (v !== "a" && v !== "b") v = Math.random() < .5 ? "a" : "b"; store.set("v", v);
if (v === "a") $("line").textContent = "For saints, sinners, and everyone in between.";
const utm = {}; for (const k of ["source", "medium", "campaign", "content"]) { const x = q.get("utm_" + k); if (x) utm[k] = x.slice(0, 80); }
const ref = q.get("ref") || undefined;
// Gives up after 30 seconds, so the button never stays on "Saving" for good.
const post = async (body) => { const stop = new AbortController(), late = setTimeout(() => stop.abort(), 30000); let r, d; try { r = await fetch(C.api, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: stop.signal }); d = await r.json().catch(() => null); } finally { clearTimeout(late); } if (!r.ok || !d || !d.ok) throw Object.assign(new Error(), { code: d && d.error }); return d; };
const clean = () => history.replaceState(null, "", location.pathname);
const say = (t) => { $("msg").textContent = t; $("msg").hidden = false; };
const token = (k) => /^[0-9a-f]{48}$/.test(q.get(k) || "") ? q.get(k) : null;
// Both need a click, so a mail scanner opening the link can't act on it.
const ask = (text, button, action, tok, done) => { say(text); const b = document.createElement("button"); b.className = "btn small"; b.textContent = button; b.onclick = async () => { b.disabled = true; try { await post({ action, token: tok }); say(done); if (action === "confirm") $("duo").classList.add("lit"); clean(); } catch { b.disabled = false; b.textContent = "Didn't work. Try again"; } }; $("msg").append(b); };
if (token("confirm")) ask("One tap and you're set.", "Confirm my email", "confirm", token("confirm"), "Confirmed. We'll email you when it's your turn.");
else if (token("leave")) ask("Remove your details from the waitlist?", "Remove me", "leave", token("leave"), "Done. If that link matched a spot, the details are deleted.");
else if (q.has("confirm") || q.has("leave")) say("That link is cut short, so nothing happened. Open the whole link again.");

if (C.turnstile) { const d = document.createElement("div"); d.className = "cf cf-turnstile"; d.dataset.sitekey = C.turnstile; $("err").before(d); const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"; s.async = true; document.head.append(s); }
const F = $("f"), ERR = { email: "Check your email address.", age: "Enter your age as a number.", under18: "Minuet is only for people 18 and older.", busy: "Lots of signups right now. Try again in a little while.", bot: "The bot check didn't pass. Reload the page and try again.", server: "That didn't save, and it's a fault on our side. Try again in a few minutes.", fields: "Fill in every question first." };
// The message sits under the question it is about (on a phone the button can be far below), otherwise above the button.
const fail = (t, el) => { const box = el && (el.closest("fieldset") || el.closest("label:not(.ok)")); if (box) box.append($("err")); else $("go").before($("err")); $("err").textContent = t; if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); } };
F.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); $("err").textContent = ""; });
F.addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = new FormData(F), age = Number(d.get("age")), seeking = d.getAll("seeking");
  if (!$("email").validity.valid) return fail(ERR.email, $("email"));
  if (!d.get("age") || !Number.isInteger(age) || age > 99) return fail(ERR.age, $("age"));
  if (age < 18) return fail(ERR.under18, $("age"));
  if (!d.get("gender")) return fail("Choose what fits you best.", $("gender"));
  if (!seeking.length) return fail("Choose who you're hoping to meet.", $("s1"));
  if (!d.get("area")) return fail("Choose where you live.", $("area"));
  if (!d.get("phone")) return fail("Choose your phone.", $("phone"));
  if (!$("consent").checked) return fail("Tick the box so we can email you.", $("consent"));
  $("go").disabled = true; $("go").textContent = "Saving"; let wrong;
  try {
    const r = await post({ action: "join", email: d.get("email"), age, gender: d.get("gender"), seeking, area: d.get("area"), phone: d.get("phone"), consent: true, website: d.get("website"), ms: Date.now() - t0, variant: v, utm, ref, turnstile: d.get("cf-turnstile-response") || undefined });
    const base = location.origin + location.pathname;
    $("link").value = `${base}?ref=${r.code}&utm_source=friend`; $("leave").href = `${base}?leave=${r.manage}`;
    if (r.emailing) $("next").textContent = "Check your email and confirm your address to keep your spot. Then bring a friend.";
    F.hidden = true; $("done").hidden = false; $("done").focus({ preventScroll: true }); $("duo").classList.add("lit");
  } catch (x) { wrong = x; }
  $("go").disabled = false; $("go").textContent = "Save my spot";
  if (wrong && window.turnstile) window.turnstile.reset();   // each bot-check pass works once
  if (wrong) { const el = { email: $("email"), age: $("age"), under18: $("age") }[wrong.code]; fail(ERR[wrong.code] || "We couldn't tell if that saved. Check your connection and try again. Sending it twice is fine.", el); if (!el) $("go").focus(); }
});
// The button starts off: without this script the browser would put the answers in the page address.
$("go").disabled = false;
$("copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("link").value); $("copy").textContent = "Copied"; } catch { $("link").select(); $("copy").textContent = "Press Ctrl+C to copy"; } });
}
