import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database', 'expenses.db');
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
  CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    icon TEXT,
    color TEXT
  );
`);

// Insert default categories
const insertCategory = db.prepare('INSERT OR IGNORE INTO categories (name, icon, color) VALUES (?, ?, ?)');
const categories = [
  ['Food', '🍔', '#FF6B6B'],
  ['Transport', '🚌', '#4ECDC4'],
  ['Utilities', '💡', '#45B7D1'],
  ['Groceries', '🛒', '#96CEB4'],
  ['Health', '💊', '#DDA15E'],
  ['Entertainment', '🎬', '#BC6C25'],
  ['Others', '📦', '#8D99AE']
];

categories.forEach(cat => insertCategory.run(cat));

export default db;
