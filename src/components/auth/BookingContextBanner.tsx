import { Calendar, MapPin } from 'lucide-react';
import { DESTINATIONS, formatDateLong } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import type { BookingSelection } from '../BookingDock';

interface BookingContextBannerProps {
  selection: BookingSelection;
}

export function BookingContextBanner({ selection }: BookingContextBannerProps) {
  const { locale, t } = useLocale();
  const dest =
    DESTINATIONS.find((d) => d.id === selection.destinationId) ?? DESTINATIONS[0];

  return (
    <div className="mb-7 flex items-start gap-3 rounded-xl bg-[#e8f1ec]/80 p-4 text-[13.5px] leading-[1.55] text-[#14342b]">
      <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-semibold">{t(dest.name)}</p>
        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[#1d4a3c]">
          <Calendar className="h-3.5 w-3.5" />
          {formatDateLong(selection.visitDate, locale)}
        </p>
        <p className="mt-1.5 text-[#1d4a3c]">
          {t({
            id: 'Pemesanan Anda akan dilanjutkan setelah proses ini selesai.',
            en: 'Your booking will continue once this is complete.',
          })}
        </p>
      </div>
    </div>
  );
}
