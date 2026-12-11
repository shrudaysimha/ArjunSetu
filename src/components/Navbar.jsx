import { Link } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  return (
    <nav style={{
      backgroundColor: '#0f172a',
      color: '#ffffff',
      padding: '0.85rem 1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1rem'
    }}>
      <Link to="/" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.2rem' }}>
        Arjun Setu
      </Link>

      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Explore Gaps</Link>
        <Link to="/submit" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Submit Project</Link>
        <Link to="/judge" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Judge Dashboard</Link>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{
              fontSize: '0.8rem',
              backgroundColor: '#1e293b',
              padding: '0.25rem 0.6rem',
              borderRadius: '999px',
              color: '#38bdf8'
            }}>
              {user.email} ({user.role})
            </span>
            <button
              onClick={onLogout}
              style={{
                padding: '0.35rem 0.75rem',
                backgroundColor: '#ef4444',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            style={{
              padding: '0.4rem 0.9rem',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              textDecoration: 'none',
              borderRadius: '4px',
              fontWeight: 'bold'
            }}
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}