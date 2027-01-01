# Minuet landing page

Static site for the Minuet beta waitlist. The form posts to the `waitlist` function in the backend.

- `config.js`: function address and the optional Turnstile site key.
- `?v=a` or `?v=b` picks the headline. Otherwise visitors get one at random and keep it.
- `?ref=`, `utm_source`, `utm_medium`, `utm_campaign` and `utm_content` are saved with each signup.
- `node tools/check.mjs` tests the whole flow on localhost:4173. It uses the LIVE waitlist: it adds test rows and removes them again. `node tools/og.mjs` rebuilds the share image.
