# Wealth Builder

A simple, private savings and investing helper for the Philippines. It runs entirely on your phone, works offline, and keeps all data on the device (browser localStorage). No account, no analytics, no external requests.

Educational only. Not financial advice. Returns are never guaranteed and past results do not predict future results. Investments can lose value.

## What it does

- Today: a daily principle card (vetted, plain wording; quotes are marked "widely quoted" because attributions are commonly repeated, not guaranteed), a snapshot, and a daily habits checklist with streak.
- Plan: "pay yourself first". Enter monthly income, pick a savings rate (10-50% or your own), split it into Savings / Investments / Emergency fund, and check off each transfer every month. The rest is your spending money.
- Emergency fund: goal in months of expenses (default 6) with progress.
- Invest: tracker for MP2 Pag-IBIG, time deposits, digital-bank savings, UITF, mutual funds, PSE stocks, index funds, bonds/RTBs, gold, crypto, business, real estate and other. Totals, gain/loss and an allocation donut chart. Net worth tab tracks assets minus debts by month.
- Grow: compound growth calculator (start amount, monthly amount, yearly return, years) with chart, year-by-year table, rule-of-72 estimate and up to 4 saved scenarios to compare. Results are projections from the numbers you type, not predictions.
- Goals: target amount and date, with the monthly saving needed.
- More: export CSV, export/import JSON backup, sample data, erase everything.

## Use on iPhone

1. Open the site in Safari.
2. Tap Share, then Add to Home Screen.
3. Open it once with signal so it can save itself. After that it works in airplane mode.

Back up regularly with More > Export JSON backup. Clearing Safari website data erases the app data.

## Files

- index.html, css/styles.css, js/app.js: the app
- sw.js: offline cache (cache-first, versioned)
- manifest.webmanifest and icons/: home-screen install

No build step. Host the folder on any static web server over HTTPS, or open index.html.

## Repo note

PNG icons are stored as icons/png.b64.json. Run python3 icons/decode-pngs.py to recreate them before deploying.
