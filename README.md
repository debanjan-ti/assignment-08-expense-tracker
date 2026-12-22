# Assignment 8 — Expense Tracker

A responsive personal finance SPA (*RupeeWise*) for tracking, categorizing, filtering, exporting, and visualizing income and expenses in **INR (`₹`)**.

## Live Demo
- **Deployment:** https://debanjan-ti.github.io/assignment-08-expense-tracker/
- **Repository:** https://github.com/debanjan-ti/assignment-08-expense-tracker

## Features
- Controlled transaction form to add **Income** and **Expense** entries with validation
- Delete transactions, search by title/category/notes, and filter by month, type, and category
- Monthly KPI summary: **Total Income**, **Total Expenses**, **Net Balance**, and **Savings Rate**
- **3 Interactive Recharts Charts**:
  - **Pie Chart** — Expenses by Category
  - **Bar Chart** — Income vs Expense (monthly comparison)
  - **Line Chart** — Per-day expenses trend
- **Export CSV** download for filtered transactions
- Automatic **`localStorage`** persistence with a *Reset Demo* option (22 sample INR entries)

## Tech Stack
- React 18
- Recharts
- Vite 6

## Run Locally
```bash
npm install
npm run dev
```
