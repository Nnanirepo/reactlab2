import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>LOST PAWS — Lost &amp; Found Pet Platform</span>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/find">Find a Pet</Link>
          <Link to="/nearby">Nearby Pets</Link>
          <Link to="/report/lost">Report a Pet</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
      </div>
    </footer>
  );
}
