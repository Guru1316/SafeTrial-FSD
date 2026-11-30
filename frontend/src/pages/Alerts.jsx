import { useEffect, useState } from "react";
import { api } from "../api";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [tourists, setTourists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [touristId, setTouristId] = useState("");
  const [search, setSearch] = useState("");
  const [showComposer, setShowComposer] = useState(false);
  const [draftTouristId, setDraftTouristId] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = (tid) => {
    setLoading(true);
    setError("");
    const fn = tid ? api.getAlertsByTourist(tid) : api.getAlerts();
    fn.then(setAlerts).catch(e => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(() => {
    Promise.all([api.getAlerts(), api.getTourists()])
      .then(([allAlerts, allTourists]) => {
        setAlerts(allAlerts);
        setTourists(allTourists);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const createInfoAlert = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const created = await api.createInfoAlert({
        touristId: Number(draftTouristId),
        message: draftMessage.trim(),
      });
      if (!touristId || String(touristId) === String(created.touristId)) {
        setAlerts(previous => [created, ...previous]);
      }
      setDraftMessage("");
      setNotice("Information note saved.");
      setShowComposer(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = alerts.filter(a =>
    a.message?.toLowerCase().includes(search.toLowerCase()) ||
    a.type?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Alerts</h1>
          <p>Submitted safety alerts and staff information notes — {alerts.length} total</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setShowComposer(open => !open)}>
          {showComposer ? "Cancel" : "New information note"}
        </button>
      </div>

      {notice && <div className="banner success" role="status">{notice}</div>}
      {error && <div className="banner error" role="alert">Could not complete the request: {error}</div>}

      {showComposer && (
        <div className="card info-alert-composer">
          <div className="card-header">
            <div>
              <h3>Send an information note</h3>
              <p className="muted-copy">Non-emergency guidance for one traveler. This does not create a panic alert.</p>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={createInfoAlert}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="info-alert-tourist">Traveler</label>
                  <select id="info-alert-tourist" value={draftTouristId} onChange={event => setDraftTouristId(event.target.value)} required>
                    <option value="">Select a traveler</option>
                    {tourists.map(tourist => (
                      <option key={tourist.id} value={tourist.id}>#{tourist.id} · {tourist.fullName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group full">
                  <label htmlFor="info-alert-message">Message</label>
                  <textarea id="info-alert-message" value={draftMessage} onChange={event => setDraftMessage(event.target.value)} maxLength={500} required placeholder="Share a useful, non-emergency update." />
                  <span className="field-hint">{draftMessage.length}/500 characters</span>
                </div>
              </div>
              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={submitting || !tourists.length}>
                  {submitting ? "Saving..." : "Save information note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="filter-row">
        <input className="search-input" placeholder="🔍  Search alerts..." value={search} onChange={e => setSearch(e.target.value)} />
        <input className="search-input" style={{ minWidth: 160 }} placeholder="Filter by Tourist ID..." value={touristId} onChange={e => setTouristId(e.target.value)} />
        <button className="btn btn-primary" type="button" onClick={() => load(touristId)}>Search</button>
        <button className="btn btn-ghost" onClick={() => { setTouristId(""); setSearch(""); load(""); }}>Clear</button>
      </div>

      {loading ? <div className="loading"><div className="spinner" />Loading...</div> : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>ID</th><th>Tourist ID</th><th>Type</th><th>Message</th><th>Latitude</th><th>Longitude</th><th>Timestamp</th></tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a.id}>
                    <td style={{ color: "var(--muted)" }}>#{a.id}</td>
                    <td>#{a.touristId}</td>
                    <td>
                      <span className={`badge ${a.type === "PANIC" ? "badge-panic" : a.type === "GEOFENCE" ? "badge-risk" : a.type === "INFO" ? "badge-info" : "badge-warn"}`}>
                        {a.type}
                      </span>
                    </td>
                    <td>{a.message}</td>
                    <td style={{ fontFamily: "monospace", fontSize: 12 }}>{a.latitude ?? "—"}</td>
                    <td style={{ fontFamily: "monospace", fontSize: 12 }}>{a.longitude ?? "—"}</td>
                    <td style={{ color: "var(--muted)", fontSize: 12 }}>{a.timestamp ? new Date(a.timestamp).toLocaleString() : "—"}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7}>
                    <div className="empty-state"><div className="empty-icon">🔔</div><p>No alerts found</p></div>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
