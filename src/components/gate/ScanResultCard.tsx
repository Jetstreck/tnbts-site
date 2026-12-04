import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import {
  CheckCircle2,
  Clock,
  RefreshCcw,
  ReceiptText,
  UserPlus,
  Users,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type { ScanOutcome } from '../../lib/gateStore';
import { useGateOps } from '../../lib/gateOpsStore';
import { formatIDR } from '../../data/tnbtsData';

const STATUS_CONFIG: Record<
  ScanOutcome['status'],
  { label: string; icon: LucideIcon; border: string; bg: string; fg: string }
> = {
  valid: {
    label: 'Tiket valid — akses diberikan',
    icon: CheckCircle2,
    border: 'border-status-ok',
    bg: 'bg-status-ok-bg',
    fg: 'text-status-ok',
  },
  expired: {
    label: 'Tiket kedaluwarsa',
    icon: Clock,
    border: 'border-status-warn',
    bg: 'bg-status-warn-bg',
    fg: 'text-status-warn',
  },
  duplicate: {
    label: 'Tiket sudah pernah dipindai',
    icon: RefreshCcw,
    border: 'border-status-warn',
    bg: 'bg-status-warn-bg',
    fg: 'text-status-warn',
  },
  invalid: {
    label: 'Kode tiket tidak ditemukan',
    icon: XCircle,
    border: 'border-status-bad',
    bg: 'bg-status-bad-bg',
    fg: 'text-status-bad',
  },
};

const FINE_REASONS = [
  'Membawa plastik sekali pakai',
  'Melanggar batas jalur/zona aman',
  'Membawa drone tanpa izin',
  'Lainnya',
];

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(
    new Date(iso)
  );
}

export function ScanResultCard({ outcome }: { outcome: ScanOutcome | null }) {
  const { guests, fines, addGuest, addFine, markFinePaid } = useGateOps();

  const [addingGuest, setAddingGuest] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestIdentity, setGuestIdentity] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  const [addingFine, setAddingFine] = useState(false);
  const [fineReason, setFineReason] = useState(FINE_REASONS[0]);
  const [fineAmount, setFineAmount] = useState('');
  const [issuedFineId, setIssuedFineId] = useState<string | null>(null);

  // Reset any in-progress on-the-spot actions whenever a new scan comes in.
  useEffect(() => {
    setAddingGuest(false);
    setGuestName('');
    setGuestIdentity('');
    setGuestPhone('');
    setAddingFine(false);
    setFineReason(FINE_REASONS[0]);
    setFineAmount('');
    setIssuedFineId(null);
  }, [outcome?.record.id]);

  if (!outcome) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#cdd4d1] px-6 py-10 text-center">
        <p className="text-[14px] font-medium text-[#49524f]">Belum ada hasil pindai.</p>
        <p className="text-[13px] text-[#78827e]">
          Aktifkan kamera atau masukkan kode tiket secara manual untuk memulai.
        </p>
      </div>
    );
  }

  const config = STATUS_CONFIG[outcome.status];
  const Icon = config.icon;
  const ticketNumber = outcome.record.ticketNumber;
  const guestsForTicket = guests.filter((g) => g.ticketNumber === ticketNumber);
  const issuedFine = issuedFineId ? fines.find((f) => f.id === issuedFineId) : null;

  const handleSaveGuest = () => {
    if (!guestName.trim() || !guestIdentity.trim()) {
      window.alert('Isi nama dan nomor identitas peserta.');
      return;
    }
    addGuest({
      ticketNumber,
      destinationId: outcome.record.destinationId,
      gateName: outcome.record.gateName,
      name: guestName.trim(),
      identityNumber: guestIdentity.trim(),
      phone: guestPhone.trim(),
    });
    setGuestName('');
    setGuestIdentity('');
    setGuestPhone('');
  };

  const handleIssueFine = () => {
    const amount = Number(fineAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      window.alert('Masukkan nominal denda yang valid.');
      return;
    }
    const record = addFine({
      ticketNumber,
      destinationId: outcome.record.destinationId,
      gateName: outcome.record.gateName,
      reason: fineReason,
      amount,
    });
    setIssuedFineId(record.id);
  };

  return (
    <div className={`overflow-hidden rounded-2xl border-l-[3px] ${config.border} bg-white`}>
      <div className={`flex items-start gap-3 px-5 py-4 ${config.bg}`}>
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.fg}`} />
        <div>
          <p className={`text-[14.5px] font-semibold ${config.fg}`}>{config.label}</p>
          <p className="mt-0.5 text-[12.5px] text-[#49524f]">Dipindai pukul {formatTime(outcome.record.scannedAt)}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-[13.5px] sm:grid-cols-4">
        <div>
          <dt className="text-[12px] text-[#78827e]">No. tiket</dt>
          <dd className="mt-0.5 font-mono text-[13px] font-semibold text-[#121b17]">
            {outcome.record.ticketNumber}
          </dd>
        </div>
        <div>
          <dt className="text-[12px] text-[#78827e]">Destinasi</dt>
          <dd className="mt-0.5 font-medium text-[#121b17]">{outcome.record.destinationName}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-[#78827e]">Pengunjung</dt>
          <dd className="mt-0.5 font-medium text-[#121b17]">{outcome.record.visitorName}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-[12px] text-[#78827e]">
            <Users className="h-3 w-3" /> Jumlah
          </dt>
          <dd className="mt-0.5 font-medium text-[#121b17]">{outcome.record.visitorCount} orang</dd>
        </div>
      </dl>

      {outcome.status === 'valid' && (
        <div className="space-y-4 border-t border-[#e2ebe5] px-5 py-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAddingGuest((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cdd4d1] px-3 text-[12.5px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Tambah peserta di tempat
            </button>
            <button
              type="button"
              onClick={() => setAddingFine((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cdd4d1] px-3 text-[12.5px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
            >
              <ReceiptText className="h-3.5 w-3.5" />
              Catat denda
            </button>
          </div>

          {guestsForTicket.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {guestsForTicket.map((g) => (
                <span
                  key={g.id}
                  className="inline-flex items-center rounded-full bg-[#f2f7f4] px-2.5 py-1 text-[12px] font-medium text-[#14342b]"
                >
                  + {g.name}
                </span>
              ))}
            </div>
          )}

          {addingGuest && (
            <div className="space-y-2.5 rounded-xl border border-[#cdd4d1] bg-[#f9faf8] p-4">
              <p className="text-[13px] font-semibold text-[#121b17]">Peserta tambahan</p>
              <input
                type="text"
                placeholder="Nama lengkap"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="NIK / paspor"
                  value={guestIdentity}
                  onChange={(e) => setGuestIdentity(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Telepon (opsional)"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
                />
              </div>
              <p className="text-[11.5px] text-[#78827e]">
                Dicatat terpisah dari booking asal untuk keperluan laporan dan pembukuan — tidak
                mengubah data booking yang sudah ada.
              </p>
              <button
                type="button"
                onClick={handleSaveGuest}
                className="h-9 rounded-lg bg-[#14342b] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1d4a3c]"
              >
                Simpan peserta
              </button>
            </div>
          )}

          {addingFine && !issuedFine && (
            <div className="space-y-2.5 rounded-xl border border-[#cdd4d1] bg-[#f9faf8] p-4">
              <p className="text-[13px] font-semibold text-[#121b17]">Denda pelanggaran</p>
              <select
                value={fineReason}
                onChange={(e) => setFineReason(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
              >
                {FINE_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Nominal denda (Rp)"
                value={fineAmount}
                onChange={(e) => setFineAmount(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleIssueFine}
                className="h-9 rounded-lg bg-[#14342b] px-4 text-[12.5px] font-semibold text-white hover:bg-[#1d4a3c]"
              >
                Buat denda &amp; tampilkan QR
              </button>
            </div>
          )}

          {issuedFine && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-[#cdd4d1] bg-[#f9faf8] p-4 text-center">
              <p className="text-[13px] font-semibold text-[#121b17]">
                Denda {issuedFine.reason} · {formatIDR(issuedFine.amount)}
              </p>
              <div className="rounded-lg border border-[#e2ebe5] bg-white p-3">
                <QRCode value={issuedFine.qrPayload} size={120} />
              </div>
              <p className="text-[11.5px] text-[#78827e]">
                Pengunjung memindai QR ini dengan aplikasi pembayaran untuk membayar denda.
              </p>
              {issuedFine.status === 'lunas' ? (
                <span className="inline-flex items-center rounded-full bg-status-ok-bg px-3 py-1 text-[12.5px] font-semibold text-status-ok">
                  Lunas
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => markFinePaid(issuedFine.id)}
                  className="h-9 rounded-lg border border-[#cdd4d1] px-4 text-[12.5px] font-semibold text-[#29322e] hover:border-[#14342b]"
                >
                  Tandai lunas
                </button>
              )}
              <button
                type="button"
                onClick={() => setIssuedFineId(null)}
                className="text-[12px] text-[#78827e] hover:text-[#121b17]"
              >
                Catat denda lain
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
