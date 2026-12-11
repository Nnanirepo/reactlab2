import { useEffect, useMemo, useState } from 'react';
import { MapPin, Upload, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import LocationMap from './LocationMap';

const COMMON_CITIES = [
  { city: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { city: 'Mysuru', state: 'Karnataka', lat: 12.2958, lng: 76.6394 },
  { city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { city: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
  { city: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { city: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5241, lng: 76.9366 },
];

export default function PetReportForm({
  mode = 'create',
  defaultReportType = 'LOST',
  initialData = null,
  lockReward = false,
  onSubmitSuccess,
}) {
  const [categories, setCategories] = useState([]);
  const [breedsByCategory, setBreedsByCategory] = useState({});

  const [reportType, setReportType] = useState(
    initialData?.reportType || defaultReportType
  );
  const [petName, setPetName] = useState(initialData?.petName || '');
  const [animalCategory, setAnimalCategory] = useState(
    initialData?.animalCategory || 'Dog'
  );
  const [customAnimalName, setCustomAnimalName] = useState(
    initialData?.customAnimalName || ''
  );
  const [breed, setBreed] = useState(initialData?.breed || '');
  const [customBreed, setCustomBreed] = useState('');
  const [colour, setColour] = useState(initialData?.colour || '');
  const [gender, setGender] = useState(initialData?.gender || 'Unknown');
  const [description, setDescription] = useState(initialData?.description || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [city, setCity] = useState(initialData?.city || '');
  const [stateName, setStateName] = useState(initialData?.state || '');
  const [latitude, setLatitude] = useState(
    initialData?.latitude !== undefined ? String(initialData.latitude) : ''
  );
  const [longitude, setLongitude] = useState(
    initialData?.longitude !== undefined ? String(initialData.longitude) : ''
  );
  const [contactNumber, setContactNumber] = useState(
    initialData?.contactNumber || ''
  );
  const [contactVisibility, setContactVisibility] = useState(
    initialData?.contactVisibility || 'PUBLIC'
  );
  const [reward, setReward] = useState(initialData?.reward || '');

  const [existingImages, setExistingImages] = useState(initialData?.images || []);
  const [removedPublicIds, setRemovedPublicIds] = useState([]);
  const [newFiles, setNewFiles] = useState([]);

  const previews = useMemo(
    () => newFiles.map((file) => URL.createObjectURL(file)),
    [newFiles]
  );

  useEffect(() => {
    return () => {
      previews.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [previews]);

  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/pets/categories')
      .then((data) => {
        if (!active) return;
        setCategories(data.categories || []);
        setBreedsByCategory(data.breedsByCategory || {});
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode === 'create' && !latitude && !longitude && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude.toFixed(6));
          setLongitude(pos.coords.longitude.toFixed(6));
        },
        () => {},
        { timeout: 5000 }
      );
    }
  }, [mode, latitude, longitude]);

  const availableBreeds = breedsByCategory[animalCategory] || [];
  const isCustomBreedOption =
    animalCategory === 'Other Animal' ||
    (breed === '__custom__' ||
      (breed && availableBreeds.length > 0 && !availableBreeds.includes(breed)));

  const handleCategoryChange = (value) => {
    setAnimalCategory(value);
    setBreed('');
    setCustomBreed('');
    if (value !== 'Other Animal') {
      setCustomAnimalName('');
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setError('Could not access your location. Please pick a point on the map or enter coordinates.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleFilesChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const totalCount = existingImages.length + newFiles.length + selected.length;
    if (totalCount > 5) {
      setError('You can upload a maximum of 5 photographs.');
      return;
    }
    setError('');
    setNewFiles((prev) => [...prev, ...selected]);
    e.target.value = '';
  };

  const removeNewFile = (idx) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (publicId) => {
    setExistingImages((prev) => prev.filter((img) => img.publicId !== publicId));
    setRemovedPublicIds((prev) => [...prev, publicId]);
  };

  const handleQuickCity = (preset) => {
    setCity(preset.city);
    setStateName(preset.state);
    setLatitude(String(preset.lat));
    setLongitude(String(preset.lng));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (
      !petName.trim() ||
      !colour.trim() ||
      !description.trim() ||
      !address.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !contactNumber.trim()
    ) {
      setError('Please fill in all required fields.');
      return;
    }
    if (animalCategory === 'Other Animal' && !customAnimalName.trim()) {
      setError('Please enter the animal name.');
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || latitude === '' || longitude === '') {
      setError('Please select a location on the map or use your current location.');
      return;
    }

    const finalBreed = isCustomBreedOption
      ? customBreed.trim() || 'Other / Unknown'
      : breed || 'Other / Unknown';

    const formData = new FormData();
    formData.append('reportType', reportType);
    formData.append('petName', petName.trim());
    formData.append('animalCategory', animalCategory);
    if (animalCategory === 'Other Animal') {
      formData.append('customAnimalName', customAnimalName.trim());
    }
    formData.append('breed', finalBreed);
    formData.append('colour', colour.trim());
    formData.append('gender', gender);
    formData.append('description', description.trim());
    formData.append('address', address.trim());
    formData.append('city', city.trim());
    formData.append('state', stateName.trim());
    formData.append('latitude', String(lat));
    formData.append('longitude', String(lng));
    formData.append('contactNumber', contactNumber.trim());
    formData.append('contactVisibility', contactVisibility);
    if (!lockReward) {
      formData.append('reward', reportType === 'LOST' ? reward.trim() : '');
    }

    if (mode === 'edit' && removedPublicIds.length > 0) {
      formData.append('removeImagePublicIds', JSON.stringify(removedPublicIds));
    }

    for (const file of newFiles) {
      formData.append('images', file);
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'edit' ? `/pets/${initialData._id}` : '/pets';
      const method = mode === 'edit' ? 'PUT' : 'POST';
      const data = await apiFetch(endpoint, { method, body: formData });
      onSubmitSuccess(data.report);
    } catch (err) {
      setError(err.message || 'Failed to save report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="form-grid">
        <div className="field form-full">
          <label>Report Type</label>
          <div className="radio-row">
            <label className="radio-option">
              <input
                type="radio"
                name="reportType"
                value="LOST"
                checked={reportType === 'LOST'}
                onChange={() => setReportType('LOST')}
              />
              <span>Lost Pet</span>
            </label>
            <label className="radio-option">
              <input
                type="radio"
                name="reportType"
                value="FOUND"
                checked={reportType === 'FOUND'}
                onChange={() => setReportType('FOUND')}
              />
              <span>Found Pet</span>
            </label>
          </div>
        </div>

        <div className="field">
          <label htmlFor="petName">Pet Name *</label>
          <input
            id="petName"
            name="petName"
            type="text"
            required
            placeholder={reportType === 'FOUND' ? 'e.g. Unknown Brown Dog' : 'e.g. Bruno'}
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="animalCategory">Animal Category *</label>
          <select
            id="animalCategory"
            name="animalCategory"
            value={animalCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            required
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {animalCategory === 'Other Animal' && (
          <div className="field">
            <label htmlFor="customAnimalName">Animal Name *</label>
            <input
              id="customAnimalName"
              name="customAnimalName"
              type="text"
              required
              placeholder="e.g. Turtle, Hamster"
              value={customAnimalName}
              onChange={(e) => setCustomAnimalName(e.target.value)}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="breed">Breed (optional)</label>
          {animalCategory === 'Other Animal' ? (
            <input
              id="breed"
              name="breed"
              type="text"
              placeholder="Optional breed"
              value={customBreed}
              onChange={(e) => setCustomBreed(e.target.value)}
            />
          ) : (
            <select
              id="breed"
              name="breed"
              value={isCustomBreedOption ? '__custom__' : breed}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '__custom__') {
                  setBreed('__custom__');
                } else {
                  setBreed(val);
                  setCustomBreed('');
                }
              }}
            >
              <option value="">Select breed (optional)</option>
              {availableBreeds.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
              <option value="__custom__">Enter custom breed...</option>
            </select>
          )}
        </div>

        {animalCategory !== 'Other Animal' && isCustomBreedOption && (
          <div className="field">
            <label htmlFor="customBreed">Custom Breed</label>
            <input
              id="customBreed"
              name="customBreed"
              type="text"
              placeholder="Enter breed name"
              value={customBreed || (breed !== '__custom__' ? breed : '')}
              onChange={(e) => setCustomBreed(e.target.value)}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="colour">Colour *</label>
          <input
            id="colour"
            name="colour"
            type="text"
            required
            placeholder="e.g. Golden, Black & White"
            value={colour}
            onChange={(e) => setColour(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="gender">Gender (optional)</label>
          <select
            id="gender"
            name="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="Unknown">Unknown</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>

        <div className="field form-full">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            required
            placeholder="Collar details, markings, behaviour, or where it was last seen/found..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="field form-full">
          <label htmlFor="images">Photographs (up to 5)</label>
          <div>
            <label htmlFor="images" className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={16} />
              <span>Choose Photos</span>
            </label>
            <input
              id="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFilesChange}
              style={{ display: 'none' }}
            />
          </div>
          {(existingImages.length > 0 || previews.length > 0) && (
            <div className="preview-grid">
              {existingImages.map((img) => (
                <div key={img.publicId || img.url} className="preview-item">
                  <img src={img.url} alt="Existing pet" />
                  {img.publicId && (
                    <button
                      type="button"
                      className="preview-remove"
                      onClick={() => removeExistingImage(img.publicId)}
                      aria-label="Remove photo"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
              {previews.map((src, idx) => (
                <div key={src} className="preview-item">
                  <img src={src} alt={`Upload preview ${idx + 1}`} />
                  <button
                    type="button"
                    className="preview-remove"
                    onClick={() => removeNewFile(idx)}
                    aria-label="Remove photo"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="field form-full">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <label>Pin Location on Map *</label>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleUseMyLocation}
              disabled={locating}
            >
              <MapPin size={15} />
              <span>{locating ? 'Locating...' : 'Use My Current Location'}</span>
            </button>
          </div>
          <LocationMap
            latitude={latitude}
            longitude={longitude}
            interactive
            onSelectLocation={(lat, lng) => {
              setLatitude(String(lat));
              setLongitude(String(lng));
            }}
          />
          <span className="field-hint">
            Click on the map or drag the pin to set exact coordinates
            {latitude && longitude ? ` (${latitude}, ${longitude})` : ''}.
          </span>
          <div className="city-chips">
            {COMMON_CITIES.map((c) => (
              <button
                key={c.city}
                type="button"
                className={`city-chip ${city === c.city ? 'active' : ''}`}
                onClick={() => handleQuickCity(c)}
              >
                {c.city}
              </button>
            ))}
          </div>
        </div>

        <div className="field form-full">
          <label htmlFor="address">Area / Landmark / Address *</label>
          <input
            id="address"
            name="address"
            type="text"
            required
            autoComplete="street-address"
            placeholder="e.g. Indiranagar 100ft Road, near Metro Station"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="city">City *</label>
          <input
            id="city"
            name="city"
            type="text"
            required
            placeholder="e.g. Bengaluru"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="state">State *</label>
          <input
            id="state"
            name="state"
            type="text"
            required
            placeholder="e.g. Karnataka"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="contactNumber">Contact Number *</label>
          <input
            id="contactNumber"
            name="contactNumber"
            type="tel"
            required
            autoComplete="tel"
            placeholder="e.g. 9876543210"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="contactVisibility">Contact Visibility</label>
          <select
            id="contactVisibility"
            name="contactVisibility"
            value={contactVisibility}
            onChange={(e) => setContactVisibility(e.target.value)}
          >
            <option value="PUBLIC">Show publicly on listing</option>
            <option value="PRIVATE">Keep private (hidden from public)</option>
          </select>
        </div>

        {reportType === 'LOST' && (
          <div className="field form-full">
            <label htmlFor="reward">Reward (optional)</label>
            <input
              id="reward"
              name="reward"
              type="text"
              maxLength={80}
              placeholder="e.g. ₹2,000"
              value={reward}
              disabled={lockReward}
              onChange={(e) => setReward(e.target.value)}
            />
            <span className="field-hint">
              {lockReward
                ? 'Only the original reporter can change the reward.'
                : 'Optional reward offered as a sign of gratitude if your pet is found.'}
            </span>
          </div>
        )}
      </div>

      <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? 'Saving...'
            : mode === 'edit'
              ? 'Save Changes'
              : 'Submit Report'}
        </button>
      </div>
    </form>
  );
}
