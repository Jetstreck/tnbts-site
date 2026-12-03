import { Link } from 'react-router-dom';
import { ShieldCheck, Undo2 } from 'lucide-react';
import { DESTINATIONS, formatIDR } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import { useDashboard } from '../../lib/dashboardStore';
import { EmptyState } from '../../components/dashboard/EmptyState';

const REFUND_STATUS_LABEL: Record<string, string> = {
  diajukan: 'Diajukan',
  diproses: 'Diproses',
  selesai: 'Selesai',
};

export function RefundPage() {
  const { locale } = useLocale();
  const { bookings, refundRequests } = useDashboard();

  const eligible = bookings.filter((b) => b.status === 'dibatalkan' && !b.refundRequestId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Refund</h1>
          <p className="mt-1.5 max-w-md text-[15px] text-[#49524f]">
            Refund hanya untuk booking yang sudah dibayar lalu dibatalkan Balai karena force
            majeure.
          </p>
        </div>
        {eligible[0] && (
          <Link
            to={`/pengunjung/booking/${eligible[0].id}`}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#14342b] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
          >
            Ajukan refund
          </Link>
        )}
      </div>

      <div className="flex items-start gap-3 border-l-[3px] border-[#285849] bg-[#e8f1ec]/60 py-3.5 pl-4 pr-4 text-[13.5px] leading-[1.5] text-[#14342b] sm:pr-5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Pengajuan refund diproses oleh Balai Besar TNBTS setelah verifikasi pembatalan. Anda
          dapat memantau statusnya di halaman ini.
        </p>
      </div>

      {refundRequests.length === 0 ? (
        <EmptyState
          icon={Undo2}
          title="Belum ada pengajuan refund"
          description={
            eligible.length > 0
              ? 'Ada booking yang dapat diajukan refund.'
              : 'Tidak ada booking yang memenuhi syarat refund saat ini.'
          }
          actionLabel={eligible.length > 0 ? 'Lihat booking' : 'Pesan tiket'}
          actionTo={eligible.length > 0 ? `/pengunjung/booking/${eligible[0]?.id}` : '/pengunjung/pesan'}
        />
      ) : (
        <div className="divide-y divide-[#e2ebe5]">
          {refundRequests.map((r) => {
            const booking = bookings.find((b) => b.id === r.bookingId);
            const dest = booking
              ? DESTINATIONS.find((d) => d.id === booking.destinationId)
              : undefined;
            return (
              <Link
                key={r.id}
                to={`/pengunjung/booking/${r.bookingId}`}
                className="flex items-center justify-between gap-4 py-4 transition-colors first:pt-0 hover:bg-[#f9faf8] sm:-mx-3 sm:px-3"
              >
                <div>
                  <p className="font-editorial text-[1.05rem] text-[#121b17]">
                    {dest ? (locale === 'id' ? dest.name.id : dest.name.en) : r.bookingId}
                  </p>
                  <p className="mt-0.5 font-mono text-[12px] text-[#78827e]">{r.bookingId}</p>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-semibold text-[#121b17]">{formatIDR(r.amount)}</p>
                  <p className="mt-0.5 text-[12.5px] text-[#78827e]">
                    {REFUND_STATUS_LABEL[r.status]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
