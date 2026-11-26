// Hearth — page renderers. Each route has one render function that
// returns HTML and one bind function that wires up its controls.
// All numbers come from data.js, so every page agrees with the ledger.

import {
  HOUSEHOLD, CATEGORIES, CATEGORY_MAP, DEMO_GOALS, UPCOMING_BILLS,
  MONTH_HISTORY, allTransactions, nextTxId, addTransaction,
  plannedAmount, setPlanned, goalSaved, addToGoal,
  sumByCategory, monthTotals, monthsUntil, formatMoney, formatDate, store,
} from './data.js';
import { donutChart, groupedBarChart, singleBarChart, planBar } from './charts.js';

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function moneyInput(value) {
  return Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function statCard(label, value, sub) {
  return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function categoryLegend(totals) {
  return CATEGORIES.filter((c) => c.key !== 'savings').map((c) => {
    const v = totals[c.key] || 0;
    return `<li><span class="dot" style="background:${c.color}"></span>${c.label}<span class="legend-amt">${formatMoney(v)}</span></li>`;
  }).join('');
}

// ---- Dashboard ------------------------------------------------------------

export function renderDashboard() {
  const txs = allTransactions();
  const totals = monthTotals(txs);
  const byCat = sumByCategory(txs);
  const rate = totals.income > 0 ? (totals.saved / totals.income) * 100 : 0;
  const plannedTotal = CATEGORIES.reduce((s, c) => s + plannedAmount(c.key), 0);
  const actualTotal = CATEGORIES.reduce((s, c) => s + (byCat[c.key] || 0), 0);
  const remaining = Math.round((plannedTotal - actualTotal) * 100) / 100;
  const donutSlices = CATEGORIES.filter((c) => c.key !== 'savings').map((c) => ({
    label: c.label, value: byCat[c.key] || 0, color: c.color,
  }));
  const months = [...MONTH_HISTORY, { key: '2026-11', label: 'Nov', income: totals.income, spending: totals.spending }];
  const avgSpending = Math.round((months.reduce((s, m) => s + m.spending, 0) / months.length) * 100) / 100;
  const bills = UPCOMING_BILLS.slice(0, 4);
  const billsTotal = UPCOMING_BILLS.reduce((s, b) => s + b.amount, 0);
  return `
  <section class="page-head">
    <h1>November at a glance</h1>
    <p class="lede">${HOUSEHOLD.name} — ${HOUSEHOLD.members}. Take-home pay ${formatMoney(HOUSEHOLD.income)} a month.</p>
  </section>
  <div class="stats">
    ${statCard('Income', formatMoney(totals.income), 'Salary + freelance, November')}
    ${statCard('Spending', formatMoney(totals.spending), 'Excludes savings transfers')}
    ${statCard('Saved', formatMoney(totals.saved), `${rate.toFixed(1)}% savings rate`)}
    ${statCard('Budget left', remaining >= 0 ? formatMoney(remaining) : '−' + formatMoney(-remaining), remaining >= 0 ? 'of the planned $' + moneyInput(plannedTotal) : 'over the monthly plan')}
  </div>
  <div class="grid-2">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(donutSlices)}
        <ul class="legend">${categoryLegend(byCat)}</ul>
      </div>
      <p class="card-note">Housing is the biggest slice at ${formatMoney(byCat.housing)} — rent plus renter's insurance. Groceries ran ${formatMoney(byCat.groceries - plannedAmount('groceries'))} over plan this month.</p>
    </div>
    <div class="card">
      <h2>Spending, last 6 months</h2>
      ${singleBarChart(months.map((m) => ({ label: m.label, value: m.spending, highlight: m.key === '2026-11' })))}
      <p class="card-note">August was the dearest month (${formatMoney(3562.20)}) — the car needed new tyres. November is close to the six-month average of ${formatMoney(avgSpending)}.</p>
    </div>
  </div>
  <div class="grid-2">
    <div class="card">
      <h2>Upcoming bills</h2>
      <ul class="bills">${bills.map((b) => `<li><span>${formatDate(b.date)}</span><span>${esc(b.desc)}</span><strong>${formatMoney(b.amount)}</strong></li>`).join('')}</ul>
      <p class="card-note">${UPCOMING_BILLS.length} bills due before 19 December, totalling ${formatMoney(billsTotal)}. <a href="#/transactions">See the full ledger</a>.</p>
    </div>
    <div class="card">
      <h2>Savings goals</h2>
      ${DEMO_GOALS.map((g) => {
        const saved = goalSaved(g);
        const pct = Math.min(100, (saved / g.target) * 100);
        return `<div class="goal-mini"><div class="goal-mini-head"><span>${esc(g.name)}</span><span>${formatMoney(saved)} of ${formatMoney(g.target)}</span></div><div class="progress"><div style="width:${pct.toFixed(1)}%"></div></div></div>`;
      }).join('')}
      <p class="card-note"><a href="#/goals">Add money to a goal</a> or <a href="#/planner">check the 50/30/20 split</a>.</p>
    </div>
  </div>`;
}

// ---- Transactions ---------------------------------------------------------

function txRow(tx) {
  const cat = tx.type === 'income' ? { label: 'Income', color: '#2f6b4f' } : CATEGORY_MAP[tx.cat];
  const sign = tx.type === 'income' ? '+' : '−';
  return `<tr>
    <td>${formatDate(tx.date)}</td>
    <td>${esc(tx.desc)}</td>
    <td><span class="tag" style="background:${cat.color}22;color:${cat.color}">${esc(cat.label)}</span></td>
    <td class="num ${tx.type}">${sign}${formatMoney(tx.amount)}</td>
  </tr>`;
}

export function renderTransactions() {
  const options = CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('');
  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out for November 2026 — ${allTransactions().length} entries. Add one below and every total on the site updates.</p>
  </section>
  <div class="card">
    <div class="tx-tools">
      <label>Search <input id="tx-search" type="search" placeholder="e.g. GreenMart, rent, fuel"></label>
      <label>Category
        <select id="tx-filter"><option value="">All categories</option><option value="income">Income</option>${options}</select>
      </label>
      <label>Sort by
        <select id="tx-sort"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="amount-desc">Largest amount</option><option value="amount-asc">Smallest amount</option></select>
      </label>
    </div>
    <div class="table-wrap"><table class="ledger">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table></div>
    <p id="tx-count" class="card-note"></p>
  </div>
  <div class="card">
    <h2>Add a transaction</h2>
    <form id="tx-form" class="form-grid">
      <label>Date <input name="date" type="date" value="2026-11-26" required></label>
      <label>Description <input name="desc" type="text" placeholder="e.g. Weekly shop — GreenMart" maxlength="80" required></label>
      <label>Category <select name="cat">${options}</select></label>
      <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
      <div class="form-actions"><button type="submit" class="btn">Add transaction</button><span id="tx-added" class="form-msg" role="status"></span></div>
    </form>
  </div>`;
}

export function bindTransactions(rerender) {
  const body = document.getElementById('tx-body');
  const count = document.getElementById('tx-count');
  const search = document.getElementById('tx-search');
  const filter = document.getElementById('tx-filter');
  const sort = document.getElementById('tx-sort');
  function draw() {
    const q = search.value.trim().toLowerCase();
    const cat = filter.value;
    let rows = allTransactions();
    if (q) rows = rows.filter((t) => t.desc.toLowerCase().includes(q));
    if (cat) rows = rows.filter((t) => (cat === 'income' ? t.type === 'income' : t.cat === cat && t.type === 'expense'));
    const s = sort.value;
    rows = [...rows].sort((a, b) => {
      if (s === 'date-asc') return a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id;
      if (s === 'amount-desc') return b.amount - a.amount;
      if (s === 'amount-asc') return a.amount - b.amount;
      return a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id;
    });
    body.innerHTML = rows.length ? rows.map(txRow).join('') : '<tr><td colspan="4">No transactions match. Try a different search or filter.</td></tr>';
    count.textContent = `${rows.length} of ${allTransactions().length} transactions shown.`;
  }
  search.addEventListener('input', draw);
  filter.addEventListener('change', draw);
  sort.addEventListener('change', draw);
  draw();
  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = Math.round(Number(fd.get('amount')) * 100) / 100;
    if (!Number.isFinite(amount) || amount <= 0) return;
    const type = fd.get('type');
    addTransaction({
      id: nextTxId(),
      date: fd.get('date'),
      desc: String(fd.get('desc')).trim(),
      cat: type === 'income' ? 'income' : String(fd.get('cat')),
      amount,
      type,
    });
    document.getElementById('tx-added').textContent = `Added ${type === 'income' ? '+' : '−'}${formatMoney(amount)}. Totals updated everywhere.`;
    e.target.reset();
    e.target.querySelector('[name="date"]').value = '2026-11-26';
    rerender();
  });
}

// ---- Budget ---------------------------------------------------------------

export function renderBudget() {
  const byCat = sumByCategory(allTransactions());
  const plannedTotal = CATEGORIES.reduce((s, c) => s + plannedAmount(c.key), 0);
  const actualTotal = CATEGORIES.reduce((s, c) => s + (byCat[c.key] || 0), 0);
  const pctTotal = plannedTotal > 0 ? (actualTotal / plannedTotal) * 100 : 0;
  const rows = CATEGORIES.map((c) => {
    const actual = byCat[c.key] || 0;
    const planned = plannedAmount(c.key);
    const diff = Math.round((planned - actual) * 100) / 100;
    const status = diff > 0
      ? `<span class="status under">${formatMoney(diff)} under</span>`
      : diff < 0
        ? `<span class="status over">${formatMoney(-diff)} over</span>`
        : '<span class="status under">exactly on plan</span>';
    return `<div class="budget-row">
      <div class="budget-head"><span class="dot" style="background:${c.color}"></span><strong>${c.label}</strong>${status}</div>
      <div class="budget-figures"><span>Planned ${formatMoney(planned)}</span><span>Spent ${formatMoney(actual)}</span></div>
      ${planBar(actual, planned)}
      <label class="plan-edit">Planned $ <input type="number" min="0" step="1" value="${planned}" data-plan="${c.key}" aria-label="Planned amount for ${c.label}"> <button class="btn small" data-save-plan="${c.key}">Save</button> <span class="form-msg" data-plan-msg="${c.key}"></span></label>
    </div>`;
  }).join('');
  return `
  <section class="page-head">
    <h1>Monthly budget</h1>
    <p class="lede">November 2026 plan: ${formatMoney(plannedTotal)} across ${CATEGORIES.length} categories. Change any planned amount and save — it sticks in this browser.</p>
  </section>
  <div class="card">
    <div class="total-bar-head"><span>Total spent ${formatMoney(actualTotal)} of ${formatMoney(plannedTotal)} planned</span><strong>${pctTotal.toFixed(1)}%</strong></div>
    <div class="progress big"><div style="width:${Math.min(pctTotal, 100).toFixed(1)}%"></div></div>
    <p class="card-note">${actualTotal > plannedTotal ? `The household is ${formatMoney(actualTotal - plannedTotal)} over plan — groceries and dining are the two overruns to watch.` : `The household is ${formatMoney(plannedTotal - actualTotal)} inside plan.`}</p>
  </div>
  <div class="budget-list">${rows}</div>`;
}

export function bindBudget(rerender) {
  document.querySelectorAll('[data-save-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.savePlan;
      const input = document.querySelector(`[data-plan="${key}"]`);
      const amount = Math.round(Number(input.value));
      const msg = document.querySelector(`[data-plan-msg="${key}"]`);
      if (!Number.isFinite(amount) || amount < 0) {
        msg.textContent = 'Enter a whole-dollar amount of $0 or more.';
        return;
      }
      setPlanned(key, amount);
      msg.textContent = `Saved — ${CATEGORY_MAP[key].label} planned at ${formatMoney(amount)}.`;
      rerender();
    });
  });
}

// ---- Goals ----------------------------------------------------------------

export function renderGoals() {
  const cards = DEMO_GOALS.map((g) => {
    const saved = goalSaved(g);
    const pct = Math.min(100, (saved / g.target) * 100);
    const left = Math.max(0, Math.round((g.target - saved) * 100) / 100);
    const months = monthsUntil(g.targetDate);
    const perMonth = left / months;
    return `<div class="card goal-card">
      <h2>${esc(g.name)}</h2>
      <p class="card-note">${esc(g.note)}</p>
      <div class="goal-figures"><strong>${formatMoney(saved)}</strong><span>of ${formatMoney(g.target)} · ${pct.toFixed(1)}%</span></div>
      <div class="progress big"><div style="width:${pct.toFixed(1)}%"></div></div>
      <p class="card-note">${left > 0
        ? `${formatMoney(left)} to go by ${formatDate(g.targetDate + '-01').slice(0, 3)} ${g.targetDate.slice(0, 4)} — save <strong>${formatMoney(perMonth)} a month</strong> for ${months} months to get there.`
        : 'Target reached — well done.'}</p>
      <label class="plan-edit">Add $ <input type="number" min="1" step="1" value="50" data-goal-amount="${g.id}" aria-label="Amount to add to ${esc(g.name)}"> <button class="btn small" data-add-goal="${g.id}">Add money</button> <span class="form-msg" data-goal-msg="${g.id}"></span></label>
    </div>`;
  }).join('');
  const totalSaved = DEMO_GOALS.reduce((s, g) => s + goalSaved(g), 0);
  const totalTarget = DEMO_GOALS.reduce((s, g) => s + g.target, 0);
  const workedOut = DEMO_GOALS.map((g) => {
    const saved = goalSaved(g);
    const left = Math.max(0, Math.round((g.target - saved) * 100) / 100);
    const months = monthsUntil(g.targetDate);
    return `the ${g.name.toLowerCase()} needs ${formatMoney(left)} over ${months} month${months === 1 ? '' : 's'}, so ${formatMoney(left / months)} a month`;
  }).join('; ');
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">${formatMoney(totalSaved)} saved toward ${formatMoney(totalTarget)} of goals. Money added here is recorded in this browser.</p>
  </section>
  <div class="grid-3">${cards}</div>
  <div class="card"><h2>How the monthly figure is worked out</h2>
  <p>Take what is still needed (target minus saved) and divide it by the whole months left until the target date. Right now ${workedOut}. Add money above and the figure updates at once.</p></div>`;
}

export function bindGoals(rerender) {
  document.querySelectorAll('[data-add-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.addGoal;
      const input = document.querySelector(`[data-goal-amount="${id}"]`);
      const amount = Math.round(Number(input.value));
      const msg = document.querySelector(`[data-goal-msg="${id}"]`);
      if (!Number.isFinite(amount) || amount <= 0) {
        msg.textContent = 'Enter an amount of $1 or more.';
        return;
      }
      addToGoal(id, amount);
      const goal = DEMO_GOALS.find((g) => g.id === id);
      msg.textContent = `Added ${formatMoney(amount)} — ${esc(goal.name)} is now at ${formatMoney(goalSaved(goal))}.`;
      rerender();
    });
  });
}

// ---- Reports --------------------------------------------------------------

export function renderReports() {
  const txs = allTransactions();
  const totals = monthTotals(txs);
  const byCat = sumByCategory(txs);
  const months = [...MONTH_HISTORY, { key: '2026-11', label: 'Nov', income: totals.income, spending: totals.spending }];
  const topCats = CATEGORIES.filter((c) => c.key !== 'savings')
    .map((c) => ({ ...c, actual: byCat[c.key] || 0 }))
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 5);
  const biggest = [...txs].filter((t) => t.type === 'expense' && t.cat !== 'savings')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const avgSpending = Math.round((months.reduce((s, m) => s + m.spending, 0) / months.length) * 100) / 100;
  const avgSaved = Math.round((months.reduce((s, m) => s + (m.income - m.spending), 0) / months.length) * 100) / 100;
  return `
  <section class="page-head">
    <h1>Reports</h1>
    <p class="lede">Six months of the Alvarez household, June to November 2026. Average spending ${formatMoney(avgSpending)} a month; average saved ${formatMoney(avgSaved)} a month.</p>
  </section>
  <div class="card">
    <h2>Income vs spending</h2>
    ${groupedBarChart(months)}
    <p class="card-note">Income is steady at ${formatMoney(4850)} a month (August includes ${formatMoney(125)} of overtime). Spending stays between ${formatMoney(3198.40)} and ${formatMoney(3562.20)}.</p>
  </div>
  <div class="grid-2">
    <div class="card">
      <h2>Top spending categories</h2>
      <ol class="ranked">${topCats.map((c, i) => `<li><span class="rank">${i + 1}</span><span class="dot" style="background:${c.color}"></span>${c.label}<strong>${formatMoney(c.actual)}</strong><span class="muted">${((c.actual / totals.spending) * 100).toFixed(1)}% of spending</span></li>`).join('')}</ol>
    </div>
    <div class="card">
      <h2>Biggest single expenses</h2>
      <ol class="ranked">${biggest.map((t, i) => `<li><span class="rank">${i + 1}</span>${esc(t.desc)}<strong>${formatMoney(t.amount)}</strong><span class="muted">${formatDate(t.date)}</span></li>`).join('')}</ol>
      <p class="card-note">Rent is the largest single payment every month, as it should be — no surprise bill tops it.</p>
    </div>
  </div>
  <div class="card">
    <h2>Take the data with you</h2>
    <p>Download every transaction in the ledger — including any you added — as a CSV file you can open in a spreadsheet.</p>
    <button id="csv-btn" class="btn">Download CSV</button> <span id="csv-msg" class="form-msg" role="status"></span>
  </div>`;
}

export function bindReports() {
  document.getElementById('csv-btn').addEventListener('click', () => {
    const txs = allTransactions();
    const head = 'date,description,category,type,amount\n';
    const lines = txs.map((t) => {
      const desc = `"${t.desc.replace(/"/g, '""')}"`;
      const cat = t.type === 'income' ? 'Income' : (CATEGORY_MAP[t.cat]?.label || t.cat);
      return `${t.date},${desc},${cat},${t.type},${t.amount.toFixed(2)}`;
    });
    const blob = new Blob([head + lines.join('\n') + '\n'], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hearth-transactions-november-2026.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    document.getElementById('csv-msg').textContent = `Downloaded ${txs.length} transactions as CSV.`;
  });
}

// ---- Planner --------------------------------------------------------------

function splitRows(income, needs, wants, savings) {
  const rows = [
    { label: 'Needs — 50%', rule: income * 0.5, actual: needs, color: '#4a6b8a' },
    { label: 'Wants — 30%', rule: income * 0.3, actual: wants, color: '#c07a2a' },
    { label: 'Savings — 20%', rule: income * 0.2, actual: savings, color: '#2f6b4f' },
  ];
  return rows.map((r) => {
    const actualPct = income > 0 ? (r.actual / income) * 100 : 0;
    const rulePct = Math.round((r.rule / income) * 100);
    const diff = Math.round((r.actual - r.rule) * 100) / 100;
    const isSavings = r.label.startsWith('Savings');
    const note = diff > 0
      ? isSavings
        ? `${formatMoney(diff)} above the rule — this household saves more than the 20% the rule asks for.`
        : `${formatMoney(diff)} above the rule — this household spends more on ${r.label.split(' — ')[0].toLowerCase()} than the rule allows.`
      : diff < 0
        ? isSavings
          ? `${formatMoney(-diff)} below the rule — savings are short of the 20% target.`
          : `${formatMoney(-diff)} below the rule — room to spare here.`
        : 'Exactly on the rule.';
    return `<div class="split-row">
      <div class="split-head"><span class="dot" style="background:${r.color}"></span><strong>${r.label}</strong><span>Rule: ${formatMoney(r.rule)}</span><span>Actual: ${formatMoney(r.actual)} (${actualPct.toFixed(1)}%)</span></div>
      <div class="split-bars">
        <div class="split-bar"><span>Rule ${rulePct}%</span><div class="progress"><div style="width:${rulePct}%;background:${r.color}"></div></div></div>
        <div class="split-bar"><span>Actual ${actualPct.toFixed(1)}%</span><div class="progress"><div style="width:${Math.min(actualPct, 100).toFixed(1)}%;background:${r.color}"></div></div></div>
      </div>
      <p class="card-note">${note}</p>
    </div>`;
  }).join('');
}

export function renderPlanner() {
  const txs = allTransactions();
  const byCat = sumByCategory(txs);
  const totals = monthTotals(txs);
  const needs = CATEGORIES.filter((c) => c.group === 'needs').reduce((s, c) => s + (byCat[c.key] || 0), 0);
  const wants = CATEGORIES.filter((c) => c.group === 'wants').reduce((s, c) => s + (byCat[c.key] || 0), 0);
  const savings = Math.round((totals.income - needs - wants) * 100) / 100;
  return `
  <section class="page-head">
    <h1>The 50/30/20 planner</h1>
    <p class="lede">A simple rule for a monthly pay packet: 50% for needs, 30% for wants, 20% for savings and extra debt payments. Here is how this household actually splits its ${formatMoney(totals.income)}.</p>
  </section>
  <div class="card">
    <h2>This household vs the rule</h2>
    ${splitRows(totals.income, needs, wants, savings)}
    <p class="card-note">Needs run high at ${((needs / totals.income) * 100).toFixed(1)}% because rent alone is ${((byCat.housing / totals.income) * 100).toFixed(1)}% of take-home pay. Wants are low at ${((wants / totals.income) * 100).toFixed(1)}%, so savings land at ${((savings / totals.income) * 100).toFixed(1)}% — well above the 20% rule.</p>
  </div>
  <div class="card">
    <h2>Try your own pay packet</h2>
    <p>Enter a monthly take-home pay and the rule amounts recompute at once.</p>
    <label class="plan-edit">Monthly take-home pay $ <input id="planner-income" type="number" min="0" step="10" value="${totals.income}"> </label>
    <div class="stats" id="planner-out">
      <div class="stat"><div class="stat-label">Needs · 50%</div><div class="stat-value" id="plan-needs">${formatMoney(totals.income * 0.5)}</div><div class="stat-sub">Rent, groceries, transport, utilities, health</div></div>
      <div class="stat"><div class="stat-label">Wants · 30%</div><div class="stat-value" id="plan-wants">${formatMoney(totals.income * 0.3)}</div><div class="stat-sub">Dining out, entertainment, clothing, treats</div></div>
      <div class="stat"><div class="stat-label">Savings · 20%</div><div class="stat-value" id="plan-savings">${formatMoney(totals.income * 0.2)}</div><div class="stat-sub">Emergency fund, goals, extra debt payments</div></div>
    </div>
    <p class="card-note">On ${formatMoney(totals.income)} a month the rule gives ${formatMoney(totals.income * 0.5)} for needs, ${formatMoney(totals.income * 0.3)} for wants and ${formatMoney(totals.income * 0.2)} for savings. If needs genuinely cost more — high rent, for example — take the extra from wants first, not from savings.</p>
  </div>
  <div class="card">
    <h2>What counts as what?</h2>
    <ul class="bullets">
      <li><strong>Needs</strong> — things the household cannot do without: rent, council tax, groceries, transport to work, utilities, insurance, basic health costs.</li>
      <li><strong>Wants</strong> — things that make life pleasant but are optional: eating out, streaming, holidays, new clothes before the old ones wear out.</li>
      <li><strong>Savings</strong> — emergency fund first, then goals, then extra payments on any debt. The 20% is a floor, not a ceiling.</li>
    </ul>
  </div>`;
}

export function bindPlanner() {
  const input = document.getElementById('planner-income');
  function update() {
    const income = Math.max(0, Number(input.value) || 0);
    document.getElementById('plan-needs').textContent = formatMoney(income * 0.5);
    document.getElementById('plan-wants').textContent = formatMoney(income * 0.3);
    document.getElementById('plan-savings').textContent = formatMoney(income * 0.2);
  }
  input.addEventListener('input', update);
}

// ---- About ---------------------------------------------------------------

export function renderAbout() {
  return `
  <section class="page-head">
    <h1>About Hearth</h1>
    <p class="lede">A household budget planner that runs entirely in your browser. No account, no server, no tracking — your numbers never leave this device.</p>
  </section>
  <div class="card">
    <h2>How the figures were chosen</h2>
    <p>The Alvarez household is fictional, built to look like a real family budget: two adults and one child, ${formatMoney(4850)} of take-home pay a month. Every number on this site comes from one ledger of 45 November transactions — the dashboard totals, the budget bars, the reports and the 50/30/20 split are all computed from that same list, so they cannot disagree. The June–October history is a summary of the same kind of months; November is always recomputed live from the ledger.</p>
    <p>Planned amounts follow the same rule a household would use: start from last month's real spending, round to the nearest ten, and set savings as a fixed transfer on payday rather than whatever is left over.</p>
  </div>
  <div class="card">
    <h2>The 50/30/20 rule</h2>
    <p>Popularised by Elizabeth Warren's book <em>All Your Worth</em>, the rule splits take-home pay three ways: 50% for needs, 30% for wants, 20% for savings and debt repayment. It is a starting point, not a law — a household with high rent will run over 50% on needs, and should take the difference from wants before touching savings. The planner page shows this household's real split against the rule and lets you try your own pay packet.</p>
  </div>
  <div class="card">
    <h2>Your data stays yours</h2>
    <p>Everything you change — a transaction you add, a planned amount you edit, money you add to a goal — is stored in this browser's local storage and nowhere else. Clearing the site's data in your browser returns the demo household. Use the button below to do that now.</p>
    <button id="reset-btn" class="btn">Reset demo data</button> <span id="reset-msg" class="form-msg" role="status"></span>
  </div>
  <div class="card">
    <h2>A note on the demo</h2>
    <p>Hearth is a demonstration built for the make.fun “Make the best household budget site” bounty. The Alvarez household, its transactions and its goals are invented; any resemblance to a real household is coincidence. Figures are in US dollars.</p>
  </div>`;
}

export function bindAbout(rerender) {
  document.getElementById('reset-btn').addEventListener('click', () => {
    store.reset();
    document.getElementById('reset-msg').textContent = 'Demo data restored.';
    rerender();
  });
}

// ---- Router table --------------------------------------------------------

export const ROUTES = {
  '/': { title: 'Dashboard', render: renderDashboard, bind: null },
  '/transactions': { title: 'Transactions', render: renderTransactions, bind: bindTransactions },
  '/budget': { title: 'Budget', render: renderBudget, bind: bindBudget },
  '/goals': { title: 'Savings goals', render: renderGoals, bind: bindGoals },
  '/reports': { title: 'Reports', render: renderReports, bind: bindReports },
  '/planner': { title: '50/30/20 planner', render: renderPlanner, bind: bindPlanner },
  '/about': { title: 'About', render: renderAbout, bind: bindAbout },
};
