import { Link } from 'react-router-dom';
import { Calendar, Car, MapPin, Users } from 'lucide-react';
import { DESTINATIONS, formatDateShort, formatIDR } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import type { Booking } from '../../types/dashboard';
import { StatusBadge } from './StatusBadge';

function actionFor(booking: Booking): string {
  if (booking.status === 'terkonfirmasi') return 'Lihat E-SIMAKSI';
  if (booking.status === 'menunggu_bayar') return 'Lanjutkan pembayaran';
  if (booking.status === 'dibatalkan' && !booking.refundRequestId) return 'Ajukan refund';
  return 'Lihat detail';
}

export function BookingCard({ booking }: { booking: Booking }) {
  const { locale } = useLocale();
  const dest = DESTINATIONS.find((d) => d.id === booking.destinationId) ?? DESTINATIONS[0];
  const vehicleCount = booking.vehicle.jeep + booking.vehicle.motorcycle;

  return (
    <Link
      to={`/pengunjung/booking/${booking.id}`}
      className="group flex flex-col gap-4 py-5 transition-colors first:pt-0 last:pb-0 hover:bg-[#f9faf8] sm:flex-row sm:items-center sm:gap-5 sm:px-3 sm:first:pt-5 sm:last:pb-5 sm:-mx-3"
    >
      <img
        src={dest.image}
        alt={locale === 'id' ? dest.name.id : dest.name.en}
        className="h-32 w-full shrink-0 rounded-lg object-cover sm:h-16 sm:w-20"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-editorial text-[1.1rem] leading-tight text-[#121b17]">
              {locale === 'id' ? dest.name.id : dest.name.en}
            </p>
            <p className="mt-0.5 font-mono text-[12px] text-[#78827e]">{booking.id}</p>
          </div>
          <StatusBadge status={booking.status} suffix={booking.cancelReason} />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-[#49524f]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#235848]" />
            {formatDateShort(new Date(booking.visitDate), locale)}
            {booking.days > 1 ? `, ${booking.days} hari` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#235848]" />
            Pintu {booking.entryGate}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#235848]" />
            {booking.participants.length} orang
          </span>
          {vehicleCount > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Car className="h-3.5 w-3.5 text-[#235848]" />
              {vehicleCount} kendaraan
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5">
        <p className="font-semibold text-[#121b17]">{formatIDR(booking.total)}</p>
        <span className="text-[13.5px] font-semibold text-[#14342b] underline-offset-2 group-hover:underline">
          {actionFor(booking)}
        </span>
      </div>
    </Link>
  );
}
