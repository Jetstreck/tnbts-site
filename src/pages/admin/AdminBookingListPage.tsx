import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownAZ, ArrowUpAZ, Download, Search } from 'lucide-react';
import { DESTINATIONS, formatDateShort, formatIDR } from '../../data/tnbtsData';
import { downloadCsv, toCsv } from '../../lib/csv';
import { useAdminDashboard } from '../../lib/adminStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Pagination } from '../../components/admin/Pagination';
import type { BookingStatus } from '../../types/dashboard';
import type { AdminBooking } from '../../types/admin';
import type { DestinationId } from '../../types/tnbts';

const STATUS_FILTERS: { key: BookingStatus | 'semua'; label: string }[] = [
  { key: 'semua', label: 'Semua status' },
  { key: 'menunggu_bayar', label: 'Menunggu bayar' },
  { key: 'terkonfirmasi', label: 'Terkonfirmasi' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
];

export const STATUS_STYLE: Record<BookingStatus, string> = {
  menunggu_bayar: 'bg-status-warn-bg text-status-warn',
  terkonfirmasi: 'bg-status-ok-bg text-status-ok',
  selesai: 'bg-sage-100 text-pine-800',
  dibatalkan: 'bg-status-bad-bg text-status-bad',
};

export const STATUS_LABEL: Record<BookingStatus, string> = {
  menunggu_bayar: 'Menunggu bayar',
  terkonfirmasi: 'Terkonfirmasi',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export const PAYMENT_STYLE: Record<AdminBooking['paymentStatus'], string> = {
  menunggu: 'bg-status-warn-bg text-status-warn',
  lunas: 'bg-status-ok-bg text-status-ok',
  gagal: 'bg-status-bad-bg text-status-bad',
  dikembalikan: 'bg-sage-100 text-pine-800',
};

export const PAYMENT_LABEL: Record<AdminBooking['paymentStatus'], string> = {
  menunggu: 'Menunggu',
  lunas: 'Lunas',
  gagal: 'Gagal',
  dikembalikan: 'Dikembalikan',
};

const PAGE_SIZE = 20;

export function AdminBookingListPage() {
  const { state } = useAdminDashboard();
  const [query, setQuery] = useState('');
  const [site, setSite] = useState<DestinationId | 'semua'>('semua');
  const [status, setStatus] = useState<BookingStatus | 'semua'>('semua');
  const [visitDate, setVisitDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = state.bookings;
    if (site !== 'semua') result = result.filter((b) => b.destinationId === site);
    if (status !== 'semua') result = result.filter((b) => b.status === status);
    if (visitDate) result = result.filter((b) => b.visitDate.slice(0, 10) === visitDate);
    if (q) {
      result = result.filter(
        (b) =>
          b.id.toLowerCase().includes(q) ||
          b.participants[0].name.toLowerCase().includes(q)
      );
    }
    return [...result].sort((a, b) => {
      const diff = new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime();
      return sortOrder === 'newest' ? -diff : diff;
    });
  }, [state.bookings, query, site, status, visitDate, sortOrder]);

  const totalParticipants = useMemo(
    () => filtered.reduce((sum, b) => sum + b.participants.length, 0),
    [filtered]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetToFirstPage = (fn: () => void) => {
    fn();
    setPage(1);
  };

  const handleExport = () => {
    const rows = filtered.map((b) => ({
      Kode: b.id,
      'Ketua rombongan': b.participants[0].name,
      Site: DESTINATIONS.find((d) => d.id === b.destinationId)?.name.id ?? b.destinationId,
      Kunjungan: formatDateShort(new Date(b.visitDate), 'id'),
      Peserta: b.participants.length,
      Total: b.total,
      Status: STATUS_LABEL[b.status],
      Bayar: PAYMENT_LABEL[b.paymentStatus],
    }));
    downloadCsv(`booking-${Date.now()}.csv`, toCsv(rows));
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Booking"
        description="Cari, pantau, dan batalkan booking."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#cdd4d1] px-4 text-[13px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b] hover:text-[#121b17]"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor CSV
          </button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 sm:min-w-[220px]">
          <Search className="pointer-events-none absolute inset-y-0 left-3 flex h-full w-4 items-center text-[#78827e]" />
          <input
            type="text"
            value={query}
            onChange={(e) => resetToFirstPage(() => setQuery(e.target.value))}
            placeholder="Kode booking atau nama ketua"
            className="h-10 w-full rounded-lg border border-[#cdd4d1] bg-white pl-9 pr-3 text-[13.5px] text-[#121b17] placeholder:text-[#a3aea7] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
          />
        </div>
        <select
          value={site}
          onChange={(e) => resetToFirstPage(() => setSite(e.target.value as DestinationId | 'semua'))}
          className="h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] text-[#121b17] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
        >
          <option value="semua">Semua site</option>
          {DESTINATIONS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.shortName.id}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => resetToFirstPage(() => setStatus(e.target.value as BookingStatus | 'semua'))}
          className="h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] text-[#121b17] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
        >
          {STATUS_FILTERS.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={visitDate}
          onChange={(e) => resetToFirstPage(() => setVisitDate(e.target.value))}
          className="h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] text-[#121b17] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
        />
        <button
          type="button"
          onClick={() => setSortOrder((o) => (o === 'newest' ? 'oldest' : 'newest'))}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#cdd4d1] px-3.5 text-[13px] font-medium text-[#29322e] transition-colors hover:border-[#14342b]"
        >
          {sortOrder === 'newest' ? <ArrowDownAZ className="h-3.5 w-3.5" /> : <ArrowUpAZ className="h-3.5 w-3.5" />}
          {sortOrder === 'newest' ? 'Kunjungan terbaru' : 'Kunjungan terlama'}
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-[#78827e]">
          Tidak ada booking yang cocok dengan pencarian atau filter ini.
        </p>
      ) : (
        <>
          {/* Mobile: stacked cards instead of a horizontally-scrolling table */}
          <div className="divide-y divide-[#e2ebe5] rounded-2xl border border-[#e2ebe5] bg-white sm:hidden">
            {pageItems.map((b) => {
              const dest = DESTINATIONS.find((d) => d.id === b.destinationId);
              return (
                <Link key={b.id} to={`/admin/booking/${b.id}`} className="block px-4 py-3 active:bg-[#f9faf8]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[13px] font-semibold text-[#14342b]">{b.id}</p>
                      <p className="mt-0.5 truncate text-[13.5px] font-medium text-[#121b17]">
                        {b.participants[0].name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#78827e]">
                        {dest?.shortName.id ?? b.destinationId} · {formatDateShort(new Date(b.visitDate), 'id')}
                        {b.days > 1 ? ` · ${b.days}h` : ''} · {b.participants.length} orang
                      </p>
                    </div>
                    <p className="shrink-0 font-medium tabular-nums text-[#121b17]">{formatIDR(b.total)}</p>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${STATUS_STYLE[b.status]}`}
                    >
                      {STATUS_LABEL[b.status]}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap ${PAYMENT_STYLE[b.paymentStatus]}`}
                    >
                      {PAYMENT_LABEL[b.paymentStatus]}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* sm and up: full table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white sm:block">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                <th className="px-4 py-3 font-medium">Kode</th>
                <th className="px-4 py-3 font-medium">Ketua rombongan</th>
                <th className="px-4 py-3 font-medium">Site</th>
                <th className="px-4 py-3 font-medium">Kunjungan</th>
                <th className="px-4 py-3 text-right font-medium">Peserta</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Bayar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {pageItems.map((b) => {
                const dest = DESTINATIONS.find((d) => d.id === b.destinationId);
                return (
                  <tr key={b.id} className="transition-colors hover:bg-[#f9faf8]">
                    <td className="px-4 py-3">
                      <Link
                        to={`/admin/booking/${b.id}`}
                        className="font-mono font-semibold text-[#14342b] hover:underline"
                      >
                        {b.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#121b17]">{b.participants[0].name}</p>
                      <p className="text-[12px] text-[#a3aea7]">{b.participants[0].nikMasked}</p>
                    </td>
                    <td className="px-4 py-3 text-[#49524f]">{dest?.shortName.id ?? b.destinationId}</td>
                    <td className="px-4 py-3 text-[#49524f]">
                      {formatDateShort(new Date(b.visitDate), 'id')}
                      {b.days > 1 ? ` · ${b.days}h` : ''}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#49524f]">
                      {b.participants.length}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-[#121b17]">
                      {formatIDR(b.total)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ${STATUS_STYLE[b.status]}`}
                      >
                        {STATUS_LABEL[b.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ${PAYMENT_STYLE[b.paymentStatus]}`}
                      >
                        {PAYMENT_LABEL[b.paymentStatus]}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </>
      )}

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalLabel={`${filtered.length.toLocaleString('id-ID')} booking · ${totalParticipants.toLocaleString('id-ID')} orang`}
        onPageChange={setPage}
      />
    </div>
  );
}
