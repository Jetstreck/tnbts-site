import type { ScanStatus } from '../../types/gate';

const STATUS_CONFIG: Record<ScanStatus, { label: string; className: string }> = {
  valid: {
    label: 'Valid',
    className: 'bg-status-ok-bg text-status-ok',
  },
  expired: {
    label: 'Kedaluwarsa',
    className: 'bg-status-warn-bg text-status-warn',
  },
  duplicate: {
    label: 'Sudah dipindai',
    className: 'bg-sage-100 text-pine-800',
  },
  invalid: {
    label: 'Tidak valid',
    className: 'bg-status-bad-bg text-status-bad',
  },
};

export function ScanStatusBadge({ status }: { status: ScanStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap ${config.className}`}
    >
      {config.label}
    </span>
  );
}
