import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

// ── ProtectedRoute ───────────────────────────────────────────
// Guards any route that requires authentication.
// - Shows spinner while Firebase auth state resolves
// - Redirects to /login if no user, preserving intended path
// - Renders children if authenticated

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner message="Checking auth..." />;

  if (!user) {
    // Redirect to login, saving the current location so we can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
