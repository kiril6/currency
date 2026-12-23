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

It compares translations and the ticked currencies. It only reads the live site.

Report the differences and ask which to copy. Change nothing before the answer. Never copy `currency.json` over without an explicit request.

Not compared: text written directly in templates (it is compiled into the bundle), CSS, images, logic, rate values.
