// NestBudget router + interactions. Hash routes: #/ dashboard, #/transactions,
// #/budgets, #/goals, #/reports. Every control on every page does what it
// says: add / edit / delete transactions, edit budgets, contribute to goals,
// filter and search, switch report months, reset the demo data.

import {
  state, CATEGORIES, CURRENT_MONTH, MONTHS,
  transactionsIn, monthTotals, categoryOf,
  addTransaction, deleteTransaction, updateBudget, contributeToGoal, addGoal, resetDemo,
} from './data.js';
import { money, moneySigned, escapeHtml } from './format.js';
import { dashboardView, transactionsView, budgetsView, goalsView, reportsView } from './views.js';

const app = document.getElementById('app');
let reportMonth = CURRENT_MONTH;
let editingTxId = null;

function setActiveNav(route) {
  for (const a of document.querySelectorAll('[data-nav]')) {
    a.classList.toggle('active', a.dataset.nav === route);
  }
}

function render() {
  const hash = location.hash || '#/';
  const route = hash.replace(/^#\//, '').split('/')[0] || 'dashboard';
  let html;
  if (route === 'transactions') html = transactionsView();
  else if (route === 'budgets') html = budgetsView();
  else if (route === 'goals') html = goalsView();
  else if (route === 'reports') html = reportsView(reportMonth);
  else html = dashboardView();
  app.innerHTML = html;
  setActiveNav(route === 'dashboard' ? 'dashboard' : route);
  wire(route);
  window.scrollTo(0, 0);
}

function rerender() {
  render();
}

// ---- transactions page ----
function filteredTx() {
  const kind = document.getElementById('flt-kind').value;
  const cat = document.getElementById('flt-cat').value;
  const q = document.getElementById('flt-q').value.trim().toLowerCase();
  let rows = transactionsIn(CURRENT_MONTH);
  if (kind === 'income') rows = rows.filter((t) => t.amount >= 0);
  if (kind === 'expense') rows = rows.filter((t) => t.amount < 0);
  if (cat !== 'all') rows = rows.filter((t) => t.category === cat);
  if (q) rows = rows.filter((t) => t.description.toLowerCase().includes(q));
  return rows;
}

function paintTxList() {
  const rows = filteredTx();
  const list = document.getElementById('tx-list');
  const count = document.getElementById('tx-count');
  const totals = document.getElementById('tx-totals');
  if (!list) return;
  let income = 0;
  let spent = 0;
  for (const t of rows) {
    if (t.amount >= 0) income += t.amount;
    else spent += -t.amount;
  }
  count.textContent = rows.length + ' shown';
  totals.textContent = 'In ' + money(income) + ' · Out ' + money(spent);
  if (rows.length === 0) {
    list.innerHTML = '<p class="empty">No transactions match. Add one above, or clear the filters.</p>';
    return;
  }
  list.innerHTML = '<table><thead><tr><th class="hide-phone">Date</th><th>What</th><th>Category</th>' +
    '<th class="amount">Amount</th><th class="right">Actions</th></tr></thead><tbody>' +
    rows.map((t) => {
      const cat = categoryOf(t.category);
      const isIncome = t.category === 'income';
      return '<tr><td class="hide-phone">' + t.date.slice(5) + '</td>' +
        '<td>' + escapeHtml(t.description) + '</td>' +
        '<td><span class="tag ' + (isIncome ? 't-income' : 't-' + t.category) + '">' +
        (isIncome ? 'Income' : cat.label) + '</span></td>' +
        '<td class="amount ' + (t.amount >= 0 ? 'pos' : 'neg') + '">' + moneySigned(t.amount) + '</td>' +
        '<td class="right"><button class="small ghost" data-edit-tx="' + t.id + '">Edit</button> ' +
        '<button class="small danger" data-del-tx="' + t.id + '">Delete</button></td></tr>';
    }).join('') + '</tbody></table>';
}

function wireTransactions() {
  const form = document.getElementById('add-tx-form');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const amount = Math.abs(parseFloat(data.get('amount')));
    if (!amount || amount <= 0) return;
    const kind = data.get('kind');
    const tx = {
      date: data.get('date'),
      description: data.get('description').trim(),
      category: kind === 'income' ? 'income' : data.get('category'),
      amount: kind === 'income' ? amount : -amount,
    };
    if (editingTxId) {
      const old = state.transactions.find((t) => t.id === editingTxId);
      if (old) Object.assign(old, tx);
      editingTxId = null;
      form.querySelector('button[type=submit]').textContent = 'Add transaction';
    } else {
      addTransaction(tx);
    }
    form.reset();
    document.getElementById('f-date').value = '2026-11-27';
    rerender();
  });
  for (const id of ['flt-kind', 'flt-cat', 'flt-q']) {
    document.getElementById(id).addEventListener('input', paintTxList);
  }
  document.getElementById('reset-demo').addEventListener('click', () => {
    if (window.confirm('Reset all figures to the sample data? Your edits will be lost.')) {
      resetDemo();
      rerender();
    }
  });
  paintTxList();
}

// ---- budgets page: inline budget editing ----
function wireBudgets() {
  for (const btn of document.querySelectorAll('[data-edit-budget]')) {
    btn.addEventListener('click', () => {
      const catId = btn.dataset.editBudget;
      const current = Number(btn.dataset.current);
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.step = '10';
      input.value = String(current);
      input.style.width = '90px';
      input.setAttribute('aria-label', 'New budget for ' + categoryOf(catId).label);
      const save = document.createElement('button');
      save.className = 'small';
      save.textContent = 'Save';
      save.addEventListener('click', () => {
        const v = parseFloat(input.value);
        if (Number.isFinite(v) && v >= 0) updateBudget(catId, v);
        rerender();
      });
      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') save.click();
        if (ev.key === 'Escape') rerender();
      });
      btn.replaceWith(input, save);
      input.focus();
      input.select();
    });
  }
}

// ---- goals page ----
function wireGoals() {
  for (const btn of document.querySelectorAll('[data-contrib]')) {
    btn.addEventListener('click', () => {
      const goalId = btn.dataset.contrib;
      const input = document.getElementById('contrib-' + goalId);
      const v = parseFloat(input.value);
      if (Number.isFinite(v) && v > 0) {
        contributeToGoal(goalId, v);
        rerender();
      }
    });
  }
  const form = document.getElementById('add-goal-form');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    addGoal({
      name: data.get('name').trim(),
      target: Math.max(1, Math.round(parseFloat(data.get('target')) || 1)),
      due: data.get('due').trim(),
      note: data.get('note').trim() || 'A new goal for the household.',
    });
    rerender();
  });
}

// ---- reports page: month pills switch the report ----
function wireReports() {
  for (const pill of document.querySelectorAll('[data-month]')) {
    pill.addEventListener('click', () => {
      reportMonth = pill.dataset.month;
      rerender();
    });
  }
}

function wire(route) {
  // Transaction edit/delete buttons live on dashboard + transactions pages.
  for (const btn of document.querySelectorAll('[data-del-tx]')) {
    btn.addEventListener('click', () => {
      if (window.confirm('Delete this transaction?')) {
        deleteTransaction(btn.dataset.delTx);
        rerender();
      }
    });
  }
  for (const btn of document.querySelectorAll('[data-edit-tx]')) {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find((t) => t.id === btn.dataset.editTx);
      if (!tx) return;
      location.hash = '#/transactions';
      // Wait for the transactions page to render, then fill its form.
      requestAnimationFrame(() => {
        const form = document.getElementById('add-tx-form');
        if (!form) return;
        editingTxId = tx.id;
        document.getElementById('f-date').value = tx.date;
        document.getElementById('f-desc').value = tx.description;
        document.getElementById('f-cat').value = tx.category === 'income' ? 'groceries' : tx.category;
        document.getElementById('f-kind').value = tx.amount >= 0 ? 'income' : 'expense';
        document.getElementById('f-amount').value = String(Math.abs(tx.amount));
        form.querySelector('button[type=submit]').textContent = 'Save changes';
        document.getElementById('f-desc').focus();
      });
    });
  }
  if (route === 'transactions') wireTransactions();
  if (route === 'budgets') wireBudgets();
  if (route === 'goals') wireGoals();
  if (route === 'reports') wireReports();
}

window.addEventListener('hashchange', render);
render();
