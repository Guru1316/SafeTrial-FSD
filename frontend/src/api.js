const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8081/api").replace(/\/+$/, "");

const getToken = () => localStorage.getItem("st_token");

const headers = (extra = {}) => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const request = async (path, options = {}) => {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, options);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Cannot connect to SafeTrail. Check that the backend is running and VITE_API_URL is correct.",
        { cause: error },
      );
    }
    throw error;
  }

  if (!response.ok) {
    const body = await response.text();
    let message = response.statusText || "Request failed";
    if (body) {
      try {
        const parsed = JSON.parse(body);
        message = parsed.error || parsed.message || message;
      } catch {
        message = body;
      }
    }
    throw Object.assign(new Error(message), { status: response.status });
  }
  return response;
};

const json = async (path, options) => {
  const response = await request(path, options);
  if (response.status === 204) return null;
  const body = await response.text();
  return body ? JSON.parse(body) : null;
};

const get = (path) => json(path, { headers: headers() });
const post = (path, body) => json(path, {
  method: "POST",
  headers: headers(),
  body: JSON.stringify(body),
});
const put = (path, body) => json(path, {
  method: "PUT",
  headers: headers(),
  ...(body ? { body: JSON.stringify(body) } : {}),
});
const postText = async (path) => (await request(path, {
  method: "POST",
  headers: headers(),
})).text();
const idPath = (id) => encodeURIComponent(id);
const coordinates = (lat, lng) => new URLSearchParams({
  lat: String(lat),
  lng: String(lng),
}).toString();

export const api = {
  // Auth
  login: (data) => post("/auth/login", data),
  register: (data) => post("/auth/register", data),
  getMe: () => get("/auth/me"),

  // Dashboard
  getDashboard: () => get("/dashboard/summary"),

  // Tourists
  getTourists: () => get("/tourists"),
  getTourist: (id) => get(`/tourists/${idPath(id)}`),
  registerTourist: (data) => post("/tourists/register", data),
  triggerPanic: (id, lat, lng) => postText(`/tourists/panic/${idPath(id)}?${coordinates(lat, lng)}`),
  updateLocation: (id, lat, lng) => postText(`/tourists/location/${idPath(id)}?${coordinates(lat, lng)}`),

  // Alerts
  getAlerts: () => get("/alerts"),
  getAlertsByTourist: (id) => get(`/alerts/${idPath(id)}`),
  createInfoAlert: (data) => post("/alerts/info", data),

  // Incidents
  getIncidents: () => get("/incidents"),
  getIncidentsByTourist: (id) => get(`/incidents/${idPath(id)}`),
  createIncident: (data) => post("/incidents", data),
  updateIncidentStatus: (id, status) => put(`/incidents/${idPath(id)}?${new URLSearchParams({ status })}`),

  // Trips
  getAllTrips: () => get("/trips"),
  getTrips: (touristId) => get(`/trips/${idPath(touristId)}`),
  createTrip: (data) => post("/trips", data),

  // GeoFence
  getGeoFences: () => get("/geofence"),
  createGeoFence: (data) => post("/geofence", data),

  // Emergency Contacts
  getContacts: (touristId) => get(`/contacts/${idPath(touristId)}`),
  addContact: (data) => post("/contacts", data),

  // Admin
  getAdminTourists: () => get("/admin/tourists"),
  getAdminAlerts: () => get("/admin/alerts"),
  getPanicAlerts: () => get("/admin/panic"),
  getAdminIncidents: () => get("/admin/incidents"),

  // Blockchain
  getBlockchain: () => get("/blockchain"),
};
