import { useEffect, useMemo, useState } from 'react';
import TransactionForm from './components/TransactionForm.jsx';
import ChartsSection from './components/ChartsSection.jsx';
import TransactionList from './components/TransactionList.jsx';
import {
  buildInitialTransactions,
  EXPENSE_CATEGORIES,
  getCurrentMonthKey,
  INCOME_CATEGORIES,
} from './data/transactions.js';
import {
  exportTransactionsToCsv,
  formatINR,
  formatMonthLabel,
} from './utils/formatters.js';

const STORAGE_KEY = 'rupeewise_transactions_v1';
const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

function isValidTx(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    (item.type === 'income' || item.type === 'expense') &&
    typeof item.title === 'string' &&
    typeof item.category === 'string' &&
    typeof item.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount)
  );
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(isValidTx)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return buildInitialTransactions();
  });

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // ignore storage errors
    }
  }, [transactions]);

  const monthOptions = useMemo(() => {
    const keys = new Set(transactions.map((tx) => tx.date.slice(0, 7)));
    keys.add(getCurrentMonthKey());
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  useEffect(() => {
    if (selectedMonth !== 'ALL' && !monthOptions.includes(selectedMonth)) {
      setSelectedMonth(getCurrentMonthKey());
    }
  }, [monthOptions, selectedMonth]);

  const monthTransactions = useMemo(() => {
    if (selectedMonth === 'ALL') return transactions;
    return transactions.filter((tx) => tx.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const summary = useMemo(() => {
    const income = monthTransactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expense = monthTransactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const balance = income - expense;
    const savingsRate =
      income > 0 ? `${Math.round((balance / income) * 100)}%` : expense > 0 ? '—' : '0%';
    return { income, expense, balance, savingsRate };
  }, [monthTransactions]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...monthTransactions]
      .filter((tx) => {
        if (typeFilter !== 'All' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'All' && tx.category !== categoryFilter) return false;
        if (!query) return true;
        return (
          tx.title.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query) ||
          (tx.notes || '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monthTransactions, typeFilter, categoryFilter, searchQuery]);

  const handleAdd = (newTx) => {
    setTransactions((prev) => [newTx, ...prev]);
    const txMonth = newTx.date.slice(0, 7);
    if (selectedMonth !== 'ALL' && selectedMonth !== txMonth) {
      setSelectedMonth(txMonth);
    }
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const handleExportCsv = () => {
    exportTransactionsToCsv(
      filteredTransactions,
      `rupeewise-${selectedMonth.toLowerCase()}.csv`
    );
  };

  const handleResetDemo = () => {
    if (
      !window.confirm(
        'Reset all transactions back to the original sample dataset? This will replace your saved entries.'
      )
    ) {
      return;
    }
    setTransactions(buildInitialTransactions());
    setSelectedMonth(getCurrentMonthKey());
    setCategoryFilter('All');
    setTypeFilter('All');
    setSearchQuery('');
  };

  return (
    <div className="finance-shell">
      <header className="finance-header">
        <div className="container header-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">&#8377;</span>
            <div>
              <h1>RupeeWise</h1>
              <p>Personal Expense &amp; Income Tracker</p>
            </div>
          </div>

          <div className="header-actions">
            <label htmlFor="month-select" className="sr-only">
              Select month
            </label>
            <select
              id="month-select"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            >
              <option value="ALL">All Months</option>
              {monthOptions.map((key) => (
                <option key={key} value={key}>
                  {formatMonthLabel(key)}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleExportCsv}
              disabled={filteredTransactions.length === 0}
            >
              Export CSV
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetDemo}
            >
              Reset Demo
            </button>
          </div>
        </div>
      </header>

      <main className="container main-stack">
        <section className="kpi-grid" aria-label="Monthly summary">
          <div className="kpi-card">
            <span className="kpi-label">Total Income</span>
            <strong className="kpi-value value-income">
              {formatINR(summary.income)}
            </strong>
            <span className="kpi-note">{formatMonthLabel(selectedMonth)}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Total Expenses</span>
            <strong className="kpi-value value-expense">
              {formatINR(summary.expense)}
            </strong>
            <span className="kpi-note">{monthTransactions.length} entries logged</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Net Balance</span>
            <strong
              className={`kpi-value ${
                summary.balance >= 0 ? 'value-income' : 'value-expense'
              }`}
            >
              {formatINR(summary.balance)}
            </strong>
            <span className="kpi-note">Income minus expenses</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Savings Rate</span>
            <strong className="kpi-value">{summary.savingsRate}</strong>
            <span className="kpi-note">Share of income retained</span>
          </div>
        </section>

        <div className="workspace-grid">
          <TransactionForm onAdd={handleAdd} />
          <ChartsSection
            monthTransactions={monthTransactions}
            allTransactions={transactions}
            selectedMonth={selectedMonth}
          />
        </div>

        <section className="panel" aria-label="Transaction history">
          <div className="history-header">
            <div>
              <h2>Transactions</h2>
              <p className="history-sub">
                Showing <strong>{filteredTransactions.length}</strong> entries
                for {formatMonthLabel(selectedMonth)}
              </p>
            </div>

            <div className="history-filters">
              <input
                type="search"
                placeholder="Search title, category, notes..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
              >
                <option value="All">All Types</option>
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
              </select>
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="All">All Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <TransactionList
            transactions={filteredTransactions}
            onDelete={handleDelete}
          />
        </section>
      </main>

      <footer className="finance-footer">
        <p>
          RupeeWise Expense Tracker &middot; Data persisted in{' '}
          <code>localStorage</code> &middot; Charts powered by Recharts
        </p>
      </footer>
    </div>
  );
}

export default App;
