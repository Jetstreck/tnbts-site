import { CheckCircle2, Clock, RefreshCcw, Users, XCircle, type LucideIcon } from 'lucide-react';
import type { ScanOutcome } from '../../lib/gateStore';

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

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(
    new Date(iso)
  );
}

export function ScanResultCard({ outcome }: { outcome: ScanOutcome | null }) {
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
    </div>
  );
}
