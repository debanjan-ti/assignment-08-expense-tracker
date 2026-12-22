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
import { formatINR, formatMonthLabel, formatShortDate } from '../utils/formatters.js';

function formatCompactInr(v) {
  const rounded = Math.round(v * 100) / 100;
  if (Math.abs(rounded) >= 1000) {
    const k = rounded / 1000;
    return `₹${Number(k.toFixed(k % 1 === 0 ? 0 : 1))}k`;
  }
  return `₹${rounded}`;
}

function ChartsSection({ monthTransactions, allTransactions, selectedMonth }) {
  // 1. Pie Chart: Expenses by Category
  const categoryTotals = {};
  let totalExpense = 0;
  for (const tx of monthTransactions) {
    if (tx.type !== 'expense') continue;
    categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
    totalExpense += tx.amount;
  }
  const pieData = Object.entries(categoryTotals)
    .map(([name, value]) => ({
      name,
      value: Math.round(value * 100) / 100,
      pct: totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0,
      color: CATEGORY_COLORS[name] || '#6b7785',
    }))
    .sort((a, b) => b.value - a.value);

  // 2. Bar Chart: Income vs Expense (monthly overview across all recorded months)
  const monthlyMap = {};
  for (const tx of allTransactions) {
    const key = tx.date.slice(0, 7);
    if (!monthlyMap[key]) {
      monthlyMap[key] = {
        month: formatMonthLabel(key),
        rawKey: key,
        Income: 0,
        Expense: 0,
      };
    }
    if (tx.type === 'income') {
      monthlyMap[key].Income += tx.amount;
    } else {
      monthlyMap[key].Expense += tx.amount;
    }
  }
  const barData = Object.values(monthlyMap)
    .sort((a, b) => a.rawKey.localeCompare(b.rawKey))
    .map((m) => ({
      ...m,
      Income: Math.round(m.Income * 100) / 100,
      Expense: Math.round(m.Expense * 100) / 100,
    }));

  // 3. Line Chart: Per-day expenses trend (keyed by full YYYY-MM-DD to avoid cross-year collisions)
  const dailyMap = {};
  for (const tx of monthTransactions) {
    if (tx.type !== 'expense') continue;
    dailyMap[tx.date] = (dailyMap[tx.date] || 0) + tx.amount;
  }
  const lineData = Object.entries(dailyMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([rawDate, amount]) => ({
      rawDate,
      day:
        selectedMonth === 'ALL'
          ? rawDate.slice(2)
          : String(Number(rawDate.slice(8, 10))),
      expense: Math.round(amount * 100) / 100,
    }));

  return (
    <section className="charts-grid" aria-label="Expense analytics charts">
      <article className="panel chart-card" aria-label="Expenses by category pie chart">
        <div className="chart-head">
          <h3>Expenses by Category</h3>
          <span>{formatMonthLabel(selectedMonth)}</span>
        </div>
        {pieData.length === 0 ? (
          <p className="chart-empty">No expense entries for this selection.</p>
        ) : (
          <div className="pie-layout">
            <div className="chart-box pie-box">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="46%"
                    outerRadius="82%"
                    paddingAngle={pieData.length > 1 ? 2 : 0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [
                      `${formatINR(value)} (${totalExpense > 0 ? Math.round((value / totalExpense) * 100) : 0}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="pie-legend" aria-label="Category breakdown">
              {pieData.map((entry) => (
                <li key={entry.name}>
                  <span
                    className="legend-dot"
                    style={{ backgroundColor: entry.color }}
                    aria-hidden="true"
                  />
                  <span className="legend-name">{entry.name}</span>
                  <span className="legend-pct">{entry.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>

      <article className="panel chart-card" aria-label="Income versus expense bar chart">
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
                <XAxis dataKey="month" tick={{ fontSize: 12 }} minTickGap={16} />
                <YAxis
                  width={54}
                  tick={{ fontSize: 11 }}
                  tickFormatter={formatCompactInr}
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

      <article className="panel chart-card chart-wide" aria-label="Daily expense trend line chart">
        <div className="chart-head">
          <h3>Daily Expense Trend</h3>
          <span>Per-day spending ({formatMonthLabel(selectedMonth)})</span>
        </div>
        {lineData.length === 0 ? (
          <p className="chart-empty">No daily expense trend data yet.</p>
        ) : (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={lineData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ef" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} minTickGap={16} />
                <YAxis
                  width={62}
                  tick={{ fontSize: 11 }}
                  tickFormatter={formatCompactInr}
                />
                <Tooltip
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.rawDate
                      ? formatShortDate(payload[0].payload.rawDate)
                      : ''
                  }
                  formatter={(value) => [formatINR(value), 'Expense']}
                />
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
