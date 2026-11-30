import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import MapView from "../components/MapView";
import ThemeToggle from "../components/ThemeToggle";

const capabilities = [
  {
    icon: "identity",
    category: "IDENTITY",
    title: "Digital tourist identity",
    description: "Maintain a traveler profile with trip context, emergency contacts, and an application-generated identity record.",
  },
  {
    icon: "trip",
    category: "TRIP PLANNING",
    title: "Plans that stay organized",
    description: "Keep itinerary, route, destination, and transport details together and available to the traveler.",
  },
  {
    icon: "location",
    category: "LOCATION SHARING",
    title: "Location updates by choice",
    description: "Submit browser GPS or entered coordinates when needed. The platform does not continuously track in the background.",
  },
  {
    icon: "risk",
    category: "AI-ASSISTED RISK DETECTION",
    title: "Risk checks with context",
    description: "The AI service evaluates the freshness of a submitted location update using the platform's current risk rules.",
  },
  {
    icon: "boundary",
    category: "GEO-FENCING",
    title: "Configured geographic zones",
    description: "Submitted coordinates are checked against configured zones, with relevant alerts recorded for authorized review.",
  },
  {
    icon: "incident",
    category: "RESPONSE COORDINATION",
    title: "Incidents and panic alerts",
    description: "Travelers can file an incident or submit a one-tap in-app panic alert for authorized review.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Create a traveler profile",
    description: "Add identity, trip details, and an emergency contact in one guided registration flow.",
  },
  {
    number: "02",
    title: "Share the information you choose",
    description: "Submit a location update, keep a trip plan current, or report a safety concern.",
  },
  {
    number: "03",
    title: "Review and coordinate",
    description: "Authorized teams can review submitted records, alerts, incidents, and configured zones.",
  },
];

function Brand() {
  return (
    <span className="public-brand">
      <span className="public-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 3.5 26 7v7.4c0 6.4-4.1 11.6-10 14.1-5.9-2.5-10-7.7-10-14.1V7l10-3.5Z" fill="currentColor" />
          <path d="m11.5 15.8 3 3 6.3-6.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="public-brand-name">Safe<span>Trail</span></span>
    </span>
  );
}

function FeatureIcon({ name }) {
  const paths = {
    identity: <><path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" /><path d="m9 12 2 2 4-4" /></>,
    trip: <><path d="M4 5h16M6 5l1.5 15h9L18 5M9 5l1-2h4l1 2" /><path d="M12 9v6m-2-2 2 2 2-2" /></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    risk: <><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v4.5M12 17h.01" /></>,
    boundary: <><path d="M4 5.5 12 3l8 2.5v13L12 21l-8-2.5v-13Z" /><path d="m4 5.5 8 2.6 8-2.6M12 8.1V21" /></>,
    incident: <><path d="M6 3.5h8l4 4V21H6zM14 3.5v4h4M9 13h6M9 17h6" /></>,
    audit: <><path d="M5 5h14M5 12h14M5 19h14" /><circle cx="8" cy="5" r="1" /><circle cx="8" cy="12" r="1" /><circle cx="8" cy="19" r="1" /></>,
  };

  return (
    <span className="home-feature-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </svg>
    </span>
  );
}

export default function LandingPage() {
  const { user, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const workspacePath = "/dashboard";
  const signInPath = "/auth?mode=login";
  const registerPath = "/auth?mode=register";
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="public-site home-site">
      <header className="home-header">
        <Link className="home-brand-link" to="/" aria-label="SafeTrail home" onClick={closeMenu}>
          <Brand />
        </Link>

        <button
          className="home-menu-button"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="home-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setMenuOpen(open => !open)}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>

        <nav id="home-navigation" className={`home-navigation${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <a href="#capabilities" onClick={closeMenu}>Platform</a>
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a href="#for-travelers" onClick={closeMenu}>For travelers</a>
          <a href="#for-authorities" onClick={closeMenu}>For authorities</a>
        </nav>

        <div className="home-header-actions">
          <ThemeToggle className="theme-toggle-home" />
          {user ? (
            <Link className="home-button home-button-primary home-button-compact" to={workspacePath}>
              Open {isAdmin ? "operations" : "my"} workspace <span aria-hidden="true">↗</span>
            </Link>
          ) : (
            <>
              <Link className="home-header-signin" to={signInPath}>Sign in</Link>
              <Link className="home-button home-button-primary home-button-compact" to={registerPath}>Get started</Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="home-hero">
          <div className="home-hero-copy">
            <p className="home-kicker"><span />SMART TOURIST SAFETY PLATFORM</p>
            <h1>Smart tourist safety.<br /><span>Stronger coordination.</span></h1>
            <p className="home-hero-description">
              SafeTrail brings digital tourist identity, trip plans, traveler-shared location updates, AI-assisted risk signals, and geo-fencing into one coordinated safety platform.
            </p>
            <div className="home-hero-actions">
              {user ? (
                <Link className="home-button home-button-primary" to={workspacePath}>
                  Continue to {isAdmin ? "operations" : "my dashboard"} <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <>
                  <Link className="home-button home-button-primary" to={registerPath}>
                    Create a traveler profile <span aria-hidden="true">→</span>
                  </Link>
                  <a className="home-button home-button-secondary" href="#capabilities">Explore the platform</a>
                </>
              )}
            </div>
            <div className="home-hero-points" aria-label="Platform features">
              <span><i aria-hidden="true" />Traveler profiles</span>
              <span><i aria-hidden="true" />Trip coordination</span>
              <span><i aria-hidden="true" />Location intelligence</span>
            </div>
          </div>

          <div className="home-visual">
            <div className="home-visual-heading">
              <div>
                <span className="home-visual-eyebrow">SAFETRAIL PLATFORM</span>
                <strong>Traveler safety, in context</strong>
              </div>
              <span className="home-visual-index">01 / 03</span>
            </div>
            <div className="home-map-frame">
              <MapView
                center={[20.5937, 78.9629]}
                zoom={4}
                className="home-map-canvas"
                label="OpenStreetMap geographic view centered on India"
              />
              <div className="home-map-caption">
                <span className="home-map-pin" aria-hidden="true"><FeatureIcon name="location" /></span>
                <span><strong>Geographic context</strong><small>Location points appear when travelers share an update.</small></span>
              </div>
            </div>
            <div className="home-flow-card">
              <div className="home-flow-heading">
                <span>CONNECTED WORKFLOW</span>
                <span aria-hidden="true">↗</span>
              </div>
              <div className="home-flow-steps">
                <div><span>01</span><strong>Traveler profile</strong></div>
                <i aria-hidden="true" />
                <div><span>02</span><strong>Shared update</strong></div>
                <i aria-hidden="true" />
                <div><span>03</span><strong>Team review</strong></div>
              </div>
            </div>
          </div>
        </section>

        <section className="home-platform-strip" aria-label="SafeTrail platform capabilities">
          <span>SAFETY COORDINATION</span>
          <div>
            <strong>Digital identity</strong>
            <i aria-hidden="true" />
            <strong>Location updates</strong>
            <i aria-hidden="true" />
            <strong>Risk signals</strong>
            <i aria-hidden="true" />
            <strong>Authority dashboard</strong>
          </div>
        </section>

        <section className="home-section" id="capabilities">
          <div className="home-section-heading">
            <div>
              <p className="home-kicker"><span />CORE PLATFORM</p>
              <h2>One platform.<br /><span>Connected capabilities.</span></h2>
            </div>
            <p className="home-section-lede">
              A shared digital foundation for traveler information, location signals, safety workflows, and authorized review.
            </p>
          </div>
          <div className="home-capability-grid">
            {capabilities.map((item, index) => (
              <article className="home-capability-card" key={item.title}>
                <div className="home-capability-top">
                  <FeatureIcon name={item.icon} />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <p className="home-card-category">{item.category}</p>
                <h3>{item.title}</h3>
                <p className="home-card-description">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="home-process-section" id="how-it-works">
          <div className="home-process-intro">
            <p className="home-kicker"><span />HOW SAFETRAIL WORKS</p>
            <h2>From traveler context<br />to coordinated review.</h2>
            <p>Three clear steps connect traveler-provided information with the teams responsible for reviewing it.</p>
            <Link className="home-text-link" to={user ? workspacePath : registerPath}>
              {user ? "Open your workspace" : "Set up a profile"} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="home-process-list">
            {workflow.map(step => (
              <article className="home-process-step" key={step.number}>
                <span className="home-step-number">{step.number}</span>
                <div><h3>{step.title}</h3><p>{step.description}</p></div>
                <span className="home-step-mark" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section className="home-audience-section">
          <article className="home-audience-card" id="for-travelers">
            <div className="home-audience-icon"><FeatureIcon name="trip" /></div>
            <p className="home-card-category">FOR TRAVELERS</p>
            <h2>Your journey,<br />organized in one place.</h2>
            <p>Manage trip details, keep an emergency contact on file, share a location update when needed, and review your own safety activity.</p>
            <Link className="home-text-link" to={user ? workspacePath : registerPath}>
              {user ? "Go to my workspace" : "Create a traveler profile"} <span aria-hidden="true">→</span>
            </Link>
          </article>

          <article className="home-audience-card home-audience-authorities" id="for-authorities">
            <div className="home-audience-icon"><FeatureIcon name="identity" /></div>
            <p className="home-card-category">FOR AUTHORIZED AUTHORITIES</p>
            <h2>A clearer operational<br />view for response teams.</h2>
            <p>Review submitted traveler activity, manage incidents, view safety alerts, and coordinate through a centralized operations dashboard.</p>
            <Link className="home-text-link" to={user ? workspacePath : `${signInPath}&role=ADMIN`}>
              {user ? "Open operations workspace" : "Authority sign in"} <span aria-hidden="true">→</span>
            </Link>
          </article>
        </section>

        <section className="home-safety-section">
          <div className="home-safety-mark"><FeatureIcon name="risk" /></div>
          <div className="home-safety-copy">
            <p className="home-kicker"><span />CLEAR SIGNALS, CLEAR EXPECTATIONS</p>
            <h2>Location intelligence<br />with traveler control.</h2>
            <p>Location is saved when a traveler submits an update. Geofence and AI-assisted freshness checks run against that update, giving authorized teams structured information to review.</p>
          </div>
          <div className="home-safety-note">
            <strong>For urgent assistance</strong>
            <p>Use local emergency services. An in-app panic alert creates a record for review; it does not place an emergency call.</p>
          </div>
        </section>

        <section className="home-final-cta">
          <div>
            <p className="home-kicker"><span />SAFETRAIL · SMART TOURIST SAFETY PLATFORM</p>
            <h2>Bring the journey<br />into clearer view.</h2>
          </div>
          <div className="home-final-actions">
            {user ? (
              <Link className="home-button home-button-primary" to={workspacePath}>Open your workspace <span aria-hidden="true">→</span></Link>
            ) : (
              <>
                <Link className="home-button home-button-primary" to={registerPath}>Get started <span aria-hidden="true">→</span></Link>
                <Link className="home-button home-button-secondary" to={signInPath}>Sign in</Link>
              </>
            )}
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <Link className="home-brand-link" to="/" aria-label="SafeTrail home"><Brand /></Link>
        <p>Smart Tourist Safety Platform</p>
        <span>Traveler tools · Authority operations</span>
      </footer>
    </div>
  );
}
