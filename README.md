# Hearth Ledger — Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sosissausage35-collab/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sosissausage35-collab/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site for the Alvarez family — Maya and Daniel,
with Sofia (9) and Leo (6) — built for the
[make.fun bounty "Make the best household budget site"](https://make.fun/bounty/best-household-budget-site-20261126-1457).
It runs entirely in the browser from its own static files: no build step, no
network requests, on desktop and on a phone.

## What it does

- **Dashboard** — November 2026 at a glance: income in ($6,850), spent
  ($5,219.37), left over ($1,630.63), a donut of where the money went, and
  income-vs-spending bars for June–November.
- **Transactions** — all 44 entries for the month, with category and text
  filters. Add a transaction and every page updates; delete one the same way.
- **Budget** — twelve envelopes with budget vs actual meters. Dining out is
  the one category over its limit ($267.50 against $240); any limit can be
  edited in place.
- **Savings goals** — four goals ($14,750 saved toward $30,200), with
  add-money contributions, new goals, and removal.
- **Monthly planner** — the month's bills with paid toggles, the 50/30/20
  split against this month's real figures, and the income sources.
- **Insights** — what the numbers themselves say, plus five habits that keep
  this budget working.

Everything you enter is kept in the browser's localStorage — nothing leaves
the device. A month picker in the header shows the totals for June–October
too; the full transaction ledger is kept for November 2026.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Open `app/index.html` directly in a browser works as well.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-frontend.ts`, unchanged from the kit).

## Layout

| File | Job |
| --- | --- |
| `app/index.html` | Shell: header, navigation, month picker, footer |
| `app/style.css` | The whole design system |
| `app/data.js` | Seed data: the example household, months, transactions, goals, bills |
| `app/store.js` | State, localStorage, and every mutation |
| `app/format.js` | Money and date formatting |
| `app/charts.js` | Hand-drawn SVG donut and bar charts |
| `app/views.js` | One function per page |
| `app/main.js` | Hash router and event wiring |
| `main.ts` | The hand-in program |
| `serve.ts` | Tiny static server for local testing |

## License

MIT — see [LICENSE](LICENSE).
