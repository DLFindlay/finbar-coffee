# Social quote/stat cards

`generate_card.py` renders one 1080x1080 PNG card from an entry in `data/social-quotes.json`,
using cairocffi (not a browser — no Chromium download needed).

```
pip install cairocffi --break-system-packages   # one-time, if not already installed
python3 scripts/social/generate_card.py <entry-id> <output-path.png>
```

Template direction (bold sans, no heading) was picked by David 2026-12-12 from three options;
see docs/STRATEGY.md's social-media decision log for the others and the reasoning.

The script never edits `data/social-quotes.json` itself — mark an entry's `posted.instagram` /
`posted.pinterest` date only after the upload to that platform actually succeeds, so a failed
post doesn't get silently skipped next time.
