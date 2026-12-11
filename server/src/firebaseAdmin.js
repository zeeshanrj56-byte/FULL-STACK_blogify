import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const hasServiceAccount = Boolean(projectId && clientEmail && privateKey);

let firebaseApp = getApps()[0] || null;
if (!firebaseApp && projectId) {
  const options = { projectId };
  if (hasServiceAccount) options.credential = cert({ projectId, clientEmail, privateKey });
  firebaseApp = initializeApp(options);
}

export const firebaseAdminAuth = firebaseApp ? getAuth(firebaseApp) : null;
