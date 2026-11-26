// Hearth Ledger — router and event wiring.
// Hash routes: #/ dashboard · #/transactions · #/budget · #/goals
// #/planner · #/insights · #/month/<id> past-month summary.
// The header month picker jumps to a month's summary, or back to November.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { state, addTransaction, deleteTransaction, updateBudget, contributeToGoal, addGoal, deleteGoal, toggleBillPaid } from './store.js';
import { dashboard, transactions, budget, goals, planner, insights, monthSummary, missing } from './views.js';
import { monthLabel } from './format.js';

const app = document.getElementById('app');
const monthSelect = document.getElementById('month-select');

let txFilter = { category: 'all', query: '' };

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const monthMatch = hash.match(/^#\/month\/(\d{4}-\d{2})$/);
  let html;
  let title;
  let nav = '';

  if (monthMatch) {
    html = monthSummary(monthMatch[1]);
    title = `${monthLabel(monthMatch[1])} | Hearth Ledger`;
    state.month = monthMatch[1];
  } else if (hash.startsWith('#/transactions')) {
    html = transactions(txFilter);
    title = 'Transactions | Hearth Ledger';
    nav = 'transactions';
    state.month = '2026-11';
  } else if (hash.startsWith('#/budget')) {
    html = budget();
    title = 'Budget | Hearth Ledger';
    nav = 'budget';
    state.month = '2026-11';
  } else if (hash.startsWith('#/goals')) {
    html = goals();
    title = 'Savings goals | Hearth Ledger';
    nav = 'goals';
    state.month = '2026-11';
  } else if (hash.startsWith('#/planner')) {
    html = planner();
    title = 'Monthly planner | Hearth Ledger';
    nav = 'planner';
    state.month = '2026-11';
  } else if (hash.startsWith('#/insights')) {
    html = insights();
    title = 'Insights | Hearth Ledger';
    nav = 'insights';
    state.month = '2026-11';
  } else if (hash === '#/' || hash === '') {
    html = dashboard();
    title = 'Hearth Ledger — Household Budget';
    nav = 'dashboard';
    state.month = '2026-11';
  } else {
    html = missing();
    title = 'Not found | Hearth Ledger';
  }

  document.title = title;
  app.innerHTML = html;
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === nav);
  });
  monthSelect.value = state.month;
  wirePage();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function wirePage() {
  // Add a transaction.
  const addForm = document.getElementById('add-transaction-form');
  if (addForm) {
    addForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addForm);
      const amount = Math.abs(Number(data.get('amount')));
      if (!amount || amount <= 0) return;
      addTransaction({
        date: data.get('date'),
        description: data.get('description'),
        category: data.get('category'),
        amount: data.get('direction') === 'in' ? amount : -amount,
      });
      document.getElementById('add-transaction-note').textContent =
        'Added. Every figure on the site now includes it.';
      render();
    });
  }

  // Delete a transaction.
  app.querySelectorAll('[data-delete-transaction]').forEach((button) => {
    button.addEventListener('click', () => {
      deleteTransaction(button.dataset.deleteTransaction);
      render();
    });
  });

  // Filter the transaction list (kept in memory, not in the URL).
  const categoryFilter = document.getElementById('tx-filter-category');
  if (categoryFilter) {
    categoryFilter.addEventListener('change', () => {
      txFilter.category = categoryFilter.value;
      render();
    });
  }
  const queryFilter = document.getElementById('tx-filter-query');
  if (queryFilter) {
    queryFilter.addEventListener('input', () => {
      txFilter.query = queryFilter.value;
      // Re-render only the table area's summary would lose focus, so update
      // the rows in place instead of a full render while typing.
      const card = queryFilter.closest('.card');
      if (card) {
        const keepFocus = document.activeElement === queryFilter;
        render();
        if (keepFocus) {
          const again = document.getElementById('tx-filter-query');
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      }
    });
  }

  // Edit a budget limit.
  app.querySelectorAll('[data-edit-budget]').forEach((button) => {
    button.addEventListener('click', () => {
      const category = state.categories.find((c) => c.id === button.dataset.editBudget);
      if (!category) return;
      const editor = document.getElementById('budget-editor');
      editor.hidden = false;
      document.getElementById('edit-budget-category').value = category.id;
      document.getElementById('edit-budget-name').value = category.name;
      editor.querySelector('input[name="budget"]').value = category.budget;
      editor.scrollIntoView({ behavior: 'smooth', block: 'center' });
      editor.querySelector('input[name="budget"]').focus();
    });
  });
  const editForm = document.getElementById('edit-budget-form');
  if (editForm) {
    editForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(editForm);
      updateBudget(data.get('category'), data.get('budget'));
      render();
    });
    document.getElementById('edit-budget-cancel').addEventListener('click', () => {
      document.getElementById('budget-editor').hidden = true;
    });
  }

  // Contribute to a savings goal.
  app.querySelectorAll('[data-contribute-goal]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (!amount || amount <= 0) return;
      contributeToGoal(form.dataset.contributeGoal, amount);
      render();
    });
  });

  // Add / remove a savings goal.
  const addGoalForm = document.getElementById('add-goal-form');
  if (addGoalForm) {
    addGoalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(addGoalForm);
      addGoal({
        name: data.get('name'),
        target: data.get('target'),
        saved: data.get('saved'),
        deadline: data.get('deadline'),
        note: data.get('note'),
      });
      render();
    });
  }
  app.querySelectorAll('[data-delete-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      deleteGoal(button.dataset.deleteGoal);
      render();
    });
  });

  // Mark a bill paid or unpaid.
  app.querySelectorAll('[data-toggle-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      toggleBillPaid(button.dataset.toggleBill);
      render();
    });
  });
}

// The month picker lives in the header, outside #app.
monthSelect.innerHTML = state.months
  .map((m) => `<option value="${m.id}">${monthLabel(m.id)}</option>`)
  .join('');
monthSelect.value = state.month;
monthSelect.addEventListener('change', () => {
  location.hash = monthSelect.value === '2026-11' ? '#/' : `#/month/${monthSelect.value}`;
});

window.addEventListener('hashchange', render);
render();
