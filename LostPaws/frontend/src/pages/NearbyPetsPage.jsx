import { useCallback, useEffect, useState } from 'react';
import { MapPin, RefreshCw } from 'lucide-react';
import { apiFetch } from '../api/client';
import PetCard from '../components/PetCard';

const MANUAL_CITIES = [
  { city: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { city: 'Mysuru', lat: 12.2958, lng: 76.6394 },
  { city: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { city: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
  { city: 'Kochi', lat: 9.9312, lng: 76.2673 },
  { city: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366 },
];

export default function NearbyPetsPage() {
  const [coords, setCoords] = useState(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [sort, setSort] = useState('nearest');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [manualCity, setManualCity] = useState('');

  const fetchNearby = useCallback(
    async (lat, lng) => {
      setLoading(true);
      setError('');
      try {
        const data = await apiFetch(
          `/pets/nearby?lat=${lat}&lng=${lng}&radius=5&sort=${sort}`
        );
        setReports(data.reports || []);
      } catch (err) {
        setError(err.message || 'Failed to load nearby pets.');
      } finally {
        setLoading(false);
      }
    },
    [sort]
  );

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setPermissionDenied(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setPermissionDenied(false);
        setCoords(next);
        setLocationLabel('your current location');
      },
      () => {
        setPermissionDenied(true);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    let active = true;
    if (!navigator.geolocation) {
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!active) return;
        setPermissionDenied(false);
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationLabel('your current location');
      },
      () => {
        if (!active) return;
        setPermissionDenied(true);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!coords) return;
    let active = true;
    apiFetch(
      `/pets/nearby?lat=${coords.lat}&lng=${coords.lng}&radius=5&sort=${sort}`
    )
      .then((data) => {
        if (!active) return;
        setReports(data.reports || []);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load nearby pets.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [coords, sort]);

  const handleManualCityPick = (preset) => {
    setCoords({ lat: preset.lat, lng: preset.lng });
    setLocationLabel(preset.city);
    setPermissionDenied(false);
  };

  const handleManualCitySearch = async (e) => {
    e.preventDefault();
    if (!manualCity.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch(
        `/pets?city=${encodeURIComponent(manualCity.trim())}&sort=newest&limit=24`
      );
      setReports(data.reports || []);
      setCoords(null);
      setLocationLabel(manualCity.trim());
    } catch (err) {
      setError(err.message || 'Failed to search city.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nearby Pets</h1>
          <p className="page-subtitle">
            {locationLabel
              ? `Showing reports within 5 km of ${locationLabel}.`
              : 'Find lost and found pets within 5 km.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
          <select
            aria-label="Sort nearby pets"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              minHeight: '40px',
            }}
          >
            <option value="nearest">Nearest first</option>
            <option value="newest">Newest first</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => (coords ? fetchNearby(coords.lat, coords.lng) : requestLocation())}
            disabled={loading}
          >
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {permissionDenied && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 className="section-title" style={{ marginBottom: '0.4rem' }}>
            Location permission unavailable
          </h2>
          <p style={{ margin: '0 0 1rem', color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Select a city below or enter any city to browse reports.
          </p>
          <div className="city-chips" style={{ marginTop: 0, marginBottom: '1rem' }}>
            {MANUAL_CITIES.map((c) => (
              <button
                key={c.city}
                type="button"
                className="city-chip"
                onClick={() => handleManualCityPick(c)}
              >
                <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                {c.city}
              </button>
            ))}
          </div>
          <form onSubmit={handleManualCitySearch} style={{ display: 'flex', gap: '0.6rem', maxWidth: 420 }}>
            <input
              type="text"
              placeholder="Enter city name..."
              value={manualCity}
              onChange={(e) => setManualCity(e.target.value)}
              style={{
                flex: 1,
                padding: '0.55rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border)',
              }}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search City
            </button>
          </form>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state">Finding pets near you...</div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0 }}>
            No active pet reports found within 5 km{locationLabel ? ` of ${locationLabel}` : ''}.
          </p>
        </div>
      ) : (
        <div className="pet-grid">
          {reports.map((pet) => (
            <PetCard key={pet._id} pet={pet} />
          ))}
        </div>
      )}
    </div>
  );
}
