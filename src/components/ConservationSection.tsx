import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';

interface ConservationSectionProps {
  onLearnMore: () => void;
}

export function ConservationSection({ onLearnMore }: ConservationSectionProps) {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  const principles = [
    {
      title: { id: 'Bawa Kembali Sampah Anda', en: 'Pack It In, Pack It Out' },
      body: {
        id: 'Tidak ada tempat pembuangan di dalam kawasan. Setiap sampah anorganik wajib dibawa kembali keluar taman nasional.',
        en: 'There are no waste facilities inside the park boundary. All inorganic waste must be carried back out by every visitor.',
      },
    },
    {
      title: { id: 'Lindungi Edelweiss Jawa', en: 'Protect the Javan Edelweiss' },
      body: {
        id: 'Anaphalis javanica, bunga abadi khas pegunungan tinggi Jawa, dilindungi undang-undang dan dilarang dipetik atau dirusak.',
        en: 'Anaphalis javanica, the alpine everlasting flower endemic to Java’s highlands, is legally protected and must never be picked or disturbed.',
      },
    },
    {
      title: { id: 'Hormati Ruang Sakral Tengger', en: 'Respect Tengger Sacred Ground' },
      body: {
        id: 'Pura Luhur Poten dan titik-titik upacara adat adalah ruang hidup spiritual masyarakat Tengger, bukan sekadar latar foto.',
        en: 'Pura Luhur Poten and its ceremonial grounds are living spiritual spaces for the Tengger people, not a photo backdrop.',
      },
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#153f34] py-24 text-white sm:py-32">
      <img
        src="/images/hero-bromo-crater.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.22]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#153f34]/60 via-[#153f34]/85 to-[#153f34]" />

      <div className="relative mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
          className="max-w-2xl"
        >
          <p className="type-eyebrow text-[#a8b9a6]">
            {t({ id: 'Konservasi', en: 'Conservation' })}
          </p>
          <h2 className="type-section mt-4 text-white">
            {t({
              id: 'Lindungi kawasan ini, untuk yang mendatang.',
              en: 'Protect this place, for the ones who follow.',
            })}
          </h2>
          <p className="mt-5 max-w-lg text-[16.5px] leading-[1.7] text-white/85">
            {t({
              id: 'TNBTS adalah kawasan konservasi, bukan taman hiburan. Setiap kunjungan membawa tanggung jawab untuk menjaga kaldera, hutan pegunungan, dan warisan budaya Tengger tetap utuh.',
              en: 'TNBTS is a conservation area, not a theme park. Every visit carries the responsibility to keep its caldera, montane forest, and Tengger cultural heritage intact.',
            })}
          </p>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.85, delay: 0.1, ease: EASE_EDITORIAL }}
          className="mt-14 grid grid-cols-1 gap-8 border-t border-white/15 pt-10 sm:grid-cols-3 sm:gap-10"
        >
          {principles.map((item) => (
            <div key={item.title.en}>
              <h3 className="text-[17px] font-semibold text-white">
                {t(item.title)}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.65] text-white/78">
                {t(item.body)}
              </p>
            </div>
          ))}
        </motion.div>

        <div className="mt-12">
          <button
            type="button"
            onClick={onLearnMore}
            className="group inline-flex items-center gap-2 text-[15px] font-semibold text-white transition-colors hover:text-[#a8b9a6]"
          >
            <span>
              {t({
                id: 'Baca ketentuan pengunjung lengkap',
                en: 'Read the full visitor regulations',
              })}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}
