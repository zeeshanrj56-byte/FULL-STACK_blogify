import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Feather, MessageCircle, Send, Share2, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import EditorialImage from '../components/EditorialImage.jsx';
import { formatDate } from '../components/PostCard.jsx';
import { api, mediaUrl } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const paragraphs = (text = '') => text.split(/\n\s*\n/).filter(Boolean);

export default function StoryPage() {
  const { slug } = useParams(); const navigate = useNavigate(); const { user } = useAuth();
  const [post, setPost] = useState(null); const [status, setStatus] = useState('loading'); const [error, setError] = useState(''); const [shareMessage, setShareMessage] = useState(''); const [comment, setComment] = useState(''); const [submitting, setSubmitting] = useState(false); const [deletingComment, setDeletingComment] = useState(null);
  useEffect(() => { api(`/posts/${slug}`).then(({ post: data }) => { setPost(data); setStatus('ready'); }).catch((err) => { setError(err.message); setStatus('error'); }); }, [slug]);
  async function addComment(event) { event.preventDefault(); setSubmitting(true); setError(''); try { const { comment: newComment } = await api(`/posts/${post._id}/comments`, { method: 'POST', body: JSON.stringify({ body: comment }) }); setPost({ ...post, comments: [...post.comments, newComment] }); setComment(''); } catch (err) { setError(err.message); } finally { setSubmitting(false); } }
  async function deleteComment(commentId) { if (!window.confirm('Delete this thought?')) return; setDeletingComment(commentId); setError(''); try { await api(`/posts/${post._id}/comments/${commentId}`, { method: 'DELETE' }); setPost((current) => ({ ...current, comments: current.comments.filter((item) => item._id !== commentId) })); } catch (err) { setError(err.message); } finally { setDeletingComment(null); } }
  async function deletePost() { if (!window.confirm('Delete this story permanently?')) return; try { await api(`/posts/${post._id}`, { method: 'DELETE' }); navigate('/discover'); } catch (err) { setError(err.message); } }
  async function shareStory() {
    const shareData = { title: post.title, text: post.excerpt, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(shareData.url); setShareMessage('Story link copied to your clipboard.'); }
      else setShareMessage('Copy this story URL from your browser address bar.');
    } catch (shareError) {
      if (shareError.name !== 'AbortError') setShareMessage('Sharing is unavailable in this browser. You can copy the URL from the address bar.');
    }
  }
  if (status === 'loading') return <><Header /><main className="container article-loading"><div className="skeleton-line" /><div className="skeleton-line wide" /><div className="skeleton-cover" /></main></>;
  if (status === 'error') return <><Header /><main className="container missing-story"><span className="eyebrow">STORY NOT FOUND</span><h1>That page turned<br /><em>before we got here.</em></h1><p>{error}</p><Link to="/discover" className="button button-dark"><ArrowLeft size={15} /> Back to all stories</Link></main><SiteFooter /></>;
  const isAuthor = user && String(user.id) === String(post.author?._id);
  return <><Header /><main className="article-page"><div className="article-top container"><Link to="/discover" className="back-link"><ArrowLeft size={15} /> All stories</Link><span className="article-issue">BLOGIFY STORY</span></div>
    <header className="article-header container"><div className="article-category">{post.category}</div><h1>{post.title}</h1><p className="article-deck">{post.excerpt}</p><div className="article-byline"><div className="author-avatar">{post.author?.name?.slice(0, 1) || 'B'}</div><div><strong>{post.author?.name || 'Blogify'}</strong><span>{formatDate(post.createdAt)} <i /> {post.readingTime} min read</span></div><div className="article-actions">{isAuthor && <><Link className="button button-outline" to={`/write?edit=${post._id}`}>Edit story</Link><button type="button" className="button button-outline danger-button" onClick={deletePost}>Delete</button></>}<button type="button" className="round-action" title="Share story" aria-label="Share story" onClick={shareStory}><Share2 size={17} /></button></div></div></header>
    {shareMessage && <div className="share-feedback container" role="status" aria-live="polite">{shareMessage}</div>}
    <div className="article-cover container">{post.coverImage ? <EditorialImage className="article-cover-image" src={mediaUrl(post.coverImage)} alt={`Cover for ${post.title}`} loading="eager" /> : <div className={`image-placeholder palette-${post.title.length % 5}`}><span>Blogify</span></div>}</div>
    <div className="article-layout container"><aside className="article-rail"><span>READ</span><a href="#comments" title="Jump to comments" aria-label="Jump to comments"><MessageCircle size={17} /></a></aside><article className="article-content">{paragraphs(post.content).map((paragraph, index) => <p key={index} className={index === 0 ? 'drop-cap' : ''}>{paragraph}</p>)}<div className="article-endmark">✳</div><div className="article-tags"><span>Filed under</span><Link to={`/discover?category=${encodeURIComponent(post.category)}`}>{post.category}</Link></div></article><aside className="article-side-note"><span className="side-note-mark">“</span><p>Keep a little room<br />for the unexpected.</p><span>BLOGIFY</span></aside></div>
    <section className="comments-section container" id="comments"><div className="comments-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE CONVERSATION</div><h2>Leave a little <em>thought.</em></h2></div><span className="comment-count">{post.comments?.length || 0} RESPONSES</span></div>{error && <div className="inline-error">{error}</div>}
      {user ? <form className="comment-form" onSubmit={addComment}><div className="author-avatar">{user.name.slice(0, 1)}</div><div className="comment-input-wrap"><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="What stayed with you?" maxLength="1200" required minLength="2" /><div><span>{comment.length}/1200</span><button className="button button-dark button-small" disabled={submitting || comment.trim().length < 2}>{submitting ? 'Posting...' : 'Post thought'} <Send size={14} /></button></div></div></form> : <div className="join-comments"><p>Stories are better when we share what they stirred in us.</p><Link to="/login" className="button button-dark button-small">Sign in to join in <ArrowUpRight size={14} /></Link></div>}
      <div className="comment-list">{post.comments?.map((item) => { const canDeleteComment = Boolean(user && (isAuthor || String(user.id) === String(item.author?._id))); return <article key={item._id} className="comment-item"><div className="author-avatar">{item.author?.name?.slice(0, 1) || '?'}</div><div className="comment-body"><div className="comment-author"><strong>{item.author?.name || 'Reader'}</strong><span>{formatDate(item.createdAt)}</span>{canDeleteComment && <button className="comment-delete" onClick={() => deleteComment(item._id)} disabled={deletingComment === item._id} aria-label="Delete thought">{deletingComment === item._id ? 'Deleting…' : <><Trash2 size={13} /> Delete</>}</button>}</div><p>{item.body}</p></div></article>; })}</div>
    </section></main><SiteFooter /></>;
}
