import { useState, useEffect } from "react";
import { api } from "../api";
import { useAuth } from "../context/useAuth";
import MapView from "../components/MapView";

export default function MyLocation() {
  const { user } = useAuth();
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [tourist, setTourist] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  const [touristChecked, setTouristChecked] = useState(!user?.touristId);
  const touristId = user?.touristId;
  const checkingTourist = Boolean(touristId) && !touristChecked;

  useEffect(() => {
    if (!touristId) return;
    api.getTourist(touristId)
      .then(profile => {
        setTourist(profile);
        setProfileError("");
      })
      .catch(error => {
        setTourist(null);
        setProfileError(error.message);
      })
      .finally(() => setTouristChecked(true));
  }, [touristId]);

  const flash = (m, type = "success") => { setMsg({ m, type }); setTimeout(() => setMsg(null), 4000); };

  const getGPS = () => {
    if (!navigator.geolocation) { flash("Geolocation not supported", "error"); return; }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setPreviewSubmitted(false);
        setGeoLoading(false);
      },
      (error) => {
        const messages = {
          1: "Location permission was denied. Allow location access in your browser settings.",
          2: "Your location is currently unavailable. Try again or enter coordinates manually.",
          3: "Location request timed out. Try again or enter coordinates manually.",
        };
        flash(messages[error.code] || "Could not get GPS location.", "error");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const updateLoc = async () => {
    if (!touristId || !tourist) { flash("No valid tourist profile linked. Ask admin to register you first.", "error"); return; }
    if (!lat.trim() || !lng.trim()) { flash("Enter latitude and longitude.", "error"); return; }
    const latitude = Number(lat);
    const longitude = Number(lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      flash("Enter valid coordinates: latitude from -90 to 90 and longitude from -180 to 180.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await api.updateLocation(touristId, latitude, longitude);
      setTourist(previous => ({
        ...previous,
        currentLatitude: latitude,
        currentLongitude: longitude,
        lastUpdated: new Date().toISOString(),
      }));
      setPreviewSubmitted(true);
      flash(`✅ ${res}`);
    } catch (e) { flash(`❌ ${e.message}`, "error"); }
    finally { setLoading(false); }
  };

  const triggerPanic = async () => {
    if (!touristId || !tourist) { flash("No valid tourist profile linked.", "error"); return; }
    if (!lat.trim() || !lng.trim()) { flash("Set your location first before triggering panic.", "error"); return; }
    const latitude = Number(lat);
    const longitude = Number(lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      flash("Set valid coordinates before triggering panic.", "error");
      return;
    }
    if (!window.confirm("Record an emergency alert with these coordinates in SafeTrail? This does not contact emergency services or your emergency contacts. For immediate help, contact local emergency services directly.")) return;
    setLoading(true);
    try {
      const res = await api.triggerPanic(touristId, latitude, longitude);
      flash(`🚨 ${res}`, "error");
    } catch (e) { flash(`❌ ${e.message}`, "error"); }
    finally { setLoading(false); }
  };

  if (checkingTourist) return <div className="loading"><div className="spinner" />Checking profile...</div>;

  const previewLat = lat.trim() && lng.trim() ? Number(lat) : Number(tourist?.currentLatitude);
  const previewLng = lat.trim() && lng.trim() ? Number(lng) : Number(tourist?.currentLongitude);
  const hasPreview = Number.isFinite(previewLat) && Number.isFinite(previewLng)
    && !(previewLat === 0 && previewLng === 0);
  const hasManualSelection = Boolean(lat.trim() && lng.trim());
  const previewLocations = hasPreview ? [{
    label: hasManualSelection ? (previewSubmitted ? "Submitted location" : "Selected location") : "Last shared location",
    detail: hasManualSelection
      ? (previewSubmitted ? "Shared with SafeTrail" : "Preview only · not submitted")
      : tourist?.destination,
    lat: previewLat,
    lng: previewLng,
    status: tourist?.safetyStatus || "SAFE",
  }] : [];

  return (
    <div className="animate-in">
      <div className="page-header">
        <div className="page-header-left"><h1>Update Location</h1><p>Share your current location for safety tracking</p></div>
      </div>

      {!touristId && (
        <div className="banner warn">⚠️ No Tourist ID linked to your account. Ask admin to register you as a tourist and link your Tourist ID during account creation.</div>
      )}
      {touristId && !tourist && (
        <div className="banner error" role="alert">
          Could not load tourist profile #{touristId}: {profileError || "No linked profile was returned."}
        </div>
      )}
      {tourist && (
        <div className="banner success">✅ Linked to tourist profile: <strong>{tourist.fullName}</strong> (ID: #{tourist.id}) — Safety Status: {tourist.safetyStatus || "SAFE"}</div>
      )}

      {msg && <div className={`banner ${msg.type}`}>{msg.m}</div>}

      <div className="location-layout">
        <div className="card">
          <div className="card-header"><h3>📍 Location Update</h3></div>
          <div className="card-body">
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label>Latitude</label>
              <input type="number" step="any" value={lat} disabled={loading} onChange={e => { setLat(e.target.value); setPreviewSubmitted(false); }} placeholder="e.g. 15.4909" />
            </div>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label>Longitude</label>
              <input type="number" step="any" value={lng} disabled={loading} onChange={e => { setLng(e.target.value); setPreviewSubmitted(false); }} placeholder="e.g. 73.8278" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button className="btn btn-ghost" onClick={getGPS} disabled={geoLoading}>
                {geoLoading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Getting GPS...</> : "🛰️ Use My GPS Location"}
              </button>
              <button className="btn btn-primary" onClick={updateLoc} disabled={loading || !lat || !lng || !tourist}>
                {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Updating...</> : "📍 Update Location"}
              </button>
            </div>
          </div>
        </div>

        <div className="card" style={{ borderColor: "rgba(247,95,95,0.3)" }}>
          <div className="card-header" style={{ borderColor: "rgba(247,95,95,0.2)" }}>
            <h3 style={{ color: "var(--danger)" }}>🚨 Emergency Panic</h3>
          </div>
          <div className="card-body">
            <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
              This records a panic alert and your submitted coordinates in SafeTrail for staff review. It does not contact emergency services or your emergency contacts. For immediate help, contact local emergency services directly.
            </p>
            <button className="btn btn-danger" onClick={triggerPanic} disabled={loading || !tourist} style={{ width: "100%", justifyContent: "center" }}>
              🚨 RECORD PANIC ALERT
            </button>
          </div>
        </div>
      </div>

      <section className="section location-map-section">
        <div className="map-section-heading">
          <div>
            <div className="section-title">Location preview</div>
            <p className="muted-copy">{previewSubmitted ? "This location has been shared with SafeTrail." : "Review the point before choosing to share it."}</p>
          </div>
          {hasPreview && <span className="map-count">{previewLat.toFixed(5)}, {previewLng.toFixed(5)}</span>}
        </div>
        <div className="card map-panel">
          <MapView
            locations={previewLocations}
            center={hasPreview ? [previewLat, previewLng] : [20.5937, 78.9629]}
            zoom={hasPreview ? 12 : 5}
            label="Map preview of the selected location"
          />
          {!hasPreview && <div className="map-empty-note">Use GPS or enter coordinates to preview a location.</div>}
        </div>
        <p className="map-disclaimer">{previewSubmitted
          ? "This point was submitted to SafeTrail. Location sharing is user-initiated."
          : "Previewing a point does not submit it. Choose “Update Location” to share coordinates."}</p>
      </section>
    </div>
  );
}
