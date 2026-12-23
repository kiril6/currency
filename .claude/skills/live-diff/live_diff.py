"""Read-only comparison of the live site's text with the repo."""
import glob
import html
import json
import re
import urllib.request

LIVE = 'https://intercoop.delovski.net/'


def local(path):
    with open(path, encoding='utf-8-sig') as f:
        return f.read()


def live(path):
    with urllib.request.urlopen(LIVE + path, timeout=30) as r:
        return r.read().decode('utf-8-sig')


def squash(s):
    return ' '.join(s.split())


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

templates = ''.join(local(f) for f in glob.glob('src/app/**/*.html', recursive=True))
templates = re.sub(r'<!--.*?-->', '', templates, flags=re.S)
js = live('main.js')

# Angular 7 compiles static text to Oa(<index>,null,["..."]).
literals = re.findall(r'Oa\(-?\d+,(?:null,)?(\[(?:"(?:[^"\\]|\\.)*",?)+\])', js)
assert literals, 'no compiled text found in main.js: the build format changed'
live_text = {squash(s) for m in literals for s in json.loads(re.sub(r'\\x(..)', r'\\u00\1', m))}
repo_text = squash(html.unescape(re.sub(r'<[^<>]*>', ' ', templates)))
report('static text', [], [s for s in live_text if re.search(r'\w', s) and s not in repo_text])
report(
    'translation keys used',
    set(re.findall(r'["\']([\w-]+)["\']\s*\|\s*translate', templates)) - set(re.findall(r'transform\("([\w-]+)"\)', js)),
    [],
)
for attr in ('href', 'src', 'alt', 'title'):
    a = set(re.findall(r'\s%s="([^"{]+)"' % attr, templates))
    b = set(re.findall(r'\["%s","([^"]+)"\]' % attr, js))
    report(attr, a - b, b - a)


def ticked(text):
    return {v['currency'] for v in json.loads(text)['values'] if v['checked']}


a, b = ticked(local('src/assets/currency.json')), ticked(live('assets/currency.json'))
report('ticked currencies (data, not page text)', a - b, b - a)
