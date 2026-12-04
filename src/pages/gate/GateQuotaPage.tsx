import { useGateDashboard } from '../../lib/gateStore';

function barColor(percentUsed: number): string {
  if (percentUsed >= 90) return 'bg-status-bad';
  if (percentUsed >= 70) return 'bg-status-warn';
  return 'bg-status-ok';
}

export function GateQuotaPage() {
  const { quotas } = useGateDashboard();

  const totalQuota = quotas.reduce((sum, q) => sum + q.total, 0);
  const totalUsed = quotas.reduce((sum, q) => sum + q.used, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Kuota kunjungan</h1>
        <p className="mt-1.5 text-[15px] text-[#49524f]">
          Kuota harian per destinasi, bertambah otomatis saat tiket valid dipindai.
        </p>
      </div>

      <div className="rounded-2xl bg-[#14342b] px-6 py-5 text-white">
        <p className="text-[13px] text-white/70">Total seluruh destinasi hari ini</p>
        <p className="mt-1 font-mono text-[1.6rem] font-semibold tabular-nums">
          {totalUsed} <span className="text-[1rem] font-normal text-white/60">/ {totalQuota} pengunjung</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {quotas.map((q) => {
          const percentUsed = q.total === 0 ? 0 : Math.min(100, Math.round((q.used / q.total) * 100));
          return (
            <div key={q.destinationId} className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
              <p className="text-[14.5px] font-semibold text-[#121b17]">{q.destinationName}</p>
              <p className="mt-3 font-mono text-[1.4rem] font-semibold tabular-nums text-[#121b17]">
                {q.used} <span className="text-[13px] font-normal text-[#78827e]">/ {q.total}</span>
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e8f1ec]">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${barColor(percentUsed)}`}
                  style={{ width: `${percentUsed}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[12.5px] text-[#78827e]">
                <span>{percentUsed}% terpakai</span>
                <span>{q.remaining} sisa</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
