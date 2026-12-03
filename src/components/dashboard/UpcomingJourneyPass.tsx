import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import { DESTINATIONS, formatDateLong, formatIDR } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import type { Booking } from '../../types/dashboard';
import { StatusBadge } from './StatusBadge';

export function UpcomingJourneyPass({ booking }: { booking: Booking }) {
  const { locale } = useLocale();
  const dest = DESTINATIONS.find((d) => d.id === booking.destinationId) ?? DESTINATIONS[0];
  const visitDate = new Date(booking.visitDate);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#e2ebe5] bg-white sm:flex-row">
      <div className="relative h-36 w-full shrink-0 sm:h-auto sm:w-[40%]">
        <img
          src={dest.image}
          alt={locale === 'id' ? dest.name.id : dest.name.en}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent sm:bg-gradient-to-r sm:from-black/65 sm:via-black/5 sm:to-transparent" />
        <div className="absolute inset-x-4 bottom-3.5 sm:inset-x-5 sm:bottom-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/75">
            Kunjungan mendatang
          </p>
          <p className="font-editorial text-[1.5rem] leading-[1.1] text-white">
            {locale === 'id' ? dest.name.id : dest.name.en}
          </p>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
        <div
          aria-hidden
          className="absolute left-0 top-0 hidden h-full border-l border-dashed border-[#d8dfda] sm:block"
        />
        <div
          aria-hidden
          className="absolute -top-3 left-0 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-[#fafaf8] sm:block"
        />
        <div
          aria-hidden
          className="absolute -bottom-3 left-0 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-[#fafaf8] sm:block"
        />

        <div>
          <div className="flex items-center justify-between gap-3">
            <StatusBadge status={booking.status} />
            <span className="font-mono text-[12px] text-[#78827e]">{booking.id}</span>
          </div>

          <p className="mt-4 flex items-center gap-2 font-editorial text-[1.3rem] leading-tight text-[#121b17]">
            <Calendar className="h-4 w-4 shrink-0 text-[#235848]" />
            {formatDateLong(visitDate, locale)}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px] text-[#49524f]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#235848]" />
              Pintu {booking.entryGate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[#235848]" />
              {booking.participants.length} orang
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#e2ebe5] pt-4">
          <p className="text-[15px] font-semibold text-[#121b17]">{formatIDR(booking.total)}</p>
          <Link
            to={`/pengunjung/booking/${booking.id}`}
            className="rounded-full bg-[#14342b] px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
          >
            Lihat E-SIMAKSI
          </Link>
        </div>
      </div>
    </div>
  );
}
