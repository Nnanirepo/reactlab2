import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, PlusCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import PetCard from '../components/PetCard';

export default function HomePage() {
  const [recentPets, setRecentPets] = useState([]);
  const [nearbyPets, setNearbyPets] = useState([]);
  const [nearbyStatus, setNearbyStatus] = useState(() =>
    typeof navigator !== 'undefined' && navigator.geolocation ? 'loading' : 'denied'
  );
  const [loadingRecent, setLoadingRecent] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch('/pets?limit=4&sort=newest')
      .then((data) => {
        if (active) setRecentPets(data.reports || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingRecent(false);
      });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          apiFetch(
            `/pets/nearby?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&radius=5&sort=nearest`
          )
            .then((data) => {
              if (active) {
                setNearbyPets((data.reports || []).slice(0, 4));
                setNearbyStatus('ready');
              }
            })
            .catch(() => {
              if (active) setNearbyStatus('denied');
            });
        },
        () => {
          if (active) setNearbyStatus('denied');
        },
        { timeout: 5000 }
      );
    }

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="hero">
        <h1 className="hero-title">Welcome to LOST PAWS</h1>
        <p className="hero-tagline">
          Reuniting lost pets with their families across local neighbourhoods.
        </p>
        <div className="hero-actions">
          <Link to="/find" className="btn btn-primary">
            <Search size={18} />
            <span>Find a Pet</span>
          </Link>
          <Link to="/report/lost" className="btn btn-secondary">
            <PlusCircle size={18} />
            <span>Report a Pet</span>
          </Link>
        </div>
      </section>

      <section style={{ marginBottom: '2.75rem' }}>
        <div className="section-header">
          <h2 className="section-title">Nearby Pets</h2>
          <Link to="/nearby" className="btn btn-ghost btn-sm">
            <MapPin size={15} />
            <span>View within 5 km</span>
          </Link>
        </div>

        {nearbyStatus === 'loading' ? (
          <div className="loading-state">Checking nearby reports...</div>
        ) : nearbyStatus === 'ready' && nearbyPets.length > 0 ? (
          <div className="pet-grid">
            {nearbyPets.map((pet) => (
              <PetCard key={pet._id} pet={pet} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            {nearbyStatus === 'denied' ? (
              <>
                <p style={{ margin: '0 0 0.75rem' }}>
                  Enable location or choose a city to see pets within 5 km.
                </p>
                <Link to="/nearby" className="btn btn-secondary btn-sm">
                  Open Nearby Pets
                </Link>
              </>
            ) : (
              <p style={{ margin: 0 }}>No active reports within 5 km of your location.</p>
            )}
          </div>
        )}
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Recently Reported</h2>
          <Link to="/find" className="btn btn-ghost btn-sm">
            View all
          </Link>
        </div>

        {loadingRecent ? (
          <div className="loading-state">Loading recent reports...</div>
        ) : recentPets.length > 0 ? (
          <div className="pet-grid">
            {recentPets.map((pet) => (
              <PetCard key={pet._id} pet={pet} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p style={{ margin: 0 }}>No pet reports yet.</p>
          </div>
        )}
      </section>
    </div>
  );
}
