import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const INDIA_CENTER = [20.5937, 78.9629];
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const markerColors = {
  SAFE: "#4ec9a5",
  RISK: "#f0b35c",
  RESTRICTED: "#ef7478",
  INFO: "#70a9e8",
};

function validCoordinate(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng)
    && lat >= -90 && lat <= 90
    && lng >= -180 && lng <= 180
    && !(lat === 0 && lng === 0);
}

function popupContent(location) {
  const content = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = location.label || location.name || "Shared location";
  content.append(title);

  const detail = location.detail || location.region || location.status;
  if (detail) {
    const description = document.createElement("div");
    description.textContent = detail;
    content.append(description);
  }
  return content;
}

export default function MapView({
  locations = [],
  zones = [],
  center = INDIA_CENTER,
  zoom = 5,
  className = "",
  label = "Map of locations",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const initialViewRef = useRef({ center, zoom });

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: initialViewRef.current.center,
      zoom: initialViewRef.current.zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
      className: "safetrail-dark-tiles",
    }).addTo(map);
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    const resizeFrame = requestAnimationFrame(() => map.invalidateSize());

    return () => {
      cancelAnimationFrame(resizeFrame);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds = L.latLngBounds([]);

    locations.forEach((location) => {
      const lat = Number(location.lat);
      const lng = Number(location.lng);
      if (!validCoordinate(lat, lng)) return;

      const color = markerColors[location.status] || markerColors.INFO;
      const marker = L.circleMarker([lat, lng], {
        radius: 7,
        color: "#0c141b",
        weight: 2,
        fillColor: color,
        fillOpacity: 0.96,
      }).bindPopup(popupContent(location));
      marker.addTo(layer);
      bounds.extend([lat, lng]);
    });

    zones.forEach((zone) => {
      const lat = Number(zone.centerLat);
      const lng = Number(zone.centerLng);
      const radius = Number(zone.radius);
      if (!validCoordinate(lat, lng) || !Number.isFinite(radius) || radius <= 0) return;

      const color = markerColors[zone.zoneType] || markerColors.INFO;
      L.circle([lat, lng], {
        radius: radius * 1000,
        color,
        weight: 1.5,
        fillColor: color,
        fillOpacity: 0.08,
      }).bindPopup(popupContent({
        label: zone.name,
        detail: `${zone.zoneType} · ${radius} km radius`,
      })).addTo(layer);
      bounds.extend([lat, lng]);
    });

    if (bounds.isValid()) {
      if (locations.length + zones.length === 1) {
        map.setView(bounds.getCenter(), Math.min(zoom, 13));
      } else {
        map.fitBounds(bounds.pad(0.18), { maxZoom: 11 });
      }
    } else {
      map.setView(center, zoom);
    }

    requestAnimationFrame(() => map.invalidateSize());
  }, [center, locations, zoom, zones]);

  return <div ref={containerRef} className={`leaflet-map ${className}`.trim()} role="region" aria-label={label} />;
}
