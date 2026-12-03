import { useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { useDashboard } from '../../lib/dashboardStore';
import { BookingCard } from '../../components/dashboard/BookingCard';
import { EmptyState } from '../../components/dashboard/EmptyState';
import type { BookingStatus } from '../../types/dashboard';

const FILTERS: { key: BookingStatus | 'semua'; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'menunggu_bayar', label: 'Menunggu bayar' },
  { key: 'terkonfirmasi', label: 'Terkonfirmasi' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
];

export function BookingListPage() {
  const { bookings } = useDashboard();
  const [filter, setFilter] = useState<BookingStatus | 'semua'>('semua');

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const f of FILTERS) {
      map.set(f.key, f.key === 'semua' ? bookings.length : bookings.filter((b) => b.status === f.key).length);
    }
    return map;
  }, [bookings]);

  const filtered = filter === 'semua' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Booking saya</h1>
        <p className="mt-1.5 text-[15px] text-[#49524f]">
          Riwayat dan status seluruh pemesanan Anda.
        </p>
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

      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada booking di kategori ini."
          description="Riwayat pemesanan Anda akan muncul di sini setelah Anda memesan tiket."
          actionLabel="Pesan tiket"
          actionTo="/pengunjung/pesan"
        />
      ) : (
        <div className="divide-y divide-[#e2ebe5] sm:px-3">
          {filtered.map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </div>
  );
}
