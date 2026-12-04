import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from 'react-qr-code';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Download,
  IdCard,
  ScanLine,
  Sun,
  WifiOff,
} from 'lucide-react';
import { DESTINATIONS, formatDateLong, formatIDR } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import { useDashboard } from '../../lib/dashboardStore';
import { StatusBadge } from '../../components/dashboard/StatusBadge';
import { QuotaCalendar } from '../../components/dashboard/QuotaCalendar';

const ARRIVAL_TIPS = [
  { icon: IdCard, text: 'Siapkan KTP/paspor asli ketua rombongan untuk dicocokkan petugas.' },
  { icon: Sun, text: 'Naikkan kecerahan layar agar QR cepat terbaca.' },
  { icon: WifiOff, text: 'Sinyal di kawasan bisa lemah. Unduh E-SIMAKSI atau buka halaman ini sebelum berangkat.' },
  { icon: ScanLine, text: 'QR hanya bisa dipindai satu kali dan hanya pada tanggal kunjungan.' },
];

export function BookingDetailPage() {
  const { id } = useParams();
  const { locale } = useLocale();
  const { bookings, refundRequests, requestRefund, rescheduleBooking } = useDashboard();
  const [refundNote, setRefundNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [reschedulePickerOpen, setReschedulePickerOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState<Date | null>(null);
  const [rescheduleError, setRescheduleError] = useState('');
  const rescheduleToday = useMemo(() => new Date(), []);

  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
    return (
      <div className="space-y-4">
        <Link to="/pengunjung/booking" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#49524f] hover:text-[#121b17]">
          <ArrowLeft className="h-3.5 w-3.5" /> Booking saya
        </Link>
        <p className="text-[14.5px] text-[#78827e]">Booking tidak ditemukan.</p>
      </div>
    );
  }

  const dest = DESTINATIONS.find((d) => d.id === booking.destinationId) ?? DESTINATIONS[0];
  const visitDate = new Date(booking.visitDate);
  const daysLeft = Math.ceil((visitDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const refund = refundRequests.find((r) => r.id === booking.refundRequestId);
  const leader = booking.participants.find((p) => p.isLeader) ?? booking.participants[0];
  const canReschedule = booking.destinationId === 'bromo' && booking.status === 'terkonfirmasi';

  const handleConfirmReschedule = () => {
    if (!rescheduleDate) return;
    const ok = rescheduleBooking(booking.id, rescheduleDate.toISOString());
    if (!ok) {
      setRescheduleError(
        `Kuota tanggal ini tidak mencukupi untuk ${booking.participants.length} orang. Pilih tanggal lain.`
      );
      return;
    }
    setReschedulePickerOpen(false);
    setRescheduleDate(null);
    setRescheduleError('');
  };

  return (
    <div className="space-y-8">
      <Link
        to="/pengunjung/booking"
        className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#49524f] hover:text-[#121b17]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Booking saya
      </Link>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-editorial text-[1.9rem] text-[#121b17]">
            {locale === 'id' ? dest.name.id : dest.name.en}
          </h1>
          <StatusBadge status={booking.status} suffix={booking.cancelReason} />
        </div>
        <p className="mt-1.5 text-[14.5px] text-[#78827e]">
          {formatDateLong(visitDate, locale)} <span className="font-mono">{booking.id}</span>
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-8">
          {booking.status === 'terkonfirmasi' && (
            <div className="overflow-hidden rounded-2xl bg-white">
              <div className="relative h-32 overflow-hidden bg-[#0c0d0c] sm:h-36">
                <img src={dest.image} alt="" className="h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/20" />
                <div className="absolute inset-x-5 bottom-3.5 flex items-end justify-between">
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-white/75">
                      E-SIMAKSI
                    </p>
                    <p className="font-editorial text-[1.3rem] text-white">
                      {locale === 'id' ? dest.name.id : dest.name.en}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-[12.5px] font-semibold text-[#14342b]">
                    {daysLeft > 0 ? `${daysLeft} hari lagi` : 'Hari ini'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 px-6 py-8">
                <div className="rounded-lg border border-[#e2ebe5] p-3">
                  <QRCode value={booking.id} size={176} />
                </div>
                <p className="font-mono text-[15px] font-semibold text-[#121b17]">{booking.id}</p>
                <p className="text-center text-[13px] text-[#78827e]">
                  Berlaku hanya {formatDateLong(visitDate, locale)}, satu kali pindai
                </p>
              </div>

              {/* Ticket-stub seam */}
              <div className="relative mx-5 border-t border-dashed border-[#d8dfda]">
                <div className="absolute -left-3 top-0 h-6 w-6 -translate-y-1/2 rounded-full bg-[#fafaf8]" />
                <div className="absolute -right-3 top-0 h-6 w-6 -translate-y-1/2 rounded-full bg-[#fafaf8]" />
              </div>

              <div className="grid grid-cols-2 gap-4 px-6 py-5 text-[14px]">
                <div>
                  <p className="text-[12.5px] text-[#78827e]">Tanggal</p>
                  <p className="mt-0.5 font-medium text-[#121b17]">
                    {new Date(booking.visitDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div>
                  <p className="text-[12.5px] text-[#78827e]">Pintu masuk</p>
                  <p className="mt-0.5 font-medium text-[#121b17]">{booking.entryGate}</p>
                </div>
                <div>
                  <p className="text-[12.5px] text-[#78827e]">Ketua rombongan</p>
                  <p className="mt-0.5 font-medium text-[#121b17]">{leader?.name}</p>
                </div>
                <div>
                  <p className="text-[12.5px] text-[#78827e]">Peserta</p>
                  <p className="mt-0.5 font-medium text-[#121b17]">{booking.participants.length} orang</p>
                </div>
              </div>

              <div className="border-t border-[#e2ebe5] p-4">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#cdd4d1] text-[14px] font-semibold text-[#121b17] transition-colors hover:bg-[#f6f7f6]"
                >
                  <Download className="h-4 w-4" />
                  Unduh E-SIMAKSI (PDF)
                </button>
              </div>
            </div>
          )}

          {canReschedule && (
            <section className="rounded-2xl bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 font-editorial text-[1.1rem] text-[#121b17]">
                    <CalendarClock className="h-4 w-4 text-[#78827e]" />
                    Jadwal ulang kunjungan
                  </h2>
                  <p className="mt-1 text-[13px] text-[#78827e]">
                    Pindahkan tanggal kunjungan Bromo sesuai sisa kuota — tanpa biaya tambahan atau
                    pengembalian dana.
                  </p>
                </div>
                {!reschedulePickerOpen && (
                  <button
                    type="button"
                    onClick={() => setReschedulePickerOpen(true)}
                    className="h-10 shrink-0 rounded-full border border-[#cdd4d1] px-4 text-[13.5px] font-semibold text-[#121b17] transition-colors hover:bg-[#f6f7f6]"
                  >
                    Jadwal ulang
                  </button>
                )}
              </div>

              {reschedulePickerOpen && (
                <div className="mt-4">
                  <QuotaCalendar
                    destinationId="bromo"
                    today={rescheduleToday}
                    selectedDate={rescheduleDate}
                    onSelect={(d) => {
                      setRescheduleDate(d);
                      setRescheduleError('');
                    }}
                  />
                  {rescheduleError && <p className="mt-3 text-[13px] text-status-bad">{rescheduleError}</p>}
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmReschedule}
                      disabled={!rescheduleDate}
                      className="h-10 rounded-full bg-[#14342b] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Konfirmasi tanggal baru
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReschedulePickerOpen(false);
                        setRescheduleDate(null);
                        setRescheduleError('');
                      }}
                      className="h-10 rounded-full border border-[#cdd4d1] px-5 text-[13.5px] font-semibold text-[#49524f] transition-colors hover:bg-[#f6f7f6]"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}

              {booking.rescheduledFrom && !reschedulePickerOpen && (
                <p className="mt-3 text-[12.5px] text-[#78827e]">
                  Dijadwalkan ulang dari {formatDateLong(new Date(booking.rescheduledFrom), locale)}.
                </p>
              )}
            </section>
          )}

          {booking.status === 'terkonfirmasi' && (
            <section>
              <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Saat tiba di pintu masuk</h2>
              <ul className="mt-4 space-y-3.5">
                {ARRIVAL_TIPS.map((tip) => (
                  <li key={tip.text} className="flex items-start gap-3 text-[14px] leading-[1.5] text-[#49524f]">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#e8f1ec] text-[#14342b]">
                      <tip.icon className="h-3.5 w-3.5" />
                    </span>
                    {tip.text}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {booking.status === 'dibatalkan' && (
            <section className="border-l-[3px] border-status-bad bg-status-bad-bg/60 py-4 pl-4 pr-4 sm:pr-5">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold text-status-bad">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Booking dibatalkan {booking.cancelReason ? `karena ${booking.cancelReason}` : ''}
              </h2>
              <p className="mt-1.5 text-[14px] leading-[1.5] text-status-bad">
                Booking ini dibatalkan oleh Balai Besar. Dana yang sudah dibayarkan dapat diajukan refund.
              </p>

              {refund ? (
                <div className="mt-4 rounded-lg bg-white/70 p-4 text-[14px] text-[#121b17]">
                  <p className="font-semibold">Pengajuan refund terkirim</p>
                  <p className="mt-1 text-[13.5px] text-[#49524f]">
                    Status: {refund.status === 'diajukan' ? 'Diajukan' : refund.status === 'diproses' ? 'Diproses' : 'Selesai'} ·{' '}
                    {formatIDR(refund.amount)}
                  </p>
                </div>
              ) : submitted ? null : (
                <div className="mt-4 space-y-3">
                  <textarea
                    value={refundNote}
                    onChange={(e) => setRefundNote(e.target.value)}
                    placeholder="Catatan tambahan (opsional)"
                    rows={3}
                    className="w-full rounded-lg border border-[#cdd4d1] bg-white p-3 text-[14px] text-[#121b17] placeholder:text-[#a3aea7] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      requestRefund(booking.id, booking.cancelReason ?? (refundNote || 'Pembatalan oleh Balai'));
                      setSubmitted(true);
                    }}
                    className="h-11 rounded-full bg-[#14342b] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
                  >
                    Ajukan refund
                  </button>
                </div>
              )}
            </section>
          )}

          {booking.status === 'selesai' && (
            <p className="text-[14.5px] font-medium text-[#121b17]">
              Tiket ini sudah digunakan pada {formatDateLong(visitDate, locale)}.
            </p>
          )}

          <section>
            <h2 className="font-editorial text-[1.2rem] text-[#121b17]">
              Peserta <span className="font-sans text-[15px] font-normal text-[#78827e]">{booking.participants.length} orang</span>
            </h2>
            <div className="mt-3 divide-y divide-[#e2ebe5]">
              {booking.participants.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
                  <div>
                    <p className="flex items-center gap-2 text-[14.5px] font-medium text-[#121b17]">
                      {p.name}
                      {p.isLeader && (
                        <span className="rounded-full bg-[#e8f1ec] px-2 py-0.5 text-[11.5px] font-semibold text-[#14342b]">
                          Ketua
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 font-mono text-[12.5px] text-[#78827e]">
                      {p.nik.slice(0, 4)} •••• •••• {p.nik.slice(-4)}
                    </p>
                  </div>
                  <div className="text-right text-[13px] text-[#78827e]">
                    <p className="font-medium text-[#49524f]">{p.nationality.toUpperCase()}</p>
                    <p>{p.gender === 'P' ? 'Perempuan' : 'Laki-laki'}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="h-fit rounded-2xl bg-white p-6">
          <h2 className="font-editorial text-[1.1rem] text-[#121b17]">Rincian biaya</h2>
          <div className="mt-3 space-y-3">
            {booking.pricing.map((line) => (
              <div key={line.label} className="flex items-start justify-between gap-3 text-[14px]">
                <div>
                  <p className="text-[#121b17]">{line.label}</p>
                  <p className="text-[12.5px] text-[#78827e]">{line.detail}</p>
                </div>
                <p className="shrink-0 font-medium text-[#121b17]">{formatIDR(line.amount)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[#e2ebe5] pt-3">
            <p className="font-semibold text-[#121b17]">Total</p>
            <p className="text-[16px] font-semibold text-[#121b17]">{formatIDR(booking.total)}</p>
          </div>

          <h2 className="mt-6 border-t border-[#e2ebe5] pt-5 font-editorial text-[1.1rem] text-[#121b17]">Status</h2>
          <dl className="mt-3 grid grid-cols-2 gap-4 text-[13.5px]">
            <div>
              <dt className="text-[#78827e]">Status booking</dt>
              <dd className="mt-1"><StatusBadge status={booking.status} /></dd>
            </div>
            <div>
              <dt className="text-[#78827e]">Pembayaran</dt>
              <dd className="mt-1 font-medium text-[#121b17]">{booking.paidAt ? 'Lunas' : '—'}</dd>
            </div>
            <div>
              <dt className="text-[#78827e]">Metode</dt>
              <dd className="mt-1 font-medium text-[#121b17]">{booking.paymentMethod ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-[#78827e]">Dibuat</dt>
              <dd className="mt-1 font-medium text-[#121b17]">
                {new Date(booking.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
