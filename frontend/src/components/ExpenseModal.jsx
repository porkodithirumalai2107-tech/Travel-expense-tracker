import { useState, useEffect } from "react";
import { CATEGORY_META } from "../data/categories";
import { formatINR } from "../utils/format";

export default function ExpenseModal({ members, onClose, onAddExpense }) {
  const today = new Date().toISOString().split("T")[0];
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [category, setCategory] = useState("food");
  const [subCategory, setSubCategory] = useState(CATEGORY_META.food.subCategories[0]);
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [tagsText, setTagsText] = useState("");
  const [paidBy, setPaidBy] = useState(members[0] || "You");
  const [splitType, setSplitType] = useState("equal");
  const [selectedMembers, setSelectedMembers] = useState(members);
  const [exactAmounts, setExactAmounts] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    setPaidBy((prev) => (members.includes(prev) ? prev : members[0] || "You"));
    setSelectedMembers(members);
  }, [members]);

  function handleCategoryChange(newCat) {
    setCategory(newCat);
    setSubCategory(CATEGORY_META[newCat].subCategories[0]);
  }

  function toggleMember(member) {
    setSelectedMembers((prev) =>
      prev.includes(member) ? prev.filter((m) => m !== member) : [...prev, member]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim()) {
      setError("Please enter a description.");
      return;
    }
    if (Number.isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid amount greater than ₹0.");
      return;
    }

    let splits = [];
    if (splitType === "personal") {
      splits = [{ member: paidBy, amount: numAmount }];
    } else if (splitType === "equal") {
      if (selectedMembers.length === 0) {
        setError("Select at least one friend to split with.");
        return;
      }
      const perPerson = numAmount / selectedMembers.length;
      splits = selectedMembers.map((member) => ({ member, amount: perPerson }));
    } else {
      let sum = 0;
      for (const m of members) {
        const val = parseFloat(exactAmounts[m]) || 0;
        if (val > 0) {
          splits.push({ member: m, amount: val });
          sum += val;
        }
      }
      if (Math.abs(sum - numAmount) > 0.5) {
        setError(
          `Exact split amounts (${formatINR(sum)}) must equal total (${formatINR(numAmount)}).`
        );
        return;
      }
    }

    const tags = tagsText
      .split(",")
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);

    onAddExpense({
      title: title.trim(),
      amount: numAmount,
      date,
      category,
      subCategory,
      paymentMode,
      tags,
      paidBy,
      splitType,
      splits,
      note: ""
    });
    onClose();
  }

  return (
    <div className="modal-backdrop">
      <div className="modal card" role="dialog" aria-modal="true">
        <div className="section-header">
          <h3>Log Travel Expense</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label>Description</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., IRCTC Vande Bharat, Street Chaat"
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Amount (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500"
                required
              />
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Category</label>
              <select value={category} onChange={(e) => handleCategoryChange(e.target.value)}>
                {Object.entries(CATEGORY_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Sub-Category</label>
              <select value={subCategory} onChange={(e) => setSubCategory(e.target.value)}>
                {CATEGORY_META[category].subCategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Paid By</label>
              <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                {members.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Split Mode</label>
              <select value={splitType} onChange={(e) => setSplitType(e.target.value)}>
                <option value="equal">Equal Split</option>
                <option value="exact">Exact Amounts (₹)</option>
                <option value="personal">Personal (No Split)</option>
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Payment Mode</label>
              <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Debit / Credit Card</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="field">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="e.g., upi, shared"
              />
            </div>
          </div>

          <div className="split-box">
            {splitType === "personal" && (
              <div className="muted-small">100% borne by the person who paid.</div>
            )}
            {splitType === "equal" && (
              <div>
                <div className="muted-small" style={{ fontWeight: 600, marginBottom: 6 }}>
                  Split between:
                </div>
                <div className="split-inline-checks">
                  {members.map((m) => (
                    <label key={m} className="split-check-label">
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(m)}
                        onChange={() => toggleMember(m)}
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </div>
            )}
            {splitType === "exact" &&
              members.map((m) => (
                <div key={m} className="split-check-row" style={{ marginBottom: 6 }}>
                  <span>{m}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="exact-input"
                    value={exactAmounts[m] || ""}
                    onChange={(e) =>
                      setExactAmounts((prev) => ({ ...prev, [m]: e.target.value }))
                    }
                  />
                </div>
              ))}
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary">
            Save Expense
          </button>
        </form>
      </div>
    </div>
  );
}
