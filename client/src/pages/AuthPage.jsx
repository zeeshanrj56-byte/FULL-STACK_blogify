import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function GoogleMark() { return <svg aria-hidden="true" viewBox="0 0 48 48" width="18" height="18"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"/></svg>; }

function googleSignInError(error) {
  if (error.code === 'auth/configuration-not-found') return 'Firebase Authentication is not set up for this project. In Firebase Console, open Authentication, choose Get started, enable Google sign-in, and save.';
  if (error.code === 'auth/operation-not-allowed') return 'Google sign-in is disabled for this Firebase project. Enable the Google provider in Firebase Authentication.';
  if (error.code === 'auth/unauthorized-domain') return 'This website domain is not authorized in Firebase. Add localhost under Authentication settings → Authorized domains.';
  if (error.code === 'auth/popup-closed-by-user') return 'Google sign-in was cancelled.';
  return error.message;
}

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'; const { user, signIn, signInWithGoogle } = useAuth(); const navigate = useNavigate(); const [form, setForm] = useState({ name: '', email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [googleBusy, setGoogleBusy] = useState(false);
  const passwordRules = [
    { label: '12 characters minimum', valid: form.password.length >= 12 },
    { label: 'One lowercase letter', valid: /[a-z]/.test(form.password) },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(form.password) },
    { label: 'One number', valid: /\d/.test(form.password) },
    { label: 'One symbol', valid: /[^A-Za-z0-9\s]/.test(form.password) },
    { label: 'No more than 64 characters', valid: form.password.length <= 64 }
  ];
  if (user) return <Navigate to="/home" replace />;
  async function submit(event) { event.preventDefault(); setBusy(true); setError(''); try { await signIn(isRegister ? '/auth/register' : '/auth/login', form); navigate('/home'); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  async function submitGoogle() { setGoogleBusy(true); setError(''); try { await signInWithGoogle(); navigate('/home'); } catch (err) { setError(googleSignInError(err)); } finally { setGoogleBusy(false); } }
  return <><Header /><main className="auth-shell"><div className="auth-aside"><span className="auth-decoration">✳</span><div className="eyebrow">A PLACE FOR YOUR WORDS</div><h1>Every voice<br />has a <em>story.</em></h1><p>Come read, reflect, and add your own little note to the conversation.</p><div className="auth-aside-note"><span>“</span><p>The world is full of obvious things<br />which nobody by any chance ever observes.</p><small>— ARTHUR CONAN DOYLE</small></div></div><div className="auth-panel"><div className="auth-panel-inner"><div className="auth-kicker">{isRegister ? 'YOUR NEXT CHAPTER' : 'WELCOME BACK'}</div><h2>{isRegister ? 'Join the conversation.' : 'Good to see you again.'}</h2><p>{isRegister ? 'Make a little space for thoughtful things.' : 'Pick up right where your curiosity left off.'}</p>{error && <div className="inline-error">{error}</div>}<form onSubmit={submit} className="auth-form">{isRegister && <label>Your name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="What should we call you?" autoComplete="name" minLength="2" maxLength="50" required /></label>}<label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" required /></label><label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={isRegister ? '12+ characters, mixed case, number & symbol' : 'Your password'} autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 12 : undefined} maxLength={isRegister ? 64 : undefined} pattern={isRegister ? '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{12,64}' : undefined} title={isRegister ? 'Use at least 12 characters with lowercase, uppercase, a number, and a symbol.' : undefined} aria-describedby={isRegister ? 'password-rules' : undefined} required /></label>{isRegister && <ul id="password-rules" className="password-rules" aria-live="polite">{passwordRules.map((rule) => <li key={rule.label} className={rule.valid ? 'met' : ''}>{rule.label}</li>)}</ul>}<button className="button button-dark auth-submit" disabled={busy}>{busy ? 'One moment...' : isRegister ? 'Create your account' : 'Sign in'} <ArrowRight size={16} /></button></form><div className="google-divider"><span />OR CONTINUE WITH<span /></div><button type="button" className="google-signin-button" onClick={submitGoogle} disabled={busy || googleBusy}><GoogleMark />{googleBusy ? 'Connecting to Google…' : 'Continue with Google'}</button><div className="auth-switch">{isRegister ? 'Already have a little corner here?' : 'New around here?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></div><div className="auth-divider"><span />A SMALL PROMISE<span /></div><div className="auth-promise"><Check size={15} /><span>Good stories. Kind people. No noise.</span></div></div></div></main><SiteFooter /></>;
}
