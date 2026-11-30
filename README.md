# SafeTrail

SafeTrail is a **tourist-safety coordination application**. It brings a traveler's profile, trip information, voluntarily submitted location updates, and safety reports into one place. A separate staff workspace provides an operational view of registered travelers and the records they submit.

The project is made up of three services:

| Service | Technology | Responsibility |
| --- | --- | --- |
| Web application | React 19, React Router, Vite | Public information page, traveler account pages, and staff dashboards |
| API and data layer | Java 17, Spring Boot 4, Spring Security, JPA | Authentication, application workflows, and PostgreSQL persistence |
| Risk-analysis service | Python, Flask | Rule-based assessment of the age of a previously submitted location update |
| Database | PostgreSQL, configured for Neon | Persistent user, traveler, trip, contact, alert, incident, zone, and ledger records |

This repository is an application project, **not an official government website or emergency-dispatch system**. It should not be presented as an operating public authority service without the relevant approvals, operational processes, security controls, and integrations.

## The problem SafeTrail is intended to address

Travelers and the teams responsible for assisting them can lack a shared, structured view of a trip and its safety-related updates. SafeTrail is intended to make that information easier to record and review:

- Travelers can maintain a profile, destination, itinerary, and emergency-contact details.
- Travelers can submit their current coordinates when they choose to use the location-update feature.
- A traveler can record a panic alert or file an incident report in the application.
- Configured geographic zones can be checked when a location update is submitted.
- Staff have pages for reviewing traveler records, submitted alerts, incidents, trip plans, emergency contacts, safety zones, and hash-linked ledger entries.

The web application starts at a **public welcome page**, not a login form. From there, travelers can create an account or sign in, and staff can open the staff sign-in flow. The welcome page explains the service and its limits before asking a visitor to authenticate.

## User journeys

### Traveler

1. Open the public welcome page at `/`.
2. Register at `/auth?mode=register`. Registration creates a `TOURIST` user and a linked tourist profile, and returns a JWT.
3. Use `/dashboard` to see the profile, safety status, and recent alerts.
4. Use **My Trips** to add and review trip plans.
5. Use **Emergency Contacts** to add and review contact details.
6. Use **Update Location** to request browser GPS coordinates or enter coordinates manually, then explicitly submit the location.
7. Review alerts and file incident reports in **My Alerts** and **My Incidents**.

### Authorized staff account

1. Open the public welcome page and choose **Team sign in**.
2. Sign in with an existing `ADMIN` account.
3. Use the staff workspace to review dashboards and manage the application records exposed by the API.

An initial admin account is created only when `ADMIN_USERNAME` **and** `ADMIN_PASSWORD` are configured and that username does not already exist. The application does not ship a safe default admin password.

## What the current implementation actually does

The following details are important when evaluating or operating this project:

- **Location is submitted on demand.** The current browser application does not run continuous background tracking. The API saves coordinates when the traveler submits an update.
- **Panic is an application record.** The panic endpoint stores the traveler's coordinates, marks the profile as at risk, creates a `PANIC` alert, and adds a ledger entry. The current code does **not** dispatch emergency services, send SMS/email/push notifications, or confirm that anyone has seen the alert.
- **Geofence checks happen during location updates.** The backend compares submitted coordinates with the configured circle radius in kilometres. `RISK` and `RESTRICTED` zones can create alerts. This is not a continuous geofence monitor.
- **AI means a simple rule, not a trained model.** The Flask service returns `RISK` when the supplied previous-update timestamp is more than two hours old; otherwise it returns `SAFE`. It does not infer a traveler's movement or predict emergencies. The check runs when a location update invokes it, not as a scheduled background job.
- **Incident reports are app records, not official filings.** The current API stores a title, description, tourist ID, status, and timestamp. It is not connected to a police or government case-management system.
- **The “blockchain” page shows a database-backed hash-linked record list.** Each new entry includes the preceding hash, but this project does not use a distributed blockchain network and does not currently verify the chain's integrity.
- **Emergency contacts are stored, not notified.** The current backend provides create and list operations, but no contact notification workflow.
- **Safety status is not a real-time guarantee.** It reflects application logic and submitted data. It should not be interpreted as proof that a traveler is safe.
- **Maps show submitted coordinates and configured zones.** Traveler markers appear only after a location is explicitly shared. A marker is not an official safety advisory or proof of a traveler's current location.
- **Map tiles come from OpenStreetMap.** The application links the required attribution. For production deployments with substantial traffic, select a tile provider with an appropriate service agreement and usage policy.

## Architecture and data flow

```text
Traveler or staff browser
        │
        ├── React/Vite web application
        │       └── JSON requests with JWT → Spring Boot API
        │                                      ├── PostgreSQL / Neon
        │                                      └── Flask risk-analysis service
        │
        └── Browser geolocation (only after the traveler requests it)
```

The frontend stores the JWT and a small user profile in browser local storage. On reload it calls `/api/auth/me` to validate the session. The Spring API stores application data through Spring Data JPA. Location updates are evaluated against the current geofence list and sent to the configured Flask analysis URL. Alerts and selected audit events are persisted in PostgreSQL.

### Main source areas

- `frontend/src/pages/LandingPage.jsx` — public welcome and service explanation.
- `frontend/src/pages/` — sign-in, registration, traveler, and staff screens.
- `frontend/src/api.js` — shared API client and bearer-token header.
- `frontend/src/context/AuthContext.jsx` — browser session state and restoration.
- `backend/src/main/java/com/safetrail/backend/controller/` — REST endpoints.
- `backend/src/main/java/com/safetrail/backend/service/` — application workflows.
- `backend/src/main/java/com/safetrail/backend/model/` and `repository/` — persisted entities and database access.
- `backend/src/main/java/com/safetrail/backend/security/` — JWT parsing and request authentication.
- `backend/src/main/resources/application.properties` — server, database, AI, admin, and CORS configuration.
- `ai-service/app.py` — Flask risk-analysis endpoint.
- `ai-service/test_app.py` — focused AI endpoint tests.

## Application pages

### Public

| Path | Purpose |
| --- | --- |
| `/` | Welcome page, traveler registration/sign-in links, staff sign-in link, service overview, and emergency-service disclaimer |
| `/auth` | Sign-in and tourist registration form |
| `/auth?mode=register` | Opens the registration form |
| `/auth?role=ADMIN` | Opens staff sign-in with the admin role selected |

### Signed-in workspace

| Path | Purpose |
| --- | --- |
| `/dashboard` | Traveler safety overview or staff summary |
| `/my-trips`, `/my-alerts`, `/my-incidents`, `/my-contacts`, `/my-location` | Traveler trip, alert, incident, contact, and location pages |
| `/tourists`, `/register`, `/alerts`, `/incidents`, `/trips`, `/geofence`, `/contacts`, `/blockchain`, `/admin` | Staff-oriented record and configuration pages |

## API overview

All API routes use the `/api` prefix. Authenticated requests from the web app include `Authorization: Bearer <JWT>`.

| Route | Methods | Purpose |
| --- | --- | --- |
| `/auth/register`, `/auth/login`, `/auth/me` | `POST`, `POST`, `GET` | Tourist self-registration, sign-in, and session profile |
| `/dashboard/summary` | `GET` | Summary counts |
| `/tourists`, `/tourists/{id}`, `/tourists/register` | `GET`, `GET`, `POST` | Admin list, authenticated owner/admin profile access, and admin profile registration |
| `/tourists/location/{id}`, `/tourists/panic/{id}` | `POST` | Submit coordinates or record a panic alert |
| `/alerts`, `/alerts/{touristId}`, `/alerts/info` | `GET`, `GET`, `POST` | Admin alert list, owner/admin traveler alert list, and admin-created informational note |
| `/incidents`, `/incidents/{touristId}`, `/incidents/{id}?status=...` | `GET`, `POST`, `PUT` | Create, list, filter, and update incident status |
| `/trips`, `/trips/{touristId}` | `GET`, `POST` | Create and list trip plans |
| `/geofence` | `GET`, `POST` | List and create geographic zones |
| `/contacts`, `/contacts/{touristId}` | `POST`, `GET` | Add and list emergency contacts |
| `/admin/tourists`, `/admin/alerts`, `/admin/panic`, `/admin/incidents` | `GET` | Staff data views |
| `/blockchain`, `/blockchain/latest` | `GET` | Read the hash-linked ledger |

The AI service accepts `POST /analyze` with a JSON body such as `{"lastUpdated":"2026-11-28T08:00:00Z"}` and responds with a status and optional alert message.

## Run locally on Windows

Run each service in its own PowerShell terminal. The commands below use the default ports: frontend `5173`, backend `8080`, and AI service `5000`.

### 1. AI service

```powershell
Set-Location ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
$env:PORT = "5000"
python app.py
```

Run the AI tests in a separate terminal with `Set-Location ai-service; python -m unittest`.

### 2. Backend

When present, the ignored local `backend/SafeTrial-FSD-Backend.env` file is loaded as properties by Spring Boot. Values already set in the process environment take precedence. Keep this file local; it is ignored by Git.

```powershell
Set-Location backend
mvn spring-boot:run
```

Alternatively, run `.\mvnw.cmd spring-boot:run`. Set `PORT` in the local env file or process environment if the default `8082` is already in use. If the env file is absent, provide all required configuration through environment variables.

### 3. Frontend

```powershell
Set-Location frontend
npm ci
$env:VITE_API_URL = "http://localhost:8080/api"
npm run dev
```

Open `http://localhost:5173`. If Vite uses a different port, add that exact origin to `CORS_ALLOWED_ORIGINS` for the backend and restart Spring Boot.

## Configuration

The backend reads configuration from environment variables:

| Variable | Required | Description |
| --- | --- | --- |
| `SPRING_DATASOURCE_URL` | Yes | PostgreSQL JDBC URL. For Neon, use the connection string supplied by Neon and require SSL, e.g. `...?sslmode=require`. |
| `SPRING_DATASOURCE_USERNAME` | Yes | Database username |
| `SPRING_DATASOURCE_PASSWORD` | Yes | Database password |
| `JWT_SECRET` | Yes | Private signing key. Use a securely generated value of at least 32 bytes. |
| `JWT_EXPIRATION` | Yes | JWT validity in milliseconds |
| `AI_SERVICE_URL` | No | Full analysis URL; defaults to `http://localhost:5000/analyze` |
| `ADMIN_USERNAME` | No | Username for initial admin seeding |
| `ADMIN_PASSWORD` | No | Password for initial admin seeding; configure together with `ADMIN_USERNAME` |
| `PORT` | No | Spring Boot server port; defaults to `8080` |
| `CORS_ALLOWED_ORIGINS` | No | Comma-separated browser origins; defaults include local Vite ports and the configured Render frontend |
| `VITE_API_URL` | No | Frontend API base URL including `/api`; defaults to `http://localhost:8080/api` |

Keep all secrets in an ignored local environment file or a deployment secret manager. Never publish database URLs, passwords, JWT keys, or real traveler data.

## Build and verification

```powershell
Set-Location frontend
npm ci
npm run lint
npm run build

Set-Location ..\backend
.\mvnw.cmd test

Set-Location ..\ai-service
python -m unittest
```

The Java context test needs a reachable database and the backend environment variables. A successful frontend build alone does not verify database connectivity or end-to-end workflows.

## Security, privacy, and production-readiness

This is a development project and is **not ready to process real government or traveler data** without further review and implementation:

- The current Spring Security configuration requires authentication for non-auth routes, but does not enforce administrator-versus-tourist roles at the API boundary. Some role restrictions exist only in the frontend and can be bypassed by calling the API directly.
- The database entities include sensitive personal information, including passport and contact details. Access controls, data minimization, encryption/retention policies, audit access, and applicable privacy/legal review are required before real use.
- Panic alerts and incident reports are stored in the application. There is no guaranteed human monitoring, acknowledgement, dispatch, or external notification integration.
- The rule-based AI result is advisory application logic, not a validated safety or emergency prediction.
- The SHA-256 linked ledger is stored in the same database and has no independent integrity-verification or distributed-consensus mechanism.
- Production deployment needs restricted CORS origins, HTTPS, secure secret management, dependency/security review, database backups and migrations, monitoring, rate limits, incident response procedures, and operational ownership.

In an immediate emergency, users must contact the local emergency service directly. An in-app record is not a substitute for emergency assistance.
