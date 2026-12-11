import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Feather } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import PostCard from '../components/PostCard.jsx';
import { api } from '../api.js';
import { categories } from '../data/categories.js';

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All stories');
  const [result, setResult] = useState({ posts: [], total: 0 });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const searchSequence = useRef(0);
  useEffect(() => { setQuery(searchParams.get('q') || ''); setCategory(searchParams.get('category') || 'All stories'); }, [searchParams]);
  useEffect(() => {
    const requestId = ++searchSequence.current;
    if (query.trim().length === 1) {
      setResult({ posts: [], total: 0, pages: 0 });
      setStatus('ready');
      setError('');
      return undefined;
    }
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (query.trim()) params.set('q', query.trim());
      if (category !== 'All stories') params.set('category', category);
      api(`/posts?${params}`).then((data) => { if (requestId !== searchSequence.current) return; setResult(data); setStatus('ready'); setError(''); }).catch((err) => { if (requestId !== searchSequence.current) return; setStatus('error'); setError(err.message); });
    }, 160);
    return () => clearTimeout(timer);
  }, [query, category, page]);
  function updateSearch(value) {
    setQuery(value);
    setPage(1);
    setSearchParams((current) => { const next = new URLSearchParams(current); value.trim() ? next.set('q', value.trim()) : next.delete('q'); return next; }, { replace: true });
  }
  function updateCategory(value) {
    setCategory(value);
    setPage(1);
    setSearchParams((current) => { const next = new URLSearchParams(current); value === 'All stories' ? next.delete('category') : next.set('category', value); return next; }, { replace: true });
  }
  const featured = result.posts[0];
  const otherPosts = featured ? result.posts.slice(1) : [];
  return <><Header query={query} onSearch={updateSearch} />
    <main>
      <section className="discover-intro container"><div className="eyebrow"><span className="eyebrow-line" /> THE STORY LIBRARY</div><h1>Find your next <em>favorite.</em></h1><p>Browse thoughtful stories, fresh perspectives, and ideas worth returning to.</p></section>
      <section className="stories-section container" id="stories"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> {query.trim() ? 'SEARCH RESULTS' : 'THE LATEST'}</div><h2>{query.trim() ? <>Results for <em>“{query.trim()}”</em></> : <>Stories to <em>stay with you.</em></>}</h2></div><div className="section-actions">{query.trim() && <button className="clear-search" onClick={() => updateSearch('')}>Clear search</button>}<span className="section-count">{result.total.toString().padStart(2, '0')} STORIES</span></div></div>
        <div className="category-row" role="group" aria-label="Filter stories by category">{categories.map((item) => <button type="button" key={item} className={`category-tab ${category === item ? 'active' : ''}`} aria-pressed={category === item} onClick={() => updateCategory(item)}>{item}{category === item && <span />}</button>)}</div>
        {status === 'error' && <div className="notice error-notice"><span>We couldn’t reach the story shelf.</span><small>{error} Check the API and MongoDB setup, then try again.</small></div>}
        {status === 'loading' && <div className="loading-grid"><div /><div /><div /></div>}
        {status === 'ready' && query.trim().length === 1 && <div className="empty-state search-hint"><span className="empty-mark"><Feather /></span><h3>Keep typing to search.</h3><p>Enter at least 2 characters to find matching stories.</p></div>}
        {status === 'ready' && query.trim().length !== 1 && result.posts.length === 0 && <div className="empty-state"><span className="empty-mark"><Feather /></span><h3>{query ? 'No stories found just yet.' : 'The first page is still unwritten.'}</h3><p>{query ? 'Try another phrase or browse all stories.' : 'Sign in and share the first story with the community.'}</p><Link className="button button-dark" to="/write">Write the first story <ArrowUpRight size={15} /></Link></div>}
        {status === 'ready' && query.trim().length !== 1 && featured && <><PostCard post={featured} featured index={0} /><div className="post-grid">{otherPosts.map((post, index) => <PostCard key={post._id} post={post} index={index + 1} />)}</div>{result.pages > 1 && <div className="pagination"><button className="button button-outline" disabled={page === 1} onClick={() => setPage(page - 1)}><ArrowLeft size={15} /> Newer</button><span>Page {page} of {result.pages}</span><button className="button button-outline" disabled={page === result.pages} onClick={() => setPage(page + 1)}>Older <ArrowRight size={15} /></button></div>}</>}
      </section>
    </main><SiteFooter /></>;
}
