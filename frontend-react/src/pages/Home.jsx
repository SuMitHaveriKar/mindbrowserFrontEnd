import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { format } from 'date-fns';
import { User, Calendar, BookOpen, Search, Filter, SlidersHorizontal, ArrowUpDown, Sparkles } from 'lucide-react';

// AI Summary component for the Home page cards
const AiSummary = ({ content, articleId }) => {
    const [summary, setSummary] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            const cachedSummary = sessionStorage.getItem(`summary_${articleId}`);
            if (cachedSummary) {
                setSummary(cachedSummary);
                setLoading(false);
                return;
            }

            const textContent = content ? content.replace(/<[^>]+>/g, '') : '';

            try {
                // Shorten the content sent for summarization to save tokens if it's very long
                if (!textContent) {
                    setSummary('No content available.');
                    setLoading(false);
                    return;
                }

                const response = await api.post('/ai/summarize', { content: textContent.substring(0, 500) });
                setSummary(response.data.summary);
                sessionStorage.setItem(`summary_${articleId}`, response.data.summary);
            } catch (error) {
                console.error('Summary error', error);
                setSummary(textContent ? (textContent.substring(0, 150) + '...') : '');
            } finally {
                setLoading(false);
            }
        };

        fetchSummary();
    }, [content, articleId]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.5rem', flex: 1 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.2rem', fontWeight: 'bold' }}>
                <Sparkles size={12} /> AI Summary
            </span>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: '1.6', fontStyle: loading ? 'italic' : 'normal', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Generating summary...' : summary}
            </p>
        </div>
    );
};

const Home = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [sortBy, setSortBy] = useState('newest');
    const [showFilters, setShowFilters] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                const response = await api.get('/articles');
                setArticles(response.data.content || []);
            } catch (error) {
                console.error('Error fetching articles:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchArticles();
    }, []);

    // Extract unique categories
    const categories = ['All', ...new Set(articles.map(a => a.category).filter(Boolean))];

    // Filter and Sort Logic
    const filteredArticles = articles
        .filter(article => {
            const matchesSearch = article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (article.content?.replace(/<[^>]+>/g, '') || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (article.tags && article.tags.some(tag => tag.name?.toLowerCase().includes(searchTerm.toLowerCase())));
            const matchesCategory = categoryFilter === 'All' || article.category === categoryFilter;
            return matchesSearch && matchesCategory;
        })
        .sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'views') return (b.viewCount || 0) - (a.viewCount || 0);
            return 0;
        });

    if (loading) {
        return <div className="text-center mt-4">Loading articles...</div>;
    }

    return (
        <div className="animate-fade-in">
            <div style={{ textAlign: 'center', marginBottom: '3rem', marginTop: '2rem' }}>
                <h1 style={{
                    fontSize: '3.5rem',
                    marginBottom: '1.5rem',
                    fontWeight: '800',
                    background: 'linear-gradient(to right, #0ea5e9, #10b981)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                    filter: 'drop-shadow(0px 4px 8px rgba(0, 0, 0, 0.15))', // Fix for text mixing with background
                    letterSpacing: '-1px'
                }}>
                    Discover Next-Gen Articles
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '650px', margin: '0 auto', lineHeight: '1.6' }}>
                    Explore deep insights and cutting-edge tutorials generated and curated completely via AI and community.
                </p>
            </div>

            {/* Search and Filter Controls */}
            <div style={{ marginBottom: '3rem', display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '800px', margin: '0 auto 3rem' }}>
                <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            className="form-input"
                            style={{ paddingLeft: '3rem', borderRadius: '2rem', boxShadow: 'var(--shadow-md)' }}
                            placeholder="Search articles by title or content..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        className="btn btn-secondary"
                        style={{ borderRadius: '2rem', padding: '0 1.5rem' }}
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <SlidersHorizontal size={18} />
                        <span style={{ display: 'none' }} className="sm-inline">Filters</span>
                    </button>
                </div>

                {/* Toggled Filters Section */}
                <div style={{
                    display: showFilters ? 'flex' : 'none',
                    gap: '1rem',
                    padding: '1.5rem',
                    backgroundColor: 'var(--card-bg)',
                    borderRadius: '1rem',
                    boxShadow: 'var(--shadow-sm)',
                    border: '1px solid var(--border-color)',
                    animation: 'fadeIn 0.3s ease',
                    flexWrap: 'wrap'
                }}>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Filter size={16} /> Category</label>
                        <select
                            className="form-input"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            style={{ cursor: 'pointer' }}
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ flex: '1', minWidth: '200px' }}>
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ArrowUpDown size={16} /> Sort By</label>
                        <select
                            className="form-input"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            style={{ cursor: 'pointer' }}
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="views">Most Viewed</option>
                        </select>
                    </div>
                </div>
            </div>

            {filteredArticles.length === 0 ? (
                <div className="text-center card" style={{ padding: '3rem' }}>
                    <BookOpen size={48} style={{ margin: '0 auto', color: 'var(--text-muted)' }} />
                    <h3 style={{ marginTop: '1rem' }}>No articles found</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Be the first to create one!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                    {filteredArticles.map((article) => (
                        <div
                            key={article.id}
                            className="card article-card"
                            style={{ display: 'flex', flexDirection: 'column', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
                            onClick={() => navigate(`/articles/${article.id}`)}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'translateY(-10px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
                                <span style={{ backgroundColor: 'rgba(14, 165, 233, 0.1)', color: 'var(--primary)', padding: '0.4rem 0.8rem', borderRadius: '2rem', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    {article.category || 'Uncategorized'}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8rem', color: 'var(--text-muted)', backgroundColor: 'var(--input-bg)', padding: '0.3rem 0.6rem', borderRadius: '1rem' }}>
                                    <BookOpen size={14} /> {article.viewCount || 0}
                                </span>
                            </div>

                            <h2 style={{ fontSize: '1.3rem', marginBottom: '0.8rem', flex: 1, lineHeight: '1.4' }}>
                                <Link to={`/articles/${article.id}`} style={{ color: 'var(--text-main)', textDecoration: 'none' }} className="article-title">
                                    {article.title}
                                </Link>
                            </h2>

                            <AiSummary content={article.content} articleId={article.id} />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.2rem', marginTop: 'auto' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: '500' }}>
                                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                        {(article.authorName || 'U')[0].toUpperCase()}
                                    </div>
                                    <span>{article.authorName || 'Unknown'}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    <Calendar size={14} />
                                    <span>{article.createdAt ? format(new Date(article.createdAt), 'MMM d, yyyy') : 'Recently'}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
