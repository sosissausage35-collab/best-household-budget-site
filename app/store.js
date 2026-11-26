// The store: the household budget's state, loaded from the seed data and kept
// in localStorage so anything the household adds, edits or deletes stays put.
// Every mutation goes through here, so every view reads the same numbers.

import {
  CATEGORIES,
  TRANSACTIONS,
  SAVINGS_GOALS,
  BILLS,
  MONTHLY_HISTORY,
  INCOME_SOURCES,
  MONTHS,
} from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    month: '2026-11',
    categories: CATEGORIES.map((c) => ({ ...c })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: SAVINGS_GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
    history: MONTHLY_HISTORY.map((h) => ({ ...h })),
    incomeSources: INCOME_SOURCES.map((s) => ({ ...s })),
    months: MONTHS.map((m) => ({ ...m })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    const seed = seedState();
    // Merge over the seed so a stored state from an older shape never breaks
    // the site: any key it lacks falls back to the seed.
    return { ...seed, ...parsed };
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for this visit.
  }
}

export function resetToExample() {
  const fresh = seedState();
  Object.keys(fresh).forEach((key) => {
    state[key] = fresh[key];
  });
  save();
}

// --- Derived figures, always computed from the transactions ---------------

export function categoryOf(id) {
  return state.categories.find((c) => c.id === id) || null;
}

export function actualFor(categoryId) {
  return state.transactions
    .filter((t) => t.category === categoryId && t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function monthIncome() {
  return state.transactions
    .filter((t) => t.category === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent() {
  return state.transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function totalBudget() {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

export function spendingByCategory() {
  return state.categories
    .filter((c) => c.id !== 'savings')
    .map((c) => ({ ...c, actual: actualFor(c.id) }))
    .sort((a, b) => b.actual - a.actual);
}

// --- Mutations -------------------------------------------------------------

let nextId = 1000;
function newId(prefix) {
  nextId += 1;
  return `${prefix}${Date.now().toString(36)}${nextId}`;
}

export function addTransaction({ date, description, category, amount }) {
  const tx = {
    id: newId('u'),
    date,
    description: description.trim(),
    category,
    amount: Number(amount),
  };
  state.transactions.push(tx);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  save();
  return tx;
}

export function deleteTransaction(id) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  state.transactions.splice(index, 1);
  save();
  return true;
}

export function updateBudget(categoryId, budget) {
  const category = categoryOf(categoryId);
  if (!category) return false;
  const value = Math.max(0, Math.round(Number(budget) || 0));
  category.budget = value;
  save();
  return true;
}

export function contributeToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  const value = Math.max(0, Number(amount) || 0);
  goal.saved = Math.min(goal.target, Math.round((goal.saved + value) * 100) / 100);
  save();
  return true;
}

export function addGoal({ name, target, saved, deadline, note }) {
  const goal = {
    id: newId('g'),
    name: name.trim(),
    target: Math.max(1, Math.round(Number(target) || 0)),
    saved: Math.max(0, Math.round(Number(saved) || 0) * 100) / 100,
    deadline: deadline.trim() || 'Ongoing',
    note: note.trim(),
  };
  state.goals.push(goal);
  save();
  return goal;
}

export function deleteGoal(goalId) {
  const index = state.goals.findIndex((g) => g.id === goalId);
  if (index === -1) return false;
  state.goals.splice(index, 1);
  save();
  return true;
}

export function toggleBillPaid(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return false;
  bill.paid = !bill.paid;
  save();
  return true;
}
