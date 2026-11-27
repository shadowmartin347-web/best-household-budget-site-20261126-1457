# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/shadowmartin347-web/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/shadowmartin347-web/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

NestBudget — a household budget planner that runs entirely in the browser. Track income and spending, set a budget for each category, save toward goals, and see where the money goes each month — with real figures for the Rivera household, November 2026, and every control doing what it says.

## What it does

- **Dashboard** — income, spending, savings and money left for November at a glance, a donut chart of spending by category, budget progress, an income-vs-spending trend for Jan–Nov 2026, the closest savings goal, and recent transactions.
- **Transactions** — the full list for the month with add, edit and delete, plus filters by type and category and a search box. Totals for the filtered list update as you type.
- **Budgets** — a monthly plan for ten categories, with spending drawn against each budget line, over-budget flags, and inline editing of any budget amount.
- **Savings goals** — four goals with targets, dates and progress bars; add a contribution to any goal, or start a new one.
- **Reports** — each month against the previous one, biggest expenses, top categories and a spending trend, with a month switcher for September, October and November 2026.

Everything is stored in the browser's localStorage on the household's own device; nothing is sent anywhere. The figures ship as realistic sample data and can be reset from the Transactions page.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests: `app/` is plain static files.

## Layout

- `app/index.html` — page shell, navigation and footer
- `app/style.css` — the whole design, system fonts only
- `app/data.js` — sample data and the localStorage store
- `app/format.js` — money and date formatting
- `app/charts.js` — hand-drawn SVG donut, bar and line charts
- `app/views.js` — one render function per page
- `app/main.js` — hash router and all interactions
- `main.ts` — hands app/ and screenshots/ in and writes dossier.json
- `serve.ts` — tiny static server for local testing
- `capture.mjs` — screenshot driver (reads shots.json)

---

<sub>Entered on [make.fun](https://make.fun/?ref=82qd6wet&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
