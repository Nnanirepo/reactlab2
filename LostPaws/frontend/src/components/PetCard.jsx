import { Link } from 'react-router-dom';
import { MapPin, PawPrint } from 'lucide-react';

export default function PetCard({ pet }) {
  const primaryImage = pet.images && pet.images.length > 0 ? pet.images[0].url : null;
  const animalLabel =
    pet.animalCategory === 'Other Animal' && pet.customAnimalName
      ? pet.customAnimalName
      : pet.animalCategory;
  const breedLabel = pet.breed && pet.breed !== 'Other / Unknown' ? ` · ${pet.breed}` : '';

  const statusClass =
    pet.status === 'REUNITED'
      ? 'status-reunited'
      : pet.reportType === 'LOST'
        ? 'status-lost'
        : 'status-found';
  const statusText = pet.status === 'REUNITED' ? 'REUNITED' : pet.reportType;

  return (
    <Link to={`/pets/${pet._id}`} className="pet-card">
      <div className="pet-card-media">
        {primaryImage ? (
          <img src={primaryImage} alt={pet.petName} loading="lazy" />
        ) : (
          <div className="pet-card-placeholder">
            <PawPrint size={28} />
            <span>No photo</span>
          </div>
        )}
      </div>
      <div className="pet-card-body">
        <div className="pet-card-top">
          <h3 className="pet-name">{pet.petName}</h3>
          <span className={`status-tag ${statusClass}`}>{statusText}</span>
        </div>
        <div className="pet-meta">
          {animalLabel}
          {breedLabel} · {pet.colour}
        </div>
        {pet.reportType === 'LOST' && pet.reward && (
          <div className="pet-meta" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Reward: {pet.reward}
          </div>
        )}
        <div className="pet-location">
          <span className="pet-location-text">
            <MapPin size={14} aria-hidden="true" />
            <span>
              {pet.city}, {pet.state}
            </span>
          </span>
          {typeof pet.distanceKm === 'number' && (
            <span className="pet-distance">{pet.distanceKm} km</span>
          )}
        </div>
      </div>
    </Link>
  );
}
