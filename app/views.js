// Views — one render function per page. Each returns the page's HTML for the
// router in main.js, which wires up the controls afterwards.

import {
  CATEGORIES, CURRENT_MONTH, MONTHLY_HISTORY, MONTHS,
  state, monthTotals, transactionsIn, budgetTotal, categoryOf,
} from './data.js';
import { money, moneySigned, pct, prettyDate, monthLabel, escapeHtml } from './format.js';
import { donutChart, budgetBars, trendChart, sparkline } from './charts.js';

function statCard(cls, label, value, sub) {
  return '<div class="card stat ' + cls + '"><div class="label">' + label + '</div>' +
    '<div class="value num">' + value + '</div><div class="sub">' + sub + '</div></div>';
}

function txRow(t) {
  const cat = categoryOf(t.category);
  const isIncome = t.category === 'income';
  return '<tr><td class="hide-phone">' + prettyDate(t.date) + '</td>' +
    '<td>' + escapeHtml(t.description) + '</td>' +
    '<td><span class="tag ' + (isIncome ? 't-income' : 't-' + t.category) + '">' +
    (isIncome ? 'Income' : cat.label) + '</span></td>' +
    '<td class="amount ' + (t.amount >= 0 ? 'pos' : 'neg') + '">' + moneySigned(t.amount) + '</td>' +
    '<td class="right"><button class="small ghost" data-edit-tx="' + t.id + '">Edit</button> ' +
    '<button class="small danger" data-del-tx="' + t.id + '">Delete</button></td></tr>';
}

function txTable(rows, { withActions = false } = {}) {
  if (rows.length === 0) return '<p class="empty">No transactions match. Add one above, or clear the filters.</p>';
  return '<table><thead><tr><th class="hide-phone">Date</th><th>What</th><th>Category</th>' +
    '<th class="amount">Amount</th>' + (withActions ? '<th class="right">Actions</th>' : '') + '</tr></thead><tbody>' +
    rows.map(txRow).join('') + '</tbody></table>';
}

export function dashboardView() {
  const t = monthTotals(CURRENT_MONTH);
  const totalBudget = budgetTotal();
  const topCats = CATEGORIES.map((c) => ({
    ...c, spent: t.byCategory[c.id] || 0, budget: state.budgets[c.id] || 0,
  })).sort((a, b) => b.spent - a.spent);
  const recent = transactionsIn(CURRENT_MONTH).slice(0, 7);
  const biggestGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const savingsRate = t.income > 0 ? t.saved / t.income : 0;
  const over = topCats.filter((c) => c.spent > c.budget);

  const callout = over.length > 0
    ? '<div class="callout"><strong>Heads up:</strong> ' + over.map((c) => c.label).join(' and ') +
      (over.length > 1 ? ' are' : ' is') + ' over budget this month. ' +
      'Groceries are the usual suspect — the weekly shop ran $155 over the plan. ' +
      '<a href="#/budgets">Review the budgets</a>.</div>'
    : '<div class="callout green"><strong>On track:</strong> every category is inside its budget for November. ' +
      'At this pace the household saves about ' + money(t.saved) + ' this month.</div>';

  return '' +
    '<div class="page-head"><div><h1>November, at a glance</h1>' +
    '<p class="lede">Income, spending and savings for the Rivera household — four people, one mortgage, two salaries and a freelance side income.</p></div>' +
    '<a class="btn" href="#/transactions">+ Add a transaction</a></div>' +
    callout +
    '<div class="grid grid-4 mb">' +
    statCard('income', 'Income', money(t.income), 'Salaries $4,850 + freelance $620') +
    statCard('spent', 'Spent', money(t.spent), 'Across ' + Object.values(t.byCategory).filter((v) => v > 0).length + ' categories · budget ' + money(totalBudget)) +
    statCard('saved', 'Saved', money(t.saved), '<b class="good">' + pct(savingsRate) + ' savings rate</b> · goal: 30%') +
    statCard('balance', 'Left to spend', money(totalBudget - t.spent), totalBudget - t.spent >= 0 ? 'of the monthly plan, before the month ends' : 'over the monthly plan') +
    '</div>' +
    '<div class="grid grid-2wide mb">' +
    '<section class="card"><h2>Where the money went</h2>' +
    '<div class="chart-wrap"><div style="flex:0 0 220px">' + donutChart(topCats, t.spent) + '</div>' +
    '<ul class="chart-legend">' +
    topCats.filter((c) => c.spent > 0).map((c) =>
      '<li><span><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</span><b class="num">$' + Math.round(c.spent).toLocaleString('en-US') + '</b></li>').join('') +
    '</ul></div>' +
    '<p class="chart-note">Housing is the fixed mortgage of $1,450. Groceries are the biggest variable cost at $' +
    Math.round(t.byCategory.groceries || 0) + ' — about $27 a day for four people.</p></section>' +
    '<section class="card"><h2>Budget progress</h2>' +
    topCats.slice(0, 5).map((c) => {
      const ratio = c.budget > 0 ? c.spent / c.budget : 0;
      const cls = ratio > 1 ? 'over' : ratio > 0.85 ? 'warn' : '';
      const remaining = c.budget - c.spent;
      return '<div class="budget-item"><div class="budget-head"><span class="cat">' + c.label + '</span><span class="pct">' + pct(ratio) + ' used</span></div>' +
        '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(100, Math.round(ratio * 100)) + '%"></i></div>' +
        '<div class="budget-meta"><span>' + money(c.spent) + ' of ' + money(c.budget) + '</span>' +
        (remaining >= 0 ? '<span class="left">' + money(remaining) + ' left</span>' : '<span class="over">' + money(-remaining) + ' over</span>') + '</div></div>';
    }).join('') +
    '<p class="mt"><a href="#/budgets">See all ten budgets →</a></p></section>' +
    '</div>' +
    '<div class="grid grid-2wide mb">' +
    '<section class="card"><h2>Income vs spending, Jan – Nov 2026</h2>' +
    trendChart(MONTHLY_HISTORY) +
    '<p class="chart-note">Income is steady at about $5,100–$5,500 a month; spending stays between $3,200 and $4,000. ' +
    'March was the dearest month — a car repair and a new washing machine.</p></section>' +
    '<section class="card"><h2>Closest savings goal</h2>' +
    '<p><strong class="serif" style="font-size:19px">' + escapeHtml(biggestGoal.name) + '</strong> — ' +
    money(biggestGoal.saved) + ' of ' + money(biggestGoal.target) + ' · due ' + escapeHtml(biggestGoal.due) + '</p>' +
    '<div class="bar"><i style="width:' + Math.round((biggestGoal.saved / biggestGoal.target) * 100) + '%"></i></div>' +
    '<p class="muted">' + escapeHtml(biggestGoal.note) + '</p>' +
    '<p class="mt"><a href="#/goals">All ' + state.goals.length + ' savings goals →</a></p>' +
    '<h2 class="mt">This month in one line</h2>' +
    '<p class="muted">The household earned ' + money(t.income) + ', spent ' + money(t.spent) + ' and kept ' +
    money(t.saved) + ' — a ' + pct(savingsRate) + ' savings rate. Groceries, housing and transport together are ' +
    pct((t.byCategory.housing + t.byCategory.groceries + t.byCategory.transport) / t.spent) + ' of all spending.</p></section>' +
    '</div>' +
    '<section class="card"><h2>Recent transactions</h2>' + txTable(recent) +
    '<p class="mt"><a href="#/transactions">All ' + transactionsIn(CURRENT_MONTH).length + ' November transactions →</a></p></section>';
}

export function transactionsView() {
  const options = CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('');
  return '' +
    '<div class="page-head"><div><h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out. Add a transaction, fix a typo, or delete a duplicate — the dashboard, budgets and reports update at once.</p></div>' +
    '<button class="secondary" id="reset-demo">Reset demo data</button></div>' +
    '<section class="card mb"><h2>Add a transaction</h2>' +
    '<form class="inline-form" id="add-tx-form">' +
    '<div class="field"><label for="f-date">Date</label><input id="f-date" name="date" type="date" value="2026-11-27" required></div>' +
    '<div class="field span2"><label for="f-desc">Description</label><input id="f-desc" name="description" type="text" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></div>' +
    '<div class="field"><label for="f-cat">Category</label><select id="f-cat" name="category">' + options + '<option value="income">Income</option></select></div>' +
    '<div class="field"><label for="f-amount">Amount ($)</label><input id="f-amount" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" required></div>' +
    '<div class="field"><label for="f-kind">Type</label><select id="f-kind" name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></div>' +
    '<div class="field"><button type="submit">Add transaction</button></div>' +
    '</form><p class="hint">Amounts are positive numbers; pick Expense or Income for the sign. The new row appears in the list below, dated today.</p></section>' +
    '<section class="card"><h2>November 2026 — <span id="tx-count"></span></h2>' +
    '<div class="toolbar">' +
    '<div class="field"><label for="flt-kind">Show</label><select id="flt-kind"><option value="all">All</option><option value="income">Income only</option><option value="expense">Expenses only</option></select></div>' +
    '<div class="field"><label for="flt-cat">Category</label><select id="flt-cat"><option value="all">All categories</option>' + options + '<option value="income">Income</option></select></div>' +
    '<div class="field"><label for="flt-q">Search</label><input id="flt-q" type="search" placeholder="e.g. GreenMart"></div>' +
    '<div class="spacer"></div>' +
    '<div class="field"><label>Totals for the list</label><strong class="num" id="tx-totals"></strong></div>' +
    '</div>' +
    '<div id="tx-list"></div></section>';
}

export function budgetsView() {
  const t = monthTotals(CURRENT_MONTH);
  const rows = CATEGORIES.map((c) => ({
    ...c, spent: t.byCategory[c.id] || 0, budget: state.budgets[c.id] || 0,
  })).sort((a, b) => b.spent - a.spent);
  const totalBudget = budgetTotal();
  const overCount = rows.filter((r) => r.spent > r.budget).length;
  return '' +
    '<div class="page-head"><div><h1>Budgets for November</h1>' +
    '<p class="lede">A plan for each category, set at the start of the month. The black tick on each bar is the budget line; the bar is what was actually spent. Click a budget amount to change it.</p></div>' +
    '<div class="pill-row"><span class="pill active">November 2026</span></div></div>' +
    '<div class="grid grid-4 mb">' +
    statCard('spent', 'Total budget', money(totalBudget), 'Across 10 categories') +
    statCard('spent', 'Spent so far', money(t.spent), pct(t.spent / totalBudget) + ' of the plan used') +
    statCard('saved', 'Still to spend', money(Math.max(0, totalBudget - t.spent)), overCount === 0 ? 'No category over budget' : overCount + (overCount === 1 ? ' category' : ' categories') + ' over budget') +
    statCard('balance', 'Biggest category', money(Math.max(...rows.map((r) => r.spent))), rows[0].label + ' — the fixed mortgage') +
    '</div>' +
    '<div class="grid grid-2wide mb">' +
    '<section class="card"><h2>Spending against budget</h2>' + budgetBars(rows) +
    '<p class="chart-note">The tick marks the budget. A red bar has passed its budget; a green bar is still inside it.</p></section>' +
    '<section class="card"><h2>How to set a budget that sticks</h2>' +
    '<p>Start from last month’s real spending, not from a wish. The Rivera household sets groceries at $650 because October cost $612 and November has five weekends. A budget that is impossible on day one is a budget nobody follows.</p>' +
    '<p>Keep one “Other” pot of $150 for the surprises — birthday gifts, a broken kettle, a school collection — so a surprise never has to come out of the grocery money.</p>' +
    '<p>Review on the 1st of the month, not the 30th: move what is left in a category to the emergency fund while it still feels like a win.</p></section>' +
    '</div>' +
    '<section class="card"><h2>Every category</h2>' +
    rows.map((r) => {
      const ratio = r.budget > 0 ? r.spent / r.budget : 0;
      const cls = ratio > 1 ? 'over' : ratio > 0.85 ? 'warn' : '';
      const remaining = r.budget - r.spent;
      return '<div class="budget-item"><div class="budget-head"><span class="cat">' + r.label + '</span>' +
        '<span class="pct">' + pct(ratio) + ' used · <button class="small ghost" data-edit-budget="' + r.id + '" data-current="' + r.budget + '">Edit $' + r.budget + '</button></span></div>' +
        '<div class="bar"><i class="' + cls + '" style="width:' + Math.min(100, Math.round(ratio * 100)) + '%"></i></div>' +
        '<div class="budget-meta"><span>' + money(r.spent) + ' spent of ' + money(r.budget) + ' budgeted</span>' +
        (remaining >= 0 ? '<span class="left">' + money(remaining) + ' left</span>' : '<span class="over">' + money(-remaining) + ' over budget</span>') + '</div></div>';
    }).join('') + '</section>';
}

export function goalsView() {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return '' +
    '<div class="page-head"><div><h1>Savings goals</h1>' +
    '<p class="lede">Money with a job to do. Each goal has a target, a date and a note about what it is for — add a contribution whenever there is money left over.</p></div></div>' +
    '<div class="grid grid-3 mb">' +
    statCard('saved', 'Saved toward goals', money(totalSaved), pct(totalSaved / totalTarget) + ' of all targets together') +
    statCard('balance', 'Still to save', money(totalTarget - totalSaved), 'Across ' + state.goals.length + ' goals') +
    statCard('income', 'This month’s saving', money(monthTotals(CURRENT_MONTH).saved), 'Goes to the emergency fund first') +
    '</div>' +
    '<section class="card mb"><h2>Your goals</h2>' +
    state.goals.map((g) => {
      const ratio = g.target > 0 ? g.saved / g.target : 0;
      return '<div class="goal"><div class="goal-head"><span class="name">' + escapeHtml(g.name) + '</span><span class="due">Due ' + escapeHtml(g.due) + '</span></div>' +
        '<p class="muted">' + escapeHtml(g.note) + '</p>' +
        '<div class="bar"><i style="width:' + Math.round(ratio * 100) + '%"></i></div>' +
        '<div class="budget-meta"><span>' + money(g.saved) + ' of ' + money(g.target) + ' · ' + pct(ratio) + '</span>' +
        '<span>' + money(g.target - g.saved) + ' to go</span></div>' +
        '<div class="goal-actions"><label class="muted" for="contrib-' + g.id + '">Add $</label>' +
        '<input id="contrib-' + g.id + '" type="number" min="1" step="1" value="50">' +
        '<button class="small" data-contrib="' + g.id + '">Add to goal</button></div></div>';
    }).join('') + '</section>' +
    '<section class="card"><h2>Start a new goal</h2>' +
    '<form class="inline-form" id="add-goal-form">' +
    '<div class="field span2"><label for="g-name">Goal name</label><input id="g-name" name="name" type="text" placeholder="e.g. New washing machine" required maxlength="60"></div>' +
    '<div class="field"><label for="g-target">Target ($)</label><input id="g-target" name="target" type="number" min="1" step="1" placeholder="1000" required></div>' +
    '<div class="field"><label for="g-due">Due by</label><input id="g-due" name="due" type="text" placeholder="e.g. March 2027" required maxlength="30"></div>' +
    '<div class="field span2"><label for="g-note">What is it for?</label><input id="g-note" name="note" type="text" placeholder="A sentence about the goal" maxlength="120"></div>' +
    '<div class="field"><button type="submit">Add goal</button></div>' +
    '</form></section>';
}

export function reportsView(monthId = '2026-11') {
  const idx = MONTHS.findIndex((m) => m.id === monthId);
  const prevId = idx > 0 ? MONTHS[idx - 1].id : null;
  const prev2Id = idx > 1 ? MONTHS[idx - 2].id : null;
  const cur = monthTotals(monthId);
  const prev = prevId ? monthTotals(prevId) : { income: 0, spent: 0, saved: 0, byCategory: {} };
  const prev2 = prev2Id ? monthTotals(prev2Id) : null;
  const prevLabel = prevId ? monthLabel(prevId).split(' ')[0] : 'previous month';
  const delta = (a, b) => a - b;
  const deltaRow = (label, a, b, goodWhenDown = true) => {
    if (!prevId) {
      return '<div class="kv"><span>' + label + '</span><span><b>' + money(a) + '</b></span></div>';
    }
    const d = delta(a, b);
    const good = goodWhenDown ? d <= 0 : d >= 0;
    const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '—';
    return '<div class="kv"><span>' + label + '</span><span><b>' + money(a) + '</b> <span style="color:' +
      (d === 0 ? '#78716c' : good ? '#15803d' : '#b91c1c') + '">' + arrow + ' ' + money(Math.abs(d)) +
      ' vs ' + prevLabel + '</span></span></div>';
  };
  const topSpend = CATEGORIES.map((c) => ({ ...c, spent: cur.byCategory[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent).slice(0, 5);
  const biggestTx = transactionsIn(monthId)
    .filter((t) => t.amount < 0)
    .sort((a, b) => a.amount - b.amount).slice(0, 5);
  const history = MONTHLY_HISTORY.map((m) => m.spent);
  const savingsRate = cur.income > 0 ? cur.saved / cur.income : 0;
  return '' +
    '<div class="page-head"><div><h1>Monthly report — ' + monthLabel(monthId) + '</h1>' +
    '<p class="lede">' + monthLabel(monthId) + ' against ' + (prevId ? monthLabel(prevId) : 'the previous month') +
    (prev2 ? ', with ' + monthLabel(prev2Id) + ' for context' : '') +
    '. The figures come straight from the transactions list — change a transaction and this report changes with it.</p></div>' +
    '<div class="pill-row">' + MONTHS.map((m) =>
      '<button class="pill' + (m.id === monthId ? ' active' : '') + '" data-month="' + m.id + '">' + m.label + '</button>').join('') + '</div></div>' +
    '<div class="grid grid-2 mb">' +
    '<section class="card"><h2>' + monthLabel(monthId).split(' ')[0] + ' vs ' + prevLabel + '</h2>' +
    deltaRow('Income', cur.income, prev.income, false) +
    deltaRow('Spending', cur.spent, prev.spent, true) +
    deltaRow('Saved', cur.saved, prev.saved, false) +
    (prev2 ? '<p class="chart-note">' + monthLabel(prev2Id) + ' for context: income ' + money(prev2.income) + ', spending ' + money(prev2.spent) + ', saved ' + money(prev2.saved) + '.</p>' : '') +
    '<h2 class="mt">What the numbers say</h2>' +
    '<p>' + (!prevId
      ? 'September is the earliest month in this household’s records, so there is no earlier month to compare it with. Spending was ' + money(cur.spent) + ' on income of ' + money(cur.income) + '.'
      : (cur.spent <= prev.spent
        ? 'Spending fell by ' + money(prev.spent - cur.spent) + ' against ' + prevLabel + ', mostly because the ' + prevLabel + ' dentist bill ($141) did not repeat and the weekly shop ran a little cheaper.'
        : 'Spending rose against ' + prevLabel + ' — check the categories below to see where.')) +
    ' The savings rate held at ' + pct(savingsRate) + ', above the household’s 30% target' +
    (prevId ? ', so the extra ' + money(Math.max(0, cur.saved - prev.saved)) + ' saved goes to the emergency fund.' : '.') + '</p></section>' +
    '<section class="card"><h2>Spending trend, Jan – Nov</h2>' +
    sparkline(history, '#b45309') +
    '<p class="chart-note">Monthly spending, January to November 2026. The March spike ($3,890) was a car repair and a new washing machine; the quietest month was February ($3,210).</p>' +
    '<h2 class="mt">Top spending categories</h2>' +
    '<ul class="chart-legend">' + topSpend.map((c) =>
      '<li><span><span class="dot" style="background:' + c.color + '"></span>' + c.label + '</span><b class="num">$' + Math.round(c.spent).toLocaleString('en-US') + '</b></li>').join('') + '</ul></section>' +
    '</div>' +
    '<section class="card"><h2>Biggest single expenses in ' + monthLabel(monthId).split(' ')[0] + '</h2>' +
    '<table><thead><tr><th class="hide-phone">Date</th><th>What</th><th>Category</th><th class="amount">Amount</th></tr></thead><tbody>' +
    biggestTx.map((t) => '<tr><td class="hide-phone">' + prettyDate(t.date) + '</td><td>' + escapeHtml(t.description) + '</td>' +
      '<td><span class="tag t-' + t.category + '">' + categoryOf(t.category).label + '</span></td>' +
      '<td class="amount neg">' + money(t.amount) + '</td></tr>').join('') +
    '</tbody></table>' +
    '<p class="chart-note">The mortgage is the only four-figure item. After that, the weekly grocery shop dominates — five shops of $118–$152 each.</p></section>';
}
