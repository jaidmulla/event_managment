import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Outlet, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/HomePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ADMIN_LOGIN, ADMIN_WORKSPACE } from './lib/adminRoutes';

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((page) => ({ default: page.AdminLoginPage })));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then((page) => ({ default: page.AdminLayout })));
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage').then((page) => ({ default: page.AdminOverviewPage })));
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage').then((page) => ({ default: page.AdminServicesPage })));
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage').then((page) => ({ default: page.AdminEventsPage })));
const AdminBannersPage = lazy(() => import('./pages/admin/AdminBannersPage').then((page) => ({ default: page.AdminBannersPage })));
const AdminInquiriesPage = lazy(() => import('./pages/admin/AdminInquiriesPage').then((page) => ({ default: page.AdminInquiriesPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then((page) => ({ default: page.AdminSettingsPage })));

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);
  return null;
}

export function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<Navigate to="/#services" replace />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<AuthProvider><Outlet /></AuthProvider>}>
          <Route path={ADMIN_LOGIN} element={<AdminLoginPage />} />
          <Route path={ADMIN_WORKSPACE} element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="banners" element={<AdminBannersPage />} />
            <Route path="inquiries" element={<AdminInquiriesPage inquiryType="service" />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <DataProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToHash />
        <AppRoutes />
      </BrowserRouter>
    </DataProvider>
  );
}

export default App;
