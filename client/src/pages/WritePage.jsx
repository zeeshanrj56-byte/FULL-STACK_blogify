import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown, Feather, ImagePlus, X } from 'lucide-react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import EditorialImage from '../components/EditorialImage.jsx';
import { api, mediaUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { categories } from '../data/categories.js';

export default function WritePage() {
  const { user } = useAuth(); const [searchParams] = useSearchParams(); const navigate = useNavigate();
  const editId = searchParams.get('edit'); const [form, setForm] = useState({ title: '', excerpt: '', content: '', category: 'Culture', coverImage: '' }); const [status, setStatus] = useState('ready'); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false);
  useEffect(() => { if (editId) { setStatus('loading'); api(`/posts/by-id/${editId}`).then(({ post }) => { if (String(post.author?._id) !== String(user?.id)) throw new Error('Only the author can edit this story.'); setForm({ title: post.title, excerpt: post.excerpt, content: post.content, category: post.category, coverImage: post.coverImage || '' }); setStatus('ready'); }).catch((err) => { setError(err.message); setStatus('error'); }); } }, [editId, user]);
  if (!user) return <Navigate to="/" replace />;
  if (status === 'loading') return <><Header /><main className="container article-loading"><div className="skeleton-line wide" /></main></>;
  async function uploadImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) { setError('Choose a JPEG, PNG, WebP, or GIF image.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Images must be smaller than 5 MB.'); return; }
    setUploading(true); setError('');
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error('Could not read this image file.'));
        reader.readAsDataURL(file);
      });
      const result = await api('/posts/upload', { method: 'POST', body: JSON.stringify({ mimeType: file.type, data: dataUrl }) });
      setForm((current) => ({ ...current, coverImage: result.url }));
    } catch (err) { setError(err.message); }
    finally { setUploading(false); }
  }
  async function submit(event) { event.preventDefault(); setBusy(true); setError(''); try { const result = await api(editId ? `/posts/${editId}` : '/posts', { method: editId ? 'PATCH' : 'POST', body: JSON.stringify(form) }); navigate(`/story/${result.post.slug}`); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  return <><Header /><main className="write-page container"><Link className="back-link" to="/discover"> <ArrowLeft size={15} /> Back to stories</Link><div className="write-heading"><div className="eyebrow"><span className="eyebrow-line" /> YOUR DESK</div><h1>{editId ? 'Shape the story.' : 'Put it into words.'}</h1><p>A good story doesn’t need to be loud. Just honest.</p></div>{error && <div className="inline-error">{error}</div>}<form className="write-form" onSubmit={submit}><label>Story title<input required minLength="5" maxLength="120" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="A title that feels like opening a door" /></label><label>A short introduction<textarea required minLength="20" maxLength="240" rows="2" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Give readers a little taste of what they'll find…" /><small>{form.excerpt.length}/240</small></label><div className="write-row"><label>Filed under<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.slice(1).map((category) => <option key={category}>{category}</option>)}</select><ChevronDown className="select-icon" size={15} /></label><div className="cover-upload"><span className="field-label">Cover image <span className="optional">(optional)</span></span><label className="file-select button button-outline"><ImagePlus size={15} /> Choose a local image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadImage} /></label><span className="upload-hint">JPEG, PNG, WebP, or GIF · up to 5 MB</span>{uploading && <span className="upload-hint">Uploading image…</span>}<label className="cover-url-label">Or paste an image URL<input type="url" value={form.coverImage.startsWith('/uploads/') ? '' : form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="https://…" /></label>{form.coverImage && <div className="cover-preview"><EditorialImage className="cover-preview-image" src={mediaUrl(form.coverImage)} alt="Cover preview" /><button className="remove-cover" type="button" onClick={() => setForm({ ...form, coverImage: '' })}><X size={14} /> Remove</button></div>}</div></div><label>Your story<textarea className="story-editor" required minLength="50" maxLength="30000" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder={'Begin anywhere.\n\nA blank page is just a quiet invitation.'} /><small>{form.content.trim() ? form.content.trim().split(/\s+/).length : 0} words · {form.content.length}/30,000 characters</small></label><div className="write-footer"><span><Feather size={16} /> Take your time. This is your space.</span><button className="button button-dark" disabled={busy || uploading}>{uploading ? 'Uploading image…' : busy ? 'Saving…' : editId ? 'Save changes' : 'Publish story'} <ArrowUpRight size={16} /></button></div></form></main><SiteFooter /></>;
}
