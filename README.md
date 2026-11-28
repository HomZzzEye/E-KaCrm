# EkaCRM

Internal sales CRM for Awam (أوام) — mobile-first Arabic RTL PWA on Supabase.

- `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`: the deployed app (served by GitHub Pages).
- `src/app.js`: readable source. Rebuild with `npx esbuild src/app.js --bundle --format=esm --minify --target=es2020 --outfile=app.js` after `npm i @supabase/supabase-js@2.45.4 esbuild`.
- `db/`: first schema migration (later migrations were applied directly on the Supabase project).

The public anon key in `app.js` is safe to publish; all data access is enforced by row-level security.
