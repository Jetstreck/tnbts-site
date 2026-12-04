import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../BrandMark';
import { useLocale } from '../../hooks/useLocale';

interface AuthLayoutProps {
  imageSrc: string;
  imageAlt: string;
  headline: ReactNode;
  supportingCopy: string;
  children: ReactNode;
}

export function AuthLayout({
  imageSrc,
  imageAlt,
  headline,
  supportingCopy,
  children,
}: AuthLayoutProps) {
  const { locale, toggleLocale, t } = useLocale();

  return (
    <div className="lg:grid lg:h-screen lg:grid-cols-[58%_42%]">
      {/* LEFT — full-height TNBTS photography */}
      <div className="relative h-[42vh] min-h-[340px] overflow-hidden bg-[#0e1310] sm:h-[48vh] lg:h-screen">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="grain-overlay absolute inset-0 opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />

        <Link
          to="/"
          className="absolute left-5 top-5 inline-flex items-center gap-2.5 rounded-full py-1 focus-visible:outline-offset-2 sm:left-8 sm:top-7"
          aria-label={t({
            id: 'Kembali ke Beranda Taman Nasional Bromo Tengger Semeru',
            en: 'Back to Bromo Tengger Semeru National Park home',
          })}
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <span
            className="text-[13.5px] font-semibold tracking-[-0.01em] text-white whitespace-nowrap"
            style={{ textShadow: '0 1px 8px rgba(0,0,0,0.45)' }}
          >
            Bromo Tengger Semeru
          </span>
        </Link>

        <div
          className="absolute inset-x-5 bottom-7 sm:inset-x-8 sm:bottom-10 lg:bottom-14 lg:inset-x-12"
          style={{ textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}
        >
          <h2 className="type-section-sm max-w-md text-white">{headline}</h2>
          <p className="mt-3.5 max-w-sm text-[15px] leading-[1.6] text-white/85">
            {supportingCopy}
          </p>
        </div>
      </div>

      {/* RIGHT — authentication form, independently scrollable */}
      <div className="flex items-center justify-center bg-[#f7f6f0] px-5 py-10 sm:px-10 sm:py-14 lg:h-screen lg:overflow-y-auto lg:px-14 lg:py-16">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center justify-between lg:mb-10">
            <Link
              to="/"
              className="text-[13.5px] font-medium text-[#56604f] transition-colors hover:text-[#202820]"
            >
              {t({ id: '← Kembali ke beranda', en: '← Back to homepage' })}
            </Link>
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex h-8 items-center rounded-full border border-[#d8cdb7] px-3 text-[12.5px] font-medium text-[#3a4436] transition-colors hover:border-[#183f34]"
              aria-label={t({
                id: 'Ganti bahasa ke English',
                en: 'Switch language to Indonesian',
              })}
            >
              <span className={locale === 'id' ? 'font-semibold text-[#202820]' : 'opacity-55'}>
                ID
              </span>
              <span className="mx-1.5 opacity-40">/</span>
              <span className={locale === 'en' ? 'font-semibold text-[#202820]' : 'opacity-55'}>
                EN
              </span>
            </button>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
