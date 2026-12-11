import { useMemo } from "react";
import { computeBalances, formatINR } from "../utils/format";

export default function SplitsPanel({ trip, onToggleSettled }) {
  const { stats, settlements } = useMemo(() => computeBalances(trip), [trip]);
  const settledSet = new Set(trip.settledKeys || []);

  return (
    <div className="splits-grid">
      <section className="card">
        <div className="section-header">
          <h3>Member Balances</h3>
          <span className="muted-small">Paid vs. Fair Share</span>
        </div>
        <div className="balances-list">
          {Object.entries(stats).map(([member, s]) => (
            <div key={member} className="balance-row">
              <div>
                <strong>{member}</strong>
                <div className="muted-small">
                  Paid {formatINR(s.paid)} • Share {formatINR(s.share)}
                </div>
              </div>
              {Math.abs(s.net) < 0.01 ? (
                <div className="muted-small">Settled</div>
              ) : s.net > 0 ? (
                <div className="balance-positive">+{formatINR(s.net)} gets back</div>
              ) : (
                <div className="balance-negative">-{formatINR(Math.abs(s.net))} owes</div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-header">
          <h3>Who Owes Whom (Settlements)</h3>
          <span className="muted-small">Minimum transfers</span>
        </div>
        <div className="settlements-list">
          {settlements.length === 0 ? (
            <div className="empty-state">All balances are settled! No pending transfers.</div>
          ) : (
            settlements.map((st) => {
              const isSettled = settledSet.has(st.key);
              return (
                <div key={st.key} className={`settlement-row${isSettled ? " settled" : ""}`}>
                  <div>
                    <strong>{st.from}</strong> pays <strong>{st.to}</strong>
                    <div className="muted-small">{formatINR(st.amount)}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onToggleSettled(st.key)}
                  >
                    {isSettled ? "Settled ✓" : "Mark Settled"}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
