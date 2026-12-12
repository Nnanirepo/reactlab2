import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Edit, PlusCircle, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MyReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!user?._id) return;
    let active = true;
    apiFetch('/pets/my-reports')
      .then((data) => {
        if (active) setReports(data.reports || []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load your reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?._id]);

  const handleMarkReunited = async (id) => {
    setBusyId(id);
    try {
      const data = await apiFetch(`/pets/${id}/reunited`, { method: 'PATCH' });
      setReports((prev) => prev.map((r) => (r._id === id ? data.report : r)));
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await apiFetch(`/pets/${deleteTarget._id}`, { method: 'DELETE' });
      setReports((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Failed to delete report.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Reports</h1>
          <p className="page-subtitle">Manage the lost and found reports you have created.</p>
        </div>
        <Link to="/report/lost" className="btn btn-primary btn-sm">
          <PlusCircle size={15} />
          <span>New Report</span>
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-state">Loading your reports...</div>
      ) : reports.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 0.75rem' }}>You have not submitted any pet reports yet.</p>
          <Link to="/report/lost" className="btn btn-primary btn-sm">
            Report a Pet
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reports.map((r) => {
            const thumb = r.images?.[0]?.url;
            const statusClass =
              r.status === 'REUNITED'
                ? 'status-reunited'
                : r.reportType === 'LOST'
                  ? 'status-lost'
                  : 'status-found';
            const statusText = r.status === 'REUNITED' ? 'REUNITED' : r.reportType;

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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Link to={`/pets/${r._id}`} style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                        {r.petName}
                      </Link>
                      <span className={`status-tag ${statusClass}`}>{statusText}</span>
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {r.animalCategory} · {r.city}, {r.state}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {r.status !== 'REUNITED' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleMarkReunited(r._id)}
                      disabled={busyId === r._id}
                    >
                      <CheckCircle size={14} />
                      <span>Reunited</span>
                    </button>
                  )}
                  <Link to={`/pets/${r._id}/edit`} className="btn btn-secondary btn-sm">
                    <Edit size={14} />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeleteTarget(r)}
                    disabled={busyId === r._id}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this report?"
        message={`This will permanently delete "${deleteTarget?.petName || ''}".`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={Boolean(busyId)}
      />
    </div>
  );
}
