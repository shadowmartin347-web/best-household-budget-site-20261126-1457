// NestBudget data — the Rivera household, November 2026.
// All figures are realistic sample data shipped with the site. The household
// can edit every figure in the browser; edits are kept in localStorage on
// their own device and never leave it.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1d4ed8' },
  { id: 'groceries', label: 'Groceries', color: '#15803d' },
  { id: 'transport', label: 'Transport', color: '#b45309' },
  { id: 'utilities', label: 'Utilities', color: '#4f46e5' },
  { id: 'dining', label: 'Dining out', color: '#be185d' },
  { id: 'entertainment', label: 'Entertainment', color: '#7c3aed' },
  { id: 'health', label: 'Health', color: '#0f766e' },
  { id: 'education', label: 'Education', color: '#c2410c' },
  { id: 'clothing', label: 'Clothing', color: '#a21caf' },
  { id: 'other', label: 'Other', color: '#78716c' },
];

export const MONTHS = [
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
];

export const CURRENT_MONTH = '2026-11';

export const DEFAULT_BUDGETS = {
  housing: 1500,
  groceries: 650,
  transport: 340,
  utilities: 260,
  dining: 220,
  entertainment: 150,
  health: 180,
  education: 220,
  clothing: 120,
  other: 150,
};

export const DEFAULT_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4350, due: 'June 2027', note: 'Six months of essentials, kept in a high-yield savings account.' },
  { id: 'g2', name: 'Summer holiday — Lisbon', target: 2800, saved: 1640, due: 'May 2027', note: 'Flights for four, a week in an apartment, and spending money.' },
  { id: 'g3', name: 'Replace the fridge', target: 1400, saved: 920, due: 'February 2027', note: 'The current one is 11 years old and hums louder every month.' },
  { id: 'g4', name: 'Maya’s college fund', target: 10000, saved: 2310, due: 'August 2029', note: 'Monthly deposit of $150, plus birthday money from grandparents.' },
];

// Monthly totals for the trend chart (Jan–Nov 2026, spent vs income).
export const MONTHLY_HISTORY = [
  { month: 'Jan', income: 5120, spent: 3480 },
  { month: 'Feb', income: 5120, spent: 3210 },
  { month: 'Mar', income: 5340, spent: 3890 },
  { month: 'Apr', income: 5120, spent: 3540 },
  { month: 'May', income: 5480, spent: 3720 },
  { month: 'Jun', income: 5120, spent: 3410 },
  { month: 'Jul', income: 5210, spent: 3980 },
  { month: 'Aug', income: 5120, spent: 3350 },
  { month: 'Sep', income: 5380, spent: 3610 },
  { month: 'Oct', income: 5470, spent: 3520 },
  { month: 'Nov', income: 5470, spent: 3446 },
];

const SEED_TRANSACTIONS = [
  // November 2026 income
  { id: 't01', date: '2026-11-01', description: 'Salary — Daniel Rivera', category: 'income', amount: 3420 },
  { id: 't02', date: '2026-11-01', description: 'Salary — Priya Rivera', category: 'income', amount: 1430 },
  { id: 't03', date: '2026-11-08', description: 'Freelance design — Priya', category: 'income', amount: 420 },
  { id: 't04', date: '2026-11-15', description: 'Freelance design — Priya', category: 'income', amount: 200 },
  // November 2026 spending
  { id: 't05', date: '2026-11-01', description: 'Mortgage payment', category: 'housing', amount: -1450 },
  { id: 't06', date: '2026-11-02', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -148 },
  { id: 't07', date: '2026-11-03', description: 'Electricity — City Power', category: 'utilities', amount: -132 },
  { id: 't08', date: '2026-11-04', description: 'Bus passes (2 adults)', category: 'transport', amount: -96 },
  { id: 't09', date: '2026-11-05', description: 'School lunches — Maya & Leo', category: 'education', amount: -64 },
  { id: 't10', date: '2026-11-06', description: 'Dinner at Nonna’s', category: 'dining', amount: -58 },
  { id: 't11', date: '2026-11-07', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -121 },
  { id: 't12', date: '2026-11-08', description: 'Petrol — Shell', category: 'transport', amount: -52 },
  { id: 't13', date: '2026-11-09', description: 'Internet + mobile', category: 'utilities', amount: -89 },
  { id: 't14', date: '2026-11-10', description: 'Pharmacy — cold medicine', category: 'health', amount: -34 },
  { id: 't15', date: '2026-11-11', description: 'Cinema night — family of four', category: 'entertainment', amount: -46 },
  { id: 't16', date: '2026-11-12', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -139 },
  { id: 't17', date: '2026-11-13', description: 'Leo’s football boots', category: 'clothing', amount: -72 },
  { id: 't18', date: '2026-11-14', description: 'Takeaway pizza Friday', category: 'dining', amount: -31 },
  { id: 't19', date: '2026-11-15', description: 'Water bill', category: 'utilities', amount: -41 },
  { id: 't20', date: '2026-11-16', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -152 },
  { id: 't21', date: '2026-11-17', description: 'Dentist check-up — Maya', category: 'health', amount: -85 },
  { id: 't22', date: '2026-11-18', description: 'Train tickets — visit to gran', category: 'transport', amount: -74 },
  { id: 't23', date: '2026-11-19', description: 'Streaming — films & music', category: 'entertainment', amount: -28 },
  { id: 't24', date: '2026-11-20', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -118 },
  { id: 't25', date: '2026-11-21', description: 'Birthday gift — Aunt Rosa', category: 'other', amount: -45 },
  { id: 't26', date: '2026-11-22', description: 'Lunch with friends', category: 'dining', amount: -42 },
  { id: 't27', date: '2026-11-23', description: 'School trip — Maya', category: 'education', amount: -58 },
  { id: 't28', date: '2026-11-24', description: 'Petrol — Shell', category: 'transport', amount: -48 },
  { id: 't29', date: '2026-11-25', description: 'Weekly shop — GreenMart', category: 'groceries', amount: -127 },
  { id: 't30', date: '2026-11-26', description: 'Winter coats — Maya & Leo', category: 'clothing', amount: -96 },
  // October 2026 (for the Reports comparison)
  { id: 't31', date: '2026-10-01', description: 'Salary — Daniel Rivera', category: 'income', amount: 3420 },
  { id: 't32', date: '2026-10-01', description: 'Salary — Priya Rivera', category: 'income', amount: 1430 },
  { id: 't33', date: '2026-10-11', description: 'Freelance design — Priya', category: 'income', amount: 620 },
  { id: 't34', date: '2026-10-01', description: 'Mortgage payment', category: 'housing', amount: -1450 },
  { id: 't35', date: '2026-10-05', description: 'Groceries — October', category: 'groceries', amount: -612 },
  { id: 't36', date: '2026-10-09', description: 'Electricity + internet', category: 'utilities', amount: -238 },
  { id: 't37', date: '2026-10-14', description: 'Petrol + bus passes', category: 'transport', amount: -296 },
  { id: 't38', date: '2026-10-19', description: 'Dining out — October', category: 'dining', amount: -204 },
  { id: 't39', date: '2026-10-22', description: 'Cinema + streaming', category: 'entertainment', amount: -98 },
  { id: 't40', date: '2026-10-25', description: 'School supplies + lunches', category: 'education', amount: -186 },
  { id: 't41', date: '2026-10-28', description: 'Pharmacy + dentist', category: 'health', amount: -141 },
  { id: 't42', date: '2026-10-30', description: 'Clothing + gifts', category: 'clothing', amount: -158 },
  { id: 't43', date: '2026-10-31', description: 'Household misc', category: 'other', amount: -137 },
  // September 2026 (for the Reports comparison)
  { id: 't44', date: '2026-09-01', description: 'Salary — Daniel Rivera', category: 'income', amount: 3420 },
  { id: 't45', date: '2026-09-01', description: 'Salary — Priya Rivera', category: 'income', amount: 1430 },
  { id: 't46', date: '2026-09-06', description: 'Freelance design — Priya', category: 'income', amount: 530 },
  { id: 't47', date: '2026-09-01', description: 'Mortgage payment', category: 'housing', amount: -1450 },
  { id: 't48', date: '2026-09-07', description: 'Groceries — September', category: 'groceries', amount: -598 },
  { id: 't49', date: '2026-09-10', description: 'Electricity + internet', category: 'utilities', amount: -244 },
  { id: 't50', date: '2026-09-15', description: 'Petrol + bus passes', category: 'transport', amount: -312 },
  { id: 't51', date: '2026-09-18', description: 'Dining out — September', category: 'dining', amount: -187 },
  { id: 't52', date: '2026-09-21', description: 'Cinema + streaming', category: 'entertainment', amount: -112 },
  { id: 't53', date: '2026-09-24', description: 'School supplies + lunches', category: 'education', amount: -244 },
  { id: 't54', date: '2026-09-27', description: 'Pharmacy', category: 'health', amount: -96 },
  { id: 't55', date: '2026-09-29', description: 'Clothing', category: 'clothing', amount: -121 },
  { id: 't56', date: '2026-09-30', description: 'Household misc', category: 'other', amount: -246 },
];

const STORAGE_KEY = 'nestbudget-v1';

// A tiny store: seed data on first visit, then localStorage. Every mutation
// goes through here so all views stay in sync.
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.goals)) return parsed;
    }
  } catch {
    // A damaged or unavailable store falls back to the seed data.
  }
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...DEFAULT_BUDGETS },
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
  };
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for the session.
  }
}

export function resetDemo() {
  state.transactions = SEED_TRANSACTIONS.map((t) => ({ ...t }));
  state.budgets = { ...DEFAULT_BUDGETS };
  state.goals = DEFAULT_GOALS.map((g) => ({ ...g }));
  saveState();
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function monthOf(date) {
  return date.slice(0, 7);
}

export function transactionsIn(monthId) {
  return state.transactions
    .filter((t) => monthOf(t.date) === monthId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1));
}

export function monthTotals(monthId) {
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c.id] = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== monthId) continue;
    if (t.amount >= 0) income += t.amount;
    else {
      spent += -t.amount;
      if (byCategory[t.category] !== undefined) byCategory[t.category] += -t.amount;
    }
  }
  return { income, spent, saved: income - spent, byCategory };
}

export function budgetTotal() {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

export function addTransaction(tx) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  state.transactions.push({ id, ...tx });
  saveState();
  return id;
}

export function deleteTransaction(id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i >= 0) {
    state.transactions.splice(i, 1);
    saveState();
    return true;
  }
  return false;
}

export function updateBudget(categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount));
  saveState();
}

export function contributeToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, Math.max(0, goal.saved + amount));
  saveState();
  return true;
}

export function addGoal(goal) {
  const id = 'g' + Date.now().toString(36);
  state.goals.push({ id, saved: 0, ...goal });
  saveState();
  return id;
}
