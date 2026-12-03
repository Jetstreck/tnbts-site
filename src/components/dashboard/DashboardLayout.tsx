import { useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Ticket,
  Undo2,
  UserRound,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from '../BrandMark';
import { useAuth } from '../../lib/auth';
import { useDashboard } from '../../lib/dashboardStore';
import { EASE_EDITORIAL } from '../../lib/motion';

const NAV_ITEMS = [
  { to: '/pengunjung', label: 'Beranda', icon: LayoutGrid, end: true },
  { to: '/pengunjung/pesan', label: 'Pesan tiket', icon: Ticket, end: false },
  { to: '/pengunjung/booking', label: 'Booking saya', icon: ClipboardList, end: false },
  { to: '/pengunjung/refund', label: 'Refund', icon: Undo2, end: false },
  { to: '/pengunjung/profil', label: 'Akun', icon: UserRound, end: false },
];

const MOBILE_NAV_ITEMS = [
  { to: '/pengunjung', label: 'Beranda', icon: LayoutGrid, end: true },
  { to: '/pengunjung/pesan', label: 'Pesan', icon: Ticket, end: false },
  { to: '/pengunjung/booking', label: 'Booking', icon: ClipboardList, end: false },
  { to: '/pengunjung/profil', label: 'Akun', icon: UserRound, end: false },
];

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function AccountFooter({
  onNavigate,
  variant = 'light',
}: {
  onNavigate?: () => void;
  variant?: 'light' | 'dark';
}) {
  const { user, logout } = useAuth();
  const { resetDemoData } = useDashboard();
  const navigate = useNavigate();

  if (!user) return null;

  const dark = variant === 'dark';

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
          <p className={`text-[12.5px] ${dark ? 'text-[#D5E5DC]' : 'text-[#78827e]'}`}>Akun pengunjung</p>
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
          onClick={() => {
            logout();
            navigate('/');
          }}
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

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="dashboard-atmosphere min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="sidebar-glass hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col">
        <div className="flex items-center gap-2.5 px-5 py-6">
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <p className="text-[12px] font-medium text-[#D5E5DC]">Portal Pengunjung</p>
            <p className="text-[14.5px] font-semibold tracking-[-0.01em] text-white">
              Bromo Tengger Semeru
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14.5px] font-medium transition-colors ${
                  isActive
                    ? 'border border-white/15 bg-[#285849]/70 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-sm'
                    : 'border border-transparent text-[#D5E5DC] hover:bg-white/8 hover:text-white'
                }`
              }
            >
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <AccountFooter variant="dark" />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e2ebe5] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <BrandMark className="h-8 w-8 shrink-0" />
          <span className="text-[14px] font-semibold text-[#121b17]">Bromo Tengger Semeru</span>
        </div>
        {user && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Buka menu akun"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14342b] text-[12px] font-semibold text-white"
          >
            {initials(user.name)}
          </button>
        )}
      </header>

      {/* Mobile account sheet */}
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
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
              <div className="flex items-center justify-between px-5 py-4">
                <p className="text-[15px] font-semibold text-[#121b17]">Akun</p>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#49524f] hover:bg-[#f6f7f6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <AccountFooter onNavigate={() => setMobileMenuOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-[1040px]">{children}</div>
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-[#e2ebe5] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {MOBILE_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-2.5 text-[12px] font-medium transition-colors ${
                isActive ? 'text-[#14342b]' : 'text-[#78827e]'
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
