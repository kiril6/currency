#!/usr/bin/env bash
# Self-check of pull.sh against a made-up release and site in a temporary folder.
set -euo pipefail
script=$(cd "$(dirname "$0")" && pwd)/pull.sh
t=$(mktemp -d)
trap 'rm -rf "$t"' EXIT
mkdir -p "$t/host" "$t/site/assets" "$t/dist/assets" "$t/release"
cp "$script" "$t/host/"
echo old > "$t/site/index.html"
echo live-rates > "$t/site/assets/currency.json"
echo live-php > "$t/site/assets/mailer.php"
echo new > "$t/dist/index.html"
echo v1 > "$t/dist/version.txt"
echo repo-rates > "$t/dist/assets/currency.json"
echo repo-php > "$t/dist/assets/mailer.php"
echo '{}' > "$t/dist/assets/en.json"

pack() { tar czf "$t/release/site.tgz" -C "$t/dist" .; (cd "$t/release" && sha256sum site.tgz > site.sha256); }
run() { SITE="$t/site" BASE="file://$t/release" bash "$t/host/pull.sh"; }
check() { [ "$(cat "$1")" = "$2" ] || { echo "FAIL: $1 is not $2"; exit 1; }; }

run # no release yet
check "$t/site/index.html" old
pack
run
check "$t/site/index.html" new
check "$t/site/version.txt" v1
check "$t/site/assets/currency.json" live-rates
check "$t/site/assets/mailer.php" live-php
[ -f "$t/site/assets/en.json" ]
[ "$(ls "$t/host/backups" | wc -l)" -eq 1 ]
[ -z "$(run)" ] # same release: nothing happens

echo broken >> "$t/release/site.tgz"
echo "0000  site.tgz" > "$t/release/site.sha256"
! run > /dev/null
check "$t/site/index.html" new
echo "pull.sh: ok"
