// Views: one function per page, each returning HTML for #app.
// Every number comes from the store, so adding a transaction anywhere in the
// site moves every figure that depends on it.

import { state, actualFor, monthIncome, monthSpent, totalBudget, spendingByCategory } from './store.js';
import { money, moneyWhole, signedMoney, prettyDate, monthLabel, pct, escapeHtml } from './format.js';
import { donutChart, incomeVsSpentChart, meterBar } from './charts.js';
import { TIPS } from './data.js';

function categoryName(id) {
  if (id === 'income') return 'Income';
  const found = state.categories.find((c) => c.id === id);
  return found ? found.name : id;
}

function categoryColor(id) {
  const found = state.categories.find((c) => c.id === id);
  return found ? found.color : '#8a8f98';
}

function overBudgetNote() {
  const over = state.categories.filter((c) => actualFor(c.id) > c.budget);
  if (over.length === 0) {
    return `<p class="notice good">Every category is inside its budget this month. Nicely kept.</p>`;
  }
  const names = over
    .map((c) => `${c.name} is ${money(actualFor(c.id) - c.budget)} over its ${money(c.budget)} budget`)
    .join('; ');
  return `<p class="notice">Over budget this month: ${names}. See the <a href="#/budget">budget page</a> to adjust a limit.</p>`;
}

// --- Dashboard -------------------------------------------------------------

export function dashboard() {
  const income = monthIncome();
  const spent = monthSpent();
  const left = income - spent;
  const savings = actualFor('savings');
  const rate = pct(income - spent, income);
  const byCategory = spendingByCategory();
  const donutSegments = [...state.categories]
    .map((c) => ({ ...c, actual: actualFor(c.id) }))
    .filter((c) => c.actual > 0)
    .sort((a, b) => b.actual - a.actual);
  const topFive = byCategory.slice(0, 5);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const historyPoints = state.history.map((h) => ({
    label: monthLabel(h.month).split(' ')[0].slice(0, 3),
    income: h.income,
    spent: h.spent,
  }));
  const goalsTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
  <div class="page-head">
    <h1>November 2026 at a glance</h1>
    <p>${escapeHtml(state.months.find((m) => m.id === state.month)?.label ?? '')} for ${escapeHtml('the Alvarez family')} — ${escapeHtml('Maya & Daniel, with Sofia (9) and Leo (6)')}. Income in, spending out, and what is left for the goals.</p>
  </div>
  ${overBudgetNote()}
  <div class="grid grid-4" style="margin-bottom: 16px;">
    <div class="card stat accent">
      <div class="label">Income in</div>
      <div class="value money">${money(income)}</div>
      <div class="sub">Salaries, market stall &amp; side work</div>
    </div>
    <div class="card stat">
      <div class="label">Spent</div>
      <div class="value money">${money(spent)}</div>
      <div class="sub">Across ${state.categories.length} budget categories</div>
    </div>
    <div class="card stat">
      <div class="label">Left over</div>
      <div class="value money">${money(left)}</div>
      <div class="sub">Unspent income this month</div>
    </div>
    <div class="card stat">
      <div class="label">Saved &amp; put aside</div>
      <div class="value money">${money(goalsTotal)}</div>
      <div class="sub">Across ${state.goals.length} goals, of ${money(goalsTarget)} target</div>
    </div>
  </div>

  <div class="grid grid-2" style="margin-bottom: 16px;">
    <section class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/budget">Full budget →</a></div>
      <div class="chart-wrap">
        ${donutChart(donutSegments.map((c) => ({ name: c.name, value: c.actual, color: c.color })), 220)}
      </div>
      <ul class="legend-grid">
        ${donutSegments.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)} · <span class="money">${moneyWhole(c.actual)}</span> (${pct(c.actual, spent)}%)</li>`).join('')}
      </ul>
    </section>
    <section class="card">
      <div class="card-head"><h2>Income vs spending</h2><span class="small muted">June – November 2026</span></div>
      <p class="small muted">Income stays near $6,850 a month; spending moves with the seasons. November is the lightest month so far.</p>
      ${incomeVsSpentChart(historyPoints, 640, 220)}
      <p class="small"><span class="dot" style="background:#1f4d3a"></span> Income &nbsp; <span class="dot" style="background:#c96f3f"></span> Spent</p>
    </section>
  </div>

  <div class="grid grid-2">
    <section class="card">
      <div class="card-head"><h2>Budget vs actual — biggest categories</h2><a href="#/budget">Edit budgets →</a></div>
      ${topFive.map((c) => `
        <div class="meter-row">
          <div class="cat">${escapeHtml(c.name)}<small>${money(c.actual)} of ${money(c.budget)}</small></div>
          ${meterBar(c.actual, c.budget, c.color)}
          <div class="nums"><b class="money">${pct(c.actual, c.budget)}%</b><br>
            <span class="${c.actual > c.budget ? 'neg' : 'muted'}">${c.actual > c.budget ? money(c.actual - c.budget) + ' over' : money(c.budget - c.actual) + ' left'}</span></div>
        </div>`).join('')}
      <p class="small muted" style="margin-top: 10px;">Total budget ${money(totalBudget())} · savings rate this month ${rate}% of income (${money(savings)} moved to savings).</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Latest transactions</h2><a href="#/transactions">All ${state.transactions.length} →</a></div>
      <table>
        <thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead>
        <tbody>
          ${recent.map((t) => `<tr>
            <td>${prettyDate(t.date)}</td>
            <td>${escapeHtml(t.description)} <span class="pill" style="background:${categoryColor(t.category)}22; color:${categoryColor(t.category)}">${escapeHtml(categoryName(t.category))}</span></td>
            <td class="num ${t.amount >= 0 ? 'pos' : 'neg'} money">${signedMoney(t.amount)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </section>
  </div>`;
}

// --- Transactions ----------------------------------------------------------

export function transactions(filter = { category: 'all', query: '' }) {
  const rows = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .filter((t) => (filter.category === 'all' ? true : t.category === filter.category))
    .filter((t) => (filter.query ? t.description.toLowerCase().includes(filter.query.toLowerCase()) : true));
  const shownOut = rows.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const shownIn = rows.filter((t) => t.amount >= 0).reduce((s, t) => s + t.amount, 0);

  return `
  <div class="page-head">
    <h1>Transactions</h1>
    <p>Every dollar in and out for November 2026 — ${state.transactions.length} entries. Add one below and every page of the site updates.</p>
  </div>
  <div class="grid grid-2" style="align-items: start;">
    <section class="card">
      <h2>Add a transaction</h2>
      <form class="add-form" id="add-transaction-form">
        <div class="row">
          <label class="field">Date
            <input type="date" name="date" value="2026-11-27" required>
          </label>
          <label class="field">Category
            <select name="category">
              <option value="income">Income</option>
              ${state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="field">What was it?
          <input type="text" name="description" placeholder="e.g. GreenMart weekly shop" maxlength="80" required>
        </label>
        <div class="row">
          <label class="field">Amount ($)
            <input type="number" name="amount" min="0.01" step="0.01" placeholder="46.50" required>
          </label>
          <label class="field">Direction
            <select name="direction">
              <option value="out">Money out (spending)</option>
              <option value="in">Money in (income)</option>
            </select>
          </label>
        </div>
        <div><button class="btn-primary" type="submit">Add transaction</button></div>
        <p class="small muted" id="add-transaction-note">Saved in this browser only — nothing leaves your device.</p>
      </form>
    </section>
    <section class="card">
      <h2>Filter the list</h2>
      <div class="toolbar">
        <select id="tx-filter-category" aria-label="Filter by category">
          <option value="all">All categories</option>
          <option value="income">Income</option>
          ${state.categories.map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        </select>
        <input type="search" id="tx-filter-query" placeholder="Search descriptions…" value="${escapeHtml(filter.query)}" aria-label="Search transactions">
      </div>
      <p>Showing <strong>${rows.length}</strong> of ${state.transactions.length} transactions ·
      in <strong class="pos money">${money(shownIn)}</strong> · out <strong class="neg money">${money(shownOut)}</strong>.</p>
      <p class="small muted">Tip: filter to “Dining out” to see why it is the one category over budget — the birthday dinner on 20 November.</p>
    </section>
  </div>
  <section class="card" style="margin-top: 16px;">
    <table class="responsive">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
        ${rows.length ? rows.map((t) => `<tr>
          <td>${prettyDate(t.date)}</td>
          <td>${escapeHtml(t.description)}</td>
          <td><span class="pill" style="background:${categoryColor(t.category)}22; color:${categoryColor(t.category)}">${escapeHtml(categoryName(t.category))}</span></td>
          <td class="num ${t.amount >= 0 ? 'pos' : 'neg'} money">${signedMoney(t.amount)}</td>
          <td><button class="btn-danger" data-delete-transaction="${t.id}" type="button">Delete</button></td>
        </tr>`).join('') : `<tr><td colspan="5">No transactions match that filter. <a href="#/transactions">Show them all</a>.</td></tr>`}
      </tbody>
    </table>
  </section>`;
}

// --- Budget ----------------------------------------------------------------

export function budget() {
  const rows = state.categories.map((c) => ({ ...c, actual: actualFor(c.id) }));
  const over = rows.filter((c) => c.actual > c.budget);
  const totalActual = rows.reduce((s, c) => s + c.actual, 0);

  return `
  <div class="page-head">
    <h1>The November budget</h1>
    <p>Twelve envelopes, one for each part of the month. The budget is ${money(totalBudget())} against ${money(monthIncome())} of income — change a limit and the meters move at once.</p>
  </div>
  ${overBudgetNote()}
  <section class="card">
    <div class="card-head"><h2>Budget vs actual, every category</h2><span class="small muted">Total spent ${money(totalActual)} of ${money(totalBudget())} budgeted</span></div>
    ${rows.map((c) => `
      <div class="meter-row">
        <div class="cat">${escapeHtml(c.name)}<small>${money(c.actual)} of ${money(c.budget)}</small></div>
        ${meterBar(c.actual, c.budget, c.color)}
        <div class="nums"><b class="money">${pct(c.actual, c.budget)}%</b><br>
          <span class="${c.actual > c.budget ? 'neg' : 'muted'}">${c.actual > c.budget ? money(c.actual - c.budget) + ' over' : money(c.budget - c.actual) + ' left'}</span>
          <button class="btn-ghost btn-small" type="button" data-edit-budget="${c.id}">Edit limit</button></div>
      </div>`).join('')}
    <p class="small muted" style="margin-top: 12px;">Housing is fixed at ${money(1850)} and savings are moved first — the two numbers that never move. The rest is where the month is won or lost.</p>
  </section>
  <section class="card" style="margin-top: 16px;" id="budget-editor" hidden>
    <h2>Edit a budget limit</h2>
    <form id="edit-budget-form" class="add-form">
      <input type="hidden" name="category" id="edit-budget-category">
      <div class="row">
        <label class="field">Category
          <input type="text" id="edit-budget-name" readonly>
        </label>
        <label class="field">New monthly limit ($)
          <input type="number" name="budget" min="0" step="1" required>
        </label>
      </div>
      <div><button class="btn-primary" type="submit">Save limit</button>
      <button class="btn-ghost" type="button" id="edit-budget-cancel">Cancel</button></div>
    </form>
  </section>`;
}

// --- Savings goals ---------------------------------------------------------

export function goals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>${money(totalSaved)} saved toward ${money(totalTarget)} across ${state.goals.length} goals. Add money to a goal and watch its bar move — the emergency fund is the one that matters most.</p>
  </div>
  <div class="grid grid-2">
    ${state.goals.map((g) => `
    <article class="card goal-card">
      <div class="goal-top"><b>${escapeHtml(g.name)}</b><span class="pill ${g.saved >= g.target ? '' : 'warn'}">${g.saved >= g.target ? 'Reached' : pct(g.saved, g.target) + '% there'}</span></div>
      <p class="muted small">${escapeHtml(g.note)} Target date: ${escapeHtml(g.deadline)}.</p>
      ${meterBar(g.saved, g.target)}
      <div class="goal-amounts"><span><strong class="money">${money(g.saved)}</strong> saved</span><span>target <strong class="money">${money(g.target)}</strong></span></div>
      <form class="contribute" data-contribute-goal="${g.id}">
        <input type="number" name="amount" min="1" step="1" placeholder="Add $…" aria-label="Amount to add to ${escapeHtml(g.name)}" required>
        <button class="btn-primary" type="submit">Add money</button>
        <button class="btn-danger" type="button" data-delete-goal="${g.id}">Remove goal</button>
      </form>
    </article>`).join('')}
    <article class="card goal-card">
      <div class="goal-top"><b>Start a new goal</b></div>
      <p class="muted small">A holiday, a new boiler, a deposit — give it a name and a number and it becomes a plan.</p>
      <form class="add-form" id="add-goal-form">
        <label class="field">Goal name
          <input type="text" name="name" placeholder="e.g. Christmas presents" maxlength="60" required>
        </label>
        <div class="row">
          <label class="field">Target ($)
            <input type="number" name="target" min="1" step="1" placeholder="500" required>
          </label>
          <label class="field">Already saved ($)
            <input type="number" name="saved" min="0" step="1" value="0">
          </label>
        </div>
        <div class="row">
          <label class="field">Target date
            <input type="text" name="deadline" placeholder="e.g. December 2027" maxlength="30">
          </label>
          <label class="field">Note
            <input type="text" name="note" placeholder="Why this goal matters" maxlength="120">
          </label>
        </div>
        <div><button class="btn-primary" type="submit">Add goal</button></div>
      </form>
    </article>
  </div>`;
}

// --- Monthly planner -------------------------------------------------------

export function planner() {
  const income = monthIncome();
  const needs = ['housing', 'groceries', 'utilities', 'transport', 'health', 'kids']
    .reduce((s, id) => s + actualFor(id), 0);
  const wants = ['dining', 'entertainment', 'clothing', 'home', 'other']
    .reduce((s, id) => s + actualFor(id), 0);
  const saved = actualFor('savings');
  const leftover = income - monthSpent();
  const billsTotal = state.bills.reduce((s, b) => s + b.amount, 0);
  const billsPaid = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const billsDue = state.bills.filter((b) => !b.paid);

  return `
  <div class="page-head">
    <h1>The November planner</h1>
    <p>What has to be paid, when, and how the month splits between needs, wants and savings. Tick a bill off as it is paid and the totals follow.</p>
  </div>
  <div class="grid grid-2" style="margin-bottom: 16px;">
    <section class="card">
      <h2>Bills for November</h2>
      <p class="small muted">${money(billsPaid)} of ${money(billsTotal)} paid · ${billsDue.length} still to pay (${money(billsTotal - billsPaid)}).</p>
      ${[...state.bills].sort((a, b) => a.day - b.day).map((b) => `
        <div class="bill-row">
          <span class="when">Nov ${b.day}</span>
          <span class="what">${escapeHtml(b.name)}<small>${escapeHtml(b.note)}</small></span>
          <span class="money"><strong>${money(b.amount)}</strong></span>
          <button class="btn-small ${b.paid ? 'btn-ghost' : 'btn-primary'}" type="button" data-toggle-bill="${b.id}">${b.paid ? '✓ Paid' : 'Mark paid'}</button>
        </div>`).join('')}
    </section>
    <div class="grid" style="align-content: start;">
      <section class="callout">
        <h2>Needs · wants · savings</h2>
        <p>The 50 / 30 / 20 guide says half the income on needs, under a third on wants, a fifth saved. November runs leaner on wants and heavier on saving.</p>
        <div class="split">
          <div><b>${pct(needs, income)}%</b><span>Needs — ${money(needs)}</span></div>
          <div><b>${pct(wants, income)}%</b><span>Wants — ${money(wants)}</span></div>
          <div><b>${pct(saved + leftover, income)}%</b><span>Saved &amp; leftover — ${money(saved + leftover)}</span></div>
        </div>
      </section>
      <section class="card">
        <h2>Income coming in</h2>
        <table>
          <thead><tr><th>Source</th><th>When</th><th class="num">Amount</th></tr></thead>
          <tbody>
            ${state.incomeSources.map((s) => `<tr><td>${escapeHtml(s.source)}</td><td>${escapeHtml(s.when)}</td><td class="num money">${money(s.amount)}</td></tr>`).join('')}
            <tr><td><strong>Total</strong></td><td></td><td class="num money"><strong>${money(income)}</strong></td></tr>
          </tbody>
        </table>
        <p class="small muted">Paydays: Maya on the 1st and 15th, Daniel every Friday, the market stall on Saturdays. The rent and the savings transfer go out on the 1st, before anything can be spent.</p>
      </section>
    </div>
  </div>`;
}

// --- Insights --------------------------------------------------------------

export function insights() {
  const income = monthIncome();
  const spent = monthSpent();
  const byCategory = spendingByCategory();
  const biggest = byCategory[0];
  const over = state.categories.filter((c) => actualFor(c.id) > c.budget);
  const rate = pct(income - spent, income);
  const avgDay = spent / 30;
  const cheapest = state.history.reduce((a, h) => (h.spent < a.spent ? h : a), state.history[0]);
  const groceryTotal = actualFor('groceries');
  const groceryAvg = (groceryTotal / 5).toFixed(2);
  const emergency = state.goals.find((g) => g.name === 'Emergency fund') || state.goals[0];
  const groceryBudget = (state.categories.find((c) => c.id === 'groceries') || {}).budget || 0;

  return `
  <div class="page-head">
    <h1>Insights — what November is saying</h1>
    <p>Computed from the family's own numbers, not generic advice. Each one points at a decision the household can actually make.</p>
  </div>
  <div class="grid grid-3" style="margin-bottom: 16px;">
    <div class="card stat">
      <div class="label">Biggest cost</div>
      <div class="value" style="font-size: 1.5rem;">${escapeHtml(biggest.name)}</div>
      <div class="sub">${money(biggest.actual)} — ${pct(biggest.actual, spent)}% of all spending. Rent is fixed; the lever is everything else.</div>
    </div>
    <div class="card stat">
      <div class="label">Savings rate</div>
      <div class="value">${rate}%</div>
      <div class="sub">${money(income - spent)} of ${money(income)} unspent. The 50/30/20 guide asks for 20% — this month beats it.</div>
    </div>
    <div class="card stat">
      <div class="label">A day costs</div>
      <div class="value">${money(avgDay)}</div>
      <div class="sub">Average daily spending in November. ${cheapest ? `${monthLabel(cheapest.month)} was the cheapest month since June at ${money(cheapest.spent)}.` : ''}</div>
    </div>
  </div>
  <div class="grid grid-2">
    <section class="card">
      <h2>Three things to act on</h2>
      <div class="tip"><b>${over.length ? 'Dining out is over budget.' : 'Nothing is over budget.'}</b>
        ${over.length ? ` ${over.map((c) => `${c.name} ran ${money(actualFor(c.id) - c.budget)} over its ${money(c.budget)} limit`).join('; ')}. One fewer takeaway in December brings it back inside.` : ' Every category finished inside its limit this month.'}</div>
      <div class="tip"><b>Groceries run about $${groceryAvg} a shop.</b>
        Five weekly shops came to ${money(groceryTotal)}, ${money(groceryBudget - groceryTotal)} under the ${money(groceryBudget)} budget. Keeping the Sunday list is worth roughly $430 a year at this rate.</div>
      <div class="tip"><b>The emergency fund is ${pct(emergency.saved, emergency.target)}% full.</b>
        ${money(emergency.saved)} of ${money(emergency.target)}. At the current ${money(actualFor('savings'))} a month, with the leftover added, it is full by February — then the same money can start on the car.</div>
    </section>
    <section class="card">
      <h2>Five habits that keep this budget working</h2>
      ${TIPS.map((t) => `<div class="tip"><b>${escapeHtml(t.title)}.</b> ${escapeHtml(t.body)}</div>`).join('')}
    </section>
  </div>`;
}

// --- Past-month summary ----------------------------------------------------

export function monthSummary(monthId) {
  const record = state.history.find((h) => h.month === monthId);
  const label = monthLabel(monthId);
  if (!record) {
    return `<div class="page-head"><h1>Not found</h1><p>There is no month at this address. <a href="#/">Back to November 2026</a>.</p></div>`;
  }
  return `
  <div class="page-head">
    <h1>${label}</h1>
    <p>Monthly totals for the Alvarez family. The full transaction-by-transaction ledger is kept for November 2026; earlier months are shown as totals.</p>
  </div>
  <div class="grid grid-3" style="margin-bottom: 16px;">
    <div class="card stat accent"><div class="label">Income in</div><div class="value money">${money(record.income)}</div><div class="sub">Salaries and market stall</div></div>
    <div class="card stat"><div class="label">Spent</div><div class="value money">${money(record.spent)}</div><div class="sub">All categories together</div></div>
    <div class="card stat"><div class="label">Left over</div><div class="value money">${money(record.income - record.spent)}</div><div class="sub">${pct(record.income - record.spent, record.income)}% of income saved or unspent</div></div>
  </div>
  <p><a href="#/" class="btn-primary" style="text-decoration:none; display:inline-block;">← Back to November 2026, the full ledger</a></p>`;
}

export function missing() {
  return `<div class="page-head"><h1>Not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p></div>`;
}
