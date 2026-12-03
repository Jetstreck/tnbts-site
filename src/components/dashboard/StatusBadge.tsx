import type { BookingStatus } from '../../types/dashboard';

const STATUS_CONFIG: Record<BookingStatus, { label: string; className: string }> = {
  menunggu_bayar: {
    label: 'Menunggu bayar',
    className: 'bg-status-warn-bg text-status-warn',
  },
  terkonfirmasi: {
    label: 'Terkonfirmasi',
    className: 'bg-status-ok-bg text-status-ok',
  },
  selesai: {
    label: 'Sudah digunakan',
    className: 'bg-sage-100 text-pine-800',
  },
  dibatalkan: {
    label: 'Dibatalkan',
    className: 'bg-status-bad-bg text-status-bad',
  },
};

export function StatusBadge({
  status,
  suffix,
}: {
  status: BookingStatus;
  suffix?: string;
}) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap ${config.className}`}
    >
      {config.label}
      {suffix ? ` · ${suffix}` : ''}
    </span>
  );
}
