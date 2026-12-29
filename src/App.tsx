import ServicesPage from './pages/ServicesPage';
import "./styles/emerald-reference.css";
import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/HomePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ADMIN_LOGIN, ADMIN_WORKSPACE } from './lib/adminRoutes';
import EventsPage from "./pages/EventsPage";

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((page) => ({ default: page.AdminLoginPage })));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then((page) => ({ default: page.AdminLayout })));
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage').then((page) => ({ default: page.AdminOverviewPage })));
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage').then((page) => ({ default: page.AdminServicesPage })));
const AdminEventsPage = lazy(() => import('./pages/admin/AdminEventsPage').then((page) => ({ default: page.AdminEventsPage })));
const AdminBannersPage = lazy(() => import('./pages/admin/AdminBannersPage').then((page) => ({ default: page.AdminBannersPage })));
const AdminInquiriesPage = lazy(() => import('./pages/admin/AdminInquiriesPage').then((page) => ({ default: page.AdminInquiriesPage })));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage').then((page) => ({ default: page.AdminSettingsPage })));

function ScrollToHash() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    let tries = 0;
    let timer = 0;
    const go = () => {
      const target = document.getElementById(hash === '#events' ? 'upcoming-events' : hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 20) timer = window.setTimeout(go, 100);
    };
    timer = window.setTimeout(go, 100);
    return () => window.clearTimeout(timer);
  }, [pathname, hash, key]);
  return null;
}

export function AppRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/events" element={<EventsPage />} />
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
            <Route path="inquiries/general" element={<AdminInquiriesPage key="general" inquiryType="general" />} />
            <Route path="inquiries/service" element={<AdminInquiriesPage key="service" inquiryType="service" />} />
            <Route path="inquiries/booking" element={<AdminInquiriesPage key="booking" inquiryType="booking" />} />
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
