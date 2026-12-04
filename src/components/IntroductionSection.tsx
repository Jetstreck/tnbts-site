import { motion, useReducedMotion } from 'motion/react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';

export function IntroductionSection() {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#f7f6f0] pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Oversized ghost typography sitting behind the editorial heading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 select-none text-center sm:top-14"
      >
        <span className="type-ghost inline-block text-[#202820]/[0.05]">
          {t({ id: 'BELANTARA NUSANTARA', en: "INDONESIA'S WILDERNESS" })}
        </span>
      </div>

      <div className="relative mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="type-eyebrow text-[#285849]">
            {t({ id: 'Tentang Kawasan', en: 'About the Park' })}
          </p>
          <h2 className="type-section mt-4 text-[#202820]">
            {t({
              id: 'Alam, Tanpa Batas.',
              en: 'Nature, Beyond Boundaries.',
            })}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.7] text-[#3a4436]">
            {t({
              id: 'Ditetapkan sejak 1982, Taman Nasional Bromo Tengger Semeru menyatukan kaldera vulkanik aktif tertua di Jawa Timur, telaga pegunungan yang tenang, dan jalur pendakian tertinggi di Pulau Jawa — seluruhnya dijaga sebagai satu kesatuan ekosistem dan ruang hidup masyarakat Tengger.',
              en: 'Established in 1982, Bromo Tengger Semeru National Park unites one of East Java’s oldest active volcanic calderas, a tranquil highland lake, and the highest trekking route on Java — preserved as one continuous ecosystem and living homeland of the Tengger people.',
            })}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
