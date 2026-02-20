import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppShell from './components/layout/AppShell';
import PageSkeleton from './components/common/PageSkeleton';
import ErrorBoundary from './components/common/ErrorBoundary';
import MobileNotice from './components/common/MobileNotice';
import performanceMonitor from './utils/performanceMonitor';

// Eager load auth pages (needed immediately)
import Login from './pages/Login';
import Register from './pages/Register';

// Lazy load all main application pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Transactions = lazy(() => import('./pages/Transactions'));
const Categories = lazy(() => import('./pages/Categories'));
const Budgets = lazy(() => import('./pages/Budgets'));
const Goals = lazy(() => import('./pages/Goals'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Reports = lazy(() => import('./pages/Reports'));
const Settings = lazy(() => import('./pages/Settings'));

function App() {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);

  console.log('App render:', { user, loading, isAuthenticated });

  // Monitor route changes for performance
  useEffect(() => {
    performanceMonitor.monitorRouteChange(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const check = () => {
      if (typeof window !== 'undefined') setIsMobile(window.innerWidth <= 768);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return <MobileNotice />;
  }

  return (
    <ErrorBoundary>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
        />

        {/* Protected Routes with Lazy Loading */}
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route 
            path="/" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="dashboard" />}>
                  <Dashboard />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/transactions" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="list" />}>
                  <Transactions />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/categories" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="list" />}>
                  <Categories />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/budgets" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="list" />}>
                  <Budgets />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/goals" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="list" />}>
                  <Goals />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/analytics" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="analytics" />}>
                  <Analytics />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="list" />}>
                  <Reports />
                </Suspense>
              </ErrorBoundary>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <ErrorBoundary>
                <Suspense fallback={<PageSkeleton type="default" />}>
                  <Settings />
                </Suspense>
              </ErrorBoundary>
            } 
          />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
