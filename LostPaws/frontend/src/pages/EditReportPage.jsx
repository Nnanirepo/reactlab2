import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import PetReportForm from '../components/PetReportForm';

export default function EditReportPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch(`/pets/${id}`)
      .then((data) => {
        if (!active) return;
        const r = data.report;
        if (r.reporter?._id !== user?._id && user?.role !== 'admin') {
          setError('You are not authorized to edit this report.');
        } else {
          setReport(r);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load report.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, user]);

  if (loading) {
    return <div className="loading-state">Loading report...</div>;
  }

  if (error || !report) {
    return (
      <div className="card" style={{ maxWidth: 520, margin: '2rem auto' }}>
        <div className="alert alert-error">{error || 'Report not found.'}</div>
        <Link to="/my-reports" className="btn btn-secondary btn-sm">
          Back to My Reports
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Report</h1>
          <p className="page-subtitle">Update details for {report.petName}.</p>
        </div>
        <Link to={`/pets/${report._id}`} className="btn btn-secondary btn-sm">
          Cancel
        </Link>
      </div>

      <PetReportForm
        mode="edit"
        initialData={report}
        lockReward={Boolean(user && report.reporter && user._id !== report.reporter._id && user.role === 'admin')}
        onSubmitSuccess={(updated) => navigate(`/pets/${updated._id}`)}
      />
    </div>
  );
}
