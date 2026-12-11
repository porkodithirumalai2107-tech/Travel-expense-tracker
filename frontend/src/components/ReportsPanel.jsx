import { useMemo } from "react";
import { CATEGORY_META } from "../data/categories";
import { computeBalances, formatINR } from "../utils/format";

export default function ReportsPanel({ trip }) {
  const { categoryTotals, grandTotal, dailySeries, topSubCategories, memberStats } = useMemo(() => {
    const totals = {};
    Object.keys(CATEGORY_META).forEach((k) => {
      totals[k] = 0;
    });

    const byDate = new Map();
    const subMap = new Map();

    for (const e of trip.expenses) {
      totals[e.category] = (totals[e.category] || 0) + e.amount;

      const d = e.date || "Undated";
      if (!byDate.has(d)) byDate.set(d, { food: 0, travelling: 0, other: 0 });
      const entry = byDate.get(d);
      if (e.category === "food") entry.food += e.amount;
      else if (e.category === "travelling") entry.travelling += e.amount;
      else entry.other += e.amount;

      const subKey = e.subCategory || "General";
      subMap.set(subKey, {
        amount: (subMap.get(subKey)?.amount || 0) + e.amount,
        color: (CATEGORY_META[e.category] || CATEGORY_META.other).color
      });
    }

    const total = Object.values(totals).reduce((a, b) => a + b, 0);
    const days = [...byDate.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    const topSubs = [...subMap.entries()].sort((a, b) => b[1].amount - a[1].amount).slice(0, 6);
    const { stats } = computeBalances(trip);

    return {
      categoryTotals: totals,
      grandTotal: total,
      dailySeries: days,
      topSubCategories: topSubs,
      memberStats: Object.entries(stats)
    };
  }, [trip]);

  // Donut geometry
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const maxDay = Math.max(...dailySeries.map(([, v]) => v.food + v.travelling + v.other), 1);
  const barW = 36;
  const gap = 22;
  const chartH = 150;
  const svgW = Math.max(dailySeries.length * (barW + gap) + 30, 300);

  const maxSub = topSubCategories[0]?.[1].amount || 1;
  const maxPaid = Math.max(...memberStats.map(([, s]) => s.paid), 1);

  return (
    <div className="reports-grid">
      {/* Donut Chart */}
      <section className="card">
        <h3>Category Share</h3>
        {grandTotal === 0 ? (
          <div className="empty-state">Add expenses to see category chart.</div>
        ) : (
          <div className="donut-layout">
            <svg width="170" height="170" viewBox="0 0 170 170" aria-label="Category Donut Chart">
              {Object.entries(CATEGORY_META).map(([key, meta]) => {
                const val = categoryTotals[key];
                if (val <= 0) return null;
                const dash = (val / grandTotal) * circumference;
                const offset = cumulativeOffset;
                cumulativeOffset += dash;
                return (
                  <circle
                    key={key}
                    cx="85"
                    cy="85"
                    r={radius}
                    fill="transparent"
                    stroke={meta.color}
                    strokeWidth="26"
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 85 85)"
                  />
                );
              })}
              <text
                x="85"
                y="85"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="13"
                fontWeight="700"
                fill="#141e2e"
              >
                {formatINR(grandTotal)}
              </text>
            </svg>
            <div className="donut-legend">
              {Object.entries(CATEGORY_META).map(([key, meta]) => {
                const val = categoryTotals[key];
                const pct = ((val / grandTotal) * 100).toFixed(1);
                return (
                  <div key={key} className="legend-row">
                    <span className="legend-dot" style={{ background: meta.color }} />
                    <span>
                      {meta.label}: <strong>{formatINR(val)}</strong> ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Daily Stacked Bar Chart */}
      <section className="card">
        <h3>Daily Spending (Food vs. Travelling vs. Other)</h3>
        {dailySeries.length === 0 ? (
          <div className="empty-state">Add expenses to see daily spending chart.</div>
        ) : (
          <div className="bar-chart-container">
            <svg width={svgW} height={chartH + 26} viewBox={`0 0 ${svgW} ${chartH + 26}`}>
              {dailySeries.map(([date, v], idx) => {
                const x = 20 + idx * (barW + gap);
                const hFood = (v.food / maxDay) * (chartH - 25);
                const hTravel = (v.travelling / maxDay) * (chartH - 25);
                const hOther = (v.other / maxDay) * (chartH - 25);
                const yOther = chartH - hOther;
                const yTravel = yOther - hTravel;
                const yFood = yTravel - hFood;

                return (
                  <g key={date}>
                    <rect x={x} y={yOther} width={barW} height={hOther} fill="#8b5cf6" rx="2" />
                    <rect x={x} y={yTravel} width={barW} height={hTravel} fill="#0ea5e9" rx="2" />
                    <rect x={x} y={yFood} width={barW} height={hFood} fill="#f97316" rx="2" />
                    <text
                      x={x + barW / 2}
                      y={chartH + 16}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#64748b"
                    >
                      {date.slice(5)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="muted-small" style={{ marginTop: 6 }}>
              🟠 Food &nbsp; 🔵 Travelling &nbsp; 🟣 Stay &amp; Other
            </div>
          </div>
        )}
      </section>

      {/* Top Sub-Categories */}
      <section className="card">
        <h3>Top Sub-Categories</h3>
        {topSubCategories.length === 0 ? (
          <div className="empty-state">No sub-category data yet.</div>
        ) : (
          <div className="hbar-list">
            {topSubCategories.map(([sub, info]) => (
              <div key={sub} className="hbar-item">
                <div className="hbar-top">
                  <span>{sub}</span>
                  <strong>{formatINR(info.amount)}</strong>
                </div>
                <div className="hbar-track">
                  <div
                    className="hbar-fill"
                    style={{
                      width: `${(info.amount / maxSub) * 100}%`,
                      background: info.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Friend Contributions */}
      <section className="card">
        <h3>Friend Contributions</h3>
        {trip.expenses.length === 0 ? (
          <div className="empty-state">No friend payments logged yet.</div>
        ) : (
          <div className="hbar-list">
            {memberStats.map(([member, s]) => (
              <div key={member} className="hbar-item">
                <div className="hbar-top">
                  <span>
                    {member} (Share: {formatINR(s.share)})
                  </span>
                  <strong>Paid {formatINR(s.paid)}</strong>
                </div>
                <div className="hbar-track">
                  <div
                    className="hbar-fill"
                    style={{
                      width: `${(s.paid / maxPaid) * 100}%`,
                      background: "#2563eb"
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
