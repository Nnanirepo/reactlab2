import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Edit, Flag } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminFlaggedReportsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(isAdmin);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    apiFetch('/pets/flagged')
      .then((data) => {
        if (active) {
          setReports(data.reports || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load flagged reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleClose = async (id) => {
    setBusyId(id);
    setError('');
    setMessage('');
    try {
      const data = await apiFetch(`/pets/${id}/close`, { method: 'PATCH' });
      setReports((prev) => prev.map((r) => (r._id === id ? data.report : r)));
      setMessage(`Case "${data.report.petName}" closed.`);
    } catch (err) {
      setError(err.message || 'Failed to close case.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClearFlags = async (id) => {
    setBusyId(id);
    setError('');
    setMessage('');
    try {
      const data = await apiFetch(`/pets/${id}/clear-flags`, { method: 'PATCH' });
      setReports((prev) => prev.filter((r) => r._id !== id));
      setMessage(`Cleared flags on "${data.report.petName}".`);
    } catch (err) {
      setError(err.message || 'Failed to clear flags.');
    } finally {
      setBusyId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="empty-state" style={{ maxWidth: 520, margin: '2rem auto' }}>
        <h1 className="page-title" style={{ fontSize: '1.35rem', marginBottom: '0.45rem' }}>
          Admin Mode Required
        </h1>
        <p style={{ margin: '0 0 1rem' }}>
          Switch to Admin mode in your profile to review flagged listings.
        </p>
        <Link to="/profile" className="btn btn-primary btn-sm">
          Go to Profile
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Flagged Listings</h1>
          <p className="page-subtitle">
            Listings reported by users for review. Edit, close, or clear flags.
          </p>
        </div>
        <Link to="/admin/closed" className="btn btn-secondary btn-sm">
          Closed Cases
        </Link>
      </div>

      {message && (
        <div className="alert alert-success" role="status">
          {message}
        </div>
      )}
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state">Loading flagged listings...</div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0 }}>No flagged listings right now.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reports.map((r) => {
            const thumb = r.images?.[0]?.url;
            return (
              <div
                key={r._id}
                className="card"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  padding: '1rem 1.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 8,
                      overflow: 'hidden',
                      background: 'var(--surface-alt)',
                      flexShrink: 0,
                    }}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={r.petName}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : null}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Link to={`/pets/${r._id}`} style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                        {r.petName}
                      </Link>
                      <span className="status-tag status-lost">
                        <Flag size={11} style={{ display: 'inline', marginRight: 3 }} />
                        {r.flagCount} {r.flagCount === 1 ? 'Flag' : 'Flags'}
                      </span>
                      <span className="status-tag status-reunited">{r.status}</span>
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {r.reportType} · {r.animalCategory} · {r.city}, {r.state}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <Link to={`/pets/${r._id}`} className="btn btn-secondary btn-sm">
                    View
                  </Link>
                  <Link to={`/pets/${r._id}/edit`} className="btn btn-secondary btn-sm">
                    <Edit size={14} />
                    <span>Edit</span>
                  </Link>
                  {r.status !== 'CLOSED' && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleClose(r._id)}
                      disabled={busyId === r._id}
                    >
                      Close Case
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleClearFlags(r._id)}
                    disabled={busyId === r._id}
                  >
                    <Check size={14} />
                    <span>Clear Flags</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
