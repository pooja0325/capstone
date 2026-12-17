import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">💊 MediMinder</Link>
      <nav className="nav-links">
        {token && (
          <>
            <NavLink to="/" end>Today</NavLink>
            <NavLink to="/medicines">All</NavLink>
            <NavLink to="/medicines/new">+ Add</NavLink>
          </>
        )}
      </nav>
      <div className="nav-right">
        <button className="icon-btn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        {token ? (
          <>
            <span className="hello">Hi, {user?.name?.split(' ')[0]}</span>
            <button className="btn small ghost" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link className="btn small ghost" to="/login">Login</Link>
            <Link className="btn small" to="/register">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
