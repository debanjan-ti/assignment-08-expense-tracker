import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORY_COLORS } from '../data/transactions.js';
import { formatINR, formatMonthLabel } from '../utils/formatters.js';

function ChartsSection({ monthTransactions, allTransactions, selectedMonth }) {
  // 1. Pie Chart: Expenses by Category
  const categoryTotals = {};
  for (const tx of monthTransactions) {
    if (tx.type !== 'expense') continue;
    categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
  }
  const pieData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // 2. Bar Chart: Income vs Expense (monthly overview across all recorded months)
  const monthlyMap = {};
  for (const tx of allTransactions) {
    const key = tx.date.slice(0, 7);
    if (!monthlyMap[key]) {
      monthlyMap[key] = { month: formatMonthLabel(key), rawKey: key, Income: 0, Expense: 0 };
    }
    if (tx.type === 'income') {
      monthlyMap[key].Income += tx.amount;
    } else {
      monthlyMap[key].Expense += tx.amount;
    }
  }
  const barData = Object.values(monthlyMap).sort((a, b) =>
    a.rawKey.localeCompare(b.rawKey)
  );

  // 3. Line Chart: Per-day expenses trend
  const dailyMap = {};
  for (const tx of monthTransactions) {
    if (tx.type !== 'expense') continue;
    const dayKey = tx.date;
    dailyMap[dayKey] = (dailyMap[dayKey] || 0) + tx.amount;
  }
  const lineData = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({
      day: date.slice(5),
      expense: amount,
    }));

  return (
    <section className="charts-grid" aria-label="Expense analytics charts">
      <article className="panel chart-card">
        <div className="chart-head">
          <h3>Expenses by Category</h3>
          <span>{formatMonthLabel(selectedMonth)}</span>
        </div>
        {pieData.length === 0 ? (
          <p className="chart-empty">No expense entries for this selection.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[entry.name] || '#6b7785'}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatINR(value)} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>

      <article className="panel chart-card">
        <div className="chart-head">
          <h3>Income vs Expense</h3>
          <span>Monthly Comparison</span>
        </div>
        {barData.length === 0 ? (
          <p className="chart-empty">Add transactions to compare months.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ef" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value) => formatINR(value)} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Income" fill="#1d7a5f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#c94b4b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>

      <article className="panel chart-card chart-wide">
        <div className="chart-head">
          <h3>Daily Expense Trend</h3>
          <span>Per-day spending ({formatMonthLabel(selectedMonth)})</span>
        </div>
        {lineData.length === 0 ? (
          <p className="chart-empty">No daily expense trend data yet.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ef" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip formatter={(value) => [formatINR(value), 'Expense']} />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="#3b5b92"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#3b5b92' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </article>
    </section>
  );
}

export default ChartsSection;
