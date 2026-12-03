import { Link } from 'react-router-dom';
import { AlertTriangle, Compass, MessageCircleWarning, Ticket } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { useDashboard } from '../../lib/dashboardStore';
import { Notice } from '../../components/dashboard/Notice';
import { UpcomingJourneyPass } from '../../components/dashboard/UpcomingJourneyPass';

const AREA_STATUS = [
  {
    name: 'Gunung Bromo',
    state: 'Buka',
    tone: 'ok' as const,
    note: 'Ikuti batas aman di sekitar kawah yang dipasang petugas.',
  },
  {
    name: 'Pendakian Semeru',
    state: 'Terbatas',
    tone: 'warn' as const,
    note: 'Pendakian via Ranu Pani sampai batas yang ditetapkan Balai.',
  },
  {
    name: 'Ranu Regulo',
    state: 'Buka',
    tone: 'ok' as const,
    note: 'Check-in area berkemah paling lambat 16.00 WIB.',
  },
];

const STEPS = [
  {
    title: 'Pilih destinasi & tanggal',
    desc: 'Cek kuota yang masih tersedia untuk tanggal rencana kunjungan, tanpa perlu membuat akun terlebih dahulu.',
  },
  {
    title: 'Identitas anggota & SOP',
    desc: 'Isi data ketua dan anggota rombongan (KTP/paspor), lengkapi persyaratan site, dan setujui tata tertib konservasi kawasan.',
  },
  {
    title: 'Pembayaran PNBP resmi',
    desc: 'Bayar lewat Virtual Account, kartu debit/kredit, atau QRIS Bank Mandiri sebelum batas waktu. Konfirmasi otomatis.',
  },
  {
    title: 'Terbitkan E-SIMAKSI digital',
    desc: 'Simpan QR e-tiket di ponsel. Petugas Balai Besar memindainya di pos pintu masuk bersama KTP/paspor ketua rombongan.',
  },
];

export function OverviewPage() {
  const { user } = useAuth();
  const { profile, bookings, requestRefund } = useDashboard();

  const firstName = user?.name.split(' ')[0] ?? '';
  const now = Date.now();

  const upcoming = bookings
    .filter((b) => b.status === 'terkonfirmasi' && new Date(b.visitDate).getTime() >= now)
    .sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime())[0];

  const needsAction = bookings.filter(
    (b) => b.status === 'dibatalkan' && b.cancelReason && !b.refundRequestId
  );

  return (
    <div className="space-y-10">
      {/* Welcome masthead */}
      <section className="relative overflow-hidden rounded-2xl bg-[#14342b]">
        <div className="grid sm:grid-cols-[1fr_minmax(0,280px)]">
          <div className="flex flex-col justify-center gap-4 px-6 py-7 sm:px-8 sm:py-9">
            <div>
              <h1 className="font-editorial text-[1.9rem] leading-[1.08] text-white sm:text-[2.2rem]">
                Halo, {firstName}
              </h1>
              <p className="mt-2 text-[14.5px] text-white/75">
                Kelola kunjungan Anda ke kawasan TNBTS.
              </p>
            </div>
            <Link
              to="/pengunjung/pesan"
              className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-semibold text-[#14342b] transition-colors hover:bg-[#e8f1ec]"
            >
              <Ticket className="h-4 w-4" />
              Pesan tiket
            </Link>
          </div>
          <div className="relative hidden sm:block">
            <img
              src="/images/hero-bromo-caldera.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#14342b] via-[#14342b]/20 to-transparent" />
          </div>
        </div>
      </section>

      {/* Status kawasan hari ini — inline rail, not boxed cards */}
      <section>
        <h2 className="font-editorial text-[1.3rem] text-[#121b17]">Status kawasan hari ini</h2>
        <div className="mt-4 divide-y divide-[#e2ebe5] sm:flex sm:divide-x sm:divide-y-0">
          {AREA_STATUS.map((area) => (
            <div key={area.name} className="py-3 first:pt-0 sm:flex-1 sm:px-5 sm:py-0 sm:first:pl-0 sm:last:pr-0">
              <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-semibold text-[#121b17]">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    area.tone === 'ok' ? 'bg-status-ok' : 'bg-status-warn'
                  }`}
                />
                {area.name}
                <span className={area.tone === 'ok' ? 'text-status-ok' : 'text-status-warn'}>
                  {area.state}
                </span>
              </p>
              <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[#78827e]">{area.note}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="space-y-3">
        {!profile.whatsappVerified && (
          <Notice tone="warn" icon={MessageCircleWarning}>
            <span className="font-semibold">Nomor WhatsApp belum terverifikasi.</span> Diperlukan
            untuk memesan pendakian Semeru dan menerima info penting kunjungan.{' '}
            <Link to="/pengunjung/profil" className="font-semibold underline underline-offset-2">
              Verifikasi sekarang
            </Link>
          </Notice>
        )}

        {needsAction.map((b) => (
          <Notice key={b.id} tone="bad" icon={AlertTriangle}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                <span className="font-semibold">Booking dibatalkan karena {b.cancelReason}.</span>{' '}
                <span className="font-mono text-[12.5px]">{b.id}</span>
              </span>
              <button
                type="button"
                onClick={() => requestRefund(b.id, b.cancelReason ?? '')}
                className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-status-bad ring-1 ring-inset ring-status-bad/30 transition-colors hover:bg-status-bad hover:text-white"
              >
                Ajukan refund
              </button>
            </div>
          </Notice>
        ))}
      </div>

      {/* Kunjungan mendatang — the signature "travel pass" moment */}
      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-[1.3rem] text-[#121b17]">Kunjungan mendatang</h2>
          <Link
            to="/pengunjung/booking"
            className="text-[13.5px] font-semibold text-[#14342b] hover:underline"
          >
            Semua booking
          </Link>
        </div>
        <div className="mt-4">
          {upcoming ? (
            <UpcomingJourneyPass booking={upcoming} />
          ) : (
            <div className="relative flex min-h-[220px] flex-col items-start justify-end overflow-hidden rounded-2xl p-6 sm:p-8">
              <img
                src="/images/dest-ranu-regulo.jpg"
                alt=""
                className="absolute inset-0 h-full w-full object-cover grayscale"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/10" />
              <div className="relative">
                <Compass className="h-6 w-6 text-white/80" />
                <p className="mt-3 font-editorial text-[1.4rem] text-white">
                  Belum ada kunjungan mendatang.
                </p>
                <p className="mt-1.5 max-w-sm text-[13.5px] leading-[1.5] text-white/80">
                  Rencanakan perjalanan Anda berikutnya ke Bromo, Semeru, atau Ranu Regulo.
                </p>
                <Link
                  to="/pengunjung/pesan"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13.5px] font-semibold text-[#14342b] transition-colors hover:bg-[#e8f1ec]"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  Pesan tiket sekarang
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Tahapan reservasi — connected process, not four identical boxes */}
      <section>
        <h2 className="font-editorial text-[1.3rem] text-[#121b17]">Tahapan reservasi SIMAKSI digital</h2>
        <p className="mt-1.5 text-[14px] text-[#78827e]">
          Empat langkah dari memilih tanggal sampai masuk kawasan.
        </p>

        <div className="relative mt-7 hidden sm:grid sm:grid-cols-4 sm:gap-6">
          <div className="absolute left-0 right-0 top-4 h-px bg-[#e2ebe5]" />
          {STEPS.map((step, i) => (
            <div key={step.title} className="relative">
              <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#14342b] text-[13.5px] font-semibold text-white">
                {i + 1}
              </div>
              <p className="mt-3.5 text-[14.5px] font-semibold text-[#121b17]">{step.title}</p>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[#78827e]">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-6 space-y-6 sm:hidden">
          <div className="absolute left-4 top-1 bottom-1 w-px bg-[#e2ebe5]" />
          {STEPS.map((step, i) => (
            <div key={step.title} className="relative flex gap-4">
              <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#14342b] text-[13.5px] font-semibold text-white">
                {i + 1}
              </div>
              <div className="pt-0.5">
                <p className="text-[14.5px] font-semibold text-[#121b17]">{step.title}</p>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[#78827e]">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
