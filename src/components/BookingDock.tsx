import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, Minus, Plus } from 'lucide-react';
import { DESTINATIONS } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';
import type { DestinationId, VisitorNationality } from '../types/tnbts';
import { CalendarPopover } from './CalendarPopover';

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
  const { t } = useLocale();
  const [destOpen, setDestOpen] = useState(false);
  const destRef = useRef<HTMLDivElement>(null);

  const activeDest =
    DESTINATIONS.find((d) => d.id === selection.destinationId) ?? DESTINATIONS[0];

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
      <div className="rounded-2xl border border-[#cdd4d1] bg-white shadow-[0_24px_60px_-28px_rgba(13,38,31,0.18)]">
        {/* Clean Editorial Header */}
        <div className="flex flex-col justify-between gap-2 border-b border-[#e2ebe5] px-5 py-5 sm:flex-row sm:items-baseline sm:px-7">
          <h2 className="font-editorial text-[1.9rem] leading-[1.12] tracking-[-0.02em] text-[#121b17] sm:text-[2.2rem]">
            {t({ id: 'Rencanakan Kunjungan', en: 'Plan Your Visit' })}
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[#29322e]">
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
            <label className="mb-1.5 block text-[14px] font-semibold text-[#121b17]">
              {t({ id: 'Destinasi', en: 'Destination' })}
            </label>
            <button
              type="button"
              onClick={() => setDestOpen((v) => !v)}
              aria-expanded={destOpen}
              aria-haspopup="listbox"
              className="flex h-12 w-full items-center justify-between gap-3 rounded-lg border border-[#cdd4d1] bg-white px-3.5 text-left transition-colors hover:border-[#14342b]"
            >
              <span className="block truncate text-[15.5px] font-medium text-[#121b17]">
                {t(activeDest.name)}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#3f4944] transition-transform duration-200 ${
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
                  className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 divide-y divide-[#e2ebe5] overflow-hidden rounded-xl border border-[#cdd4d1] bg-white shadow-[0_20px_48px_-12px_rgba(18,27,23,0.16)]"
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
                              ? 'bg-[#e8f1ec] text-[#14342b]'
                              : 'hover:bg-[#f6f7f6]'
                          }`}
                        >
                          <span className="block text-[15px] font-semibold">
                            {t(dest.name)}
                          </span>
                          <span className="mt-0.5 block text-[13.5px] text-[#3f4944]">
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
            <label className="mb-1.5 block text-[14px] font-semibold text-[#121b17]">
              {t({ id: 'Tanggal kunjungan', en: 'Visit date' })}
            </label>
            <CalendarPopover
              selectedDate={selection.visitDate}
              today={today}
              onSelectDate={(visitDate) => onChange({ ...selection, visitDate })}
            />
          </div>

          {/* 3. Visitor Count & Category */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-3">
            <div>
              <label className="mb-1.5 block text-[14px] font-semibold text-[#121b17]">
                {t({ id: 'Pengunjung', en: 'Visitors' })}
              </label>
              <div className="flex h-12 items-center justify-between rounded-lg border border-[#cdd4d1] bg-white px-2">
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...selection,
                      visitors: Math.max(1, selection.visitors - 1),
                    })
                  }
                  disabled={selection.visitors <= 1}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#121b17] transition-colors hover:bg-[#e8f1ec] disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label={t({
                    id: 'Kurangi jumlah pengunjung',
                    en: 'Decrease visitor count',
                  })}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="text-[15.5px] font-semibold tabular-nums text-[#121b17]">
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#121b17] transition-colors hover:bg-[#e8f1ec] disabled:cursor-not-allowed disabled:opacity-35"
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
              <label className="mb-1.5 block text-[14px] font-semibold text-[#121b17]">
                {t({ id: 'Kategori', en: 'Category' })}
              </label>
              <div className="grid h-12 grid-cols-2 rounded-lg border border-[#cdd4d1] bg-[#f6f7f6] p-1">
                {(['wni', 'wna'] as const).map((nat) => {
                  const active = selection.nationality === nat;
                  return (
                    <button
                      key={nat}
                      type="button"
                      onClick={() => onChange({ ...selection, nationality: nat })}
                      className={`rounded-md text-[13.5px] font-semibold uppercase transition-all ${
                        active
                          ? 'bg-[#14342b] text-white'
                          : 'text-[#3f4944] hover:text-[#121b17]'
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
              className="group flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#14342b] px-4 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#1d4a3c]"
            >
              <span>{t({ id: 'Lanjutkan', en: 'Continue' })}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
