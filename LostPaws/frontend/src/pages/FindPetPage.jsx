import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { apiFetch } from '../api/client';
import PetCard from '../components/PetCard';

const SUGGESTED_CITIES = [
  'Bengaluru',
  'Mysuru',
  'Chennai',
  'Coimbatore',
  'Kochi',
  'Thiruvananthapuram',
];

export default function FindPetPage() {
  const [categories, setCategories] = useState([]);
  const [breedsByCategory, setBreedsByCategory] = useState({});

  const [search, setSearch] = useState('');
  const [animalCategory, setAnimalCategory] = useState('');
  const [breed, setBreed] = useState('');
  const [reportType, setReportType] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/pets/categories')
      .then((data) => {
        setCategories(data.categories || []);
        setBreedsByCategory(data.breedsByCategory || {});
      })
      .catch(() => {});
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (animalCategory) params.set('animalCategory', animalCategory);
      if (breed) params.set('breed', breed);
      if (reportType) params.set('reportType', reportType);
      if (city.trim()) params.set('city', city.trim());
      if (stateName.trim()) params.set('state', stateName.trim());
      params.set('sort', sort);
      params.set('page', String(page));
      params.set('limit', '12');

      const data = await apiFetch(`/pets?${params.toString()}`);
      setReports(data.reports || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load reports.');
    } finally {
      setLoading(false);
    }
  }, [search, animalCategory, breed, reportType, city, stateName, sort, page]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (animalCategory) params.set('animalCategory', animalCategory);
    if (breed) params.set('breed', breed);
    if (reportType) params.set('reportType', reportType);
    if (city.trim()) params.set('city', city.trim());
    if (stateName.trim()) params.set('state', stateName.trim());
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    apiFetch(`/pets?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setReports(data.reports || []);
        setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, animalCategory, breed, reportType, city, stateName, sort, page]);

  const handleReset = () => {
    setSearch('');
    setAnimalCategory('');
    setBreed('');
    setReportType('');
    setCity('');
    setStateName('');
    setSort('newest');
    setPage(1);
  };

  const availableBreeds = animalCategory ? breedsByCategory[animalCategory] || [] : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Find a Pet</h1>
          <p className="page-subtitle">Browse active lost and found pet reports.</p>
        </div>
      </div>

      <search>
        <form
          className="filters-bar"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            fetchReports();
          }}
        >
          <div className="filters-grid">
            <div className="field">
              <label htmlFor="search">Search</label>
              <input
                id="search"
                type="search"
                placeholder="Name, colour, area..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="reportType">Status</label>
              <select
                id="reportType"
                value={reportType}
                onChange={(e) => {
                  setReportType(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All (Lost &amp; Found)</option>
                <option value="LOST">Lost</option>
                <option value="FOUND">Found</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="animalCategory">Animal</label>
              <select
                id="animalCategory"
                value={animalCategory}
                onChange={(e) => {
                  setAnimalCategory(e.target.value);
                  setBreed('');
                  setPage(1);
                }}
              >
                <option value="">All Animals</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="breed">Breed</label>
              <select
                id="breed"
                value={breed}
                disabled={!animalCategory || availableBreeds.length === 0}
                onChange={(e) => {
                  setBreed(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Breeds</option>
                {availableBreeds.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                type="text"
                placeholder="Any city"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="state">State</label>
              <input
                id="state"
                type="text"
                placeholder="Any state"
                value={stateName}
                onChange={(e) => {
                  setStateName(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="sort">Sort</label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                <Search size={15} />
                <span>Search</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleReset}
                title="Reset filters"
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          <div className="city-chips">
            {SUGGESTED_CITIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`city-chip ${city.toLowerCase() === c.toLowerCase() ? 'active' : ''}`}
                onClick={() => {
                  setCity(city.toLowerCase() === c.toLowerCase() ? '' : c);
                  setPage(1);
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </form>
      </search>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state">Loading pet reports...</div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 0.75rem' }}>No pets match your current filters.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="pet-grid">
            {reports.map((pet) => (
              <PetCard key={pet._id} pet={pet} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
