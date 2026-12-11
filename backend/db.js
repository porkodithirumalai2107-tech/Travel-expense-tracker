const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "database.sqlite");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    amount REAL NOT NULL DEFAULT 0,
    category TEXT NOT NULL DEFAULT 'food',
    sub_category TEXT DEFAULT '',
    trip_name TEXT DEFAULT 'Goa Weekend',
    paid_by TEXT DEFAULT 'You',
    payment_mode TEXT DEFAULT 'UPI',
    expense_date TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const { count } = db.prepare("SELECT COUNT(*) AS count FROM items").get();

if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO items (title, amount, category, sub_category, trip_name, paid_by, payment_mode, expense_date)
    VALUES (@title, @amount, @category, @sub_category, @trip_name, @paid_by, @payment_mode, @expense_date)
  `);

  const seedRows = [
    {
      title: "Konkan Kanya Express (4 tickets)",
      amount: 4200,
      category: "travelling",
      sub_category: "Train (IRCTC)",
      trip_name: "Goa Weekend",
      paid_by: "You",
      payment_mode: "UPI",
      expense_date: "2026-12-05"
    },
    {
      title: "Baga Beach Shack Lunch",
      amount: 1850,
      category: "food",
      sub_category: "Lunch",
      trip_name: "Goa Weekend",
      paid_by: "Aarav",
      payment_mode: "UPI",
      expense_date: "2026-12-06"
    }
  ];

  const seedMany = db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  });

  seedMany(seedRows);
}

module.exports = db;
