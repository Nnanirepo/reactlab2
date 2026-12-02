import { useState } from 'react';
import { Link } from 'react-router-dom';
import PetReportForm from '../components/PetReportForm';

export default function ReportPetPage({ defaultType = 'LOST' }) {
  const [createdReport, setCreatedReport] = useState(null);

  if (createdReport) {
    return (
      <div className="card" style={{ maxWidth: 560, margin: '2rem auto', textAlign: 'center' }}>
        <div className="alert alert-success" role="status">
          Your pet report has been published.
        </div>
        <h1 className="page-title" style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>
          {createdReport.petName}
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '1.5rem' }}>
          {createdReport.city}, {createdReport.state}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to={`/pets/${createdReport._id}`} className="btn btn-primary">
            View Report
          </Link>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCreatedReport(null)}
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {defaultType === 'FOUND' ? 'Report Found Pet' : 'Report Lost Pet'}
          </h1>
          <p className="page-subtitle">
            Share clear details and photos to help reunite pets faster.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link
            to="/report/lost"
            className={`btn btn-sm ${defaultType === 'LOST' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Lost Pet
          </Link>
          <Link
            to="/report/found"
            className={`btn btn-sm ${defaultType === 'FOUND' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Found Pet
          </Link>
        </div>
      </div>

      <PetReportForm
        key={defaultType}
        mode="create"
        defaultReportType={defaultType}
        onSubmitSuccess={(report) => setCreatedReport(report)}
      />
    </div>
  );
}
