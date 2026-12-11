import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle,
  Edit,
  ExternalLink,
  Flag,
  MapPin,
  PawPrint,
  Phone,
  Share2,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import LocationMap from '../components/LocationMap';
import ConfirmDialog from '../components/ConfirmDialog';

export default function PetDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showContact, setShowContact] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch(`/pets/${id}`)
      .then((data) => {
        if (active) {
          setReport(data.report);
          setSelectedImage(0);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load pet details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="loading-state">Loading pet details...</div>;
  }

  if (error || !report) {
    return (
      <div className="empty-state">
        <p style={{ margin: '0 0 0.75rem' }}>{error || 'Pet report not found.'}</p>
        <Link to="/find" className="btn btn-secondary btn-sm">
          Back to Find a Pet
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(user && report.reporter && user._id === report.reporter._id);
  const canManage = isOwner || user?.role === 'admin';
  const images = report.images || [];
  const activeImg = images[selectedImage] || images[0] || null;
  const animalLabel =
    report.animalCategory === 'Other Animal' && report.customAnimalName
      ? report.customAnimalName
      : report.animalCategory;

  const statusClass =
    report.status === 'REUNITED' || report.status === 'CLOSED'
      ? 'status-reunited'
      : report.reportType === 'LOST'
        ? 'status-lost'
        : 'status-found';
  const statusText =
    report.status === 'REUNITED'
      ? 'REUNITED'
      : report.status === 'CLOSED'
        ? 'CLOSED'
        : report.reportType;

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${report.petName} — LOST PAWS`, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback('Report link copied to clipboard.');
    } catch {
      setFeedback('Copy this URL from your browser address bar to share.');
    }
  };

  const handleFlag = async () => {
    try {
      await apiFetch(`/pets/${report._id}/flag`, { method: 'POST' });
      setFeedback('Thank you. This listing has been flagged for review.');
    } catch (err) {
      setFeedback(err.message || 'Could not flag listing.');
    }
  };

  const handleMarkReunited = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    try {
      const data = await apiFetch(`/pets/${report._id}/reunited`, { method: 'PATCH' });
      setReport(data.report);
      setFeedback('Marked as Reunited.');
    } catch (err) {
      setError(err.message || 'Failed to mark as reunited.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleCloseCase = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    try {
      const data = await apiFetch(`/pets/${report._id}/close`, { method: 'PATCH' });
      setReport(data.report);
      setFeedback('Case closed.');
    } catch (err) {
      setError(err.message || 'Failed to close case.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReopenCase = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    try {
      const data = await apiFetch(`/pets/${report._id}/reopen`, { method: 'PATCH' });
      setReport(data.report);
      setFeedback('Case reopened and is now active.');
    } catch (err) {
      setError(err.message || 'Failed to reopen case.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDelete = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    try {
      await apiFetch(`/pets/${report._id}`, { method: 'DELETE' });
      setConfirmDeleteOpen(false);
      navigate('/my-reports', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to delete report.');
      setActionBusy(false);
    }
  };

  const hasPublicPhone = Boolean(report.contactNumber);

  return (
    <div>
      {feedback && (
        <div className="alert alert-success" role="status">
          {feedback}
        </div>
      )}

      <div className="details-layout">
        <div>
          <div className="gallery-main">
            {activeImg ? (
              <img src={activeImg.url} alt={report.petName} />
            ) : (
              <div className="pet-card-placeholder">
                <PawPrint size={40} />
                <span>No photo uploaded</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((img, idx) => (
                <button
                  key={img.publicId || img.url}
                  type="button"
                  className={`gallery-thumb ${idx === selectedImage ? 'active' : ''}`}
                  onClick={() => setSelectedImage(idx)}
                  aria-label={`View photo ${idx + 1}`}
                >
                  <img src={img.url} alt={`${report.petName} thumbnail ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}

          <div style={{ marginTop: '1.25rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.6rem',
              }}
            >
              <h2 className="section-title" style={{ margin: 0, fontSize: '1.05rem' }}>
                Reported Location
              </h2>
              {Number.isFinite(Number(report.latitude)) &&
                Number.isFinite(Number(report.longitude)) && (
                  <a
                    href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLink size={14} />
                    <span>Open in Google Maps</span>
                  </a>
                )}
            </div>
            <LocationMap
              latitude={report.latitude}
              longitude={report.longitude}
              label={`${report.petName} — ${report.address}`}
            />
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
            <h1 className="page-title" style={{ fontSize: '1.65rem' }}>
              {report.petName}
            </h1>
            <span className={`status-tag ${statusClass}`}>{statusText}</span>
          </div>

          <p style={{ margin: '0.45rem 0 0', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MapPin size={15} aria-hidden="true" />
            <span>
              {report.address}, {report.city}, {report.state}
            </span>
          </p>

          <div className="details-list">
            <div>
              <div className="details-label">Animal</div>
              <div className="details-value">{animalLabel}</div>
            </div>
            <div>
              <div className="details-label">Breed</div>
              <div className="details-value">{report.breed || 'Other / Unknown'}</div>
            </div>
            <div>
              <div className="details-label">Colour</div>
              <div className="details-value">{report.colour}</div>
            </div>
            <div>
              <div className="details-label">Gender</div>
              <div className="details-value">{report.gender || 'Unknown'}</div>
            </div>
            <div>
              <div className="details-label">Reported Date</div>
              <div className="details-value">
                {new Date(report.reportedDate || report.createdAt).toLocaleDateString()}
              </div>
            </div>
            <div>
              <div className="details-label">Reporter</div>
              <div className="details-value">{report.reporter?.name || 'Community Member'}</div>
            </div>
            {report.reportType === 'LOST' && report.reward && (
              <div>
                <div className="details-label">Reward</div>
                <div className="details-value" style={{ color: 'var(--primary)' }}>
                  {report.reward}
                </div>
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <div className="details-label" style={{ marginBottom: '0.3rem' }}>
              Description
            </div>
            <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{report.description}</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowContact((v) => !v)}
            >
              <Phone size={15} />
              <span>Contact Reporter</span>
            </button>

            {hasPublicPhone && (
              <a href={`tel:${report.contactNumber}`} className="btn btn-secondary btn-sm">
                <Phone size={15} />
                <span>Call {report.contactNumber}</span>
              </a>
            )}

            <button type="button" className="btn btn-secondary btn-sm" onClick={handleShare}>
              <Share2 size={15} />
              <span>Share Report</span>
            </button>

            {!isOwner && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleFlag}>
                <Flag size={15} />
                <span>Report Listing</span>
              </button>
            )}
          </div>

          {showContact && (
            <div className="alert" style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)' }}>
              {hasPublicPhone ? (
                <span>
                  Reporter phone: <strong>{report.contactNumber}</strong>
                </span>
              ) : (
                <span>
                  The reporter chose to keep their phone number private.
                </span>
              )}
            </div>
          )}

          {canManage && (
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {report.status === 'ACTIVE' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleMarkReunited}
                  disabled={actionBusy}
                >
                  <CheckCircle size={15} />
                  <span>Mark as Reunited</span>
                </button>
              )}
              {report.status !== 'CLOSED' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCloseCase}
                  disabled={actionBusy}
                >
                  <span>Close Case</span>
                </button>
              )}
              {user?.role === 'admin' && report.status !== 'ACTIVE' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleReopenCase}
                  disabled={actionBusy}
                >
                  <span>Reopen Case</span>
                </button>
              )}
              <Link to={`/pets/${report._id}/edit`} className="btn btn-secondary btn-sm">
                <Edit size={15} />
                <span>Edit Report</span>
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmDeleteOpen(true)}
                disabled={actionBusy}
              >
                <Trash2 size={15} />
                <span>Delete Report</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete this report?"
        message="This will permanently remove the pet report and its photographs."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
        busy={actionBusy}
      />
    </div>
  );
}
