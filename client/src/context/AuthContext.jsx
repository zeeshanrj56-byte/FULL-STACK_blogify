import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';
import { signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { firebaseAuth, googleProvider } from '../firebase.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem('blogify-token')) { setReady(true); return; }
    api('/auth/me').then(({ user: current }) => setUser(current)).catch(() => localStorage.removeItem('blogify-token')).finally(() => setReady(true));
  }, []);
  async function signIn(path, values) {
    const result = await api(path, { method: 'POST', body: JSON.stringify(values) });
    localStorage.setItem('blogify-token', result.token);
    setUser(result.user);
    return result.user;
  }
  async function signInWithGoogle() {
    if (!firebaseAuth) throw new Error('Google sign-in is not configured yet. Add the Firebase web app settings to client/.env.');
    const googleResult = await signInWithPopup(firebaseAuth, googleProvider);
    const idToken = await googleResult.user.getIdToken();
    const result = await api('/auth/google', { method: 'POST', body: JSON.stringify({ idToken }) });
    localStorage.setItem('blogify-token', result.token);
    setUser(result.user);
    return result.user;
  }
  function signOut() {
    localStorage.removeItem('blogify-token');
    setUser(null);
    if (firebaseAuth) firebaseSignOut(firebaseAuth).catch(() => {});
  }
  return <AuthContext.Provider value={{ user, ready, signIn, signInWithGoogle, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
