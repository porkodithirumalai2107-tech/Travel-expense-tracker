import { useState, useEffect, useMemo } from "react";
import { CATEGORY_META } from "./data/categories";
import { formatINR, getTripDaysCount } from "./utils/format";
import ExpenseTimeline from "./components/ExpenseTimeline";
import SplitsPanel from "./components/SplitsPanel";
import ReportsPanel from "./components/ReportsPanel";
import TripModal from "./components/TripModal";
import ExpenseModal from "./components/ExpenseModal";

const STORAGE_KEY = "yatra_split_react_v2";

function createId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function makeEqualSplits(amount, members) {
  const per = amount / Math.max(members.length, 1);
  return members.map((member) => ({ member, amount: per }));
}

function getDefaultState() {
  return {
    activeTripId: "goa",
    trips: [
      {
        id: "goa",
        name: "Goa Weekend",
        destination: "North Goa, India",
        startDate: "2026-12-05",
        endDate: "2026-12-07",
        budget: "25000",
        members: ["You", "Aarav", "Priya", "Rohan"],
        settledKeys: [],
        expenses: [
          {
            id: "g1",
            title: "Konkan Kanya Express (4 tickets)",
            amount: 4200,
            date: "2026-12-05",
            category: "travelling",
            subCategory: "Train (IRCTC)",
            paymentMode: "UPI",
            paidBy: "You",
            splitType: "equal",
            splits: makeEqualSplits(4200, ["You", "Aarav", "Priya", "Rohan"]),
            tags: ["irctc", "upi"],
            createdAt: 1
          },
          {
            id: "g2",
            title: "Zostel Anjuna (2 Nights)",
            amount: 6400,
            date: "2026-12-05",
            category: "stay",
            subCategory: "Hostel / Zostel",
            paymentMode: "UPI",
            paidBy: "Priya",
            splitType: "equal",
            splits: makeEqualSplits(6400, ["You", "Aarav", "Priya", "Rohan"]),
            tags: ["shared"],
            createdAt: 2
          },
          {
            id: "g3",
            title: "Baga Beach Shack Lunch",
            amount: 1850,
            date: "2026-12-06",
            category: "food",
            subCategory: "Lunch",
            paymentMode: "UPI",
            paidBy: "Aarav",
            splitType: "equal",
            splits: makeEqualSplits(1850, ["You", "Aarav", "Priya", "Rohan"]),
            tags: ["seafood", "upi"],
            createdAt: 3
          },
          {
            id: "g4",
            title: "Activa Rental & Petrol (2 bikes)",
            amount: 1400,
            date: "2026-12-06",
            category: "travelling",
            subCategory: "Fuel",
            paymentMode: "Cash",
            paidBy: "Rohan",
            splitType: "equal",
            splits: makeEqualSplits(1400, ["You", "Aarav", "Priya", "Rohan"]),
            tags: ["cash-only"],
            createdAt: 4
          },
          {
            id: "g5",
            title: "Parasailing & Jet Ski",
            amount: 3200,
            date: "2026-12-07",
            category: "activities",
            subCategory: "Boating / Water Sports",
            paymentMode: "UPI",
            paidBy: "Priya",
            splitType: "equal",
            splits: makeEqualSplits(3200, ["You", "Priya"]),
            tags: ["beach"],
            createdAt: 5
          },
          {
            id: "g6",
            title: "Chai, Poha & Poi Breakfast",
            amount: 480,
            date: "2026-12-07",
            category: "food",
            subCategory: "Chai / Coffee & Snacks",
            paymentMode: "UPI",
            paidBy: "You",
            splitType: "equal",
            splits: makeEqualSplits(480, ["You", "Aarav", "Priya", "Rohan"]),
            tags: ["morning"],
            createdAt: 6
          }
        ]
      },
      {
        id: "manali",
        name: "Manali & Kasol",
        destination: "Himachal Pradesh",
        startDate: "2026-11-18",
        endDate: "2026-11-21",
        budget: "30000",
        members: ["You", "Kabir", "Meera"],
        settledKeys: [],
        expenses: [
          {
            id: "m1",
            title: "HRTC Volvo Bus Delhi–Manali",
            amount: 4500,
            date: "2026-11-18",
            category: "travelling",
            subCategory: "Bus",
            paymentMode: "UPI",
            paidBy: "Kabir",
            splitType: "equal",
            splits: makeEqualSplits(4500, ["You", "Kabir", "Meera"]),
            tags: ["overnight"],
            createdAt: 1
          },
          {
            id: "m2",
            title: "Old Manali Cafe Dinner",
            amount: 2100,
            date: "2026-11-19",
            category: "food",
            subCategory: "Dinner",
            paymentMode: "UPI",
            paidBy: "You",
            splitType: "equal",
            splits: makeEqualSplits(2100, ["You", "Kabir", "Meera"]),
            tags: ["upi"],
            createdAt: 2
          },
          {
            id: "m3",
            title: "Solang Valley Cab",
            amount: 2800,
            date: "2026-11-20",
            category: "travelling",
            subCategory: "Cab / Taxi",
            paymentMode: "Cash",
            paidBy: "Meera",
            splitType: "equal",
            splits: makeEqualSplits(2800, ["You", "Kabir", "Meera"]),
            tags: ["cash-only"],
            createdAt: 3
          }
        ]
      }
    ]
  };
}

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.trips) && parsed.trips.length > 0) return parsed;
      }
    } catch {
      // Ignore malformed localStorage
    }
    return getDefaultState();
  });

  const [activeTab, setActiveTab] = useState("expenses");
  const [tripModalMode, setTripModalMode] = useState(null); // null | "new" | "edit"
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const activeTrip = useMemo(
    () => state.trips.find((t) => t.id === state.activeTripId) || state.trips[0],
    [state]
  );

  const summary = useMemo(() => {
    const totals = { food: 0, travelling: 0, stay: 0, activities: 0, other: 0 };
    for (const e of activeTrip.expenses) {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    }
    const grandTotal = Object.values(totals).reduce((a, b) => a + b, 0);
    const days = getTripDaysCount(activeTrip);
    const dailyAvg = grandTotal / days;
    const perPersonDaily = dailyAvg / Math.max(activeTrip.members.length, 1);
    return { totals, grandTotal, days, dailyAvg, perPersonDaily };
  }, [activeTrip]);

  function updateActiveTrip(updater) {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === activeTrip.id ? updater(t) : t))
    }));
  }

  function handleAddExpense(expenseData) {
    updateActiveTrip((trip) => ({
      ...trip,
      expenses: [
        ...trip.expenses,
        { ...expenseData, id: createId(), createdAt: Date.now() }
      ]
    }));
  }

  function handleDeleteExpense(expenseId) {
    updateActiveTrip((trip) => ({
      ...trip,
      expenses: trip.expenses.filter((e) => e.id !== expenseId)
    }));
  }

  function handleToggleSettled(key) {
    updateActiveTrip((trip) => {
      const existing = trip.settledKeys || [];
      const next = existing.includes(key)
        ? existing.filter((k) => k !== key)
        : [...existing, key];
      return { ...trip, settledKeys: next };
    });
  }

  function handleSaveTrip(tripData) {
    if (tripModalMode === "edit") {
      updateActiveTrip((trip) => ({ ...trip, ...tripData }));
    } else {
      const newTrip = {
        id: createId(),
        ...tripData,
        expenses: [],
        settledKeys: []
      };
      setState((prev) => ({
        activeTripId: newTrip.id,
        trips: [...prev.trips, newTrip]
      }));
    }
    setTripModalMode(null);
  }

  function handleDeleteTrip() {
    if (state.trips.length <= 1) return;
    if (!window.confirm("Delete this trip folder and all its expenses?")) return;
    setState((prev) => {
      const remaining = prev.trips.filter((t) => t.id !== activeTrip.id);
      return { activeTripId: remaining[0].id, trips: remaining };
    });
    setTripModalMode(null);
  }

  function handleExportCsv() {
    if (activeTrip.expenses.length === 0) return;
    const headers = [
      "Date",
      "Description",
      "Category",
      "Sub-Category",
      "Amount (INR)",
      "Payment",
      "Paid By",
      "Split Mode",
      "Tags"
    ];
    const rows = activeTrip.expenses.map((e) => [
      e.date,
      e.title,
      (CATEGORY_META[e.category] || CATEGORY_META.other).label,
      e.subCategory || "",
      e.amount.toFixed(2),
      e.paymentMode,
      e.paidBy,
      e.splitType,
      (e.tags || []).join("; ")
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeTrip.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const budgetNum = parseFloat(activeTrip.budget);
  const hasBudget = !Number.isNaN(budgetNum) && budgetNum > 0;
  const budgetDiff = budgetNum - summary.grandTotal;

  return (
    <div className="container">
      {/* Top Bar + Trip Folder Pills */}
      <header className="card topbar">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">✈</div>
          <div>
            <div className="brand-title-row">
              <h1>YatraSplit</h1>
              <span className="badge-pill">India Tracker</span>
            </div>
            <p className="brand-sub">
              {activeTrip.destination || "India"} • {summary.days} days • Friends:{" "}
              {activeTrip.members.join(", ")}
            </p>
          </div>
        </div>

        <div className="folder-bar">
          <span className="folder-label">Trip Folders:</span>
          {state.trips.map((trip) => {
            const total = trip.expenses.reduce((s, e) => s + e.amount, 0);
            return (
              <button
                key={trip.id}
                type="button"
                className={`folder-btn${trip.id === activeTrip.id ? " active" : ""}`}
                onClick={() => setState((prev) => ({ ...prev, activeTripId: trip.id }))}
              >
                📁 {trip.name} ({formatINR(total)})
              </button>
            );
          })}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setTripModalMode("new")}
          >
            + New Trip
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setTripModalMode("edit")}
          >
            Edit
          </button>
        </div>
      </header>

      {/* KPI Summary Cards */}
      <section className="kpi-grid" aria-label="Expense Summary">
        <article className="card kpi-card">
          <div className="kpi-label">Total Trip Expense</div>
          <div className="kpi-value">{formatINR(summary.grandTotal)}</div>
          <div className="kpi-meta">
            {hasBudget
              ? budgetDiff >= 0
                ? `${formatINR(budgetDiff)} left of ${formatINR(budgetNum)}`
                : `Over budget by ${formatINR(Math.abs(budgetDiff))}`
              : `${activeTrip.expenses.length} expenses logged`}
          </div>
        </article>

        <article className="card kpi-card kpi-food">
          <div className="kpi-label">Food Expense</div>
          <div className="kpi-value">{formatINR(summary.totals.food)}</div>
          <div className="kpi-meta">
            {summary.grandTotal > 0
              ? ((summary.totals.food / summary.grandTotal) * 100).toFixed(1)
              : "0"}
            % of total
          </div>
        </article>

        <article className="card kpi-card kpi-travel">
          <div className="kpi-label">Travelling Cost</div>
          <div className="kpi-value">{formatINR(summary.totals.travelling)}</div>
          <div className="kpi-meta">
            {summary.grandTotal > 0
              ? ((summary.totals.travelling / summary.grandTotal) * 100).toFixed(1)
              : "0"}
            % of total
          </div>
        </article>

        <article className="card kpi-card kpi-daily">
          <div className="kpi-label">Daily Average</div>
          <div className="kpi-value">{formatINR(summary.dailyAvg)}</div>
          <div className="kpi-meta">
            {formatINR(summary.perPersonDaily)} / person / day
          </div>
        </article>
      </section>

      {/* Tabs + Actions */}
      <div className="tabs-row">
        <div className="tabs" role="tablist">
          <button
            type="button"
            className={`tab-btn${activeTab === "expenses" ? " active" : ""}`}
            onClick={() => setActiveTab("expenses")}
          >
            Expenses &amp; Timeline
          </button>
          <button
            type="button"
            className={`tab-btn${activeTab === "splits" ? " active" : ""}`}
            onClick={() => setActiveTab("splits")}
          >
            Friends &amp; Splits
          </button>
          <button
            type="button"
            className={`tab-btn${activeTab === "reports" ? " active" : ""}`}
            onClick={() => setActiveTab("reports")}
          >
            Charts &amp; Reports
          </button>
        </div>

        <div className="action-btns">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            Print / PDF
          </button>
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => setShowExpenseModal(true)}
          >
            + Log Expense
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "expenses" && (
        <ExpenseTimeline
          expenses={activeTrip.expenses}
          onDeleteExpense={handleDeleteExpense}
        />
      )}

      {activeTab === "splits" && (
        <SplitsPanel trip={activeTrip} onToggleSettled={handleToggleSettled} />
      )}

      {activeTab === "reports" && <ReportsPanel trip={activeTrip} />}

      {/* Modals */}
      {showExpenseModal && (
        <ExpenseModal
          members={activeTrip.members}
          onClose={() => setShowExpenseModal(false)}
          onAddExpense={handleAddExpense}
        />
      )}

      {tripModalMode && (
        <TripModal
          trip={tripModalMode === "edit" ? activeTrip : null}
          canDelete={state.trips.length > 1}
          onClose={() => setTripModalMode(null)}
          onSave={handleSaveTrip}
          onDelete={handleDeleteTrip}
        />
      )}
    </div>
  );
}
