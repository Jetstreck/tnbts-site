import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, MapPin, X } from 'lucide-react';
import { DESTINATIONS, PLAN_VISIT_CATEGORIES } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';
import type { DestinationId, PlanCategoryId } from '../types/tnbts';

export type ActiveModalState =
  | { kind: 'closed' }
  | { kind: 'destination'; destinationId: DestinationId }
  | { kind: 'info'; categoryId: PlanCategoryId };

interface VisitPlannerModalProps {
  modal: ActiveModalState;
  onSelectDestinationForDock: (destinationId: DestinationId) => void;
  onScrollToBookingDock: () => void;
  onClose: () => void;
}

export function VisitPlannerModal({
  modal,
  onSelectDestinationForDock,
  onScrollToBookingDock,
  onClose,
}: VisitPlannerModalProps) {
  const { locale, t } = useLocale();
  const isOpen = modal.kind !== 'closed';

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const inspectedDest =
    modal.kind === 'destination'
      ? DESTINATIONS.find((d) => d.id === modal.destinationId) ?? DESTINATIONS[0]
      : null;

  const inspectedCategory =
    modal.kind === 'info'
      ? PLAN_VISIT_CATEGORIES.find((c) => c.id === modal.categoryId) ??
        PLAN_VISIT_CATEGORIES[0]
      : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tnbts-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#d8cdb7] bg-white shadow-2xl"
          >
            {/* Destination Detail View */}
            {modal.kind === 'destination' && inspectedDest && (
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#183f34]">
                  <img
                    src={inspectedDest.image}
                    alt={t(inspectedDest.imageAlt)}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t({ id: 'Tutup dialog', en: 'Close dialog' })}
                    className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-4 left-6 right-6 text-white">
                    <h3
                      id="tnbts-modal-title"
                      className="type-destination text-white"
                    >
                      {t(inspectedDest.name)}
                    </h3>
                  </div>
                </div>

                <div className="space-y-5 p-6">
                  <p className="text-[16px] leading-[1.65] text-[#3a4436]">
                    {t(inspectedDest.summary)}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#e6e2d3] py-3.5 text-[14.5px] text-[#3a4436]">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <MapPin className="h-4 w-4 text-[#285849]" />
                      {inspectedDest.gates.join(' · ')}
                    </span>
                    <span className="text-[#8c9186]">·</span>
                    <span>{t(inspectedDest.stayRange)}</span>
                  </div>

                  <div>
                    <p className="mb-3 text-[14px] font-semibold text-[#183f34]">
                      {t({
                        id: 'Yang perlu disiapkan',
                        en: 'Preparation requirements',
                      })}
                    </p>
                    <ul className="space-y-2.5">
                      {inspectedDest.requirements[locale].map((req) => (
                        <li
                          key={req}
                          className="flex items-start gap-2.5 text-[14.5px] leading-[1.55] text-[#3a4436]"
                        >
                          <Check className="mt-1 h-4 w-4 shrink-0 text-[#285849]" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-11 items-center rounded-full border border-[#d8cdb7] px-5 text-[14.5px] font-medium text-[#3a4436] transition-colors hover:bg-[#f1efe6]"
                    >
                      {t({ id: 'Tutup', en: 'Close' })}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDestinationForDock(inspectedDest.id)}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#183f34] px-5.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#285849]"
                    >
                      <span>
                        {t({ id: 'Pilih Tanggal Kunjungan', en: 'Choose Visit Date' })}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Visitor Information Category View */}
            {modal.kind === 'info' && inspectedCategory && (
              <div>
                <div className="flex items-start justify-between border-b border-[#e6e2d3] bg-[#f1efe6] px-6 py-5">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#285849]">
                      {t({ id: 'Informasi Pengunjung', en: 'Visitor Guide' })}
                    </p>
                    <h3
                      id="tnbts-modal-title"
                      className="type-destination mt-1 text-[#202820]"
                    >
                      {t(inspectedCategory.title)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t({ id: 'Tutup dialog', en: 'Close dialog' })}
                    className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#d8cdb7] bg-white text-[#56604f] transition-colors hover:bg-[#e7eae1] hover:text-[#202820]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  <ul className="space-y-3">
                    {inspectedCategory.details[locale].map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 text-[15.5px] leading-[1.6] text-[#3a4436]"
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#285849]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-10.5 items-center rounded-full border border-[#d8cdb7] px-5 text-[14.5px] font-medium text-[#3a4436] transition-colors hover:bg-[#f1efe6]"
                    >
                      {t({ id: 'Tutup', en: 'Close' })}
                    </button>
                    <button
                      type="button"
                      onClick={onScrollToBookingDock}
                      className="inline-flex h-10.5 items-center gap-2 rounded-full bg-[#183f34] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#285849]"
                    >
                      <span>
                        {t({ id: 'Mulai Pemesanan', en: 'Start Booking' })}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
