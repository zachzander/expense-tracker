
/* eslint-disable */
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'database', 'expenses.db');
const db = new Database(dbPath);

// Clear existing expenses
db.exec('DELETE FROM expenses');

// Prepare insert statement
const insertExpense = db.prepare('INSERT INTO expenses (amount, category, description, date, time) VALUES (?, ?, ?, ?, ?)');

// Categories with weights (Food and Transport more common)
const categoryWeights = [
  'Food', 'Food', 'Food',
  'Transport', 'Transport', 'Transport',
  'Utilities', 'Groceries', 'Health', 'Entertainment', 'Others'
];

// Function to get random category
function getRandomCategory() {
  return categoryWeights[Math.floor(Math.random() * categoryWeights.length)];
}

// Function to get random amount (20-200)
function getRandomAmount() {
  return Math.floor(Math.random() * (200 - 20 + 1)) + 20;
}

// Function to get random time (07:00-22:00)
function getRandomTime() {
  const hour = Math.floor(Math.random() * (22 - 7 + 1)) + 7;
  const minute = Math.floor(Math.random() * 60);
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

// Function to format date as YYYY-MM-DD
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// Generate data for 30 days: Oct 14, 2025 to Nov 13, 2025
let totalExpenses = 0;
const startDate = new Date('2025-10-14');
const endDate = new Date('2025-11-13');

for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
  const dateStr = formatDate(d);
  let numExpenses;

  // Special days
  if (dateStr === '2025-11-11') {
    numExpenses = 15;
  } else if (dateStr === '2025-11-12') {
    numExpenses = 10;
  } else if (dateStr === '2025-11-13') {
    numExpenses = 5;
  } else {
    numExpenses = Math.floor(Math.random() * (8 - 5 + 1)) + 5; // 5-8
  }

  for (let i = 0; i < numExpenses; i++) {
    let amount;
    if (dateStr === '2025-11-12') {
      // 10 expenses totaling 280
      amount = 28; // 280 / 10
    } else if (dateStr === '2025-11-13') {
      // 5 expenses totaling 150
      amount = 30; // 150 / 5
    } else {
      amount = getRandomAmount();
    }

    const category = getRandomCategory();
    const time = getRandomTime();
    const description = null; // Optional

    insertExpense.run(amount, category, description, dateStr, time);
    totalExpenses++;
  }
}

console.log(`✅ Successfully seeded database with ${totalExpenses} expenses.`);

db.close();