import type { ReactNode } from 'react';

export function AdminStatCard({
  label,
  value,
  sub,
  valueClassName = 'text-[#121b17]',
  action,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  valueClassName?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
      <p className="text-[13px] text-[#78827e]">{label}</p>
      <p className={`mt-2 font-mono text-[1.5rem] font-semibold tabular-nums ${valueClassName}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-[12.5px] text-[#78827e]">{sub}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
