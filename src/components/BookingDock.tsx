import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, Minus, Plus } from 'lucide-react';
import { DESTINATIONS, formatDateLong } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';
import { getDayQuota, type DayQuota } from '../lib/quota';
import type { BilingualText, DestinationId, VisitorNationality } from '../types/tnbts';
import { CalendarPopover } from './CalendarPopover';

function quotaStatusMeta(quota: DayQuota): { barClass: string; label: BilingualText } {
  if (quota.closed || quota.status === 'penuh') {
    return { barClass: 'bg-status-bad', label: { id: 'Penuh', en: 'Full' } };
  }
  if (quota.status === 'hampir_penuh') {
    return { barClass: 'bg-status-warn', label: { id: 'Terbatas', en: 'Limited' } };
  }
  return { barClass: 'bg-status-ok', label: { id: 'Tersedia', en: 'Available' } };
}

export interface BookingSelection {
  destinationId: DestinationId;
  visitDate: Date;
  visitors: number;
  nationality: VisitorNationality;
}

interface BookingDockProps {
  selection: BookingSelection;
  today: Date;
  onChange: (next: BookingSelection) => void;
  onProceed: () => void;
}

export function BookingDock({
  selection,
  today,
  onChange,
  onProceed,
}: BookingDockProps) {
  const { t, locale } = useLocale();
  const [destOpen, setDestOpen] = useState(false);
  const destRef = useRef<HTMLDivElement>(null);

  const activeDest =
    DESTINATIONS.find((d) => d.id === selection.destinationId) ?? DESTINATIONS[0];

  const quota = getDayQuota(selection.destinationId, selection.visitDate);
  const percentUsed = quota.max > 0 ? Math.round((1 - quota.remaining / quota.max) * 100) : 0;
  const statusMeta = quotaStatusMeta(quota);

  useEffect(() => {
    if (!destOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (destRef.current && !destRef.current.contains(e.target as Node)) {
        setDestOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDestOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [destOpen]);

  return (
    <section
      id="booking-dock"
      aria-label={t({
        id: 'Rencanakan kunjungan dan pemesanan tiket',
        en: 'Plan your visit and ticket booking',
      })}
      className="relative z-30 mx-auto -mt-12 max-w-[1260px] px-4 sm:-mt-14 sm:px-8 lg:px-10"
    >
      <div className="rounded-2xl border border-[#d8cdb7] bg-white shadow-[0_24px_60px_-28px_rgba(13,38,31,0.18)]">
        {/* Clean Editorial Header */}
        <div className="flex flex-col justify-between gap-2 border-b border-[#e6e2d3] px-5 py-5 sm:flex-row sm:items-baseline sm:px-7">
          <h2 className="font-editorial text-[1.9rem] leading-[1.12] tracking-[-0.02em] text-[#202820] sm:text-[2.2rem]">
            {t({ id: 'Rencanakan Kunjungan', en: 'Plan Your Visit' })}
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[#3a4436]">
            {t({
              id: 'Pilih kawasan dan tanggal kedatangan tanpa perlu masuk akun terlebih dahulu.',
              en: 'Choose your destination and visit date before signing in.',
            })}
          </p>
        </div>

        {/* Booking Entry Controls */}
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-7 lg:grid-cols-12 lg:items-end lg:gap-4">
          {/* 1. Destination Selector */}
          <div ref={destRef} className="relative lg:col-span-4">
            <label className="mb-1.5 block text-[14px] font-semibold text-[#202820]">
              {t({ id: 'Destinasi', en: 'Destination' })}
            </label>
            <button
              type="button"
              onClick={() => setDestOpen((v) => !v)}
              aria-expanded={destOpen}
              aria-haspopup="listbox"
              className="flex h-12 w-full items-center justify-between gap-3 rounded-lg border border-[#d8cdb7] bg-white px-3.5 text-left transition-colors hover:border-[#183f34]"
            >
              <span className="block truncate text-[15.5px] font-medium text-[#202820]">
                {t(activeDest.name)}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#56604f] transition-transform duration-200 ${
                  destOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {destOpen && (
                <motion.ul
                  role="listbox"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                  className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 divide-y divide-[#e6e2d3] overflow-hidden rounded-xl border border-[#d8cdb7] bg-white shadow-[0_20px_48px_-12px_rgba(18,27,23,0.16)]"
                >
                  {DESTINATIONS.map((dest) => {
                    const selected = dest.id === selection.destinationId;
                    return (
                      <li key={dest.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onChange({ ...selection, destinationId: dest.id });
                            setDestOpen(false);
                          }}
                          className={`block w-full px-4 py-3 text-left transition-colors ${
                            selected
                              ? 'bg-[#e7eae1] text-[#183f34]'
                              : 'hover:bg-[#f1efe6]'
                          }`}
                        >
                          <span className="block text-[15px] font-semibold">
                            {t(dest.name)}
                          </span>
                          <span className="mt-0.5 block text-[13.5px] text-[#56604f]">
                            {t(dest.stayRange)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* 2. Visit Date */}
          <div className="lg:col-span-3">
            <label className="mb-1.5 block text-[14px] font-semibold text-[#202820]">
              {t({ id: 'Tanggal kunjungan', en: 'Visit date' })}
            </label>
            <CalendarPopover
              destinationId={selection.destinationId}
              selectedDate={selection.visitDate}
              today={today}
              onSelectDate={(visitDate) => onChange({ ...selection, visitDate })}
            />
          </div>

          {/* 3. Visitor Count & Category */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-3">
            <div>
              <label className="mb-1.5 block text-[14px] font-semibold text-[#202820]">
                {t({ id: 'Pengunjung', en: 'Visitors' })}
              </label>
              <div className="flex h-12 items-center justify-between rounded-lg border border-[#d8cdb7] bg-white px-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...selection,
                      visitors: Math.max(1, selection.visitors - 1),
                    })
                  }
                  disabled={selection.visitors <= 1}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#202820] transition-colors hover:bg-[#e7eae1] disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label={t({
                    id: 'Kurangi jumlah pengunjung',
                    en: 'Decrease visitor count',
                  })}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-[15.5px] font-semibold tabular-nums text-[#202820]">
                  {selection.visitors}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...selection,
                      visitors: Math.min(8, selection.visitors + 1),
                    })
                  }
                  disabled={selection.visitors >= 8}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#202820] transition-colors hover:bg-[#e7eae1] disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label={t({
                    id: 'Tambah jumlah pengunjung',
                    en: 'Increase visitor count',
                  })}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[14px] font-semibold text-[#202820]">
                {t({ id: 'Kategori', en: 'Category' })}
              </label>
              <div className="grid h-12 grid-cols-2 rounded-lg border border-[#d8cdb7] bg-[#f1efe6] p-1">
                {(['wni', 'wna'] as const).map((nat) => {
                  const active = selection.nationality === nat;
                  return (
                    <button
                      key={nat}
                      type="button"
                      onClick={() => onChange({ ...selection, nationality: nat })}
                      className={`rounded-md text-[13.5px] font-semibold uppercase transition-all ${
                        active
                          ? 'bg-[#183f34] text-white'
                          : 'text-[#56604f] hover:text-[#202820]'
                      }`}
                    >
                      {nat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Continue Action */}
          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={onProceed}
              disabled={quota.closed}
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#183f34] px-4 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#285849] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#183f34]"
            >
              <span>{t({ id: 'Lanjutkan', en: 'Continue' })}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* 5. Daily Quota Availability */}
        <div className="border-t border-[#e6e2d3] px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#56604f]">
                {t({ id: 'Ketersediaan kuota harian', en: 'Daily quota availability' })}
              </p>
              <p className="mt-1 text-[14.5px] font-medium text-[#202820]">
                {t(activeDest.name)} · {formatDateLong(selection.visitDate, locale)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-semibold text-white ${statusMeta.barClass}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
              {t(statusMeta.label)}
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[1.6rem] font-semibold tabular-nums text-[#183f34]">
                {quota.closed ? 0 : quota.remaining}
                <span className="ml-1.5 text-[13px] font-normal text-[#56604f]">
                  {t({ id: `sisa dari ${quota.max} kuota`, en: `remaining of ${quota.max} quota` })}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e6e2d3]">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${statusMeta.barClass}`}
              style={{ width: `${Math.min(100, Math.max(0, percentUsed))}%` }}
            />
          </div>

          {quota.closed && (
            <p className="mt-3 text-[13px] text-status-bad">
              {t({
                id: 'Kuota tanggal ini sudah penuh. Pilih tanggal lain untuk melanjutkan.',
                en: 'This date is fully booked. Choose another date to continue.',
              })}
            </p>
          )}

          <p className="mt-3 text-[12px] leading-[1.5] text-[#78827e]">
            {t({
              id: 'Kuota ini adalah simulasi perkiraan ketersediaan, bukan data reservasi resmi real-time.',
              en: 'This quota is a simulated availability estimate, not official real-time reservation data.',
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
