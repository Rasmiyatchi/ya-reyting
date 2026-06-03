import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import { AppLayout } from './components/layout/AppLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { HomePage } from './pages/public/HomePage';
import { RatingsPage } from './pages/public/RatingsPage';
import { StatisticsPage } from './pages/public/StatisticsPage';
import { LeaderDashboard } from './pages/leader/LeaderDashboard';
import { SubmitWorkPage } from './pages/leader/SubmitWorkPage';
import { MySubmissionsPage } from './pages/leader/MySubmissionsPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AllSubmissionsPage } from './pages/admin/AllSubmissionsPage';
import { UsersPage } from './pages/admin/UsersPage';
import { ViewerPage } from './pages/viewer/ViewerPage';
import { NotFoundPage } from './pages/shared/NotFoundPage';
import { PageLoader } from './components/ui/LoadingSpinner';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { UserRole } from './types';

const qc = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

/** Faqat kirgan foydalanuvchilar uchun — kirmaganlarga /login */
function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: UserRole[] }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && profile && !roles.includes(profile.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

/**
 * Ommaviy sahifalar (/, /ratings, /statistics):
 * — kirgan foydalanuvchi → AppLayout (sidebar bilan, chiqib ketmaydi)
 * — kirmagan foydalanuvchi → PublicLayout
 */
function FlexLayout() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <AppLayout />;
  return <PublicLayout />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Ommaviy + auth sahifalar — FlexLayout orqali */}
      <Route element={<FlexLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/ratings" element={<RatingsPage />} />
        <Route path="/statistics" element={<StatisticsPage />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<LoginPage />} />

      {/* Himoyalangan sahifalar — AppLayout orqali */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        {/* Leader */}
        <Route path="/dashboard" element={<ProtectedRoute roles={['leader']}><LeaderDashboard /></ProtectedRoute>} />
        <Route path="/submit" element={<ProtectedRoute roles={['leader']}><SubmitWorkPage /></ProtectedRoute>} />
        <Route path="/my-submissions" element={<ProtectedRoute roles={['leader']}><MySubmissionsPage /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/submissions" element={<ProtectedRoute roles={['admin', 'viewer']}><AllSubmissionsPage /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />

        {/* Viewer */}
        <Route path="/viewer" element={<ProtectedRoute roles={['viewer']}><ViewerPage /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <ErrorBoundary>
        <BrowserRouter>
          <AppRoutes />
          <Toaster position="top-right" toastOptions={{ style: { borderRadius: 12, fontSize: 13 } }} />
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
