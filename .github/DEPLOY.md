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

`assets/currency.json` and the PHP files are never uploaded. Nothing on the host is deleted. `assets/.htaccess` is uploaded; it keeps the rate-limit counters private.

## PHP files and the editor password

The workflow does not upload PHP, so copy these by hand (SFTP or the file manager). **Upload them before deploying the site build.** The new editor sends rates in a new format. The old `updateCurrency.php` does not know it and would save zeros for every currency.

1. Download the current `assets/currency.json`, `assets/updateCurrency.php` and `assets/mailer.php` from the host as a backup.
2. Choose a new editor password. Do not use an old one again.
3. Make its hash on the host. Run this, type the password and press Enter:

   ```bash
   php -r 'echo password_hash(trim(fgets(STDIN)), PASSWORD_DEFAULT), "\n";'
   ```

4. On the host, create `assets/update-password.php` with that hash between the quotes. Never commit this file.

   ```php
   <?php return 'PASTE_THE_HASH_HERE';
   ```

5. Upload `src/assets/limit.php` first, then `src/assets/updateCurrency.php`, `src/assets/mailer.php` and `src/assets/weather.php` to `assets/`. The other two need `limit.php`. From now until the site build is deployed the old editor cannot save. The rates stay as they are.
6. Deploy the site build as described above.
7. Save the real rates of the day once in `/#/update`, and check the date and one rate on the main page.
8. Send yourself one message with the contact form. It is sent from `website@intercoop.delovski.net`; if it does not arrive, create that mailbox on the host.
9. The main page shows the current weather in Skopje under the date. `weather.php` reads it from MET Norway and keeps it for 30 minutes in `assets/weather.json`. If the line is missing, the host does not allow outgoing requests or PHP has no curl; the rest of the page works without it.

To change the password later, repeat steps 3 and 4.

Ten wrong passwords from one address lock the editor for 15 minutes; five messages an hour is the limit of the contact form. To lift a lock, delete `assets/password.limit` or `assets/mail.limit` on the host.

## Rolling back

Each deploy first saves the site folder to `~/site-backups/` on the host. Restoring a whole backup also restores the rates of that moment, so save the current `assets/currency.json` first and put it back afterwards.
