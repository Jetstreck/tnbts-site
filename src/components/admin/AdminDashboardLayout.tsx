import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Gauge,
  History,
  LayoutGrid,
  LogOut,
  Menu,
  RotateCcw,
  Tag,
  Ticket,
  Undo2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from '../BrandMark';
import { useAuth } from '../../lib/auth';
import { useAdminDashboard } from '../../lib/adminStore';
import { EASE_EDITORIAL } from '../../lib/motion';

const NAV_ITEMS = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutGrid, end: true },
  { to: '/admin/booking', label: 'Booking', icon: Ticket, end: false },
  { to: '/admin/kuota', label: 'Kuota & site', icon: Gauge, end: false },
  { to: '/admin/tarif', label: 'Tarif & add-on', icon: Tag, end: false },
  { to: '/admin/pembayaran', label: 'Pembayaran', icon: Wallet, end: false },
  { to: '/admin/refund', label: 'Refund', icon: Undo2, end: false },
  { to: '/admin/pengguna', label: 'Pengguna', icon: Users, end: false },
  { to: '/admin/laporan', label: 'Laporan', icon: BarChart3, end: false },
  { to: '/admin/log', label: 'Log aktivitas', icon: History, end: false },
];

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function RailTooltip({ label }: { label: string }) {
  return (
    <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#0d2d25] px-2.5 py-1.5 text-[13px] font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
      {label}
    </span>
  );
}

function AccountFooter({
  onNavigate,
  variant = 'light',
  collapsed = false,
}: {
  onNavigate?: () => void;
  variant?: 'light' | 'dark';
  collapsed?: boolean;
}) {
  const { user, logout } = useAuth();
  const { resetDemoData } = useAdminDashboard();
  const navigate = useNavigate();

  if (!user) return null;

  const dark = variant === 'dark';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-3 border-t border-white/14 px-2 py-4">
        <div className="group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#285849] text-[13px] font-semibold text-white">
          {initials(user.name)}
          <RailTooltip label={`${user.name} · Balai Besar TNBTS`} />
        </div>
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            onNavigate?.();
          }}
          aria-label="Reset data demo"
          className="group relative flex h-8 w-8 items-center justify-center rounded-md text-[#D5E5DC] transition-colors hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          <RailTooltip label="Reset data demo" />
        </button>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Keluar"
          className="group relative flex h-8 w-8 items-center justify-center rounded-md text-[#D5E5DC] transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <RailTooltip label="Keluar" />
        </button>
      </div>
    );
  }

  return (
    <div className={`border-t px-4 py-4 ${dark ? 'border-white/14' : 'border-[#e2ebe5]'}`}>
      <div className="flex items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
            dark ? 'bg-[#285849] text-white' : 'bg-[#14342b] text-white'
          }`}
        >
          {initials(user.name)}
        </div>
        <div className="min-w-0">
          <p className={`truncate text-[14px] font-semibold ${dark ? 'text-white' : 'text-[#121b17]'}`}>
            {user.name}
          </p>
          <p className={`text-[12.5px] ${dark ? 'text-[#D5E5DC]' : 'text-[#78827e]'}`}>
            Balai Besar TNBTS
          </p>
        </div>
      </div>
      <div
        className={`mt-3 flex items-center gap-4 text-[13px] font-medium ${
          dark ? 'text-[#D5E5DC]' : 'text-[#49524f]'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            resetDemoData();
            onNavigate?.();
          }}
          className={`inline-flex items-center gap-1.5 transition-colors ${
            dark ? 'hover:text-white' : 'hover:text-[#121b17]'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset demo
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className={`inline-flex items-center gap-1.5 transition-colors ${
            dark ? 'hover:text-white' : 'hover:text-[#121b17]'
          }`}
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar
        </button>
      </div>
    </div>
  );
}

const SIDEBAR_COLLAPSED_KEY = 'tnbts.admin.sidebar.collapsed';

export function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { state } = useAdminDashboard();
  const refundBadgeCount = useMemo(
    () => state.refunds.filter((r) => r.status === 'diajukan').length,
    [state.refunds]
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, collapsed ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  return (
    <div className="dashboard-atmosphere min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside
        className={`sidebar-glass hidden lg:flex lg:shrink-0 lg:flex-col lg:transition-[width] lg:duration-400 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'lg:w-20' : 'lg:w-72'
        }`}
      >
        <div
          className={`relative flex items-center justify-between py-6 transition-[padding] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            collapsed ? 'px-1.5' : 'px-4'
          }`}
        >
          <div
            className={`pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              collapsed ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <BrandMark className="h-7 w-7 shrink-0" />
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label="Perluas sidebar"
              aria-pressed
              tabIndex={collapsed ? 0 : -1}
              className="pointer-events-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#D5E5DC]/90 transition-colors duration-200 hover:bg-[#285849]/40 hover:text-white"
            >
              <ChevronRight className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>
          </div>
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark
              className={`shrink-0 transition-[height,width,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                collapsed ? 'h-7 w-7 opacity-0' : 'h-9 w-9 opacity-100'
              }`}
            />
            <div
              className={`leading-tight overflow-hidden transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                collapsed ? 'max-w-0 -translate-x-2 opacity-0' : 'max-w-[170px] translate-x-0 opacity-100'
              }`}
            >
              <p className="whitespace-nowrap text-[12px] font-medium text-[#D5E5DC]">Portal Admin</p>
              <p className="whitespace-nowrap text-[14.5px] font-semibold tracking-[-0.01em] text-white">
                Bromo Tengger Semeru
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Ciutkan sidebar"
            aria-pressed={collapsed}
            tabIndex={collapsed ? -1 : 0}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#D5E5DC]/90 transition-[color,background-color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#285849]/40 hover:text-white ${
              collapsed ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          >
            <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group relative flex items-center rounded-lg px-3 py-2.5 text-[14.5px] font-medium transition-colors ${
                  collapsed ? 'justify-center' : 'gap-3'
                } ${
                  isActive
                    ? 'border border-white/15 bg-[#285849]/70 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-sm'
                    : 'border border-transparent text-[#D5E5DC] hover:bg-[#285849]/35 hover:text-white'
                }`
              }
            >
              <span className="relative shrink-0">
                <item.icon className="h-[18px] w-[18px]" />
                {collapsed && item.to === '/admin/refund' && refundBadgeCount > 0 && (
                  <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-status-warn" />
                )}
              </span>
              <span
                className={`flex flex-1 items-center justify-between overflow-hidden whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  collapsed ? 'max-w-0 -translate-x-2 opacity-0' : 'max-w-[160px] translate-x-0 opacity-100'
                }`}
              >
                {item.label}
                {item.to === '/admin/refund' && refundBadgeCount > 0 && (
                  <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-status-warn px-1.5 text-[11px] font-semibold text-white">
                    {refundBadgeCount}
                  </span>
                )}
              </span>
              {collapsed && <RailTooltip label={item.label} />}
            </NavLink>
          ))}
        </nav>

        <AccountFooter variant="dark" collapsed={collapsed} />
      </aside>

      {/* Mobile top bar — the menu button opens a combined navigation + account drawer,
         since 9 sections don't fit a thumb-reachable icon capsule the way the visitor/gate
         dashboards' 3-4 items do. */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e2ebe5] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <BrandMark className="h-8 w-8 shrink-0" />
          <span className="text-[14px] font-semibold text-[#121b17]">Portal Admin</span>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu navigasi"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#121b17] transition-colors hover:bg-[#f6f7f6]"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
      </header>

      {/* Mobile navigation + account drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
              <div className="flex items-center justify-between px-5 py-4">
                <p className="text-[15px] font-semibold text-[#121b17]">Menu admin</p>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#49524f] hover:bg-[#f6f7f6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1 px-3 pb-2">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14.5px] font-medium transition-colors ${
                        isActive ? 'bg-[#e8f1ec] text-[#121b17]' : 'text-[#49524f] hover:bg-[#f6f7f6]'
                      }`
                    }
                  >
                    <item.icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="flex flex-1 items-center justify-between">
                      {item.label}
                      {item.to === '/admin/refund' && refundBadgeCount > 0 && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-status-warn px-1.5 text-[11px] font-semibold text-white">
                          {refundBadgeCount}
                        </span>
                      )}
                    </span>
                  </NavLink>
                ))}
              </nav>
              <AccountFooter onNavigate={() => setMobileMenuOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-10 lg:pt-8">
        <div className="mx-auto max-w-[1180px]">{children}</div>
      </main>
    </div>
  );
}
