import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, toISODate } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import { getDayQuota } from '../../lib/quota';
import type { DestinationId } from '../../types/tnbts';

interface QuotaCalendarProps {
  destinationId: DestinationId;
  today: Date;
  selectedDate: Date | null;
  onSelect: (date: Date) => void;
}

export function QuotaCalendar({ destinationId, today, selectedDate, onSelect }: QuotaCalendarProps) {
  const { locale } = useLocale();
  const minDate = useMemo(() => today, [today]);
  const maxDate = useMemo(() => addDays(today, 30), [today]);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(minDate.getFullYear(), minDate.getMonth(), 1)
  );

  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const maxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

  const weekdays =
    locale === 'id'
      ? ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const monthLabel = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'long',
    year: 'numeric',
  }).format(viewMonth);

  const cells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = (firstDay.getDay() + 6) % 7;
    const out: Array<Date | null> = [];
    for (let i = 0; i < offset; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(new Date(year, month, d));
    return out;
  }, [viewMonth]);

  const canGoPrev =
    viewMonth.getFullYear() > minMonth.getFullYear() ||
    (viewMonth.getFullYear() === minMonth.getFullYear() && viewMonth.getMonth() > minMonth.getMonth());
  const canGoNext =
    viewMonth.getFullYear() < maxMonth.getFullYear() ||
    (viewMonth.getFullYear() === maxMonth.getFullYear() && viewMonth.getMonth() < maxMonth.getMonth());

  const minISO = toISODate(minDate);
  const maxISO = toISODate(maxDate);
  const selectedISO = selectedDate ? toISODate(selectedDate) : null;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e2ebe5] text-[#121b17] transition-colors hover:bg-[#e8f1ec] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-[15px] font-semibold capitalize text-[#121b17]">{monthLabel}</span>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e2ebe5] text-[#121b17] transition-colors hover:bg-[#e8f1ec] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1.5 grid grid-cols-7 text-center">
        {weekdays.map((d) => (
          <span key={d} className="py-1 text-[12px] font-semibold text-[#78827e]">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`e-${idx}`} className="h-14" />;
          const iso = toISODate(day);
          const outOfRange = iso < minISO || iso > maxISO;
          const quota = getDayQuota(destinationId, day);
          const disabled = outOfRange || quota.closed;
          const isSelected = iso === selectedISO;

          const dotColor = quota.closed
            ? 'bg-status-bad'
            : quota.status === 'hampir_penuh'
              ? 'bg-status-warn'
              : 'bg-status-ok';

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              className={`flex h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-[13.5px] font-medium tabular-nums transition-colors ${
                isSelected
                  ? 'bg-[#14342b] text-white'
                  : disabled
                    ? 'cursor-not-allowed text-[#cdd4d1]'
                    : 'text-[#121b17] hover:bg-[#e8f1ec]'
              }`}
            >
              <span>{day.getDate()}</span>
              {!outOfRange && (
                <span className={`flex items-center gap-1 text-[10.5px] ${isSelected ? 'text-white/80' : 'text-[#78827e]'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : dotColor}`} />
                  {quota.closed ? '—' : quota.remaining}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#78827e]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-status-ok" /> tersedia
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-status-warn" /> hampir penuh
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-status-bad" /> penuh / tutup
        </span>
      </div>
    </div>
  );
}
