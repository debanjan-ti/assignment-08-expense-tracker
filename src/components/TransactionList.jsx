import { formatINRExact, formatShortDate } from '../utils/formatters.js';

function TransactionList({ transactions, onDelete }) {
  if (transactions.length === 0) {
    return (
      <div className="empty-list">
        <p className="empty-title">No matching transactions</p>
        <p>Adjust your filters or add a new income/expense entry.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="tx-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Type</th>
            <th className="align-right">Amount</th>
            <th className="align-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td className="nowrap muted-cell">{formatShortDate(tx.date)}</td>
              <td>
                <p className="tx-title-cell">{tx.title}</p>
                {tx.notes && <p className="tx-note-cell">{tx.notes}</p>}
              </td>
              <td className="nowrap">
                <span className="cat-badge">{tx.category}</span>
              </td>
              <td className="nowrap">
                <span className={`type-badge badge-${tx.type}`}>
                  {tx.type === 'income' ? 'Income' : 'Expense'}
                </span>
              </td>
              <td
                className={`align-right nowrap amount-cell amount-${tx.type}`}
              >
                {tx.type === 'income' ? '+' : '−'} {formatINRExact(tx.amount)}
              </td>
              <td className="align-right">
                <button
                  type="button"
                  className="btn-delete"
                  aria-label={`Delete ${tx.title}`}
                  onClick={() => {
                    if (window.confirm(`Delete "${tx.title}" (${formatINRExact(tx.amount)})?`)) {
                      onDelete(tx.id);
                    }
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionList;
