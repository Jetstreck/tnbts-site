import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, formatDateShort, toISODate } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';
import { getDayQuota } from '../lib/quota';
import type { DestinationId } from '../types/tnbts';

interface CalendarPopoverProps {
  destinationId: DestinationId;
  selectedDate: Date;
  today: Date;
  onSelectDate: (date: Date) => void;
}

export function CalendarPopover({
  destinationId,
  selectedDate,
  today,
  onSelectDate,
}: CalendarPopoverProps) {
  const { locale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const minDate = useMemo(() => addDays(today, 1), [today]);
  const maxDate = useMemo(() => addDays(today, 30), [today]);
  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const maxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const weekdays =
    locale === 'id'
      ? ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const monthLabel = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(viewMonth);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (firstDay.getDay() + 6) % 7;

    const cells: Array<Date | null> = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [viewMonth]);

  const canGoPrev =
    viewMonth.getFullYear() > minMonth.getFullYear() ||
    (viewMonth.getFullYear() === minMonth.getFullYear() &&
      viewMonth.getMonth() > minMonth.getMonth());

  const canGoNext =
    viewMonth.getFullYear() < maxMonth.getFullYear() ||
    (viewMonth.getFullYear() === maxMonth.getFullYear() &&
      viewMonth.getMonth() < maxMonth.getMonth());

  const selectedISO = toISODate(selectedDate);
  const minISO = toISODate(minDate);
  const maxISO = toISODate(maxDate);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex h-12 w-full items-center justify-between gap-3 rounded-lg border border-[#d8cdb7] bg-white px-3.5 text-left transition-colors hover:border-[#183f34] focus-visible:border-[#183f34]"
      >
        <span className="block truncate text-[15.5px] font-semibold text-[#202820]">
          {formatDateShort(selectedDate, locale)}
        </span>
        <CalendarDays className="h-4 w-4 shrink-0 text-[#285849]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t({
              id: 'Pilih tanggal kunjungan',
              en: 'Select visit date',
            })}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="absolute left-0 top-[calc(100%+8px)] z-40 w-[300px] rounded-xl border border-[#d8cdb7] bg-white p-4 shadow-[0_20px_48px_-12px_rgba(18,27,23,0.16)] sm:w-[316px]"
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() =>
                  setViewMonth(
                    (m) => new Date(m.getFullYear(), m.getMonth() - 1, 1)
                  )
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e2d3] text-[#202820] transition-colors hover:bg-[#e7eae1] disabled:cursor-not-allowed disabled:opacity-30"
                aria-label={t({ id: 'Bulan sebelumnya', en: 'Previous month' })}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="text-[15px] font-semibold capitalize text-[#202820]">
                {monthLabel}
              </span>

              <button
                type="button"
                disabled={!canGoNext}
                onClick={() =>
                  setViewMonth(
                    (m) => new Date(m.getFullYear(), m.getMonth() + 1, 1)
                  )
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e2d3] text-[#202820] transition-colors hover:bg-[#e7eae1] disabled:cursor-not-allowed disabled:opacity-30"
                aria-label={t({ id: 'Bulan berikutnya', en: 'Next month' })}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-1.5 grid grid-cols-7 text-center">
              {weekdays.map((day) => (
                <span
                  key={day}
                  className="py-1 text-[12.5px] font-semibold text-[#56604f]"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                if (!day) {
                  return <div key={`empty-${idx}`} className="h-11" />;
                }
                const iso = toISODate(day);
                const outOfRange = iso < minISO || iso > maxISO;
                const quota = outOfRange ? null : getDayQuota(destinationId, day);
                const disabled = outOfRange || !!quota?.closed;
                const isSelected = iso === selectedISO;
                const dotColor = !quota
                  ? null
                  : quota.closed
                    ? 'bg-status-bad'
                    : quota.status === 'hampir_penuh'
                      ? 'bg-status-warn'
                      : 'bg-status-ok';

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onSelectDate(day);
                      setOpen(false);
                    }}
                    className={`flex h-11 w-full flex-col items-center justify-center gap-1 rounded-lg text-[14px] font-medium tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-[#183f34] font-semibold text-white'
                        : disabled
                          ? 'cursor-not-allowed text-[#8c9186]'
                          : 'text-[#202820] hover:bg-[#e7eae1] hover:text-[#183f34]'
                    }`}
                  >
                    <span>{day.getDate()}</span>
                    {dotColor && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : dotColor}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#e6e2d3] pt-2.5 text-[11.5px] text-[#56604f]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-status-ok" />
                {t({ id: 'Tersedia', en: 'Available' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-status-warn" />
                {t({ id: 'Terbatas', en: 'Limited' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-status-bad" />
                {t({ id: 'Penuh', en: 'Full' })}
              </span>
            </div>

            <p className="mt-2 text-[12.5px] leading-[1.45] text-[#56604f]">
              {t({
                id: 'Pemesanan dibuka mulai besok hingga 30 hari ke depan.',
                en: 'Reservations open from tomorrow up to 30 days ahead.',
              })}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
