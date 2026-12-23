# Deployment

The `Build and deploy` workflow builds every push to `new-design`. It goes live only when you start it by hand: the run publishes a GitHub release, and a cron job on the host fetches and installs it. The host accepts no SSH from outside, and GitHub holds no password for it.

## One-time setup

1. In the hosting File Manager, create the folder `intercoop-deploy` in the home directory, **not** inside the site folder, and upload `.github/deploy/pull.sh` to it.
2. Under **Cron Jobs**, add this job, every five minutes (`*/5 * * * *`). Leave the other jobs as they are.

   ```
   /bin/bash $HOME/intercoop-deploy/pull.sh >> $HOME/intercoop-deploy/deploy.log 2>&1
   ```

GitHub shows the **Run workflow** button only for workflows on the default branch, which is `new-design`.

Whoever can publish a release in this repository can change the live site, so the GitHub account needs two-factor login.

## Deploying

**Actions > Build and deploy > Run workflow**, branch `new-design`. The run then watches the live site for at most 10 minutes. If it ends with a warning, open `https://intercoop.delovski.net/version.txt`; if the version is old, read `intercoop-deploy/deploy.log` on the host.

The job on the host never writes `assets/currency.json` or a PHP file, and deletes nothing from the site. `assets/.htaccess` is installed; it keeps the rate-limit counters private.

A change to `pull.sh` itself is not installed by a deploy: upload it again by hand. To switch automatic installing off, remove the cron job.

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

On GitHub, open an older `site-…` release, **Edit**, tick **Set as the latest release**. The host installs it within five minutes. Files added by the newer version stay.

Before each install the host saves the site folder to `intercoop-deploy/backups/` and keeps the last ten. Restoring a whole backup also restores the rates of that moment, so save the current `assets/currency.json` first and put it back afterwards.
