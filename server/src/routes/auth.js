import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { firebaseAdminAuth } from '../firebaseAdmin.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });
const tokenFor = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
function passwordPolicyError(password) {
  if (password.length < 12) return 'Password must be at least 12 characters.';
  if (password.length > 64 || Buffer.byteLength(password, 'utf8') > 72) return 'Password must be at most 64 characters and 72 bytes.';
  if (!/[a-z]/.test(password)) return 'Password must include a lowercase letter.';
  if (!/[A-Z]/.test(password)) return 'Password must include an uppercase letter.';
  if (!/\d/.test(password)) return 'Password must include a number.';
  if (!/[^A-Za-z0-9\s]/.test(password)) return 'Password must include a symbol.';
  return null;
}

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (name.length < 2 || name.length > 50) return res.status(400).json({ message: 'Name must be between 2 and 50 characters.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' });
    const passwordError = passwordPolicyError(password);
    if (passwordError) return res.status(400).json({ message: passwordError });
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email }).select('+password');
    if (!user?.password || !(await bcrypt.compare(String(req.body.password || ''), user.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.post('/google', async (req, res, next) => {
  try {
    if (!firebaseAdminAuth) return res.status(503).json({ message: 'Google sign-in is not configured on the server yet.' });
    const idToken = req.body?.idToken;
    if (typeof idToken !== 'string' || idToken.length > 10000) return res.status(400).json({ message: 'A valid Google sign-in token is required.' });
    let decoded;
    try { decoded = await firebaseAdminAuth.verifyIdToken(idToken); }
    catch { return res.status(401).json({ message: 'Google sign-in could not be verified. Please try again.' }); }
    const email = String(decoded.email || '').trim().toLowerCase();
    if (!decoded.email_verified || !email) return res.status(401).json({ message: 'Use a verified Google account to sign in.' });

    let user = await User.findOne({ $or: [{ firebaseUid: decoded.uid }, { email }] });
    if (user?.firebaseUid && user.firebaseUid !== decoded.uid) {
      return res.status(409).json({ message: 'This email is already connected to another Google account.' });
    }
    if (!user) {
      const displayName = String(decoded.name || email.split('@')[0]).trim().slice(0, 50) || 'Blogify reader';
      user = await User.create({ name: displayName, email, firebaseUid: decoded.uid });
    } else if (!user.firebaseUid) {
      user.firebaseUid = decoded.uid;
      await user.save();
    }
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
export default router;
