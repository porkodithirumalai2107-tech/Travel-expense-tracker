import { useState } from "react";

export default function TripModal({ trip, canDelete, onClose, onSave, onDelete }) {
  const today = new Date().toISOString().split("T")[0];
  const [name, setName] = useState(trip?.name || "");
  const [destination, setDestination] = useState(trip?.destination || "");
  const [budget, setBudget] = useState(trip?.budget || "");
  const [startDate, setStartDate] = useState(trip?.startDate || today);
  const [endDate, setEndDate] = useState(trip?.endDate || today);
  const [membersText, setMembersText] = useState(
    trip?.members?.join(", ") || "You, Aarav, Priya"
  );

  function handleSubmit(e) {
    e.preventDefault();
    const members = membersText
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    onSave({
      name: name.trim() || "Untitled India Trip",
      destination: destination.trim() || "India",
      budget,
      startDate,
      endDate,
      members: members.length ? members : ["You"]
    });
  }

  return (
    <div className="modal-backdrop">
      <div className="modal card" role="dialog" aria-modal="true">
        <div className="section-header">
          <h3>{trip ? "Edit Trip Folder" : "New Trip Folder"}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Trip Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Goa Monsoon Trip"
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Destination (India)</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., North Goa, Manali"
              />
            </div>
            <div className="field">
              <label>Trip Budget (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="field">
              <label>End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label>Friends / Members (comma separated)</label>
            <input
              type="text"
              value={membersText}
              onChange={(e) => setMembersText(e.target.value)}
              placeholder="e.g., You, Aarav, Priya"
              required
            />
          </div>

          <div className="modal-actions">
            {trip && canDelete && (
              <button type="button" className="btn btn-danger-outline" onClick={onDelete}>
                Delete Folder
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              Save Trip Folder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
