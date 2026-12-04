import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { DESTINATIONS } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';
import type { DestinationId } from '../types/tnbts';

interface DestinationsSectionProps {
  onOpenDestination: (id: DestinationId) => void;
}

export function DestinationsSection({ onOpenDestination }: DestinationsSectionProps) {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  const bromo = DESTINATIONS[0];
  const regulo = DESTINATIONS[1];
  const semeru = DESTINATIONS[2];

  return (
    <section
      id="destinasi"
      className="mx-auto max-w-[1260px] px-5 pt-24 pb-24 sm:px-8 sm:pt-32 sm:pb-32 lg:px-10"
    >
      {/* Single Editorial Headline */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
        className="max-w-2xl"
      >
        <h2 className="type-section text-[#202820]">
          {t({
            id: 'Tiga kawasan dalam satu lanskap vulkanik purba.',
            en: 'Three sanctuaries across one ancient volcanic landscape.',
          })}
        </h2>
      </motion.div>

      {/* 01 — Gunung Bromo: Wide Panoramic Exhibition */}
      <motion.article
        initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.85, ease: EASE_EDITORIAL }}
        className="mt-14 grid grid-cols-1 items-end gap-8 lg:mt-16 lg:grid-cols-12 lg:gap-12"
      >
        <button
          type="button"
          onClick={() => onOpenDestination(bromo.id)}
          className="group block w-full overflow-hidden rounded-lg bg-[#e7eae1] text-left lg:col-span-8"
          aria-label={t(bromo.name)}
        >
          <div className="aspect-[16/10] w-full overflow-hidden">
            <img
              src={bromo.image}
              alt={t(bromo.imageAlt)}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </button>

        <div className="lg:col-span-4 lg:pb-2">
          <h3 className="type-destination text-[#202820]">
            {t(bromo.name)}
          </h3>
          <p className="mt-3 text-[16px] leading-[1.6] text-[#3a4436]">
            {t(bromo.tagline)}
          </p>
          <button
            type="button"
            onClick={() => onOpenDestination(bromo.id)}
            className="group mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#183f34] transition-colors hover:text-[#285849]"
          >
            <span>{t({ id: 'Lihat Kawasan', en: 'Explore Zone' })}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </motion.article>

      {/* 02 & 03 — Asymmetric Portrait Exhibition Pairing */}
      <div className="mt-20 grid grid-cols-1 gap-16 lg:mt-28 lg:grid-cols-12 lg:gap-12">
        {/* Ranu Regulo (Left 5 Cols) */}
        <motion.article
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.85, ease: EASE_EDITORIAL }}
          className="lg:col-span-5"
        >
          <button
            type="button"
            onClick={() => onOpenDestination(regulo.id)}
            className="group block w-full overflow-hidden rounded-lg bg-[#e7eae1] text-left"
            aria-label={t(regulo.name)}
          >
            <div className="aspect-[4/5] w-full overflow-hidden">
              <img
                src={regulo.image}
                alt={t(regulo.imageAlt)}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </button>

          <div className="mt-6 max-w-md">
            <h3 className="type-destination text-[#202820]">
              {t(regulo.name)}
            </h3>
            <p className="mt-2.5 text-[16px] leading-[1.6] text-[#3a4436]">
              {t(regulo.tagline)}
            </p>
            <button
              type="button"
              onClick={() => onOpenDestination(regulo.id)}
              className="group mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#183f34] transition-colors hover:text-[#285849]"
            >
              <span>{t({ id: 'Lihat Kawasan', en: 'Explore Zone' })}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </motion.article>

        {/* Gunung Semeru (Right 6 Cols, Offset Below) */}
        <motion.article
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.85, delay: 0.1, ease: EASE_EDITORIAL }}
          className="lg:col-span-6 lg:col-start-7 lg:mt-24"
        >
          <button
            type="button"
            onClick={() => onOpenDestination(semeru.id)}
            className="group block w-full overflow-hidden rounded-lg bg-[#e7eae1] text-left"
            aria-label={t(semeru.name)}
          >
            <div className="aspect-[4/5] w-full overflow-hidden sm:aspect-[5/6]">
              <img
                src={semeru.image}
                alt={t(semeru.imageAlt)}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </button>

          <div className="mt-6 max-w-md">
            <h3 className="type-destination text-[#202820]">
              {t(semeru.name)}
            </h3>
            <p className="mt-2.5 text-[16px] leading-[1.6] text-[#3a4436]">
              {t(semeru.tagline)}
            </p>
            <button
              type="button"
              onClick={() => onOpenDestination(semeru.id)}
              className="group mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#183f34] transition-colors hover:text-[#285849]"
            >
              <span>{t({ id: 'Lihat Kawasan', en: 'Explore Zone' })}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
