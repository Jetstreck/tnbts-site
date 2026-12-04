import { useMemo, useState } from 'react';
import { ArrowDownAZ, ArrowUpAZ, History, Search } from 'lucide-react';
import { useGateDashboard } from '../../lib/gateStore';
import { ScanStatusBadge } from '../../components/gate/ScanStatusBadge';
import { EmptyState } from '../../components/dashboard/EmptyState';
import type { ScanStatus } from '../../types/gate';

const FILTERS: { key: ScanStatus | 'semua'; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'valid', label: 'Valid' },
  { key: 'expired', label: 'Kedaluwarsa' },
  { key: 'duplicate', label: 'Sudah dipindai' },
  { key: 'invalid', label: 'Tidak valid' },
];

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function GateHistoryPage() {
  const { scans } = useGateDashboard();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ScanStatus | 'semua'>('semua');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of FILTERS) {
      map.set(f.key, f.key === 'semua' ? scans.length : scans.filter((s) => s.status === f.key).length);
    }
    return map;
  }, [scans]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    let result = filter === 'semua' ? scans : scans.filter((s) => s.status === filter);
    if (normalizedQuery) {
      result = result.filter(
        (s) =>
          s.ticketNumber.toLowerCase().includes(normalizedQuery) ||
          s.visitorName.toLowerCase().includes(normalizedQuery) ||
          s.destinationName.toLowerCase().includes(normalizedQuery)
      );
    }
    return [...result].sort((a, b) => {
      const diff = new Date(a.scannedAt).getTime() - new Date(b.scannedAt).getTime();
      return sortOrder === 'newest' ? -diff : diff;
    });
  }, [scans, filter, query, sortOrder]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Riwayat scan</h1>
        <p className="mt-1.5 text-[15px] text-[#49524f]">
          Seluruh percobaan pemindaian tiket pada perangkat ini, tersimpan lokal.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-xs">
          <Search className="pointer-events-none absolute inset-y-0 left-3 flex h-full w-4 items-center text-[#78827e]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari no. tiket atau nama pengunjung"
            className="h-10 w-full rounded-lg border border-[#cdd4d1] bg-white pl-9 pr-3 text-[13.5px] text-[#121b17] placeholder:text-[#a3aea7] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
          />
        </div>
        <button
          type="button"
          onClick={() => setSortOrder((o) => (o === 'newest' ? 'oldest' : 'newest'))}
          className="inline-flex h-10 w-fit shrink-0 items-center gap-1.5 rounded-lg border border-[#cdd4d1] px-3.5 text-[13px] font-medium text-[#29322e] transition-colors hover:border-[#14342b]"
        >
          {sortOrder === 'newest' ? <ArrowDownAZ className="h-3.5 w-3.5" /> : <ArrowUpAZ className="h-3.5 w-3.5" />}
          {sortOrder === 'newest' ? 'Terbaru dahulu' : 'Terlama dahulu'}
        </button>
      </div>

      <div className="flex gap-6 overflow-x-auto border-b border-[#e2ebe5]">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`shrink-0 whitespace-nowrap border-b-2 pb-3 text-[14px] font-medium transition-colors ${
              filter === f.key
                ? 'border-[#14342b] text-[#14342b]'
                : 'border-transparent text-[#78827e] hover:text-[#121b17]'
            }`}
          >
            {f.label} <span className="tabular-nums">{counts.get(f.key)}</span>
          </button>
        ))}
      </div>

      {scans.length === 0 ? (
        <EmptyState
          icon={History}
          title="Belum ada riwayat scan."
          description="Riwayat pemindaian tiket akan muncul di sini setelah Anda mulai memindai."
          actionLabel="Pindai tiket"
          actionTo="/gate"
        />
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-[#78827e]">
          Tidak ada hasil yang cocok dengan pencarian atau filter ini.
        </p>
      ) : (
        <div className="divide-y divide-[#e2ebe5] sm:px-1">
          {filtered.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div className="min-w-0">
                <p className="font-mono text-[13.5px] font-semibold text-[#121b17]">{s.ticketNumber}</p>
                <p className="mt-0.5 text-[13px] text-[#49524f]">
                  {s.destinationName} · {s.gateName}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#78827e]">
                  {s.visitorName} · {s.visitorCount} orang
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <ScanStatusBadge status={s.status} />
                <span className="text-[12px] tabular-nums text-[#78827e]">{formatDateTime(s.scannedAt)}</span>
                <span className="text-[11.5px] text-[#a3aea7]">oleh @{s.scannedBy}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
