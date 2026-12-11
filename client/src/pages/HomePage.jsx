import { ArrowDown, ArrowUpRight, BookOpen, Feather, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import EditorialImage from '../components/EditorialImage.jsx';
import SiteFooter from '../components/SiteFooter.jsx';

export default function HomePage() {
  return <><Header /><main>
    <section className="hero container"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> A journal for the in-between <Sparkles size={14} /></div><h1>Make room for<br /><em>a little wonder.</em></h1><p className="hero-description">Thoughtful stories, fresh perspectives, and small reminders to look closer at the life you’re already living.</p><Link className="button button-dark hero-cta" to="/discover">Find your next read <ArrowDown size={16} /></Link><div className="hero-note"><span className="hero-note-icon"><BookOpen size={16} /></span><span>Thoughtful reads.<br /><strong>Fresh perspectives.</strong></span></div></div>
      <aside className="hero-art home-photo-panel" aria-label="Editorial image: Somewhere, between here and becoming">
        <div className="hero-photo">
          <EditorialImage className="hero-photo-image" src="https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85" alt="Sunrise over a quiet green valley" loading="eager" fetchPriority="high" />
          <div className="hero-photo-overlay" />
          <span className="photo-stamp">READ<br />SLOWLY</span>
          <div className="photo-caption"><span>A NOTE FROM BLOGIFY</span><b>Somewhere,<br />between here<br />and becoming.</b></div>
        </div>
        <div className="art-note"><span className="art-note-icon"><Feather size={15} /></span><span>Curiosity is<br />a way of being.</span></div>
        <span className="home-photo-spark" aria-hidden="true">✳</span>
      </aside>
    </section><section className="ticker"><div className="ticker-track"><span>Read slowly</span><i>✳</i><span>Stay curious</span><i>✳</i><span>Find your people</span><i>✳</i><span>Read slowly</span><i>✳</i><span>Stay curious</span><i>✳</i><span>Find your people</span><i>✳</i></div></section>
    <section className="topic-showcase container" aria-labelledby="topic-showcase-title">
      <div className="showcase-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> MADE FOR THE CURIOUS</div><h2 id="topic-showcase-title">A few places <em>to begin.</em></h2><p>Thoughtful reads for the things you care about—and the things you haven't discovered yet.</p></div><Link to="/discover" className="showcase-all-link">Browse every story <ArrowUpRight size={15} /></Link></div>
      <div className="topic-showcase-grid">
        <Link className="topic-story-card topic-story-card-wide" to="/discover?category=Creativity"><EditorialImage className="topic-showcase-image" src="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=85" alt="A writer filling a notebook at a sunlit desk" /><span className="topic-story-shade" /><span className="topic-story-copy"><small>CREATIVITY</small><strong>Make space for<br />new ideas.</strong><span>Follow the spark <ArrowUpRight size={14} /></span></span></Link>
        <Link className="topic-story-card" to="/discover?category=Technology"><EditorialImage className="topic-showcase-image" src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=85" alt="A team collaborating around a laptop" /><span className="topic-story-shade" /><span className="topic-story-copy"><small>TECHNOLOGY</small><strong>People behind<br />the progress.</strong><span>Explore ideas <ArrowUpRight size={14} /></span></span></Link>
        <Link className="topic-story-card" to="/discover?category=Environment"><EditorialImage className="topic-showcase-image" src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=85" alt="Sunlight filtering through a peaceful forest" /><span className="topic-story-shade" /><span className="topic-story-copy"><small>ENVIRONMENT</small><strong>Closer to the<br />living world.</strong><span>Find perspective <ArrowUpRight size={14} /></span></span></Link>
      </div>
    </section>
    <section className="home-invite container"><div><div className="eyebrow"><span className="eyebrow-line" /> A GOOD PLACE TO BEGIN</div><h2>There’s a story <em>for your kind of curious.</em></h2><p>Find a new perspective, follow a favorite topic, or settle in with a story you didn’t know you needed.</p></div><Link to="/discover" className="button button-dark">Explore stories <ArrowUpRight size={15} /></Link></section>
    <section className="our-story" id="about"><div className="our-story-inner container"><div className="our-story-intro"><div className="eyebrow"><span className="eyebrow-line" /> A LITTLE ABOUT US</div><h2>Stories bring us<br /><em>closer to one another.</em></h2><p>Blogify is a home for curious readers and writers. We believe an honest story or a thoughtful idea can help us pause, notice more, and see everyday life from a fresh point of view.</p><Link to="/discover" className="text-link">Come explore <ArrowUpRight size={15} /></Link></div><div className="story-values"><article><span>01</span><h3>Stay curious</h3><p>Follow the questions that lead somewhere unexpected.</p></article><article><span>02</span><h3>Read thoughtfully</h3><p>Make room for different perspectives and ideas that stay with you.</p></article><article><span>03</span><h3>Share openly</h3><p>Every voice has a story, and every reader brings their own point of view.</p></article></div></div></section>
    <section className="newsletter"><div className="newsletter-inner"><div className="newsletter-icon"><Feather size={21} /></div><div><div className="eyebrow">A NOTE FROM US</div><h2>Good things take <em>a little time.</em></h2><p>We’re building this space one story at a time. Pull up a chair and make yourself at home.</p></div><Link to="/register" className="button button-light">Become a member <ArrowUpRight size={16} /></Link></div></section>
  </main><SiteFooter /></>;
}
