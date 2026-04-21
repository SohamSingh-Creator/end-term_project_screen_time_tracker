import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppsProvider } from './context/AppsContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import SessionPage from './pages/SessionPage';
import './index.css';

// ── Lazy-loaded pages (React.lazy + Suspense) ─────────────────
// Dashboard and History are lazy-loaded to improve initial
// load performance via code splitting.
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AppsPage = lazy(() => import('./pages/AppsPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));

// ── Layout for authenticated pages (Navbar + content) ─────────
function AuthLayout({ children }) {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
          {children}
        </Suspense>
      </main>
    </>
  );
}

// ── App ────────────────────────────────────────────────────────
// Wraps everything with:
//   AuthProvider → Firebase auth state
//   AppsProvider → apps + sessions global state
//   BrowserRouter → React Router v6 routes
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppsProvider>
          <Routes>
            {/* ── Public routes ─────────────────────────── */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* ── Protected routes (require login) ──────── */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AuthLayout>
                    <DashboardPage />
                  </AuthLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/apps"
              element={
                <ProtectedRoute>
                  <AuthLayout>
                    <AppsPage />
                  </AuthLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/session/:appId"
              element={
                <ProtectedRoute>
                  <AuthLayout>
                    <SessionPage />
                  </AuthLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <AuthLayout>
                    <HistoryPage />
                  </AuthLayout>
                </ProtectedRoute>
              }
            />

            {/* ── Redirect root → dashboard ──────────────── */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* ── 404 fallback ───────────────────────────── */}
            <Route
              path="*"
              element={
                <div className="page-layout" style={{ textAlign: 'center', paddingTop: '5rem' }}>
                  <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
                  <h1>Page Not Found</h1>
                  <p>The page you're looking for doesn't exist.</p>
                  <a href="/dashboard" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
                    Go Home
                  </a>
                </div>
              }
            />
          </Routes>
        </AppsProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
