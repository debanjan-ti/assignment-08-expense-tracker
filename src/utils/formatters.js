const inrFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrPreciseFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value) {
  return inrFmt.format(value || 0);
}

export function formatINRExact(value) {
  return inrPreciseFmt.format(value || 0);
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatMonthLabel(monthKey) {
  if (monthKey === 'ALL') return 'All Months';
  const [year, month] = monthKey.split('-');
  const label = MONTHS[Number(month) - 1];
  return label ? `${label} ${year}` : monthKey;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  const label = MONTHS[Number(month) - 1];
  return label ? `${Number(day)} ${label} ${year}` : dateStr;
}

function escapeCsvCell(value) {
  let str = String(value ?? '');
  // Neutralize spreadsheet formula injection in Excel / Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCsv(transactions, filename) {
  const headers = ['ID', 'Date', 'Type', 'Title', 'Category', 'Amount (INR)', 'Notes'];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    tx.type,
    tx.title,
    tx.category,
    tx.amount,
    tx.notes || '',
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
