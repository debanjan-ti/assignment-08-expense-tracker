export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Groceries',
  'Transport',
  'Rent & Housing',
  'Utilities',
  'Education',
  'Shopping',
  'Entertainment',
  'Health',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Allowance',
  'Scholarship',
  'Investments',
  'Other',
];

export const CATEGORY_COLORS = {
  'Food & Dining': '#d96b43',
  Groceries: '#2b8a6e',
  Transport: '#3b6ea5',
  'Rent & Housing': '#6c5ce7',
  Utilities: '#c48a28',
  Education: '#1f7a8c',
  Shopping: '#b84b7a',
  Entertainment: '#7b61a8',
  Health: '#cf4c4c',
  Other: '#6b7785',
};

function monthPrefix(offsetMonths = 0) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offsetMonths);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getCurrentMonthKey() {
  return monthPrefix(0);
}

export function buildInitialTransactions() {
  const curr = monthPrefix(0);
  const prev = monthPrefix(-1);

  return [
    { id: 'tx-1', type: 'income', title: 'Monthly Stipend', amount: 22000, category: 'Salary', date: `${curr}-01`, notes: 'Primary monthly credit' },
    { id: 'tx-2', type: 'income', title: 'React Frontend Gig', amount: 8500, category: 'Freelance', date: `${curr}-10`, notes: 'Portfolio website task' },
    { id: 'tx-3', type: 'expense', title: 'PG Room Rent', amount: 7500, category: 'Rent & Housing', date: `${curr}-02`, notes: 'Monthly accommodation' },
    { id: 'tx-4', type: 'expense', title: 'Supermarket Groceries', amount: 2150, category: 'Groceries', date: `${curr}-03`, notes: 'Rice, dairy, veggies' },
    { id: 'tx-5', type: 'expense', title: 'Metro & Auto Pass', amount: 840, category: 'Transport', date: `${curr}-05`, notes: 'Commute top-up' },
    { id: 'tx-6', type: 'expense', title: 'Electricity & Wi-Fi Bill', amount: 1480, category: 'Utilities', date: `${curr}-06`, notes: 'Broadband + power' },
    { id: 'tx-7', type: 'expense', title: 'Lunch with Friends', amount: 680, category: 'Food & Dining', date: `${curr}-08`, notes: 'Campus cafe' },
    { id: 'tx-8', type: 'expense', title: 'Course Reference Book', amount: 560, category: 'Education', date: `${curr}-11`, notes: 'React & JS guide' },
    { id: 'tx-9', type: 'expense', title: 'Weekly Groceries', amount: 1320, category: 'Groceries', date: `${curr}-13`, notes: 'Fruits & essentials' },
    { id: 'tx-10', type: 'expense', title: 'Winter Jacket', amount: 2499, category: 'Shopping', date: `${curr}-14`, notes: 'Seasonal apparel' },
    { id: 'tx-11', type: 'expense', title: 'Movie Night', amount: 480, category: 'Entertainment', date: `${curr}-16`, notes: 'Evening show ticket' },
    { id: 'tx-12', type: 'expense', title: 'Pharmacy Checkup', amount: 420, category: 'Health', date: `${curr}-18`, notes: 'Routine vitamins' },
    { id: 'tx-13', type: 'expense', title: 'Dinner Takeout', amount: 590, category: 'Food & Dining', date: `${curr}-20`, notes: 'Weekend meal' },
    { id: 'tx-14', type: 'expense', title: 'Local Cab Rides', amount: 360, category: 'Transport', date: `${curr}-21`, notes: 'Rainy day commute' },

    // Previous month records for multi-month Bar Chart comparison
    { id: 'tx-15', type: 'income', title: 'Monthly Stipend', amount: 22000, category: 'Salary', date: `${prev}-01`, notes: 'Primary monthly credit' },
    { id: 'tx-16', type: 'income', title: 'Family Allowance', amount: 3500, category: 'Allowance', date: `${prev}-05`, notes: 'Support transfer' },
    { id: 'tx-17', type: 'expense', title: 'PG Room Rent', amount: 7500, category: 'Rent & Housing', date: `${prev}-02`, notes: 'Monthly accommodation' },
    { id: 'tx-18', type: 'expense', title: 'Monthly Groceries', amount: 3200, category: 'Groceries', date: `${prev}-08`, notes: 'Staples & snacks' },
    { id: 'tx-19', type: 'expense', title: 'Utilities & Mobile', amount: 1620, category: 'Utilities', date: `${prev}-10`, notes: 'Broadband + recharge' },
    { id: 'tx-20', type: 'expense', title: 'Cafe & Dining Out', amount: 1940, category: 'Food & Dining', date: `${prev}-15`, notes: 'Group hangout' },
    { id: 'tx-21', type: 'expense', title: 'Train Tickets', amount: 1180, category: 'Transport', date: `${prev}-19`, notes: 'Home visit' },
    { id: 'tx-22', type: 'expense', title: 'Online Workshop', amount: 999, category: 'Education', date: `${prev}-22`, notes: 'Frontend bootcamp' },
  ];
}
