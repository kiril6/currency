---
name: deploy
description: Build the site and prepare a safe upload to the host without overwriting live rates
disable-model-invocation: true
---

# Deploy

Live site: https://intercoop.delovski.net. There is no automated upload: files go up through the hosting control panel.

1. Run the `live-diff` skill. If live has changes the repo lacks, stop and report them: uploading would undo them.
2. Run `yarn install`, then `yarn prod`. Stop on any error. On Node 17+ see the toolchain note in `CLAUDE.md`.
3. Remove `dist/assets/currency.json`. It is the old repo copy and would replace today's rates.
4. Ask the user to back up the site folder on the host, including `assets/currency.json`, and wait for confirmation.
5. List what is in `dist/` and ask the user to confirm before anything is uploaded. Upload over existing files; do not delete host files that are missing from `dist/` (for example `ogimage.jpg`).
6. Never submit the form on `/#/update` to test: it rewrites the live rates. Open the public page and `/#/update` and check that rates, ticks and date are unchanged.
