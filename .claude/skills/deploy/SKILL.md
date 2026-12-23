---
name: deploy
description: Build the site and prepare a safe upload to the host without overwriting live rates
disable-model-invocation: true
---

# Deploy

Deployment runs in GitHub Actions; setup and rollback are in `.github/DEPLOY.md`.

1. Run the `live-diff` skill. If live has changes the repo lacks, stop and report them: uploading would undo them.
2. Ask before pushing. A push builds but does not deploy.
3. Ask the user to run the `Build and deploy` workflow in `preview` mode, and review the file list with them.
4. The user starts the `deploy` run. Do not start it yourself.
5. Never submit the form on `/#/update` to test: it rewrites the live rates.
