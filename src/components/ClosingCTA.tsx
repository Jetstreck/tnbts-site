import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';

interface ClosingCTAProps {
  onStartBooking: () => void;
}

export function ClosingCTA({ onStartBooking }: ClosingCTAProps) {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#0e1310] py-28 text-white sm:py-36 lg:py-44">
      <img
        src="/images/cta-horizon.jpg"
        alt={t({
          id: 'Gugusan pegunungan Bromo Tengger Semeru di atas lautan awan saat fajar',
          en: 'Bromo Tengger Semeru mountain ridges rising above a sea of clouds at dawn',
        })}
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-80"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/48 to-black/20" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35" />

      <div className="relative z-10 mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.85, ease: EASE_EDITORIAL }}
          className="max-w-2xl"
        >
          <h2 className="type-section text-white">
            {t({
              id: 'Siapkan perjalanan Anda menuju kaldera.',
              en: 'Begin your journey to the caldera.',
            })}
          </h2>
          <p className="mt-5 max-w-lg text-[17px] leading-[1.65] text-white/92 sm:text-[18px]">
            {t({
              id: 'Pilih kawasan tujuan dan tanggal kedatangan sebelum memulai perjalanan ke Taman Nasional Bromo Tengger Semeru.',
              en: 'Select your destination and visit date before setting out for Bromo Tengger Semeru National Park.',
            })}
          </p>

          <div className="mt-9">
            <button
              type="button"
              onClick={onStartBooking}
              className="group inline-flex h-12.5 items-center gap-2.5 rounded-full bg-white px-7 text-[15px] font-semibold text-[#183f34] transition-colors duration-200 hover:bg-[#e7eae1]"
            >
              <span>
                {t({
                  id: 'Mulai Pemesanan',
                  en: 'Start Booking',
                })}
              </span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
