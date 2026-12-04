import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { BookingDock, type BookingSelection } from './components/BookingDock';
import { ClosingCTA } from './components/ClosingCTA';
import { ConservationSection } from './components/ConservationSection';
import { DestinationsSection } from './components/DestinationsSection';
import { ExperiencesSection } from './components/ExperiencesSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IntroductionSection } from './components/IntroductionSection';
import { LatestInfoSection } from './components/LatestInfoSection';
import { Navbar } from './components/Navbar';
import { VisitorInfoSection } from './components/VisitorInfoSection';
import {
  VisitPlannerModal,
  type ActiveModalState,
} from './components/VisitPlannerModal';
import { addDays } from './data/tnbtsData';
import { AuthProvider, useAuth } from './lib/auth';
import { savePendingBooking } from './lib/bookingIntent';
import { DashboardProvider } from './lib/dashboardStore';
import { LocaleProvider } from './hooks/useLocale';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { RequireVisitor } from './components/dashboard/RequireVisitor';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { BookingWizardPage } from './pages/dashboard/BookingWizardPage';
import { BookingListPage } from './pages/dashboard/BookingListPage';
import { BookingDetailPage } from './pages/dashboard/BookingDetailPage';
import { RefundPage } from './pages/dashboard/RefundPage';
import { ProfilePage } from './pages/dashboard/ProfilePage';
import { GateDashboardProvider } from './lib/gateStore';
import { GateOpsProvider } from './lib/gateOpsStore';
import { GateDashboardLayout } from './components/gate/GateDashboardLayout';
import { RequireGate } from './components/gate/RequireGate';
import { GateScanPage } from './pages/gate/GateScanPage';
import { GateHistoryPage } from './pages/gate/GateHistoryPage';
import { GateQuotaPage } from './pages/gate/GateQuotaPage';
import { RequireAdmin } from './components/admin/RequireAdmin';
import { AdminDashboardProvider } from './lib/adminStore';
import { AdminDashboardLayout } from './components/admin/AdminDashboardLayout';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminBookingListPage } from './pages/admin/AdminBookingListPage';
import { AdminBookingDetailPage } from './pages/admin/AdminBookingDetailPage';
import { AdminQuotaPage } from './pages/admin/AdminQuotaPage';
import { AdminPricingPage } from './pages/admin/AdminPricingPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminRefundPage } from './pages/admin/AdminRefundPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminActivityLogPage } from './pages/admin/AdminActivityLogPage';
import type { ReactNode } from 'react';
import type { DestinationId } from './types/tnbts';

// MapLibre GL is the single heaviest dependency on the homepage and sits
// well below the fold — code-split it so it never blocks the hero's first paint.
const ExploreMapSection = lazy(() =>
  import('./components/ExploreMapSection').then((m) => ({
    default: m.ExploreMapSection,
  }))
);

function MapSectionFallback() {
  return (
    <section className="mx-auto max-w-[1260px] px-5 py-24 sm:px-8 sm:py-32 lg:px-10">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="h-48 lg:col-span-4" />
        <div className="aspect-[4/5] w-full animate-pulse rounded-lg bg-[#e7eae1] lg:col-span-8 sm:aspect-[16/11]" />
      </div>
    </section>
  );
}

function DashboardRoute({ children }: { children: ReactNode }) {
  return (
    <RequireVisitor>
      <DashboardProvider>
        <DashboardLayout>{children}</DashboardLayout>
      </DashboardProvider>
    </RequireVisitor>
  );
}

function GateRoute({ children }: { children: ReactNode }) {
  return (
    <RequireGate>
      <GateOpsProvider>
        <GateDashboardProvider>
          <GateDashboardLayout>{children}</GateDashboardLayout>
        </GateDashboardProvider>
      </GateOpsProvider>
    </RequireGate>
  );
}

function AdminRoute({ children }: { children: ReactNode }) {
  return (
    <RequireAdmin>
      <GateOpsProvider>
        <AdminDashboardProvider>
          <AdminDashboardLayout>{children}</AdminDashboardLayout>
        </AdminDashboardProvider>
      </GateOpsProvider>
    </RequireAdmin>
  );
}

gsap.registerPlugin(ScrollTrigger);

function HomePageContent() {
  const today = useMemo(() => new Date(), []);
  const lenisRef = useRef<Lenis | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [selection, setSelection] = useState<BookingSelection>(() => ({
    destinationId: 'bromo',
    visitDate: addDays(today, 3),
    visitors: 2,
    nationality: 'wni',
  }));

  const [modal, setModal] = useState<ActiveModalState>({ kind: 'closed' });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: sectionId === 'booking-dock' ? -104 : -72,
      });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectDestinationForDock = useCallback(
    (destinationId: DestinationId) => {
      setSelection((prev) => ({ ...prev, destinationId }));
      setModal({ kind: 'closed' });
      scrollToSection('booking-dock');
    },
    [scrollToSection]
  );

  return (
    <div className="min-h-screen bg-[#f7f6f0] text-[#202820]">
      <Navbar
        onNavigateSection={scrollToSection}
        onOpenAuthModal={(mode) => navigate(mode === 'register' ? '/register' : '/login')}
      />

      <main>
        {/* 1. HERO */}
        <HeroSection
          onPlanVisit={() => scrollToSection('booking-dock')}
          onExploreDestinations={() => scrollToSection('destinasi')}
        />

        {/* 2. BOOKING WIDGET (Directly Below Hero) */}
        <BookingDock
          selection={selection}
          today={today}
          onChange={setSelection}
          onProceed={() => {
            savePendingBooking(selection);
            navigate(user ? '/pengunjung/pesan' : '/login');
          }}
        />

        {/* 3. INTRODUCTION — layered editorial typography */}
        <IntroductionSection />

        {/* 4. DISCOVER THE DESTINATIONS */}
        <DestinationsSection
          onOpenDestination={(destinationId) =>
            setModal({ kind: 'destination', destinationId })
          }
        />

        {/* 5. EXPLORE THE REGION — interactive map */}
        <Suspense fallback={<MapSectionFallback />}>
          <ExploreMapSection
            onOpenDestination={(destinationId) =>
              setModal({ kind: 'destination', destinationId })
            }
          />
        </Suspense>

        {/* 6. EXPERIENCES — visual storytelling */}
        <ExperiencesSection />

        {/* 7. PLAN YOUR VISIT */}
        <VisitorInfoSection
          onSelectCategory={(categoryId) => setModal({ kind: 'info', categoryId })}
        />

        {/* 8. CONSERVATION */}
        <ConservationSection
          onLearnMore={() => setModal({ kind: 'info', categoryId: 'regulations' })}
        />

        {/* 9. LATEST INFORMATION */}
        <LatestInfoSection />

        {/* 10. FINAL BOOKING CTA */}
        <ClosingCTA onStartBooking={() => scrollToSection('booking-dock')} />
      </main>

      {/* 8. FOOTER */}
      <Footer
        onNavigateSection={scrollToSection}
        onStartBooking={() => scrollToSection('booking-dock')}
      />

      <VisitPlannerModal
        modal={modal}
        onSelectDestinationForDock={handleSelectDestinationForDock}
        onScrollToBookingDock={() => {
          setModal({ kind: 'closed' });
          scrollToSection('booking-dock');
        }}
        onClose={() => setModal({ kind: 'closed' })}
      />
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LocaleProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<HomePageContent />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/gate"
              element={
                <GateRoute>
                  <GateScanPage />
                </GateRoute>
              }
            />
            <Route
              path="/gate/riwayat"
              element={
                <GateRoute>
                  <GateHistoryPage />
                </GateRoute>
              }
            />
            <Route
              path="/gate/kuota"
              element={
                <GateRoute>
                  <GateQuotaPage />
                </GateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminOverviewPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/booking"
              element={
                <AdminRoute>
                  <AdminBookingListPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/booking/:id"
              element={
                <AdminRoute>
                  <AdminBookingDetailPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/kuota"
              element={
                <AdminRoute>
                  <AdminQuotaPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/tarif"
              element={
                <AdminRoute>
                  <AdminPricingPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/pembayaran"
              element={
                <AdminRoute>
                  <AdminPaymentsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/refund"
              element={
                <AdminRoute>
                  <AdminRefundPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/pengguna"
              element={
                <AdminRoute>
                  <AdminUsersPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/laporan"
              element={
                <AdminRoute>
                  <AdminReportsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/log"
              element={
                <AdminRoute>
                  <AdminActivityLogPage />
                </AdminRoute>
              }
            />
            <Route
              path="/pengunjung"
              element={
                <DashboardRoute>
                  <OverviewPage />
                </DashboardRoute>
              }
            />
            <Route
              path="/pengunjung/pesan"
              element={
                <DashboardRoute>
                  <BookingWizardPage />
                </DashboardRoute>
              }
            />
            <Route
              path="/pengunjung/booking"
              element={
                <DashboardRoute>
                  <BookingListPage />
                </DashboardRoute>
              }
            />
            <Route
              path="/pengunjung/booking/:id"
              element={
                <DashboardRoute>
                  <BookingDetailPage />
                </DashboardRoute>
              }
            />
            <Route
              path="/pengunjung/refund"
              element={
                <DashboardRoute>
                  <RefundPage />
                </DashboardRoute>
              }
            />
            <Route
              path="/pengunjung/profil"
              element={
                <DashboardRoute>
                  <ProfilePage />
                </DashboardRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </LocaleProvider>
    </MotionConfig>
  );
}

export default App;
