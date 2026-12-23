---
name: live-diff
description: Compare the live site's text with the repo and report differences before changing anything
disable-model-invocation: true
---

# Live diff

Run from the repo root:

```bash
python3 -I .claude/skills/live-diff/live_diff.py
```

It compares translations, static template text, links, images and the ticked currencies. It only reads the live site.

Report the differences and ask which to copy. Change nothing before the answer. Never copy `currency.json` over without an explicit request.

Not compared: CSS, image contents, component logic, rate values. The template check reads Angular 7 compiled output; if the script fails on it, say so and do not report "no differences".
