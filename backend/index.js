const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/items", (_req, res) => {
  const rows = db
    .prepare("SELECT * FROM items ORDER BY created_at DESC, id DESC")
    .all();
  res.json(rows);
});

app.post("/api/items", (req, res) => {
  const {
    title,
    amount = 0,
    category = "food",
    sub_category = "",
    trip_name = "Goa Weekend",
    paid_by = "You",
    payment_mode = "UPI",
    expense_date = ""
  } = req.body || {};

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required and must be a non-empty string." });
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return res.status(400).json({ error: "Amount must be a non-negative number." });
  }

  const info = db
    .prepare(`
      INSERT INTO items (title, amount, category, sub_category, trip_name, paid_by, payment_mode, expense_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      title.trim(),
      numericAmount,
      String(category || "food").trim(),
      String(sub_category || "").trim(),
      String(trip_name || "Goa Weekend").trim(),
      String(paid_by || "You").trim(),
      String(payment_mode || "UPI").trim(),
      String(expense_date || "").trim()
    );

  const created = db.prepare("SELECT * FROM items WHERE id = ?").get(info.lastInsertRowid);
  return res.status(201).json(created);
});

app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid item ID." });
  }

  const info = db.prepare("DELETE FROM items WHERE id = ?").run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: "Item not found." });
  }

  return res.json({ deleted: true, id });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
