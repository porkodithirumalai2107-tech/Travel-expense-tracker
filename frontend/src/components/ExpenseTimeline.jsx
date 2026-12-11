import { useState, useMemo } from "react";
import { CATEGORY_META } from "../data/categories";
import { formatINR } from "../utils/format";

export default function ExpenseTimeline({ expenses, onDeleteExpense }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");

  const allTags = useMemo(() => {
    const set = new Set();
    expenses.forEach((e) => (e.tags || []).forEach((t) => set.add(t)));
    return [...set].sort();
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => {
        const okCat = categoryFilter === "all" || e.category === categoryFilter;
        const okTag = tagFilter === "all" || (e.tags || []).includes(tagFilter);
        const okQ =
          !q ||
          e.title.toLowerCase().includes(q) ||
          (e.subCategory || "").toLowerCase().includes(q) ||
          (e.note || "").toLowerCase().includes(q) ||
          (e.tags || []).some((t) => t.toLowerCase().includes(q));
        return okCat && okTag && okQ;
      })
      .sort((a, b) => (b.date || "").localeCompare(a.date || "") || b.createdAt - a.createdAt);
  }, [expenses, search, categoryFilter, tagFilter]);

  const groupedByDate = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      const d = item.date || "Undated";
      if (!map.has(d)) map.set(d, []);
      map.get(d).push(item);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <section className="card list-card" aria-label="Expense Timeline">
      <div className="section-header">
        <h3>Day-by-Day Expense Timeline</h3>
        <span className="muted-small">
          {filtered.length} {filtered.length === 1 ? "expense" : "expenses"}
        </span>
      </div>

      <div className="filters-grid">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search description, note, or #tag..."
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {Object.entries(CATEGORY_META).map(([k, meta]) => (
            <option key={k} value={k}>
              {meta.label}
            </option>
          ))}
        </select>
        <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)}>
          <option value="all">All Tags</option>
          {allTags.map((t) => (
            <option key={t} value={t}>
              #{t}
            </option>
          ))}
        </select>
      </div>

      <div className="timeline-container">
        {groupedByDate.length === 0 ? (
          <div className="empty-state">
            {expenses.length === 0
              ? "No expenses logged in this trip folder yet. Add your first food or travel cost on the left!"
              : "No expenses match your search or filters."}
          </div>
        ) : (
          groupedByDate.map(([dateStr, items]) => {
            const daySum = items.reduce((s, x) => s + x.amount, 0);
            return (
              <div key={dateStr} className="day-group">
                <div className="day-group-header">
                  <span>📅 {dateStr}</span>
                  <span>{formatINR(daySum)}</span>
                </div>
                <div className="day-group-items">
                  {items.map((item) => {
                    const meta = CATEGORY_META[item.category] || CATEGORY_META.other;
                    const splitDesc =
                      item.splitType === "personal"
                        ? `Personal (${item.paidBy})`
                        : `Paid by ${item.paidBy} • Split (${item.splits.length})`;
                    const metaParts = [item.paymentMode || "UPI", splitDesc];
                    if (item.note) metaParts.push(item.note);

                    return (
                      <article key={item.id} className="expense-item">
                        <div>
                          <div className="expense-title-row">
                            <span className="expense-title">{item.title}</span>
                            <span className="badge" style={{ background: meta.color }}>
                              {meta.label} • {item.subCategory || "General"}
                            </span>
                            {(item.tags || []).map((tag) => (
                              <span key={tag} className="tag-pill">
                                #{tag}
                              </span>
                            ))}
                          </div>
                          <div className="expense-meta">{metaParts.join(" • ")}</div>
                        </div>
                        <div className="expense-right">
                          <span className="expense-amount">{formatINR(item.amount)}</span>
                          <button
                            type="button"
                            className="delete-btn"
                            title="Delete expense"
                            onClick={() => onDeleteExpense(item.id)}
                          >
                            ✕
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
