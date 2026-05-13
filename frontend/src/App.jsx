import React, { Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Landing } from './pages/Landing';
import { Assessment } from './pages/Assessment';
import { Spinner } from './components/ui/Spinner';

// Lazy load Result and Bulk pages
const Result = React.lazy(() => import('./pages/Result').then(module => ({ default: module.Result })));
const Bulk = React.lazy(() => import('./pages/Bulk').then(module => ({ default: module.Bulk })));

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] w-full">
      <Toaster position="top-right" toastOptions={{
        style: {
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-default)',
          fontFamily: 'Inter, sans-serif',
          fontSize: '14px',
        },
      }} />
      <ScrollToTop />
      <Navbar />
      <main className="flex-1 flex flex-col w-full pt-[64px]">
        <Suspense fallback={
          <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] gap-4">
            <Spinner size="lg" />
            <span className="text-sm font-medium text-[var(--text-secondary)]">Loading...</span>
          </div>
        }>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/assessment" element={<Assessment />} />
            <Route path="/result" element={<Result />} />
            <Route path="/bulk" element={<Bulk />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
