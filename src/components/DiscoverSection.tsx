import { motion, useReducedMotion } from 'motion/react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';

export function DiscoverSection() {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="jelajah"
      className="bg-[#14342b] py-24 text-white sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Focal Statement */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
            className="lg:col-span-5"
          >
            <h2 className="type-section text-white">
              {t({
                id: 'Keagungan alam dan warisan budaya Tengger.',
                en: 'Wilderness shaped by fire and Tengger heritage.',
              })}
            </h2>
            <p className="mt-6 max-w-md text-[17px] leading-[1.65] text-[#e6efe9]">
              {t({
                id: 'Kawasan konservasi di Jawa Timur yang menyatukan kaldera vulkanik purba, keanekaragaman hayati pegunungan, dan ruang hidup sakral masyarakat Suku Tengger.',
                en: 'A protected highland biosphere uniting ancient volcanic calderas, endemic montane flora, and the living spiritual traditions of the Tengger people.',
              })}
            </p>
          </motion.div>

          {/* Single Strong Landscape Focal Point */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.9, ease: EASE_EDITORIAL }}
            className="overflow-hidden rounded-lg bg-[#0d261f] lg:col-span-7"
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src="/images/hero-semeru.jpg"
                alt={t({
                  id: 'Lanskap Gunung Semeru menjulang di atas dataran tinggi Jawa Timur saat senja',
                  en: 'Mount Semeru rising majestically over the East Java highlands at twilight',
                })}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
