#!/usr/bin/env bash
# Runs on the host from a cron job. Installs the site from the latest GitHub release when it has changed.
# It never writes assets/currency.json or a PHP file: the host owns those.
set -euo pipefail
cd "$(dirname "$0")"
SITE=${SITE:-$HOME/intercoop.delovski.net}
BASE=${BASE:-https://github.com/kiril6/currency/releases/latest/download}

# Only one run at a time.
if command -v flock > /dev/null; then exec 9> lock; flock -n 9 || exit 0; fi

# Backups hold the editor's password hash, so only this account may read them.
mkdir -p backups
chmod 700 . backups

fetch() { curl -fsSL --proto '=https,file' --proto-redir '=https' --connect-timeout 10 -m 120 "$@"; }

# No release yet, or GitHub not reachable: try again next time.
sum=$(fetch "$BASE/site.sha256") || exit 0
sum=${sum%% *}
[ "$sum" != "$(cat installed 2> /dev/null || true)" ] || exit 0

trap 'rm -rf new site.tgz' EXIT
fetch -o site.tgz "$BASE/site.tgz"
[ "$(sha256sum site.tgz | cut -d' ' -f1)" = "$sum" ] || { echo "$(date) checksum does not match, nothing installed"; exit 1; }

rm -rf new
mkdir new
tar xzf site.tgz -C new
rm -f new/assets/currency.json new/assets/*.php
[ -f new/index.html ] && [ -f new/version.txt ] && [ -f "$SITE/index.html" ] || { echo "$(date) release or site folder looks wrong, nothing installed"; exit 1; }

(umask 077; tar czf "backups/site-$(date +%Y%m%d-%H%M%S).tar.gz" -C "$SITE" .)
ls -1t backups/site-*.tar.gz | tail -n +11 | while read -r old; do rm -f "$old"; done

# index.html goes after the files it names; version.txt goes last and says the install is complete.
mv new/index.html index.new
mv new/version.txt version.new
cp -R new/. "$SITE/"
mv index.new "$SITE/index.html"
mv version.new "$SITE/version.txt"
echo "$sum" > installed
echo "$(date) installed $(cat "$SITE/version.txt")"
