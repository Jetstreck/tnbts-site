import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban } from 'lucide-react';
import { DESTINATIONS, formatDateLong, formatIDR } from '../../data/tnbtsData';
import { useAdminDashboard } from '../../lib/adminStore';
import {
  PAYMENT_LABEL,
  PAYMENT_STYLE,
  STATUS_LABEL,
  STATUS_STYLE,
} from './AdminBookingListPage';

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function AdminBookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, cancelBooking } = useAdminDashboard();
  const booking = state.bookings.find((b) => b.id === id);

  if (!booking) {
    return (
      <div className="space-y-4">
        <Link to="/admin/booking" className="inline-flex items-center gap-1.5 text-[13.5px] text-[#49524f] hover:text-[#121b17]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Booking
        </Link>
        <p className="py-10 text-center text-[14px] text-[#78827e]">
          Booking dengan kode "{id}" tidak ditemukan.
        </p>
      </div>
    );
  }

  const dest = DESTINATIONS.find((d) => d.id === booking.destinationId);

  const handleCancel = () => {
    const reason = window.prompt('Alasan pembatalan booking ini:', 'Dibatalkan oleh admin');
    if (reason === null) return;
    if (!reason.trim()) {
      window.alert('Alasan pembatalan tidak boleh kosong.');
      return;
    }
    if (!window.confirm(`Batalkan booking ${booking.id}? Tindakan ini tidak dapat diurungkan.`)) return;
    cancelBooking(booking.id, reason.trim());
  };

  return (
    <div className="space-y-6">
      <Link to="/admin/booking" className="inline-flex items-center gap-1.5 text-[13.5px] text-[#49524f] hover:text-[#121b17]">
        <ArrowLeft className="h-3.5 w-3.5" />
        Booking
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-editorial text-[1.9rem] text-[#121b17]">{booking.id}</h1>
          <p className="mt-1.5 text-[15px] text-[#49524f]">
            {dest?.name.id} · {formatDateLong(new Date(booking.visitDate), 'id')}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap ${STATUS_STYLE[booking.status]}`}
            >
              {STATUS_LABEL[booking.status]}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap ${PAYMENT_STYLE[booking.paymentStatus]}`}
            >
              Bayar: {PAYMENT_LABEL[booking.paymentStatus]}
            </span>
          </div>
        </div>
        {booking.status !== 'dibatalkan' && (
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-status-bad/30 px-4 text-[13px] font-semibold text-status-bad transition-colors hover:bg-status-bad-bg"
          >
            <Ban className="h-3.5 w-3.5" />
            Batalkan booking
          </button>
        )}
      </div>

      {booking.status === 'dibatalkan' && booking.cancelReason && (
        <p className="rounded-lg border border-status-bad/20 bg-status-bad-bg px-4 py-3 text-[13px] text-status-bad">
          Dibatalkan: {booking.cancelReason}
        </p>
      )}

      <div className="grid grid-cols-2 gap-5 rounded-2xl border border-[#e2ebe5] bg-white p-5 text-[13.5px] sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <p className="text-[#78827e]">Kunjungan</p>
          <p className="mt-1 font-medium text-[#121b17]">
            {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(
              new Date(booking.visitDate)
            )}
          </p>
        </div>
        <div>
          <p className="text-[#78827e]">Pintu masuk</p>
          <p className="mt-1 font-medium text-[#121b17]">{booking.entryGate}</p>
        </div>
        <div>
          <p className="text-[#78827e]">Peserta</p>
          <p className="mt-1 font-medium text-[#121b17]">{booking.participants.length} orang</p>
        </div>
        <div>
          <p className="text-[#78827e]">Total</p>
          <p className="mt-1 font-medium text-[#121b17]">{formatIDR(booking.total)}</p>
        </div>
        <div>
          <p className="text-[#78827e]">Metode</p>
          <p className="mt-1 font-medium text-[#121b17]">{booking.paymentMethod}</p>
        </div>
        <div>
          <p className="text-[#78827e]">Dibayar</p>
          <p className="mt-1 font-medium text-[#121b17]">
            {booking.paidAt ? formatDateTime(booking.paidAt) : '—'}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <p className="text-[14.5px] font-semibold text-[#121b17]">Peserta ({booking.participants.length} orang)</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                <th className="py-2 pr-4 font-medium">Nama & identitas</th>
                <th className="py-2 pr-4 font-medium">Lahir</th>
                <th className="py-2 font-medium">Telepon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {booking.participants.map((p, i) => (
                <tr key={i}>
                  <td className="py-2.5 pr-4">
                    <p className="flex items-center gap-2 font-medium text-[#121b17]">
                      {p.name}
                      {p.isLeader && (
                        <span className="rounded-full bg-[#e8f1ec] px-2 py-0.5 text-[11px] font-semibold text-[#14342b]">
                          Ketua
                        </span>
                      )}
                    </p>
                    <p className="text-[12px] text-[#78827e]">
                      {p.nationality.toUpperCase()} {p.nikMasked}
                    </p>
                  </td>
                  <td className="py-2.5 pr-4 text-[#49524f]">
                    {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(
                      new Date(p.birthDate)
                    )}{' '}
                    · {p.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </td>
                  <td className="py-2.5 text-[#49524f]">{p.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Pemesan</p>
          <dl className="mt-3 space-y-2 text-[13.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-[#78827e]">Akun</dt>
              <dd className="font-medium text-[#121b17]">
                {booking.participants[0].name} ({booking.accountRef})
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#78827e]">Email</dt>
              <dd className="font-medium text-[#121b17]">{booking.accountEmail}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#78827e]">Dibuat</dt>
              <dd className="font-medium text-[#121b17]">{formatDateTime(booking.createdAt)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Rincian biaya</p>
          <div className="mt-3 space-y-2 text-[13.5px]">
            {booking.pricing.map((line, i) => (
              <div key={i} className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[#121b17]">{line.label}</p>
                  <p className="text-[12px] text-[#78827e]">{line.detail}</p>
                </div>
                <p className="shrink-0 font-medium tabular-nums text-[#121b17]">{formatIDR(line.amount)}</p>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-[#e2ebe5] pt-2 font-semibold text-[#121b17]">
              <span>Total</span>
              <span className="tabular-nums">{formatIDR(booking.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <p className="text-[14.5px] font-semibold text-[#121b17]">Riwayat pemindaian</p>
        {booking.scans.length === 0 ? (
          <p className="mt-2 text-[13.5px] text-[#78827e]">Belum pernah dipindai di pintu masuk.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {booking.scans.map((s, i) => (
              <div key={i} className="flex items-center justify-between text-[13.5px]">
                <p className="text-[#121b17]">{s.gateName}</p>
                <p className="text-[#78827e]">
                  {formatDateTime(s.scannedAt)} · oleh @{s.scannedBy}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="text-[13.5px] text-[#49524f] hover:text-[#121b17]"
      >
        ← Kembali
      </button>
    </div>
  );
}
