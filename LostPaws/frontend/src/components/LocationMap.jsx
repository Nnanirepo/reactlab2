import { useEffect, useRef } from 'react';
import L from 'leaflet';

const DEFAULT_CENTER = [12.9716, 77.5946]; // Bengaluru

function createPinIcon() {
  return L.divIcon({
    className: 'lostpaws-map-pin',
    html: `<div style="width:24px;height:24px;border-radius:50% 50% 50% 0;background:#e86a33;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);transform:rotate(-45deg);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  });
}

export default function LocationMap({
  latitude,
  longitude,
  interactive = false,
  onSelectLocation,
  label,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onSelectRef = useRef(onSelectLocation);
  useEffect(() => {
    onSelectRef.current = onSelectLocation;
  }, [onSelectLocation]);

  const hasCoords =
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number(latitude) !== 0 &&
    Number(longitude) !== 0;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView(DEFAULT_CENTER, 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    if (interactive) {
      map.on('click', (e) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        if (onSelectRef.current) {
          onSelectRef.current(lat, lng);
        }
      });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [interactive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !hasCoords) return;

    const lat = Number(latitude);
    const lng = Number(longitude);
    map.setView([lat, lng], Math.max(map.getZoom(), 14));

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      const marker = L.marker([lat, lng], {
        icon: createPinIcon(),
        draggable: interactive,
      }).addTo(map);
      if (label) {
        marker.bindPopup(label);
      }
      if (interactive) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          if (onSelectRef.current) {
            onSelectRef.current(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
          }
        });
      }
      markerRef.current = marker;
    }
  }, [latitude, longitude, hasCoords, interactive, label]);

  return <div ref={containerRef} className="map-box" aria-label="Location map" />;
}
