import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ActivityLogsPage } from './pages/ActivityLogsPage';
import { BlogsPage } from './pages/BlogsPage';
import { BookingsPage } from './pages/BookingsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DestinationsPage } from './pages/DestinationsPage';
import { InquiriesPage } from './pages/InquiriesPage';
import { LoginPage } from './pages/LoginPage';
import { MediaPage } from './pages/MediaPage';
import { PackagesPage } from './pages/PackagesPage';
import { PagesPage } from './pages/PagesPage';
import { SeoPage } from './pages/SeoPage';
import { SettingsPage } from './pages/SettingsPage';
import { TestimonialsFaqsPage } from './pages/TestimonialsFaqsPage';
import { ToursPage } from './pages/ToursPage';
import { UsersPage } from './pages/UsersPage';

function ProtectedShell() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
        Verifying secure session…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Layout />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/tours" element={<ToursPage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/blogs" element={<BlogsPage />} />
            <Route path="/pages" element={<PagesPage />} />
            <Route path="/media" element={<MediaPage />} />
            <Route path="/inquiries" element={<InquiriesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/testimonials-faqs" element={<TestimonialsFaqsPage />} />
            <Route path="/seo" element={<SeoPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/activity-logs" element={<ActivityLogsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
