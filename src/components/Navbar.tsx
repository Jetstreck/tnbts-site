import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenAuthModal: (mode: 'signin' | 'register') => void;
}

export function Navbar({ onNavigateSection, onOpenAuthModal }: NavbarProps) {
  const { locale, toggleLocale, t } = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navLinks = [
    { id: 'destinasi', label: { id: 'Destinasi', en: 'Destinations' } },
    { id: 'jelajah', label: { id: 'Tentang TNBTS', en: 'About TNBTS' } },
    { id: 'cara-pesan', label: { id: 'Tata Cara', en: 'How to Book' } },
    { id: 'informasi', label: { id: 'Informasi', en: 'Information' } },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-50 px-4 sm:top-5 sm:px-6 lg:px-10">
        <div
          className={`pointer-events-auto mx-auto flex h-14 max-w-[1260px] items-center justify-between rounded-full border px-3.5 transition-[background-color,border-color,backdrop-filter,box-shadow] duration-500 ease-out sm:h-15 sm:px-5 ${
            scrolled
              ? 'border-white/20 bg-neutral-950/68 text-white shadow-[0_8px_28px_-14px_rgba(0,0,0,0.32)] backdrop-blur-xl'
              : 'border-white/18 bg-black/28 text-white backdrop-blur-md'
          }`}
        >
          {/* Left: TNBTS Identity */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('top');
            }}
            className="flex items-center gap-3 rounded-full py-1 pr-2 focus-visible:outline-offset-2"
            aria-label={t({
              id: 'Beranda Taman Nasional Bromo Tengger Semeru',
              en: 'Bromo Tengger Semeru National Park Home',
            })}
          >
            <BrandMark className="h-9 w-9 shrink-0" />
            <div className="flex flex-col leading-tight">
              <span className="text-[12px] font-medium text-white/85">
                {t({ id: 'Taman Nasional', en: 'National Park' })}
              </span>
              <span className="text-[14.5px] font-semibold tracking-[-0.01em] text-white whitespace-nowrap">
                Bromo Tengger Semeru
              </span>
            </div>
          </a>

          {/* Center: Readable Navigation Links */}
          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label={t({ id: 'Navigasi utama', en: 'Main navigation' })}
          >
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className="py-1 text-[14.5px] font-medium text-white/92 whitespace-nowrap transition-colors hover:text-white"
              >
                {t(item.label)}
              </a>
            ))}
          </nav>

          {/* Right: Language + Daftar + Masuk */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Compact Language Selector */}
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex h-9 items-center rounded-full border border-white/28 px-3.5 text-[13.5px] font-medium text-white transition-colors hover:border-white/55 hover:bg-white/10"
              aria-label={t({
                id: 'Ganti bahasa ke English',
                en: 'Switch language to Indonesian',
              })}
            >
              <span className={locale === 'id' ? 'font-semibold' : 'opacity-65'}>
                ID
              </span>
              <span className="mx-1.5 opacity-40">/</span>
              <span className={locale === 'en' ? 'font-semibold' : 'opacity-65'}>
                EN
              </span>
            </button>

            {/* Secondary Action: Daftar */}
            <button
              type="button"
              onClick={() => onOpenAuthModal('register')}
              className="hidden h-9 items-center rounded-full px-3.5 text-[14.5px] font-medium text-white/92 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
            >
              {t({ id: 'Daftar', en: 'Register' })}
            </button>

            {/* Restrained Primary Account Action: Masuk */}
            <button
              type="button"
              onClick={() => onOpenAuthModal('signin')}
              className="hidden h-9.5 items-center rounded-full bg-white px-4.5 text-[14.5px] font-semibold text-[#14342b] transition-colors hover:bg-[#e8f1ec] sm:inline-flex"
            >
              {t({ id: 'Masuk', en: 'Sign in' })}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/28 text-white transition-colors hover:bg-white/10 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0d261f] px-6 pb-8 pt-26 text-white lg:hidden"
          >
            <nav
              className="flex flex-col divide-y divide-white/12 border-y border-white/12"
              aria-label={t({ id: 'Navigasi seluler', en: 'Mobile navigation' })}
            >
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className="py-4.5 text-left"
                >
                  <span className="type-section-sm text-white">
                    {t(item.label)}
                  </span>
                </button>
              ))}
            </nav>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuthModal('register');
                  }}
                  className="flex h-12 items-center justify-center rounded-full border border-white/30 text-[15px] font-semibold text-white transition-colors hover:bg-white/10"
                >
                  {t({ id: 'Daftar', en: 'Register' })}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuthModal('signin');
                  }}
                  className="flex h-12 items-center justify-center rounded-full bg-white text-[15px] font-semibold text-[#14342b] transition-colors hover:bg-[#e8f1ec]"
                >
                  {t({ id: 'Masuk', en: 'Sign in' })}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
