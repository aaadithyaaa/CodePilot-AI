import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import ProjectDetail from './pages/ProjectDetail';
import History from './pages/History';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <RouteErrorBoundary fallback={<ErrorFallback />}>
                <Dashboard />
              </RouteErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute>
              <RouteErrorBoundary fallback={<ErrorFallback />}>
                <Upload />
              </RouteErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute>
              <RouteErrorBoundary fallback={<ErrorFallback />}>
                <ProjectDetail />
              </RouteErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <RouteErrorBoundary fallback={<ErrorFallback />}>
                <History />
              </RouteErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <RouteErrorBoundary fallback={<ErrorFallback />}>
                <Profile />
              </RouteErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <RouteErrorBoundary fallback={<ErrorFallback />}>
                <Settings />
              </RouteErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}

function ErrorFallback() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <div className="max-w-md rounded-3xl border border-line bg-paper p-8 text-center shadow-xl">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-subtle">Something went wrong</p>
        <h1 className="mt-3 text-2xl font-semibold text-ink">Dashboard failed to render</h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          Refresh the page. If the issue persists, the current dashboard data may have a rendering problem.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-ink"
        >
          Reload dashboard
        </button>
      </div>
    </div>
  );
}
