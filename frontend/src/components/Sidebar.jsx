import { NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import ThemeToggle from "./ThemeToggle";

const iconPaths = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
  tourists: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20" /></>,
  register: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M19 8v6M16 11h6" /></>,
  alerts: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  incidents: <><path d="M6 3h8l4 4v14H6zM14 3v5h5M9 13h6M9 17h6" /></>,
  trips: <><path d="M3 7h18M5 7l2 13h10l2-13M9 7l1-4h4l1 4M12 10v7" /></>,
  geofence: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  contacts: <><rect x="4" y="3" width="16" height="18" rx="2" /><circle cx="12" cy="9" r="2.5" /><path d="M8 17a4 4 0 0 1 8 0" /></>,
  ledger: <><path d="M4 5h16M4 12h16M4 19h16" /><circle cx="7" cy="5" r="1" /><circle cx="7" cy="12" r="1" /><circle cx="7" cy="19" r="1" /></>,
  admin: <><path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" /><path d="M9 12h6M12 9v6" /></>,
  location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
};

function ShieldMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

const adminLinks = [
  { to: "/dashboard", icon: "dashboard", label: "Dashboard" },
  { to: "/tourists", icon: "tourists", label: "Tourists" },
  { to: "/register", icon: "register", label: "Register Tourist" },
  { to: "/alerts", icon: "alerts", label: "Alerts" },
  { to: "/incidents", icon: "incidents", label: "Incident Reports" },
  { to: "/trips", icon: "trips", label: "Trip Plans" },
  { to: "/geofence", icon: "geofence", label: "GeoFence Zones" },
  { to: "/contacts", icon: "contacts", label: "Emergency Contacts" },
  { to: "/blockchain", icon: "ledger", label: "Audit Ledger" },
  { to: "/admin", icon: "admin", label: "Admin Panel" },
];

const touristLinks = [
  { to: "/dashboard", icon: "dashboard", label: "My Dashboard" },
  { to: "/my-trips", icon: "trips", label: "My Trips" },
  { to: "/my-alerts", icon: "alerts", label: "My Alerts" },
  { to: "/my-incidents", icon: "incidents", label: "My Incidents" },
  { to: "/my-contacts", icon: "contacts", label: "Emergency Contacts" },
  { to: "/my-location", icon: "location", label: "Update Location" },
];

export default function Sidebar({ onNavigate }) {
  const { user, logout, isAdmin } = useAuth();
  const links = isAdmin ? adminLinks : touristLinks;
  const initials = (user?.fullName || user?.username || "U").slice(0, 2).toUpperCase();

  return (
    <aside className="sidebar" id="app-sidebar" aria-label="Main navigation">
      <div className="sidebar-logo">
        <div className="logo-mark"><ShieldMark /></div>
        <div className="logo-text">Safe<span>Trail</span></div>
      </div>
      <nav>
        <div className="sidebar-section-label">{isAdmin ? "Management" : "My Account"}</div>
        {links.map(l => (
          <NavLink key={l.to} to={l.to} onClick={onNavigate} className={({ isActive }) => isActive ? "active" : ""}>
            <span className="nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[l.icon]}</svg></span>{l.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-appearance">
          <span>Appearance</span>
          <ThemeToggle />
        </div>
        <div className="user-pill">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.fullName || user?.username}</div>
            <div className={`user-role ${isAdmin ? "" : "role-tourist"}`}>{user?.role}</div>
          </div>
          <button className="logout-btn" type="button" title="Sign out" aria-label="Sign out" onClick={logout}>⏻</button>
        </div>
      </div>
    </aside>
  );
}
