import { motion, useReducedMotion } from 'motion/react';
import { OFFICIAL_ANNOUNCEMENTS } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';

export function LatestInfoSection() {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();
  const items = OFFICIAL_ANNOUNCEMENTS.slice(0, 3);

  return (
    <section
      id="informasi"
      className="border-t border-[#e6e2d3] bg-[#f1efe6] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-16"
        >
          <div className="lg:col-span-4">
            <h2 className="type-section-sm text-[#202820]">
              {t({ id: 'Informasi Terkini', en: 'Latest Information' })}
            </h2>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            {items.length > 0 ? (
              <ul className="divide-y divide-[#d8cdb7]/70 border-y border-[#d8cdb7]/70">
                {items.map((item) => (
                  <li key={item.id} className="py-5">
                    <p className="text-[13.5px] font-medium text-[#56604f]">
                      {item.date}
                    </p>
                    <h3 className="mt-1 text-[17px] font-semibold text-[#202820]">
                      {t(item.title)}
                    </h3>
                    {item.summary && (
                      <p className="mt-1 text-[15px] leading-[1.6] text-[#3a4436]">
                        {t(item.summary)}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="border-y border-[#d8cdb7]/70 py-6">
                <p className="text-[16px] leading-[1.6] text-[#3a4436]">
                  {t({
                    id: 'Belum ada pengumuman atau pembatasan operasional terbaru yang diterbitkan saat ini.',
                    en: 'There are currently no new operational announcements or access advisories.',
                  })}
                </p>
                <p className="mt-2 text-[14.5px] text-[#56604f]">
                  {t({
                    id: 'Pertanyaan resmi dapat dikirimkan ke helpdesk@tnbts.menlhk.go.id.',
                    en: 'Official inquiries may be directed to helpdesk@tnbts.menlhk.go.id.',
                  })}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
