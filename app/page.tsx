import db from '../src/lib/db';

export default function Home() {
  // Test database connection
  const expenseCount = db.prepare('SELECT COUNT(*) as count FROM expenses').get() as { count: number };
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold mb-4">Expense Tracker</h1>
      <div className="space-y-2">
        <p>✅ Database initialized successfully</p>
        <p>📊 Expenses in database: {expenseCount.count}</p>
        <p>🏷️ Categories available: {categoryCount.count}</p>
      </div>
    </main>
  );
}
