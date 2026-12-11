import { ArrowUpRight, Feather } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SiteFooter() { return <footer className="site-footer"><div className="footer-top"><Link to="/home" className="brand"><span className="brand-mark"><Feather size={17} /></span><span>Blogify</span></Link><p>A quieter corner of the internet.<br />Stories worth sitting with.</p><Link className="footer-link" to="/register">Join our community <ArrowUpRight size={15} /></Link></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Blogify</span><span>Made for the curious, by the curious.</span><a href="mailto:hello@blogify.example">Say hello</a></div></footer>; }
