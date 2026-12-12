import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, PawPrint, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`navbar ${menuOpen ? 'open' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            <PawPrint size={18} />
          </span>
          <span>LOST PAWS</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/find" className="nav-link" onClick={closeMenu}>
            Find a Pet
          </NavLink>
          <NavLink to="/nearby" className="nav-link" onClick={closeMenu}>
            Nearby Pets
          </NavLink>
          <NavLink to="/report/lost" className="nav-link" onClick={closeMenu}>
            Report a Pet
          </NavLink>
          <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
            Contact
          </NavLink>
          {user && (
            <NavLink to="/my-reports" className="nav-link" onClick={closeMenu}>
              My Reports
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/flagged" className="nav-link" onClick={closeMenu}>
                Flagged
              </NavLink>
              <NavLink to="/admin/closed" className="nav-link" onClick={closeMenu}>
                Closed Cases
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <NavLink to="/profile" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                {user.name.split(' ')[0]}
              </NavLink>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
