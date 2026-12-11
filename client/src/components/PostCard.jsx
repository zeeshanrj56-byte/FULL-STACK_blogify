import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mediaUrl } from '../api.js';
import EditorialImage from './EditorialImage.jsx';

export function formatDate(value) { return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)); }
export default function PostCard({ post, featured = false, index = 0 }) {
  return <article className={`post-card ${featured ? 'post-featured' : ''}`}>
    <Link to={`/story/${post.slug}`} className="card-image-wrap" aria-label={`Read ${post.title}`}>
      {post.coverImage ? <EditorialImage className="card-image" src={mediaUrl(post.coverImage)} alt={`Cover for ${post.title}`} /> : <div className={`image-placeholder palette-${index % 5}`}><span>Blogify</span></div>}
      <span className="category-pill">{post.category}</span><span className="image-arrow"><ArrowUpRight size={17} /></span>
    </Link>
    <div className="card-copy"><div className="card-meta"><span>{post.author?.name || 'Blogify'}</span><i />{formatDate(post.createdAt)}</div>
      <h3><Link to={`/story/${post.slug}`}>{post.title}</Link></h3><p>{post.excerpt}</p>
      <div className="card-footer"><span className="reading-time"><Clock3 size={14} /> {post.readingTime || 1} min read</span><Link className="text-link" to={`/story/${post.slug}`}>Read story <ArrowUpRight size={14} /></Link></div>
    </div>
  </article>;
}
