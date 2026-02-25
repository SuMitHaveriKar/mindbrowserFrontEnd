import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import { BookOpen, Calendar, Edit2, Trash2, Tag, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const MyArticles = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMyArticles = async () => {
            try {
                // Since there is no dedicated /articles/my API implicitly defined in the standard springboot typical setup unless specified, 
                // we will fetch all and filter by authorId, or you can use /users/{id}/articles. Let's assume fetching all and filtering, or assuming the endpoint exists.
                // It's safer to fetch all and filter if no endpoint exists. 
                const response = await api.get('/articles');
                const allArticles = response.data.content || [];
                const myArticles = allArticles.filter(a => a.authorId === user.id);
                setArticles(myArticles);
            } catch (error) {
                console.error('Error fetching my articles:', error);
                toast.error('Failed to load your articles');
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchMyArticles();
        } else {
            setLoading(false);
        }
    }, [user]);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (!id) {
            toast.error('Invalid article ID');
            return;
        }

        if (window.confirm('Are you sure you want to delete this article?')) {
            try {
                console.log('Deleting article with ID:', id);
                await api.delete(`/articles/${id}`);
                setArticles(articles.filter(a => a.id !== id));
                toast.success('Article deleted successfully');
            } catch (error) {
                toast.error(error.response?.data?.error || 'Failed to delete article');
                console.error('Delete error:', error);
            }
        }
    };

    if (loading) {
        return <div className="text-center mt-4">Loading your articles...</div>;
    }

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>My Articles</h1>
                <Link to="/create-article" className="btn btn-create">Create New Article</Link>
            </div>

            {articles.length === 0 ? (
                <div className="text-center card" style={{ padding: '4rem 2rem' }}>
                    <FileText size={48} style={{ margin: '0 auto', color: 'var(--text-muted)' }} />
                    <h3 style={{ marginTop: '1rem', fontSize: '1.5rem' }}>You haven't published any articles yet</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Share your knowledge with the world!</p>
                    <Link to="/create-article" className="btn btn-primary" style={{ display: 'inline-flex' }}>Start Writing</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1.5rem' }}>
                    {articles.map((article) => (
                        <div
                            key={article.id}
                            className="card article-card"
                            style={{ display: 'flex', padding: '1.5rem', cursor: 'pointer', flexDirection: 'column', gap: '1rem', transition: 'all 0.2s ease', position: 'relative' }}
                            onClick={() => navigate(`/articles/${article.id}`)}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <span style={{ backgroundColor: 'rgba(14, 165, 233, 0.1)', color: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                            {article.category || 'Uncategorized'}
                                        </span>
                                    </div>
                                    <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{article.title}</h2>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {article.content.replace(/<[^>]+>/g, '')}
                                    </p>
                                </div>

                                {/* Edit and Delete Actions */}
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <button
                                        className="btn btn-secondary"
                                        style={{ padding: '0.4rem' }}
                                        title="Edit"
                                        onClick={(e) => { e.stopPropagation(); navigate(`/edit-article/${article.id}`); }}
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        style={{ padding: '0.4rem' }}
                                        title="Delete"
                                        onClick={(e) => handleDelete(e, article.id)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    <Calendar size={14} />
                                    <span>{article.createdAt ? format(new Date(article.createdAt), 'MMM d, yyyy') : 'Recently'}</span>
                                    <span style={{ margin: '0 0.5rem' }}>•</span>
                                    <BookOpen size={14} />
                                    <span>{article.viewCount || 0} views</span>
                                </div>
                                {article.tags && article.tags.length > 0 && (
                                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                                        {article.tags.slice(0, 3).map(tag => (
                                            <span key={tag.id || tag} style={{ fontSize: '0.75rem', backgroundColor: 'var(--background)', color: 'var(--text-muted)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                <Tag size={10} /> {tag.name || tag}
                                            </span>
                                        ))}
                                        {article.tags.length > 3 && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>+{article.tags.length - 3}</span>}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyArticles;
