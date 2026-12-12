# OpenRight landing site

Static landing page for [openright.ma2.dev](https://openright.ma2.dev), built with [Astro](https://astro.build) and served as a Cloudflare Worker with static assets. It lives apart from the macOS app; nothing here is part of the Swift build.

All copy (features, shortcuts, requirements) comes from the repository [README](../README.md). Update the site when that changes. The icon artwork is the app icon. `public/` holds web-sized copies: `icon-512.png`, `icon-192.png` and `icon-96.png` for the logo, `favicon.ico` (16/32/48) and `favicon-32.png`, `apple-touch-icon.png` (180), and `og.png` (1200×630) for link previews. Download buttons point at `releases/latest/download/OpenRight.dmg`, so new releases need no site change.

## Run locally

Requires [Bun](https://bun.sh) (tested with 1.4.2). Node is not needed: the scripts run Astro and Wrangler on the Bun runtime (`bunx --bun`).

```sh
cd site
bun install
bun run dev        # http://localhost:4321, also bound to the LAN/tailnet
bun run build      # static output in dist/
bun run preview    # serve dist/
```

## Deploy

`wrangler.jsonc` defines the Worker `site-openright`, which serves `dist/` and is attached to the custom domain `openright.ma2.dev` (Cloudflare manages that DNS record).

```sh
cd site
export CLOUDFLARE_API_TOKEN=...   # token with Workers Scripts + Workers Routes/Custom Domains edit
export CLOUDFLARE_ACCOUNT_ID=...
bun run deploy                    # astro build && wrangler deploy
```

Verify with `curl -I https://openright.ma2.dev`.

## Demo

The 12-second silent recording in `public/demo.mp4` uses OpenRight on macOS with two staged apps, Palette and Timer. A test harness sent shortcuts to the keyboard monitor and typed the search into the native launcher. The edit combines the apps’ own captured views with a backdrop and shortcut labels. It contains no desktop capture or personal app catalog.

When replacing it, update the WebP poster, duration, and text alternative in `src/pages/index.astro`. Test play, pause, seek and fullscreen on desktop and a phone-sized viewport. The player falls back to native video controls without JavaScript.

Cloudflare routes only `/demo.mp4` through `worker.js` for HTTP byte ranges. This keeps seeking available when static assets return the entire file. The handler buffers the small movie for partial requests. Run `bun test` and check for a 206 response with `curl -sS -r 0-1 https://openright.ma2.dev/demo.mp4 -o /dev/null -D -` after deployment.

For a local check of the Worker, run `bun run build` then `node node_modules/wrangler/bin/wrangler.js dev --local` with Node.js 24. Wrangler’s local development proxy requires Node for request forwarding. Astro preview serves the static output directly.
