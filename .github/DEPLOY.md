# Deployment

The `Build and deploy` workflow builds every push to `new-design`. It reaches the host only when you start it by hand.

## One-time setup

1. In the hosting control panel, make sure SSH access is enabled.
2. On your computer, create a key used only for deploying:

   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/intercoop_deploy -N "" -C github-deploy
   ```

3. Import and authorize `intercoop_deploy.pub` under **SSH Access** in the control panel.
4. In GitHub, open **Settings > Environments**, create `production`, limit its deployment branches to `new-design`, and add these secrets:

   | Secret | Value |
   |---|---|
   | `DEPLOY_HOST` | SSH host name |
   | `DEPLOY_PORT` | SSH port |
   | `DEPLOY_USER` | hosting user name |
   | `DEPLOY_PATH` | absolute path of the site folder |
   | `DEPLOY_KEY` | contents of `~/.ssh/intercoop_deploy` |
   | `DEPLOY_KNOWN_HOSTS` | output of `ssh-keyscan -p <port> <host>`, after checking the fingerprint with the host |

5. GitHub shows the **Run workflow** button only for workflows on the default branch. Set the default branch to `new-design` under **Settings > General**.

## Deploying

1. **Actions > Build and deploy > Run workflow**, branch `new-design`, mode `preview`.
2. Read the file list in the `Upload` step. Continue only if every listed change is expected.
3. Run it again with mode `deploy`.

`assets/currency.json` and the PHP files are never uploaded. Nothing on the host is deleted.

## Rolling back

Each deploy first saves the site folder to `~/site-backups/` on the host. Restoring a whole backup also restores the rates of that moment, so save the current `assets/currency.json` first and put it back afterwards.
