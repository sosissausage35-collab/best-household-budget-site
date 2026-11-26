// Seed data for Hearth Ledger: the Alvarez family's example budget.
// Two adults (Maya and Daniel), two children (Sofia, 9, and Leo, 6), living in
// a three-bedroom rented house. Figures are the family's real example month,
// November 2026, with the five months before it for the trend charts.
// All amounts are US dollars. State the user adds lives in localStorage
// (see store.js) and starts from this seed.

export const HOUSEHOLD = {
  name: 'The Alvarez family',
  members: 'Maya & Daniel, with Sofia (9) and Leo (6)',
  home: 'Three-bedroom rented house, Maple Street',
  month: '2026-11',
  currency: 'USD',
};

export const MONTHS = [
  { id: '2026-06', label: 'June 2026' },
  { id: '2026-07', label: 'July 2026' },
  { id: '2026-08', label: 'August 2026' },
  { id: '2026-09', label: 'September 2026' },
  { id: '2026-10', label: 'October 2026' },
  { id: '2026-11', label: 'November 2026' },
];

// Monthly income and total spending, for the six-month trend chart.
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 6850, spent: 5412 },
  { month: '2026-07', income: 6850, spent: 5688 },
  { month: '2026-08', income: 7050, spent: 5930 },
  { month: '2026-09', income: 6850, spent: 5505 },
  { month: '2026-10', income: 6850, spent: 5774 },
  { month: '2026-11', income: 6850, spent: 5219 },
];

export const INCOME_SOURCES = [
  { source: "Maya's salary — school office manager", amount: 3850, when: '1st & 15th' },
  { source: "Daniel's salary — delivery driver", amount: 2600, when: 'Every Friday' },
  { source: 'Weekend market stall (Maya)', amount: 400, when: 'Saturdays' },
];

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#1f4d3a', budget: 1850, icon: '⌂' },
  { id: 'groceries', name: 'Groceries', color: '#2e7d5b', budget: 720, icon: '◉' },
  { id: 'utilities', name: 'Utilities', color: '#33607e', budget: 310, icon: '⚡' },
  { id: 'transport', name: 'Transport', color: '#7a5c10', budget: 420, icon: '➜' },
  { id: 'dining', name: 'Dining out', color: '#c96f3f', budget: 240, icon: '🍽' },
  { id: 'entertainment', name: 'Entertainment', color: '#8a5a9e', budget: 180, icon: '♪' },
  { id: 'health', name: 'Health & pharmacy', color: '#4a7d8c', budget: 220, icon: '+' },
  { id: 'kids', name: 'Kids & school', color: '#c9a227', budget: 350, icon: '✎' },
  { id: 'clothing', name: 'Clothing', color: '#9e6b8a', budget: 120, icon: '✂' },
  { id: 'home', name: 'Home & garden', color: '#6b8e23', budget: 150, icon: '✿' },
  { id: 'savings', name: 'Savings', color: '#1f4d3a', budget: 900, icon: '⬡' },
  { id: 'other', name: 'Everything else', color: '#8a8f98', budget: 140, icon: '…' },
];

// November 2026 transactions. amount > 0 is money in, < 0 is money out.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: "Maya's salary — first half", category: 'income', amount: 1925 },
  { id: 't02', date: '2026-11-01', description: 'Rent — Maple Street house', category: 'housing', amount: -1850 },
  { id: 't03', date: '2026-11-02', description: 'GreenMart weekly shop', category: 'groceries', amount: -148.6 },
  { id: 't04', date: '2026-11-03', description: "Daniel's pay — week 1", category: 'income', amount: 650 },
  { id: 't05', date: '2026-11-04', description: 'Petrol — Shell station', category: 'transport', amount: -52.4 },
  { id: 't06', date: '2026-11-05', description: 'School lunch money — Sofia & Leo', category: 'kids', amount: -60 },
  { id: 't07', date: '2026-11-06', description: 'Pizza night — family treat', category: 'dining', amount: -46.5 },
  { id: 't08', date: '2026-11-07', description: 'Market stall takings', category: 'income', amount: 118 },
  { id: 't09', date: '2026-11-08', description: 'GreenMart weekly shop', category: 'groceries', amount: -162.35 },
  { id: 't10', date: '2026-11-09', description: 'Electricity bill', category: 'utilities', amount: -132.4 },
  { id: 't11', date: '2026-11-10', description: "Daniel's pay — week 2", category: 'income', amount: 650 },
  { id: 't12', date: '2026-11-11', description: 'Pharmacy — Leo cold medicine', category: 'health', amount: -28.9 },
  { id: 't13', date: '2026-11-12', description: 'Internet & TV', category: 'utilities', amount: -79 },
  { id: 't14', date: '2026-11-13', description: 'Cinema — family film night', category: 'entertainment', amount: -54 },
  { id: 't15', date: '2026-11-14', description: 'Market stall takings', category: 'income', amount: 96 },
  { id: 't16', date: '2026-11-15', description: "Maya's salary — second half", category: 'income', amount: 1925 },
  { id: 't17', date: '2026-11-15', description: 'GreenMart weekly shop', category: 'groceries', amount: -171.2 },
  { id: 't18', date: '2026-11-16', description: 'Bus passes — November', category: 'transport', amount: -96 },
  { id: 't19', date: '2026-11-17', description: "Daniel's pay — week 3", category: 'income', amount: 650 },
  { id: 't20', date: '2026-11-18', description: 'Water bill', category: 'utilities', amount: -64.5 },
  { id: 't21', date: '2026-11-19', description: 'New school shoes — Sofia', category: 'clothing', amount: -58.2 },
  { id: 't22', date: '2026-11-20', description: 'Birthday dinner — Maya', category: 'dining', amount: -128 },
  { id: 't23', date: '2026-11-21', description: 'Market stall takings', category: 'income', amount: 104 },
  { id: 't24', date: '2026-11-22', description: 'GreenMart weekly shop', category: 'groceries', amount: -155.4 },
  { id: 't25', date: '2026-11-23', description: 'Dentist check-up — Leo', category: 'health', amount: -85 },
  { id: 't26', date: '2026-11-24', description: "Daniel's pay — week 4", category: 'income', amount: 650 },
  { id: 't27', date: '2026-11-24', description: 'Car insurance — monthly', category: 'transport', amount: -118 },
  { id: 't28', date: '2026-11-25', description: 'School trip — Sofia museum visit', category: 'kids', amount: -42 },
  { id: 't29', date: '2026-11-26', description: 'Streaming subscriptions', category: 'entertainment', amount: -34.9 },
  { id: 't30', date: '2026-11-27', description: 'Takeaway — Friday night', category: 'dining', amount: -38.5 },
  { id: 't31', date: '2026-11-28', description: 'Market stall takings', category: 'income', amount: 82 },
  { id: 't32', date: '2026-11-29', description: 'Garden centre — winter plants', category: 'home', amount: -46.8 },
  { id: 't33', date: '2026-11-29', description: 'GreenMart weekly shop', category: 'groceries', amount: -46.77 },
  { id: 't34', date: '2026-11-30', description: 'Transfer to savings', category: 'savings', amount: -900 },
  { id: 't35', date: '2026-11-30', description: 'Library fines & printing', category: 'other', amount: -12.4 },
  { id: 't36', date: '2026-11-30', description: 'Haircuts — Daniel & Leo', category: 'other', amount: -44 },
  { id: 't37', date: '2026-11-06', description: 'School books & supplies', category: 'kids', amount: -118.4 },
  { id: 't38', date: '2026-11-08', description: 'Kids cinema — Saturday matinee', category: 'entertainment', amount: -53.1 },
  { id: 't39', date: '2026-11-10', description: 'Lunch out — Daniel & workmates', category: 'dining', amount: -54.5 },
  { id: 't40', date: '2026-11-13', description: 'Dentist check-up — Maya', category: 'health', amount: -84.85 },
  { id: 't41', date: '2026-11-16', description: 'Light bulbs & cleaning supplies', category: 'home', amount: -74.8 },
  { id: 't42', date: '2026-11-17', description: 'Birthday gift — Grandma', category: 'other', amount: -40.9 },
  { id: 't43', date: '2026-11-20', description: "Leo's football kit", category: 'kids', amount: -109 },
  { id: 't44', date: '2026-11-27', description: 'Winter coat — Leo', category: 'clothing', amount: -28 },
];

export const SAVINGS_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of rent, kept in a separate account.', deadline: 'June 2027' },
  { id: 'g2', name: 'Family holiday to the coast', target: 3200, saved: 1850, note: 'A week by the sea next summer — cottage, train, ice cream.', deadline: 'May 2027' },
  { id: 'g3', name: 'New family car', target: 12000, saved: 4200, note: 'The old one has 190,000 miles on it. Saving before it gives up.', deadline: 'December 2027' },
  { id: 'g4', name: "Kids' education fund", target: 5000, saved: 2300, note: 'A little each month for Sofia and Leo, for later.', deadline: 'Ongoing' },
];

export const BILLS = [
  { id: 'b1', name: 'Rent', amount: 1850, day: 1, note: 'Maple Street house', paid: true },
  { id: 'b2', name: 'Electricity', amount: 132.4, day: 9, note: 'City Power — metered', paid: true },
  { id: 'b3', name: 'Internet & TV', amount: 79, day: 12, note: 'Fibre 200 Mbps', paid: true },
  { id: 'b4', name: 'Water', amount: 64.5, day: 18, note: 'Quarterly meter reading', paid: true },
  { id: 'b5', name: 'Car insurance', amount: 118, day: 24, note: 'Family car, full cover', paid: true },
  { id: 'b6', name: 'Phone plan — Maya', amount: 42, day: 25, note: 'Unlimited calls & data', paid: false },
  { id: 'b7', name: 'Phone plan — Daniel', amount: 44, day: 25, note: 'Unlimited calls & data', paid: false },
  { id: 'b8', name: 'Gym — family', amount: 45, day: 28, note: 'Two adults, kids swim free', paid: false },
  { id: 'b9', name: 'Streaming subscriptions', amount: 34.9, day: 26, note: 'Two services, shared login', paid: true },
];

export const TIPS = [
  { title: 'Pay yourself first', body: 'Move the $900 savings transfer on the 1st, the same day the rent goes out. What never sits in the spending account never gets spent.' },
  { title: 'One shop, one list', body: 'The Alvarez family does one big GreenMart shop a week from a list written on Sunday night. November had five shops and still came in $35.68 under the grocery budget.' },
  { title: 'Name the dining-out nights', body: 'Dining out is the only category over budget this month ($267.50 against $240). Two planned nights a month — pizza Friday and one birthday — keep it in check.' },
  { title: 'Round down the fun money', body: 'Entertainment is $38 under budget. Moving that leftover to the holiday goal at month end turns spare change into a week by the sea.' },
  { title: 'Check the meter, not the bill', body: 'Utilities came in $34.10 under budget after the family started switching off the tumble dryer. Small habits show up as real dollars.' },
];
