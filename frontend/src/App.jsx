import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { useAuth } from "./context/useAuth";
import Sidebar from "./components/Sidebar";
import AuthPage from "./pages/AuthPage";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Tourists from "./pages/Tourists";
import Register from "./pages/Register";
import Alerts from "./pages/Alerts";
import Incidents from "./pages/Incidents";
import Trips from "./pages/Trips";
import GeoFence from "./pages/GeoFence";
import Contacts from "./pages/Contacts";
import Admin from "./pages/Admin";
import Blockchain from "./pages/Blockchain";
import MyTrips from "./pages/MyTrips";
import MyAlerts from "./pages/MyAlerts";
import MyIncidents from "./pages/MyIncidents";
import MyContacts from "./pages/MyContacts";
import MyLocation from "./pages/MyLocation";

function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

function AuthPageGuard() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading" role="status"><div className="spinner" />Checking your session...</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return <AuthPage />;
}

function ShieldMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function AppLayout() {
  const { user, loading } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  if (loading) return <div className="loading" role="status"><div className="spinner" />Checking your session...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return (
    <div className={`layout${mobileNavOpen ? " nav-open" : ""}`}>
      <Sidebar onNavigate={() => setMobileNavOpen(false)} />
      {mobileNavOpen && (
        <button
          className="nav-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <main className="main">
        <div className="mobile-topbar">
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileNavOpen}
            aria-controls="app-sidebar"
            onClick={() => setMobileNavOpen(open => !open)}
          >
            <span aria-hidden="true">{mobileNavOpen ? "×" : "☰"}</span>
          </button>
          <div className="mobile-brand"><span className="logo-mark"><ShieldMark /></span>Safe<span>Trail</span></div>
          <span className="mobile-role">{user.role}</span>
        </div>
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/tourists" element={<AdminRoute><Tourists /></AdminRoute>} />
          <Route path="/register" element={<AdminRoute><Register /></AdminRoute>} />
          <Route path="/alerts" element={<AdminRoute><Alerts /></AdminRoute>} />
          <Route path="/incidents" element={<AdminRoute><Incidents /></AdminRoute>} />
          <Route path="/trips" element={<AdminRoute><Trips /></AdminRoute>} />
          <Route path="/geofence" element={<AdminRoute><GeoFence /></AdminRoute>} />
          <Route path="/contacts" element={<AdminRoute><Contacts /></AdminRoute>} />
          <Route path="/blockchain" element={<AdminRoute><Blockchain /></AdminRoute>} />
          <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
          <Route path="/my-trips" element={<ProtectedRoute><MyTrips /></ProtectedRoute>} />
          <Route path="/my-alerts" element={<ProtectedRoute><MyAlerts /></ProtectedRoute>} />
          <Route path="/my-incidents" element={<ProtectedRoute><MyIncidents /></ProtectedRoute>} />
          <Route path="/my-contacts" element={<ProtectedRoute><MyContacts /></ProtectedRoute>} />
          <Route path="/my-location" element={<ProtectedRoute><MyLocation /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPageGuard />} />
            <Route path="/*" element={<AppLayout />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
