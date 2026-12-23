"""Read-only comparison of the live site's text with the repo."""
import json
import urllib.request

LIVE = 'https://intercoop.delovski.net/'


def local(path):
    with open(path, encoding='utf-8-sig') as f:
        return f.read()


def live(path):
    with urllib.request.urlopen(LIVE + path, timeout=30) as r:
        return r.read().decode('utf-8-sig')


def report(title, repo_only, live_only):
    print(f'== {title}: ' + ('same' if not repo_only and not live_only else 'DIFFERENT'))
    for s in sorted(repo_only):
        print('  repo only:', s)
    for s in sorted(live_only):
        print('  live only:', s)


for lang in ('en', 'mk'):
    path = f'assets/i18n/{lang}.json'
    a, b = json.loads(local('src/' + path)), json.loads(live(path))
    changed = [k for k in a.keys() | b.keys() if a.get(k) != b.get(k)]
    report(path, [f'{k} = {a.get(k)!r}' for k in changed], [f'{k} = {b.get(k)!r}' for k in changed])

def ticked(text):
    return {v['currency'] for v in json.loads(text)['values'] if v['checked']}


a, b = ticked(local('src/assets/currency.json')), ticked(live('assets/currency.json'))
report('ticked currencies (data, not page text)', a - b, b - a)
