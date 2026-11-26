// Hearth — demo household data and local state.
// Every figure below is the Alvarez household's November 2026 ledger.
// Category totals here are the exact sums of the transactions listed,
// so the dashboard, budget and reports pages can never disagree.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: '2 adults + 1 child (Mia, 8)',
  month: 'November 2026',
  monthKey: '2026-11',
  income: 4850,
};

export const CATEGORIES = [
  { key: 'housing', label: 'Housing', planned: 1450, group: 'needs', color: '#8a5a3b' },
  { key: 'groceries', label: 'Groceries', planned: 620, group: 'needs', color: '#5b7a4a' },
  { key: 'transport', label: 'Transport', planned: 310, group: 'needs', color: '#4a6b8a' },
  { key: 'utilities', label: 'Utilities', planned: 240, group: 'needs', color: '#7a6a9a' },
  { key: 'dining', label: 'Dining out', planned: 180, group: 'wants', color: '#c07a2a' },
  { key: 'entertainment', label: 'Entertainment', planned: 120, group: 'wants', color: '#a04a6a' },
  { key: 'health', label: 'Health', planned: 150, group: 'needs', color: '#3d8a7a' },
  { key: 'clothing', label: 'Clothing', planned: 90, group: 'wants', color: '#8a7a3d' },
  { key: 'savings', label: 'Savings transfers', planned: 500, group: 'savings', color: '#2f6b4f' },
  { key: 'misc', label: 'Miscellaneous', planned: 140, group: 'wants', color: '#8a8a7a' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

// November 2026 ledger: 45 transactions. Amounts are positive; `type`
// says whether money came in or went out. Category sums (checked):
// housing 1450.00, groceries 648.75, transport 296.40, utilities 240.00,
// dining 196.30, entertainment 108.49, health 150.00, clothing 74.60,
// savings 500.00, misc 152.75 — expenses 3817.29, income 4850.00.
export const DEMO_TRANSACTIONS = [
  { id: 1, date: '2026-11-01', desc: 'Salary — November (Ana)', cat: 'income', amount: 4600.00, type: 'income' },
  { id: 2, date: '2026-11-01', desc: 'November rent — Maple Court flat', cat: 'housing', amount: 1422.00, type: 'expense' },
  { id: 3, date: '2026-11-01', desc: 'Transfer to emergency fund', cat: 'savings', amount: 300.00, type: 'expense' },
  { id: 4, date: '2026-11-02', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 142.50, type: 'expense' },
  { id: 5, date: '2026-11-02', desc: 'Fuel — Shell station', cat: 'transport', amount: 62.40, type: 'expense' },
  { id: 6, date: '2026-11-03', desc: "Renter's insurance", cat: 'housing', amount: 28.00, type: 'expense' },
  { id: 7, date: '2026-11-03', desc: 'Dinner — Trattoria Roma', cat: 'dining', amount: 42.60, type: 'expense' },
  { id: 8, date: '2026-11-04', desc: 'Electricity — City Power', cat: 'utilities', amount: 96.40, type: 'expense' },
  { id: 9, date: '2026-11-04', desc: 'Household supplies — cleaning', cat: 'misc', amount: 62.00, type: 'expense' },
  { id: 10, date: '2026-11-05', desc: 'Streaming — StreamFlix', cat: 'entertainment', amount: 15.99, type: 'expense' },
  { id: 11, date: '2026-11-06', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 118.20, type: 'expense' },
  { id: 12, date: '2026-11-06', desc: 'Pharmacy — prescriptions', cat: 'health', amount: 65.00, type: 'expense' },
  { id: 13, date: '2026-11-07', desc: 'Fuel — BP station', cat: 'transport', amount: 58.75, type: 'expense' },
  { id: 14, date: '2026-11-07', desc: 'Cinema — family film night', cat: 'entertainment', amount: 42.00, type: 'expense' },
  { id: 15, date: '2026-11-08', desc: 'Lunch — Corner Cafe', cat: 'dining', amount: 38.25, type: 'expense' },
  { id: 16, date: '2026-11-08', desc: 'Winter jacket — Mia', cat: 'clothing', amount: 54.80, type: 'expense' },
  { id: 17, date: '2026-11-09', desc: 'Weekly shop — FreshChoice', cat: 'groceries', amount: 96.75, type: 'expense' },
  { id: 18, date: '2026-11-09', desc: 'Water — City Water', cat: 'utilities', amount: 58.20, type: 'expense' },
  { id: 19, date: '2026-11-10', desc: 'Dentist check-up copay', cat: 'health', amount: 45.00, type: 'expense' },
  { id: 20, date: '2026-11-11', desc: 'Fuel + car wash', cat: 'transport', amount: 71.20, type: 'expense' },
  { id: 21, date: '2026-11-11', desc: 'Gift — birthday present', cat: 'misc', amount: 44.50, type: 'expense' },
  { id: 22, date: '2026-11-12', desc: 'Broadband — FiberNet', cat: 'utilities', amount: 59.00, type: 'expense' },
  { id: 23, date: '2026-11-12', desc: 'Takeaway — Thai Orchid', cat: 'dining', amount: 51.40, type: 'expense' },
  { id: 24, date: '2026-11-13', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 104.30, type: 'expense' },
  { id: 25, date: '2026-11-14', desc: 'Salary — freelance design project', cat: 'income', amount: 250.00, type: 'income' },
  { id: 26, date: '2026-11-14', desc: 'Monthly bus pass — Mia', cat: 'transport', amount: 45.00, type: 'expense' },
  { id: 27, date: '2026-11-14', desc: 'Bookshop — two paperbacks', cat: 'entertainment', amount: 28.50, type: 'expense' },
  { id: 28, date: '2026-11-15', desc: 'Mobile — two lines', cat: 'utilities', amount: 26.40, type: 'expense' },
  { id: 29, date: '2026-11-15', desc: 'Transfer to holiday fund', cat: 'savings', amount: 200.00, type: 'expense' },
  { id: 30, date: '2026-11-16', desc: 'Weekly shop — FreshChoice', cat: 'groceries', amount: 88.90, type: 'expense' },
  { id: 31, date: '2026-11-16', desc: 'Socks and underwear', cat: 'clothing', amount: 12.30, type: 'expense' },
  { id: 32, date: '2026-11-17', desc: 'Coffee and cake — Bean House', cat: 'dining', amount: 27.80, type: 'expense' },
  { id: 33, date: '2026-11-18', desc: 'Fuel — Shell station', cat: 'transport', amount: 34.05, type: 'expense' },
  { id: 34, date: '2026-11-18', desc: 'Vitamins and first aid', cat: 'health', amount: 25.00, type: 'expense' },
  { id: 35, date: '2026-11-19', desc: 'Music streaming — TuneWave', cat: 'entertainment', amount: 10.00, type: 'expense' },
  { id: 36, date: '2026-11-19', desc: 'Stationery and postage', cat: 'misc', amount: 26.25, type: 'expense' },
  { id: 37, date: '2026-11-20', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 73.50, type: 'expense' },
  { id: 38, date: '2026-11-21', desc: "Pizza night — Mario's", cat: 'dining', amount: 21.25, type: 'expense' },
  { id: 39, date: '2026-11-22', desc: 'Arcade — Saturday outing', cat: 'entertainment', amount: 12.00, type: 'expense' },
  { id: 40, date: '2026-11-23', desc: 'T-shirt — market stall', cat: 'clothing', amount: 7.50, type: 'expense' },
  { id: 41, date: '2026-11-24', desc: 'Bakery and pantry top-up', cat: 'groceries', amount: 24.60, type: 'expense' },
  { id: 42, date: '2026-11-24', desc: 'Eye drops and plasters', cat: 'health', amount: 15.00, type: 'expense' },
  { id: 43, date: '2026-11-25', desc: 'Parking — city centre', cat: 'transport', amount: 25.00, type: 'expense' },
  { id: 44, date: '2026-11-26', desc: 'Lunch — sandwich bar', cat: 'dining', amount: 15.00, type: 'expense' },
  { id: 45, date: '2026-11-27', desc: 'Laundry and dry cleaning', cat: 'misc', amount: 20.00, type: 'expense' },
];

// Monthly history, June–October 2026. November is always computed live
// from the ledger above, so the charts can never drift from the ledger.
export const MONTH_HISTORY = [
  { key: '2026-06', label: 'Jun', income: 4850.00, spending: 3241.10 },
  { key: '2026-07', label: 'Jul', income: 4850.00, spending: 3418.55 },
  { key: '2026-08', label: 'Aug', income: 4975.00, spending: 3562.20 },
  { key: '2026-09', label: 'Sep', income: 4850.00, spending: 3198.40 },
  { key: '2026-10', label: 'Oct', income: 4850.00, spending: 3304.75 },
];

export const DEMO_GOALS = [
  { id: 'emergency', name: 'Emergency fund', note: 'Six months of essential bills, kept in a separate savings account.', target: 6000, saved: 4250, targetDate: '2027-06' },
  { id: 'holiday', name: 'Family holiday', note: 'A week by the coast next spring — train, cottage and food.', target: 1800, saved: 1120, targetDate: '2027-04' },
  { id: 'car', name: 'New car', note: 'Replacing the 2011 hatchback before its next inspection.', target: 8000, saved: 2300, targetDate: '2027-12' },
];

export const UPCOMING_BILLS = [
  { date: '2026-12-01', desc: 'Rent — Maple Court flat', amount: 1450.00 },
  { date: '2026-12-05', desc: 'Electricity — City Power (estimate)', amount: 96.40 },
  { date: '2026-12-09', desc: 'Water — City Water', amount: 58.20 },
  { date: '2026-12-12', desc: 'Broadband — FiberNet', amount: 59.00 },
  { date: '2026-12-15', desc: 'Mobile — two lines', amount: 26.40 },
  { date: '2026-12-18', desc: 'Streaming — StreamFlix', amount: 15.99 },
];

// ---- Local state (persisted in the browser only) -------------------------

const STORAGE_KEY = 'hearth-budget-v1';

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { added: [], planned: {}, goalExtra: {} };
    const parsed = JSON.parse(raw);
    return {
      added: Array.isArray(parsed.added) ? parsed.added : [],
      planned: parsed.planned && typeof parsed.planned === 'object' ? parsed.planned : {},
      goalExtra: parsed.goalExtra && typeof parsed.goalExtra === 'object' ? parsed.goalExtra : {},
    };
  } catch {
    return { added: [], planned: {}, goalExtra: {} };
  }
}

function writeStored(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the demo data still works, edits just
    // do not survive a reload.
  }
}

export const store = {
  state: readStored(),
  save() { writeStored(this.state); },
  reset() {
    this.state = { added: [], planned: {}, goalExtra: {} };
    writeStored(this.state);
  },
};

export function allTransactions() {
  return [...DEMO_TRANSACTIONS, ...store.state.added].sort(
    (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id),
  );
}

export function nextTxId() {
  const ids = allTransactions().map((t) => t.id);
  return (ids.length ? Math.max(...ids) : 0) + 1;
}

export function addTransaction(tx) {
  store.state.added.push(tx);
  store.save();
}

export function plannedAmount(catKey) {
  const override = store.state.planned[catKey];
  if (typeof override === 'number' && Number.isFinite(override) && override >= 0) return override;
  return CATEGORY_MAP[catKey].planned;
}

export function setPlanned(catKey, amount) {
  store.state.planned[catKey] = amount;
  store.save();
}

export function goalSaved(goal) {
  const extra = store.state.goalExtra[goal.id] || 0;
  return goal.saved + extra;
}

export function addToGoal(goalId, amount) {
  store.state.goalExtra[goalId] = (store.state.goalExtra[goalId] || 0) + amount;
  store.save();
}

// ---- Shared arithmetic (one source of truth for every page) --------------

export function sumByCategory(transactions) {
  const totals = Object.fromEntries(CATEGORIES.map((c) => [c.key, 0]));
  for (const tx of transactions) {
    if (tx.type === 'expense' && totals[tx.cat] !== undefined) {
      totals[tx.cat] = Math.round((totals[tx.cat] + tx.amount) * 100) / 100;
    }
  }
  return totals;
}

export function monthTotals(transactions) {
  let income = 0;
  let spending = 0; // spending excludes savings transfers
  let transfers = 0;
  for (const tx of transactions) {
    if (tx.type === 'income') income += tx.amount;
    else if (tx.cat === 'savings') transfers += tx.amount;
    else spending += tx.amount;
  }
  income = Math.round(income * 100) / 100;
  spending = Math.round(spending * 100) / 100;
  transfers = Math.round(transfers * 100) / 100;
  const saved = Math.round((income - spending) * 100) / 100;
  return { income, spending, transfers, saved };
}

export function monthsBack(n) {
  return Math.max(1, Math.min(24, n));
}

export function monthsUntil(targetYm, fromYm = '2026-11') {
  const [ty, tm] = targetYm.split('-').map(Number);
  const [fy, fm] = fromYm.split('-').map(Number);
  return Math.max(1, (ty - fy) * 12 + (tm - fm));
}

export function formatMoney(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}
