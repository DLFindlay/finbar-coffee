# Link exchanges — reciprocal backlink agreements

Standing record of every reciprocal link-swap arrangement Finbar Coffee has made (one site links to
us, we link to them), so the weekly "Link exchange health check" scheduled task has something to
check and update. Add a row the moment an agreement is made, even before the link is confirmed live
— update `Status` as it moves through the workflow.

Status values: `pending` (agreed, not yet live on one or both sides), `live` (confirmed on both
sides, dofollow), `nofollow` (live but marked nofollow/sponsored/ugc — flag to the partner), `broken`
(link removed or 404 on their side — flag to the partner), `ended` (arrangement concluded).

| Partner | Our link to them (URL / anchor) | Their link to us (where / anchor) | Dofollow? | Status | Last checked | Notes |
|---|---|---|---|---|---|---|
| Juan José Coffee Co. (juanjosecoffee.com) | Planned: mention + affiliate link in our packaged/flavored coffee buying guide | Planned: their affiliate partners page, once live | Unconfirmed | pending | 2026-12-13 | Agreement not yet finalized — our 2026-12-13 reply made the reciprocal link a hard condition of proceeding and asked for a firm go-live date. Nothing to check yet; add the real URL and re-check once Juan confirms. |

## How the weekly check works

Each run of the scheduled task:
1. Reads this table.
2. For every row with `Status` of `live` or `nofollow` (skip `pending`, `broken` already-flagged, and
   `ended`), fetches the partner's page where our link is supposed to appear and confirms:
   - the link to finbarcoffee.com is still present, and
   - it has no `rel="nofollow"`, `rel="sponsored"` or `rel="ugc"` (i.e. it's a normal dofollow link,
     per the terms each exchange was agreed on).
3. Updates `Status` and `Last checked` for each row, and appends a one-line dated note under this
   section for anything that changed (went missing, went nofollow, or a `pending` row that's now
   confirmed live with its real URLs filled in).
4. Commits and pushes the updated table (same git workflow as the rest of this repo: fetch the
   deploy branch, rebase onto `FETCH_HEAD`, push).

### Run log

- **2026-12-14:** Ran the weekly check. No rows are `live` or `nofollow` yet — the only row
  (Juan José Coffee Co.) is still `pending`, with no indication the agreement has been confirmed
  since the last run, so nothing was fetched or changed this week.
- **2026-12-21:** Ran the weekly check. Still only one row (Juan José Coffee Co.), still `pending`
  with no new context confirming it's gone live, so nothing was fetched or changed — no `live`/
  `nofollow` rows exist yet to verify.
- **2026-12-22:** Ran the weekly check. Still only one row (Juan José Coffee Co.), still `pending`
  with no new context confirming it's gone live, so nothing was fetched or changed — no `live`/
  `nofollow` rows exist yet to verify.
- **2026-12-24:** Ran the weekly check. Still only one row (Juan José Coffee Co.), still `pending`
  with no new context confirming it's gone live, so nothing was fetched or changed — no `live`/
  `nofollow` rows exist yet to verify.
- **2026-12-28:** Ran the weekly check. Still only one row (Juan José Coffee Co.), still `pending`
  with no new context confirming it's gone live, so nothing was fetched or changed — no `live`/
  `nofollow` rows exist yet to verify.
