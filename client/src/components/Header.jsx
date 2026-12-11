import { BookOpen, PenLine, Search, Menu, X, LogOut, UserRound, Moon, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Header({ query = '', onSearch }) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  return <header className="site-header"><div className="header-inner">
    <Link to={user ? '/home' : '/'} className="brand"><span className="brand-mark"><BookOpen size={18} strokeWidth={1.8} /></span><span>Blogify</span></Link>
    <button className="mobile-toggle icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
    <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`}>
      {user ? <>
        <Link to="/home" onClick={() => setMenuOpen(false)}>Home</Link>
        <Link to="/discover" onClick={() => setMenuOpen(false)}>Discover</Link>
        <a href="/home#about" onClick={() => setMenuOpen(false)}>Our story</a>
        {onSearch && <form className="nav-search" role="search" onSubmit={(event) => { event.preventDefault(); onSearch(query.trim()); }}><input aria-label="Search stories" placeholder="Search stories..." value={query} onChange={(event) => onSearch(event.target.value)} /><button type="submit" className="nav-search-submit" aria-label="Search"><Search size={16} /></button></form>}
        <Link to="/write" className="button button-small button-dark" onClick={() => setMenuOpen(false)}><PenLine size={15} /> Write</Link>
        <span className="nav-user"><UserRound size={15} /> {user.name.split(' ')[0]}</span>
        <button className="icon-button signout" title="Sign out" onClick={() => { signOut(); navigate('/'); }}><LogOut size={17} /></button>
      </> : <Link to="/" className="button button-small button-outline" onClick={() => setMenuOpen(false)}>Sign in</Link>}
      <button type="button" className="theme-toggle icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-pressed={theme === 'dark'} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        <span className="theme-toggle-label">{theme === 'dark' ? 'Light' : 'Dark'} mode</span>
      </button>
    </nav>
  </div></header>;
}
