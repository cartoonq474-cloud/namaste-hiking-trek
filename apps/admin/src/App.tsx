import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ToastProvider } from './components/ui/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const PackagesPage = lazy(() => import('./pages/PackagesPage').then((m) => ({ default: m.PackagesPage })));
const ToursPage = lazy(() => import('./pages/ToursPage').then((m) => ({ default: m.ToursPage })));
const DestinationsPage = lazy(() => import('./pages/DestinationsPage').then((m) => ({ default: m.DestinationsPage })));
const BlogsPage = lazy(() => import('./pages/BlogsPage').then((m) => ({ default: m.BlogsPage })));
const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const PagesPage = lazy(() => import('./pages/PagesPage').then((m) => ({ default: m.PagesPage })));
const GuidesPage = lazy(() => import('./pages/GuidesPage').then((m) => ({ default: m.GuidesPage })));
const MediaPage = lazy(() => import('./pages/MediaPage').then((m) => ({ default: m.MediaPage })));
const InquiriesPage = lazy(() => import('./pages/InquiriesPage').then((m) => ({ default: m.InquiriesPage })));
const BookingsPage = lazy(() => import('./pages/BookingsPage').then((m) => ({ default: m.BookingsPage })));
const DeparturesPage = lazy(() => import('./pages/DeparturesPage').then((m) => ({ default: m.DeparturesPage })));
const TestimonialsFaqsPage = lazy(() =>
  import('./pages/TestimonialsFaqsPage').then((m) => ({ default: m.TestimonialsFaqsPage }))
);
const SeoPage = lazy(() => import('./pages/SeoPage').then((m) => ({ default: m.SeoPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const UsersPage = lazy(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })));
const ActivityLogsPage = lazy(() => import('./pages/ActivityLogsPage').then((m) => ({ default: m.ActivityLogsPage })));

function ProtectedShell() {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="nht-page-loading">Opening your workspace…</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Layout />;
}

function PageFallback() {
  return <div className="cms-card nht-page-loading">Loading section…</div>;
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedShell />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/tours" element={<ToursPage />} />
                <Route path="/destinations" element={<DestinationsPage />} />
                <Route path="/blogs" element={<BlogsPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/pages" element={<PagesPage />} />
                <Route path="/guides" element={<GuidesPage />} />
                <Route path="/media" element={<MediaPage />} />
                <Route path="/inquiries" element={<InquiriesPage />} />
                <Route path="/bookings" element={<BookingsPage />} />
                <Route path="/departures" element={<DeparturesPage />} />
                <Route path="/testimonials-faqs" element={<TestimonialsFaqsPage />} />
                <Route path="/seo" element={<SeoPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/activity-logs" element={<ActivityLogsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
