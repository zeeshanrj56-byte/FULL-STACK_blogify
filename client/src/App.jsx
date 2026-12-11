import { Feather } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import HomePage from './pages/HomePage.jsx';
import DiscoverPage from './pages/DiscoverPage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import WritePage from './pages/WritePage.jsx';

function ProtectedRoute({ children }) { const { user } = useAuth(); return user ? children : <Navigate to="/" replace />; }

export default function App() {
  const { ready } = useAuth();
  if (!ready) return <div className="app-loading"><span className="brand-mark"><Feather /></span></div>;
  return <Routes>
    <Route path="/" element={<AuthPage mode="login" />} />
    <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
    <Route path="/discover" element={<ProtectedRoute><DiscoverPage /></ProtectedRoute>} />
    <Route path="/story/:slug" element={<ProtectedRoute><StoryPage /></ProtectedRoute>} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/write" element={<ProtectedRoute><WritePage /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
