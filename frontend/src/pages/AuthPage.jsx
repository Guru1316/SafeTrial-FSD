import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { api } from "../api";
import ThemeToggle from "../components/ThemeToggle";

const initReg = {
  username: "", password: "", confirmPassword: "",
  fullName: "", gender: "", nationality: "",
  passportNumber: "", phoneNumber: "",
  emergencyName: "", emergencyPhone: "", emergencyRelation: "",
  destination: "", itinerary: "",
};

export default function AuthPage() {
  const { login } = useAuth();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(() => searchParams.get("mode") === "register" ? "register" : "login");
  const [role, setRole] = useState(() => searchParams.get("role")?.toUpperCase() === "ADMIN" ? "ADMIN" : "TOURIST");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState(initReg);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const setL = (k) => (e) => setLoginForm(f => ({ ...f, [k]: e.target.value }));
  const setR = (k) => (e) => setRegForm(f => ({ ...f, [k]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr(""); setLoading(true);
    try {
      const res = await api.login({ username: loginForm.username, password: loginForm.password });
      if (role !== "ALL" && res.role !== role) {
        setErr(`This account is a ${res.role} account, not ${role}. Please select the correct role.`);
        setLoading(false); return;
      }
      login({ username: res.username, role: res.role, fullName: res.fullName, touristId: res.touristId || null }, res.token);
    } catch (e) {
      setErr(e.message || "Invalid username or password");
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr(""); setSuccess(""); setLoading(true);
    if (regForm.password !== regForm.confirmPassword) { setErr("Passwords do not match"); setLoading(false); return; }
    if (regForm.password.length < 6) { setErr("Password must be at least 6 characters"); setLoading(false); return; }
    try {
      const res = await api.register({
        username: regForm.username,
        password: regForm.password,
        fullName: regForm.fullName,
        gender: regForm.gender,
        nationality: regForm.nationality,
        passportNumber: regForm.passportNumber,
        phoneNumber: regForm.phoneNumber,
        emergencyName: regForm.emergencyName,
        emergencyPhone: regForm.emergencyPhone,
        emergencyRelation: regForm.emergencyRelation,
        destination: regForm.destination,
        itinerary: regForm.itinerary,
      });
      login({ username: res.username, role: res.role, fullName: res.fullName, touristId: res.touristId || null }, res.token);
    } catch (e) {
      setErr(e.message || "Registration failed. Please check all fields.");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-root auth-split">
      <aside className="auth-story" aria-label="SafeTrail introduction and home navigation">
        <div className="auth-story-header">
          <div className="auth-story-actions">
            <Link className="auth-home-link" to="/"><span aria-hidden="true">←</span> Back to home</Link>
            <ThemeToggle className="theme-toggle-auth" />
          </div>
          <Link className="auth-story-brand" to="/" aria-label="SafeTrail home">
            <span className="auth-story-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path d="M16 3.5 26 7v7.4c0 6.4-4.1 11.6-10 14.1-5.9-2.5-10-7.7-10-14.1V7l10-3.5Z" fill="currentColor" />
                <path d="m11.5 15.8 3 3 6.3-6.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>Safe<span>Trail</span></span>
          </Link>
        </div>

        <div className="auth-story-content">
          <p className="auth-story-kicker">SMART TOURIST SAFETY PLATFORM</p>
          <h2>Every journey deserves <span>a clearer safety plan.</span></h2>
          <p className="auth-story-description">
            Keep traveler identity and trip details together. Share a location update when needed, raise an in-app alert, and give authorized teams a clearer view of submitted information.
          </p>
          <div className="auth-story-features">
            <div><span>01</span><strong>Traveler profiles and trip plans</strong></div>
            <div><span>02</span><strong>Location updates and risk signals</strong></div>
            <div><span>03</span><strong>Incident review for authorized teams</strong></div>
          </div>
        </div>

        <div className="auth-story-footer">
          <p className="auth-story-footnote">For urgent assistance, contact local emergency services directly.</p>
        </div>
      </aside>

      <section className="auth-panel" aria-label="Account access">
      <div className="auth-card" style={{ maxWidth: tab === "register" ? 600 : 440 }}>
        <div className="auth-logo">
          <div className="logo-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <h1>Safe<span>Trail</span></h1>
          <p>Smart Tourist Safety Platform</p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Account options">
          <button type="button" role="tab" aria-selected={tab === "login"} className={`auth-tab ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setErr(""); setSuccess(""); }}>Sign In</button>
          <button type="button" role="tab" aria-selected={tab === "register"} className={`auth-tab ${tab === "register" ? "active" : ""}`} onClick={() => { setTab("register"); setErr(""); setSuccess(""); }}>Register as Tourist</button>
        </div>

        {/* ── LOGIN ── */}
        {tab === "login" && (
          <>
            <div className="auth-role-select">
              <button type="button" className={`role-option ${role === "TOURIST" ? "selected" : ""}`} aria-pressed={role === "TOURIST"} onClick={() => setRole("TOURIST")}>
                <div className="role-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="7" width="16" height="13" rx="2" /><path d="M9 7V5a3 3 0 0 1 6 0v2M8 11v5m8-5v5" />
                  </svg>
                </div>
                <div className="role-name">Tourist</div>
              </button>
              <button type="button" className={`role-option ${role === "ADMIN" ? "selected" : ""}`} aria-pressed={role === "ADMIN"} onClick={() => setRole("ADMIN")}>
                <div className="role-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" /><path d="M9 12h6m-3-3v6" />
                  </svg>
                </div>
                <div className="role-name">Admin</div>
              </button>
            </div>
            {err && <div className="banner error" role="alert">{err}</div>}
            <form onSubmit={handleLogin}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Username</label>
                <input value={loginForm.username} onChange={setL("username")} placeholder={role === "ADMIN" ? "admin" : "your username"} required autoComplete="username" />
              </div>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label>Password</label>
                <input type="password" value={loginForm.password} onChange={setL("password")} placeholder="••••••••" required autoComplete="current-password" />
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
                {loading ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Signing in...</> : `Sign in as ${role}`}
              </button>
            </form>
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "var(--muted)" }}>
              New tourist? <button type="button" className="text-link" onClick={() => setTab("register")}>Register here →</button>
            </p>
          </>
        )}

        {/* ── REGISTER ── */}
        {tab === "register" && (
          <>
            <div className="banner info" style={{ marginBottom: 18, fontSize: 12 }}>
              Create your traveler profile and receive a unique digital profile ID.
            </div>
            {err && <div className="banner error" role="alert">{err}</div>}
            {success && <div className="banner success" role="status">{success}</div>}
            <form onSubmit={handleRegister}>

              <div className="section-title" style={{ marginBottom: 12 }}>Account Credentials</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label>Username *</label>
                  <input value={regForm.username} onChange={setR("username")} placeholder="Choose a username" required autoComplete="username" />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input type="password" value={regForm.password} onChange={setR("password")} placeholder="Min 6 characters" required autoComplete="new-password" />
                </div>
                <div className="form-group">
                  <label>Confirm Password *</label>
                  <input type="password" value={regForm.confirmPassword} onChange={setR("confirmPassword")} placeholder="Repeat password" required autoComplete="new-password" />
                </div>
              </div>

              <div className="section-title" style={{ marginBottom: 12 }}>Personal Information</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input value={regForm.fullName} onChange={setR("fullName")} placeholder="As on passport" required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={regForm.gender} onChange={setR("gender")}>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Nationality</label>
                  <input value={regForm.nationality} onChange={setR("nationality")} placeholder="e.g. Indian" />
                </div>
                <div className="form-group">
                  <label>Passport Number *</label>
                  <input value={regForm.passportNumber} onChange={setR("passportNumber")} placeholder="e.g. A1234567" required />
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input value={regForm.phoneNumber} onChange={setR("phoneNumber")} placeholder="+91 9876543210" required />
                </div>
              </div>

              <div className="section-title" style={{ marginBottom: 12 }}>Emergency Contact</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label>Contact Name *</label>
                  <input value={regForm.emergencyName} onChange={setR("emergencyName")} placeholder="Full name" required />
                </div>
                <div className="form-group">
                  <label>Contact Phone *</label>
                  <input value={regForm.emergencyPhone} onChange={setR("emergencyPhone")} placeholder="+91 9876543210" required />
                </div>
                <div className="form-group">
                  <label>Relation</label>
                  <input value={regForm.emergencyRelation} onChange={setR("emergencyRelation")} placeholder="e.g. Parent, Spouse" />
                </div>
              </div>

              <div className="section-title" style={{ marginBottom: 12 }}>Travel Details</div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>Destination *</label>
                  <input value={regForm.destination} onChange={setR("destination")} placeholder="e.g. Goa, India" required />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label>Itinerary *</label>
                <textarea value={regForm.itinerary} onChange={setR("itinerary")} placeholder="Day 1: Arrive at Goa airport, check in hotel..." required style={{ minHeight: 70 }} />
              </div>

              <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
                {loading
                  ? <><span className="spinner" style={{ width: 14, height: 14 }} /> Creating your account...</>
                  : "Register and create my traveler profile"}
              </button>
            </form>
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 12, color: "var(--muted)" }}>
              Already registered? <button type="button" className="text-link" onClick={() => setTab("login")}>Sign in →</button>
            </p>
          </>
        )}
      </div>
      </section>
    </div>
  );
}
