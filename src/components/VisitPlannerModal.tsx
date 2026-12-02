import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  DESTINATIONS,
  PLAN_VISIT_CATEGORIES,
  formatDateLong,
} from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';
import type { DestinationId, PlanCategoryId } from '../types/tnbts';
import type { BookingSelection } from './BookingDock';

export type ActiveModalState =
  | { kind: 'closed' }
  | { kind: 'booking-confirm' }
  | { kind: 'destination'; destinationId: DestinationId }
  | { kind: 'info'; categoryId: PlanCategoryId }
  | { kind: 'auth'; mode: 'signin' | 'register' };

interface VisitPlannerModalProps {
  modal: ActiveModalState;
  selection: BookingSelection;
  onSelectDestinationForDock: (destinationId: DestinationId) => void;
  onScrollToBookingDock: () => void;
  onClose: () => void;
}

export function VisitPlannerModal({
  modal,
  selection,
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

  const activeDest =
    DESTINATIONS.find((d) => d.id === selection.destinationId) ?? DESTINATIONS[0];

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
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#cdd4d1] bg-white shadow-2xl"
          >
            {/* Booking Confirmation Handoff (from BookingDock "Lanjutkan") */}
            {modal.kind === 'booking-confirm' && (
              <div>
                <div className="flex items-start justify-between border-b border-[#e2ebe5] bg-[#f6f7f6] px-6 py-5">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1d4a3c]">
                      {t({ id: 'Rencana Kunjungan', en: 'Visit Summary' })}
                    </p>
                    <h3
                      id="tnbts-modal-title"
                      className="type-destination mt-1 text-[#121b17]"
                    >
                      {t(activeDest.name)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t({ id: 'Tutup dialog', en: 'Close dialog' })}
                    className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#cdd4d1] bg-white text-[#3f4944] transition-colors hover:bg-[#e8f1ec] hover:text-[#121b17]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  <div className="space-y-3 rounded-xl border border-[#e2ebe5] bg-[#fafaf8] p-4 text-[15px]">
                    <div className="flex items-center gap-2.5 text-[#121b17]">
                      <Calendar className="h-4 w-4 shrink-0 text-[#235848]" />
                      <span className="font-medium">
                        {formatDateLong(selection.visitDate, locale)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 border-t border-[#e2ebe5] pt-3 text-[#29322e]">
                      <Users className="h-4 w-4 shrink-0 text-[#235848]" />
                      <span>
                        {selection.visitors}{' '}
                        {t({ id: 'Orang', en: 'Visitors' })} ·{' '}
                        {selection.nationality.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 border-t border-[#e2ebe5] pt-3 text-[#29322e]">
                      <MapPin className="h-4 w-4 shrink-0 text-[#235848]" />
                      <span>
                        {t({ id: 'Pintu masuk:', en: 'Entry gates:' })}{' '}
                        {activeDest.gates.join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl bg-[#e8f1ec]/80 p-4 text-[14.5px] leading-[1.6] text-[#14342b]">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#14342b]" />
                    <p>
                      {t({
                        id: 'Pilihan destinasi dan tanggal Anda siap dilanjutkan ke langkah masuk akun, pengisian data rombongan, dan pembayaran pada halaman pemesanan berikutnya.',
                        en: 'Your destination and date selection is ready to continue to sign-in, group manifest entry, and payment on the dedicated booking pages.',
                      })}
                    </p>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-11 items-center rounded-full bg-[#14342b] px-5.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
                    >
                      {t({ id: 'Kembali ke Beranda', en: 'Back to Homepage' })}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Destination Detail View */}
            {modal.kind === 'destination' && inspectedDest && (
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#14342b]">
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
                  <p className="text-[16px] leading-[1.65] text-[#29322e]">
                    {t(inspectedDest.summary)}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#e2ebe5] py-3.5 text-[14.5px] text-[#29322e]">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <MapPin className="h-4 w-4 text-[#235848]" />
                      {inspectedDest.gates.join(' · ')}
                    </span>
                    <span className="text-[#a3aea7]">·</span>
                    <span>{t(inspectedDest.stayRange)}</span>
                  </div>

                  <div>
                    <p className="mb-3 text-[14px] font-semibold text-[#14342b]">
                      {t({
                        id: 'Yang perlu disiapkan',
                        en: 'Preparation requirements',
                      })}
                    </p>
                    <ul className="space-y-2.5">
                      {inspectedDest.requirements[locale].map((req) => (
                        <li
                          key={req}
                          className="flex items-start gap-2.5 text-[14.5px] leading-[1.55] text-[#29322e]"
                        >
                          <Check className="mt-1 h-4 w-4 shrink-0 text-[#235848]" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-11 items-center rounded-full border border-[#cdd4d1] px-5 text-[14.5px] font-medium text-[#29322e] transition-colors hover:bg-[#f6f7f6]"
                    >
                      {t({ id: 'Tutup', en: 'Close' })}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectDestinationForDock(inspectedDest.id)}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#14342b] px-5.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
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
                <div className="flex items-start justify-between border-b border-[#e2ebe5] bg-[#f6f7f6] px-6 py-5">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1d4a3c]">
                      {t({ id: 'Informasi Pengunjung', en: 'Visitor Guide' })}
                    </p>
                    <h3
                      id="tnbts-modal-title"
                      className="type-destination mt-1 text-[#121b17]"
                    >
                      {t(inspectedCategory.title)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t({ id: 'Tutup dialog', en: 'Close dialog' })}
                    className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#cdd4d1] bg-white text-[#3f4944] transition-colors hover:bg-[#e8f1ec] hover:text-[#121b17]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  <ul className="space-y-3">
                    {inspectedCategory.details[locale].map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 text-[15.5px] leading-[1.6] text-[#29322e]"
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#235848]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-10.5 items-center rounded-full border border-[#cdd4d1] px-5 text-[14.5px] font-medium text-[#29322e] transition-colors hover:bg-[#f6f7f6]"
                    >
                      {t({ id: 'Tutup', en: 'Close' })}
                    </button>
                    <button
                      type="button"
                      onClick={onScrollToBookingDock}
                      className="inline-flex h-10.5 items-center gap-2 rounded-full bg-[#14342b] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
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

            {/* Sign-in / Registration Notice */}
            {modal.kind === 'auth' && (
              <div>
                <div className="flex items-start justify-between border-b border-[#e2ebe5] bg-[#f6f7f6] px-6 py-5">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1d4a3c]">
                      {modal.mode === 'register'
                        ? t({ id: 'Pendaftaran Akun', en: 'Account Registration' })
                        : t({ id: 'Portal Pemohon', en: 'Applicant Portal' })}
                    </p>
                    <h3
                      id="tnbts-modal-title"
                      className="type-destination mt-1 text-[#121b17]"
                    >
                      {modal.mode === 'register'
                        ? t({
                            id: 'Buat Akun Pemohon SIMAKSI',
                            en: 'Register SIMAKSI Account',
                          })
                        : t({
                            id: 'Masuk untuk Melanjutkan Pemesanan',
                            en: 'Sign In to Continue Booking',
                          })}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label={t({ id: 'Tutup dialog', en: 'Close dialog' })}
                    className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#cdd4d1] bg-white text-[#3f4944] transition-colors hover:bg-[#e8f1ec] hover:text-[#121b17]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  <div className="flex items-start gap-3 rounded-xl bg-[#e8f1ec]/80 p-4 text-[14.5px] leading-[1.6] text-[#14342b]">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#14342b]" />
                    <p>
                      {t({
                        id: 'Halaman masuk akun, pendaftaran, dan pembayaran akan dilanjutkan setelah desain beranda publik ini disetujui.',
                        en: 'Sign-in, registration, and payment pages will be developed in the next phase after this public homepage is approved.',
                      })}
                    </p>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex h-10.5 items-center rounded-full bg-[#14342b] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
                    >
                      {t({ id: 'Kembali ke Beranda', en: 'Back to Homepage' })}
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
