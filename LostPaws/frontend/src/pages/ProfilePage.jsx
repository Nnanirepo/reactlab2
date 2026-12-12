import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile, toggleAdminMode, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.preferredLocation?.city || '');
  const [stateName, setStateName] = useState(user?.preferredLocation?.state || '');
  const [saving, setSaving] = useState(false);
  const [togglingRole, setTogglingRole] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setMessage('');

    if (!name.trim() || name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        preferredLocation: { city: city.trim(), state: stateName.trim() },
      });
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleToggleAdmin = async () => {
    if (togglingRole) return;
    setError('');
    setMessage('');
    setTogglingRole(true);
    try {
      const updated = await toggleAdminMode();
      setMessage(
        updated.role === 'admin'
          ? 'Admin mode enabled. You can now close or mark any pet case as reunited.'
          : 'Switched back to standard user mode.'
      );
    } catch (err) {
      setError(err.message || 'Could not change role.');
    } finally {
      setTogglingRole(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">{user?.email}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/my-reports" className="btn btn-secondary btn-sm">
            My Reports
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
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

        <div className="form-grid">
          <div className="field form-full">
            <label htmlFor="profileName">Name</label>
            <input
              id="profileName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field form-full">
            <label htmlFor="profileEmail">Email</label>
            <input id="profileEmail" type="email" value={user?.email || ''} disabled />
          </div>

          <div className="field form-full">
            <label htmlFor="profilePhone">Phone Number</label>
            <input
              id="profilePhone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="prefCity">Preferred City</label>
            <input
              id="prefCity"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="prefState">Preferred State</label>
            <input
              id="prefState"
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
            />
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      {user?.email === 'trial12@gmail.com' && (
        <div className="card" style={{ marginTop: '1.25rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <h2 className="section-title" style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>
                Admin Authority
              </h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Current mode: <strong>{user.role === 'admin' ? 'Admin' : 'User'}</strong>
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {user.role === 'admin' && (
                <>
                  <Link to="/admin/flagged" className="btn btn-secondary btn-sm">
                    Flagged
                  </Link>
                  <Link to="/admin/closed" className="btn btn-secondary btn-sm">
                    Closed Cases
                  </Link>
                </>
              )}
              <button
                type="button"
                className={`btn btn-sm ${user.role === 'admin' ? 'btn-secondary' : 'btn-primary'}`}
                onClick={handleToggleAdmin}
                disabled={togglingRole}
              >
                {togglingRole
                  ? 'Updating...'
                  : user.role === 'admin'
                    ? 'Switch to User Mode'
                    : 'Switch to Admin Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
