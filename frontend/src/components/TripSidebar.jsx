import { formatINR } from "../utils/format";

export default function TripSidebar({
  trips,
  activeTripId,
  onSelectTrip,
  onNewTrip,
  onBackupJson,
  onRestoreJson
}) {
  return (
    <aside className="sidebar" aria-label="Trip Folders">
      <div className="sidebar-header">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">✈</div>
          <div>
            <h1>YatraSplit</h1>
            <p className="subtitle">India Travel Tracker</p>
          </div>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={onNewTrip}>
          + New Trip
        </button>
      </div>

      <div className="folder-section-label">Trip Folders</div>
      <nav className="trip-folder-list">
        {trips.map((trip) => {
          const total = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
          return (
            <button
              key={trip.id}
              type="button"
              className={`folder-item${trip.id === activeTripId ? " active" : ""}`}
              onClick={() => onSelectTrip(trip.id)}
            >
              <span className="folder-name">📁 {trip.name}</span>
              <span className="folder-meta">
                {trip.destination || "India"} • {formatINR(total)}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBackupJson}>
          Backup JSON
        </button>
        <label className="btn btn-secondary btn-sm file-btn">
          Restore
          <input type="file" accept=".json" hidden onChange={onRestoreJson} />
        </label>
      </div>
    </aside>
  );
}
