import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Sparkles, Save, X, ChevronDown, Check, PenTool } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const CreateArticle = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        category: '',
        tags: ''
    });

    const [isGenerating, setIsGenerating] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showAiMenu, setShowAiMenu] = useState(false);

    useEffect(() => {
        if (isEditMode) {
            const fetchArticle = async () => {
                try {
                    const response = await api.get(`/articles/${id}`);
                    const article = response.data;

                    // Check if authorized
                    if (article.authorId !== user.id && user.role !== 'ADMIN') {
                        toast.error('Not authorized to edit this article');
                        navigate('/');
                        return;
                    }

                    setFormData({
                        title: article.title,
                        content: article.content,
                        category: article.category,
                        tags: article.tags.map(t => t.name).join(', ')
                    });
                } catch (error) {
                    toast.error('Failed to load article details');
                    console.error(error);
                }
            };
            fetchArticle();
        }
    }, [id, isEditMode, user.id, user.role, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleContentChange = (content) => {
        setFormData({ ...formData, content });
    };

    // ReactQuill modules configuration
    const modules = {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike', 'blockquote'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
            ['link', 'image', 'code-block'],
            ['clean']
        ],
    };

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike', 'blockquote',
        'list', 'bullet', 'indent',
        'link', 'image', 'code-block'
    ];

    const handleAiImprove = async (option) => {
        setShowAiMenu(false);
        setIsGenerating(true);
        try {
            let prompt = '';

            // Clean html content for ai text processing if necessary
            const textContent = formData.content.replace(/<[^>]+>/g, '');

            if (option === 'generate') {
                if (!formData.title) {
                    toast.error('Please enter a title to generate content');
                    setIsGenerating(false);
                    return;
                }
                prompt = `Write a detailed educational article about: ${formData.title}. Format it in HTML tags. Include an introduction, main points, and a conclusion.`;
            } else if (option === 'rewrite') {
                if (!textContent) return toast.error('No content to rewrite.');
                prompt = `Rewrite the following content more clearly and format using HTML:\n\n${textContent}`;
            } else if (option === 'grammar') {
                if (!textContent) return toast.error('No content to check.');
                prompt = `Fix all grammar and spelling errors in the following content and format using HTML:\n\n${textContent}`;
            } else if (option === 'concise') {
                if (!textContent) return toast.error('No content to shorten.');
                prompt = `Make the following content more concise and format using HTML:\n\n${textContent}`;
            } else if (option === 'title') {
                if (!textContent) return toast.error('Add some content first.');
                prompt = `Suggest a catchy and relevant short title for the following article:\n\n${textContent}`;
            }

            const response = await api.post('/ai/generate', { prompt });

            if (option === 'title') {
                setFormData(prev => ({ ...prev, title: response.data.content.replace(/["']/g, '') }));
                toast.success('Title suggested!');
            } else {
                setFormData(prev => ({ ...prev, content: response.data.content }));
                toast.success(`Content ${option === 'generate' ? 'generated' : 'improved'} successfully!`);
            }
        } catch (error) {
            toast.error('AI feature failed. Try again.');
            console.error(error);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const tagsArray = formData.tags
                ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
                : [];

            const payload = {
                title: formData.title,
                content: formData.content,
                category: formData.category,
                tags: tagsArray
            };

            if (isEditMode) {
                await api.put(`/articles/${id}`, payload);
                toast.success('Article updated successfully!');
            } else {
                await api.post('/articles', payload);
                toast.success('Article created successfully!');
            }
            navigate('/');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to save article');
            console.error(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="card">
                <h2 style={{ fontSize: '1.5rem', marginBottom: '2rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {isEditMode ? 'Edit Article' : 'Create New Article'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="title">Title <span style={{ color: 'var(--danger)' }}>*</span></label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="form-input"
                            required
                            placeholder="e.g., Introduction to Machine Learning"
                        />
                    </div>

                    <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label className="form-label" htmlFor="content" style={{ marginBottom: 0 }}>Content <span style={{ color: 'var(--danger)' }}>*</span></label>

                            <div style={{ position: 'relative' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowAiMenu(!showAiMenu)}
                                    disabled={isGenerating}
                                    className="btn"
                                    style={{
                                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                        color: 'var(--success)',
                                        border: '1px solid rgba(16, 185, 129, 0.2)',
                                        padding: '0.4rem 0.8rem',
                                        fontSize: '0.85rem'
                                    }}>
                                    <Sparkles size={16} />
                                    {isGenerating ? 'Processing...' : 'Improve with AI'}
                                    <ChevronDown size={14} />
                                </button>

                                {showAiMenu && (
                                    <div style={{
                                        position: 'absolute', top: '100%', right: 0, marginTop: '0.5rem',
                                        backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)',
                                        borderRadius: '0.5rem', boxShadow: 'var(--shadow-lg)', zIndex: 10, minWidth: '160px', overflow: 'hidden'
                                    }}>
                                        <button type="button" onClick={() => handleAiImprove('generate')} style={{ width: '100%', padding: '0.75rem 1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <Sparkles size={14} /> Auto-Generate
                                        </button>
                                        <button type="button" onClick={() => handleAiImprove('rewrite')} style={{ width: '100%', padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <PenTool size={14} /> Rewrite Clearly
                                        </button>
                                        <button type="button" onClick={() => handleAiImprove('grammar')} style={{ width: '100%', padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <Check size={14} /> Check Grammar
                                        </button>
                                        <button type="button" onClick={() => handleAiImprove('concise')} style={{ width: '100%', padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <PenTool size={14} /> Make Concise
                                        </button>
                                        <button type="button" onClick={() => handleAiImprove('title')} style={{ width: '100%', padding: '0.75rem 1rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--input-bg)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <Sparkles size={14} /> Suggest Title
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div style={{ backgroundColor: 'var(--input-bg)', borderRadius: '0.5rem', border: '1px solid var(--border-color)', minHeight: '300px' }}>
                            <ReactQuill
                                theme="snow"
                                value={formData.content}
                                onChange={handleContentChange}
                                modules={modules}
                                formats={formats}
                                style={{ height: '300px', border: 'none' }}
                                placeholder="Write your article content here..."
                            />
                        </div>
                        <style>{`
                            .quill { display: flex; flex-direction: column; }
                            .ql-toolbar { border: none !important; border-bottom: 1px solid var(--border-color) !important; font-family: inherit; }
                            .ql-container { border: none !important; flex: 1; overflow-y: auto; font-family: inherit; font-size: 1.05rem; }
                            .ql-editor { color: var(--text-main); padding: 1rem; }
                            .ql-stroke { stroke: var(--text-main) !important; }
                            .ql-fill { fill: var(--text-main) !important; }
                            .ql-picker-label { color: var(--text-main) !important; }
                            .ql-snow .ql-picker-options { background-color: var(--card-bg) !important; color: var(--text-main); border: 1px solid var(--border-color) !important; }
                        `}</style>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="form-group" style={{ flex: '1 1 300px' }}>
                            <label className="form-label" htmlFor="category">Category <span style={{ color: 'var(--danger)' }}>*</span></label>
                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="form-input"
                                required
                            >
                                <option value="" disabled>Select a category</option>
                                <option value="Technology">Technology</option>
                                <option value="Science">Science</option>
                                <option value="Programming">Programming</option>
                                <option value="Mathematics">Mathematics</option>
                                <option value="Design">Design</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ flex: '1 1 300px' }}>
                            <label className="form-label" htmlFor="tags">Tags (comma separated)</label>
                            <input
                                type="text"
                                id="tags"
                                name="tags"
                                value={formData.tags}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="e.g., python, ai, coding"
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                        <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
                            <X size={18} /> Cancel
                        </button>
                        <button type="submit" disabled={submitting} className="btn btn-primary" style={{ minWidth: '120px' }}>
                            <Save size={18} /> {submitting ? 'Saving...' : 'Save Article'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateArticle;
