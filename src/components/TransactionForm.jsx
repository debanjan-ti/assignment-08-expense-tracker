import { useState } from 'react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/transactions.js';

function getTodayDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function createTxId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `tx-${crypto.randomUUID()}`;
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function TransactionForm({ onAdd }) {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [date, setDate] = useState(getTodayDate());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const nextList =
      nextType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    setCategory(nextList[0]);
    if (error) setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    const roundedAmount = Math.round(numericAmount * 100) / 100;

    if (!title.trim()) {
      setError('Please enter a description or title.');
      return;
    }
    if (!Number.isFinite(numericAmount) || roundedAmount < 0.01) {
      setError('Enter a valid amount of at least ₹0.01.');
      return;
    }
    if (roundedAmount > 100000000) {
      setError('Amount exceeds the supported maximum (₹10,00,00,000).');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Please pick a valid transaction date.');
      return;
    }

    onAdd({
      id: createTxId(),
      type,
      title: title.trim(),
      amount: roundedAmount,
      category,
      date,
      notes: notes.trim(),
    });

    setTitle('');
    setAmount('');
    setNotes('');
    setError('');
  };

  return (
    <section className="panel form-card" aria-label="Add transaction">
      <h2>Add Transaction</h2>

      <div className="type-toggle" role="group" aria-label="Transaction type">
        <button
          type="button"
          className={type === 'expense' ? 'type-btn expense active' : 'type-btn'}
          aria-pressed={type === 'expense'}
          onClick={() => handleTypeChange('expense')}
        >
          Expense
        </button>
        <button
          type="button"
          className={type === 'income' ? 'type-btn income active' : 'type-btn'}
          aria-pressed={type === 'income'}
          onClick={() => handleTypeChange('income')}
        >
          Income
        </button>
      </div>

      <form className="tx-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="field">
          <label htmlFor="tx-title">Title *</label>
          <input
            id="tx-title"
            type="text"
            aria-required="true"
            placeholder={
              type === 'expense'
                ? 'e.g., Metro pass, Groceries'
                : 'e.g., Freelance project'
            }
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError('');
            }}
          />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="tx-amount">Amount (&#8377;) *</label>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              aria-required="true"
              placeholder="0"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                if (error) setError('');
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="tx-date">Date *</label>
            <input
              id="tx-date"
              type="date"
              aria-required="true"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                if (error) setError('');
              }}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="tx-category">Category</label>
          <select
            id="tx-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="tx-notes">Notes (optional)</label>
          <input
            id="tx-notes"
            type="text"
            placeholder="Short note or payment method"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <button
          type="submit"
          className={
            type === 'expense' ? 'btn btn-expense btn-full' : 'btn btn-income btn-full'
          }
        >
          + Add {type === 'expense' ? 'Expense' : 'Income'}
        </button>
      </form>
    </section>
  );
}

export default TransactionForm;
