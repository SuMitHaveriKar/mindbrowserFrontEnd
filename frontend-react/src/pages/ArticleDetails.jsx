import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Edit2, Trash2, ArrowLeft, User, Calendar, Tag, BookOpen, Bot, Sparkles } from 'lucide-react';

const ArticleDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDeleting, setIsDeleting] = useState(false);

    // AI Summary state
    const [summary, setSummary] = useState('');
    const [isSummarizing, setIsSummarizing] = useState(false);

    useEffect(() => {
        const fetchArticle = async () => {
            try {
                const response = await api.get(`/articles/${id}`);
                setArticle(response.data);
            } catch (error) {
                toast.error('Failed to load article');
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchArticle();
    }, [id, navigate]);

    const handleDelete = async () => {
        if (!id) {
            toast.error('Invalid article ID');
            return;
        }

        if (window.confirm('Are you sure you want to delete this article?')) {
            setIsDeleting(true);
            try {
                console.log('Deleting article with ID:', id);
                await api.delete(`/articles/${id}`);
                toast.success('Article deleted successfully');
                navigate('/');
            } catch (error) {
                toast.error(error.response?.data?.error || 'Failed to delete article');
                console.error('Delete error:', error);
            } finally {
                setIsDeleting(false);
            }
        }
    };

    const handleSummarize = async () => {
        if (!article?.content) return;

        setIsSummarizing(true);
        try {
            const response = await api.post('/ai/summarize', { content: article.content });
            setSummary(response.data.summary);
            toast.success('Generated summary!');
        } catch (error) {
            toast.error('Failed to generate summary');
            console.error(error);
        } finally {
            setIsSummarizing(false);
        }
    };

    if (loading) {
        return <div className="text-center mt-4 text-muted">Loading article details...</div>;
    }

    if (!article) {
        return <div className="text-center mt-4">Article not found</div>;
    }

    const canEdit = user && (user.id === article.authorId || user.role === 'ADMIN');

    return (
        <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <button
                onClick={() => navigate(-1)}
                className="btn btn-secondary"
                style={{ marginBottom: '2rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
                <ArrowLeft size={16} /> Back to Articles
            </button>

            <article className="card" style={{ padding: '3rem' }}>
                <header style={{ marginBottom: '2.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: '600' }}>
                                {article.category}
                            </span>
                        </div>

                        {canEdit && (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <Link to={`/edit-article/${article.id}`} className="btn btn-secondary" style={{ padding: '0.5rem' }}>
                                    <Edit2 size={16} /> Edit
                                </Link>
                                <button onClick={handleDelete} disabled={isDeleting} className="btn btn-danger" style={{ padding: '0.5rem' }}>
                                    <Trash2 size={16} /> Delete
                                </button>
                            </div>
                        )}
                    </div>

                    <h1 style={{ fontSize: '3rem', marginTop: '1.5rem', marginBottom: '1rem', lineHeight: '1.2' }}>
                        {article.title}
                    </h1>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <User size={16} /> {article.authorName}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Calendar size={16} /> {article.createdAt ? format(new Date(article.createdAt), 'MMM d, yyyy') : 'Recently'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <BookOpen size={16} /> {article.viewCount} views
                        </span>
                    </div>

                    {article.tags && article.tags.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.5rem' }}>
                            <Tag size={16} style={{ color: 'var(--text-muted)', marginRight: '0.25rem' }} />
                            {article.tags.map(tag => (
                                <span key={tag.id} style={{ fontSize: '0.75rem', backgroundColor: 'var(--background)', color: 'var(--text-muted)', padding: '0.25rem 0.75rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                    {tag.name}
                                </span>
                            ))}
                        </div>
                    )}
                </header>

                <div
                    className="article-body"
                    style={{
                        fontSize: '1.125rem',
                        lineHeight: '1.8',
                        color: 'var(--text-main)',
                    }}
                    dangerouslySetInnerHTML={{ __html: article.content }}
                />

                {/* AI Summary Section */}
                <div style={{ marginTop: '4rem', borderTop: '1px solid var(--border-color)', paddingTop: '2.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                            <Bot size={20} /> AI Summary
                        </h3>
                        {!summary && (
                            <button
                                onClick={handleSummarize}
                                disabled={isSummarizing}
                                className="btn"
                                style={{
                                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                    color: 'var(--success)',
                                    border: '1px solid rgba(16, 185, 129, 0.2)'
                                }}
                            >
                                <Sparkles size={16} /> {isSummarizing ? 'Summarizing...' : 'Generate Summary'}
                            </button>
                        )}
                    </div>

                    {summary ? (
                        <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.5rem', borderRadius: '0.5rem', color: 'var(--text-muted)' }}>
                            <p style={{ fontStyle: 'italic' }}>{summary}</p>
                        </div>
                    ) : (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Click the button to generate an AI summary for this article.</p>
                    )}
                </div>
            </article>
        </div>
    );
};

export default ArticleDetails;
