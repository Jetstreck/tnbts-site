import { motion, useReducedMotion } from 'motion/react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';
import type { BilingualText } from '../types/tnbts';

interface ExperienceEntry {
  id: string;
  image: string;
  imageAlt: BilingualText;
  eyebrow: BilingualText;
  title: BilingualText;
  body: BilingualText;
}

const EXPERIENCES: ExperienceEntry[] = [
  {
    id: 'volcanic-landscapes',
    image: '/images/hero-bromo-caldera.jpg',
    imageAlt: {
      id: 'Cahaya keemasan menyapu kaldera Bromo dengan Gunung Batok dan Semeru mengepul di kejauhan',
      en: 'Golden light sweeping across the Bromo caldera, with Mount Batok and a smoking Semeru in the distance',
    },
    eyebrow: { id: 'Lanskap Vulkanik', en: 'Volcanic Landscapes' },
    title: {
      id: 'Kaldera purba yang masih bernapas.',
      en: 'An ancient caldera that still breathes.',
    },
    body: {
      id: 'Lautan Pasir seluas ribuan hektare mengelilingi kawah aktif Bromo — hamparan abu vulkanik yang berubah warna seiring cahaya fajar.',
      en: 'Thousands of hectares of volcanic sand encircle Bromo’s active crater — a shifting canvas of ash and light that changes with every sunrise.',
    },
  },
  {
    id: 'highland-lakes',
    image: '/images/hero-ranu-regulo.jpg',
    imageAlt: {
      id: 'Danau Ranu Kumbolo berwarna toska dikelilingi punggungan berkabut di jalur pendakian Semeru',
      en: 'Turquoise waters of Lake Ranu Kumbolo ringed by misty ridgelines along the Semeru trail',
    },
    eyebrow: { id: 'Telaga Pegunungan', en: 'Highland Lakes' },
    title: {
      id: 'Keheningan di ketinggian 2.300 meter.',
      en: 'Stillness at 2,300 meters.',
    },
    body: {
      id: 'Ranu Regulo dan Ranu Kumbolo menawarkan jeda dari jalur vulkanik — air tenang yang menjadi tempat berkemah dan beristirahat bagi para pendaki.',
      en: 'Ranu Regulo and Ranu Kumbolo offer a pause from the volcanic trail — calm waters that serve as rest points and campsites for trekkers.',
    },
  },
  {
    id: 'tengger-heritage',
    image: '/images/hero-bromo-crater.jpg',
    imageAlt: {
      id: 'Panorama kaldera Bromo di bawah langit biru cerah, kawasan tempat Pura Luhur Poten berdiri',
      en: 'The Bromo caldera under a clear blue sky, the wider landscape where Pura Luhur Poten stands',
    },
    eyebrow: { id: 'Warisan Tengger', en: 'Tengger Heritage' },
    title: {
      id: 'Ruang hidup, bukan latar wisata.',
      en: 'A living homeland, not a backdrop.',
    },
    body: {
      id: 'Setiap tahun, masyarakat Tengger menggelar Upacara Yadnya Kasada di Pura Luhur Poten — melarung hasil bumi ke kawah sebagai wujud syukur kepada Sang Hyang Widhi.',
      en: 'Each year, the Tengger people hold the Yadnya Kasada ceremony at Pura Luhur Poten — offering harvests into the crater in gratitude to Sang Hyang Widhi.',
    },
  },
];

export function ExperiencesSection() {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="pengalaman" className="bg-[#153f34] py-24 text-white sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
          className="max-w-xl"
        >
          <p className="type-eyebrow text-[#a8b9a6]">
            {t({ id: 'Pengalaman', en: 'Experiences' })}
          </p>
          <h2 className="type-section mt-4 text-white">
            {t({
              id: 'Keagungan alam dan warisan budaya Tengger.',
              en: 'Wilderness shaped by fire and Tengger heritage.',
            })}
          </h2>
        </motion.div>

        <div className="mt-16 space-y-20 lg:mt-20 lg:space-y-28">
          {EXPERIENCES.map((item, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <motion.article
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.85, ease: EASE_EDITORIAL }}
                className={`grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14`}
              >
                <div
                  className={`overflow-hidden rounded-lg bg-[#0d2d25] lg:col-span-7 ${
                    reversed ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={t(item.imageAlt)}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className={`lg:col-span-5 ${reversed ? 'lg:order-1' : ''}`}>
                  <p className="type-eyebrow text-[#a8b9a6]">{t(item.eyebrow)}</p>
                  <h3 className="type-destination mt-3 text-white">{t(item.title)}</h3>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.68] text-white/82">
                    {t(item.body)}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
