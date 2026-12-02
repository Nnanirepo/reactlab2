import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="empty-state" style={{ maxWidth: 480, margin: '3rem auto' }}>
      <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>
        404 — Page Not Found
      </h1>
      <p style={{ margin: '0 0 1.25rem' }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="btn btn-primary btn-sm">
        Go Home
      </Link>
    </div>
  );
}
