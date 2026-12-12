import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile, toggleAdminMode, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.preferredLocation?.city || '');
  const [stateName, setStateName] = useState(user?.preferredLocation?.state || '');
  const [saving, setSaving] = useState(false);
  const [togglingRole, setTogglingRole] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setError('');
    setMessage('');

    if (!name.trim() || name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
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

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (changingPassword) return;
    setPwError('');
    setPwMessage('');

    if (!currentPassword || !newPassword) {
      setPwError('Please enter your current and new password.');
      return;
    }
    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      await apiFetch('/auth/change-password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPwMessage('Password updated successfully.');
    } catch (err) {
      setPwError(err.message || 'Failed to update password.');
    } finally {
      setChangingPassword(false);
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
            <input
              id="profileEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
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

      <form className="card" onSubmit={handleChangePassword} style={{ marginTop: '1.25rem' }}>
        <h2 className="section-title" style={{ fontSize: '1.05rem', marginBottom: '0.85rem' }}>
          Change Password
        </h2>
        {pwMessage && (
          <div className="alert alert-success" role="status">
            {pwMessage}
          </div>
        )}
        {pwError && (
          <div className="alert alert-error" role="alert">
            {pwError}
          </div>
        )}
        <div className="form-grid">
          <div className="field form-full">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="confirmNewPassword">Confirm New Password</label>
            <input
              id="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
          </div>
        </div>
        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-secondary" disabled={changingPassword}>
            {changingPassword ? 'Updating...' : 'Update Password'}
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
                  <Link to="/contact" className="btn btn-secondary btn-sm">
                    Contact Inbox
                  </Link>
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
