import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext, ThemeContext } from '../context/AuthContext';
import { BookOpen, LogOut, PlusCircle, User, Moon, Sun, Search, Settings, HelpCircle, Phone, FileText } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav style={{
            backgroundColor: 'var(--header-bg)',
            borderBottom: '1px solid var(--border-color)',
            padding: '1rem 2rem',
            transition: 'background-color 0.3s, border-color 0.3s',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flex: 1 }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)', transition: 'transform 0.2s', minWidth: 'max-content' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
                        <BookOpen size={24} />
                        <span className="hidden sm-inline">EduContent</span>
                    </Link>

                    {/* Integrated Search Bar inside Navbar */}
                    <div className="hidden md:flex" style={{ position: 'relative', maxWidth: '300px', flex: 1 }}>
                        <Search size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            className="form-input"
                            style={{ padding: '0.4rem 1rem 0.4rem 2.5rem', borderRadius: '2rem', fontSize: '0.9rem', width: '100%', border: '1px solid var(--border-color)', backgroundColor: 'var(--input-bg)' }}
                            placeholder="Search articles..."
                        />
                    </div>

                    <div className="hidden lg:flex" style={{ display: 'flex', gap: '1.2rem', fontSize: '0.9rem', fontWeight: '500', marginLeft: 'auto' }}>
                        <Link to="#" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-main)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
                            <Phone size={16} /> Contact Us
                        </Link>
                        <Link to="#" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-main)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
                            <HelpCircle size={16} /> Help
                        </Link>
                        <Link to="#" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-main)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
                            <Settings size={16} /> Settings
                        </Link>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button onClick={toggleTheme} className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: '36px', height: '36px' }} aria-label="Toggle Theme">
                        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    </button>

                    {user ? (
                        <>
                            <Link to="/my-articles" className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                                <FileText size={18} />
                                <span className="hidden sm-inline">My Articles</span>
                            </Link>
                            <Link to="/create-article" className="btn btn-create" style={{ padding: '0.5rem 1rem' }}>
                                <PlusCircle size={18} />
                                <span className="hidden sm-inline">Create Article</span>
                            </Link>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontWeight: '600', marginLeft: '0.5rem', backgroundColor: 'var(--input-bg)', padding: '0.3rem 0.8rem', borderRadius: '2rem', border: '1px solid var(--border-color)' }}>
                                <User size={16} />
                                <span className="hidden md-inline">{user.name}</span>
                            </div>
                            <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: '36px', height: '36px' }} title="Logout">
                                <LogOut size={16} />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1.2rem' }}>Login</Link>
                            <Link to="/register" className="btn btn-primary" style={{ padding: '0.5rem 1.2rem' }}>Register</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
