import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, MapPin, ShieldAlert, Ticket } from 'lucide-react';
import { PLAN_VISIT_CATEGORIES } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';
import type { PlanCategoryId } from '../types/tnbts';

interface VisitorInfoSectionProps {
  onSelectCategory: (id: PlanCategoryId) => void;
}

const CATEGORY_ICONS: Record<PlanCategoryId, typeof MapPin> = {
  'how-to-get-there': MapPin,
  regulations: ShieldAlert,
  safety: Compass,
  ticketing: Ticket,
};

export function VisitorInfoSection({ onSelectCategory }: VisitorInfoSectionProps) {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="cara-pesan"
      className="mx-auto max-w-[1260px] px-5 py-24 sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Editorial Anchor */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
          className="lg:col-span-4"
        >
          <h2 className="type-section-sm text-[#202820]">
            {t({ id: 'Rencanakan Kunjungan', en: 'Plan Your Visit' })}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#3a4436]">
            {t({
              id: 'Panduan praktis sebelum memasuki kawasan taman nasional.',
              en: 'Essential guidance before entering the national park.',
            })}
          </p>
        </motion.div>

        {/* Right Clean Editorial Index */}
        <div className="divide-y divide-[#e6e2d3] border-y border-[#e6e2d3] lg:col-span-7 lg:col-start-6">
          {PLAN_VISIT_CATEGORIES.map((item, idx) => {
            const Icon = CATEGORY_ICONS[item.id];
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE_EDITORIAL }}
                onClick={() => onSelectCategory(item.id)}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:bg-[#f1efe6]/60 sm:px-2"
              >
                <div className="flex items-start gap-4">
                  <Icon className="mt-1 h-5 w-5 shrink-0 text-[#183f34]" strokeWidth={1.75} />
                  <div>
                    <h3 className="text-[18px] font-semibold text-[#202820] transition-colors group-hover:text-[#183f34]">
                      {t(item.title)}
                    </h3>
                    <p className="mt-1 text-[15px] leading-[1.55] text-[#56604f]">
                      {t(item.shortLine)}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4.5 w-4.5 shrink-0 text-[#56604f] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#183f34]" />
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
