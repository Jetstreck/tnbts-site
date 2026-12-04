import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { BookingDock, type BookingSelection } from './components/BookingDock';
import { ClosingCTA } from './components/ClosingCTA';
import { DestinationsSection } from './components/DestinationsSection';
import { DiscoverSection } from './components/DiscoverSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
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
import { GateDashboardLayout } from './components/gate/GateDashboardLayout';
import { RequireGate } from './components/gate/RequireGate';
import { GateScanPage } from './pages/gate/GateScanPage';
import { GateHistoryPage } from './pages/gate/GateHistoryPage';
import { GateQuotaPage } from './pages/gate/GateQuotaPage';
import { RequireAdmin } from './components/admin/RequireAdmin';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import type { ReactNode } from 'react';
import type { DestinationId } from './types/tnbts';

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
      <GateDashboardProvider>
        <GateDashboardLayout>{children}</GateDashboardLayout>
      </GateDashboardProvider>
    </RequireGate>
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
    <div className="min-h-screen bg-[#fafaf8] text-[#121b17]">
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

        {/* 3. DISCOVER THE DESTINATIONS */}
        <DestinationsSection
          onOpenDestination={(destinationId) =>
            setModal({ kind: 'destination', destinationId })
          }
        />

        {/* 4. THE BEAUTY OF TNBTS */}
        <DiscoverSection />

        {/* 5. PLAN YOUR VISIT */}
        <VisitorInfoSection
          onSelectCategory={(categoryId) => setModal({ kind: 'info', categoryId })}
        />

        {/* 6. LATEST INFORMATION */}
        <LatestInfoSection />

        {/* 7. FINAL BOOKING CTA */}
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
                <RequireAdmin>
                  <AdminOverviewPage />
                </RequireAdmin>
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
