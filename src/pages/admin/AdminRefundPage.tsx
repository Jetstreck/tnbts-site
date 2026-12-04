import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatIDR } from '../../data/tnbtsData';
import { useAdminDashboard } from '../../lib/adminStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import type { AdminRefundStatus } from '../../types/admin';

const FILTERS: { key: AdminRefundStatus | 'semua'; label: string }[] = [
  { key: 'diajukan', label: 'Diajukan' },
  { key: 'diproses', label: 'Diproses' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'ditolak', label: 'Ditolak' },
  { key: 'semua', label: 'Semua' },
];

const STATUS_STYLE: Record<AdminRefundStatus, string> = {
  diajukan: 'bg-status-warn-bg text-status-warn',
  diproses: 'bg-[#e8f1ec] text-[#14342b]',
  selesai: 'bg-status-ok-bg text-status-ok',
  ditolak: 'bg-status-bad-bg text-status-bad',
};

const STATUS_LABEL: Record<AdminRefundStatus, string> = {
  diajukan: 'Diajukan',
  diproses: 'Diproses',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
};

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso)
  );
}

export function AdminRefundPage() {
  const { state, advanceRefund } = useAdminDashboard();
  const [filter, setFilter] = useState<AdminRefundStatus | 'semua'>('diajukan');

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    FILTERS.forEach((f) => {
      map.set(f.key, f.key === 'semua' ? state.refunds.length : state.refunds.filter((r) => r.status === f.key).length);
    });
    return map;
  }, [state.refunds]);

  const filtered = useMemo(() => {
    const result = filter === 'semua' ? state.refunds : state.refunds.filter((r) => r.status === filter);
    return [...result].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [state.refunds, filter]);

  const handleProcess = (id: string) => advanceRefund(id, 'diproses');

  const handleComplete = (id: string, bookingId: string) => {
    if (!window.confirm(`Tandai refund untuk ${bookingId} selesai? Transfer dianggap sudah dikirim.`)) return;
    advanceRefund(id, 'selesai');
  };

  const handleReject = (id: string, bookingId: string) => {
    const note = window.prompt(`Alasan penolakan refund ${bookingId}:`, '');
    if (note === null) return;
    advanceRefund(id, 'ditolak', note.trim() || undefined);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Refund"
        description="Tinjau pengajuan, catat transfer, dan tandai selesai. Status pembayaran booking menjadi Dikembalikan setelah selesai."
      />

      <div className="flex gap-6 overflow-x-auto border-b border-[#e2ebe5]">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`shrink-0 whitespace-nowrap border-b-2 pb-3 text-[14px] font-medium transition-colors ${
              filter === f.key ? 'border-[#14342b] text-[#14342b]' : 'border-transparent text-[#78827e] hover:text-[#121b17]'
            }`}
          >
            {f.label} <span className="tabular-nums">{counts.get(f.key)}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-[#78827e]">Tidak ada pengajuan refund di kategori ini.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                <th className="px-4 py-3 font-medium">No.</th>
                <th className="px-4 py-3 font-medium">Booking</th>
                <th className="px-4 py-3 font-medium">Pemohon</th>
                <th className="px-4 py-3 font-medium">Rekening tujuan</th>
                <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                <th className="px-4 py-3 font-medium">Diajukan</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#f9faf8]">
                  <td className="px-4 py-3 font-mono text-[#121b17]">{r.id}</td>
                  <td className="px-4 py-3">
                    <Link to={`/admin/booking/${r.bookingId}`} className="font-mono font-semibold text-[#14342b] hover:underline">
                      {r.bookingId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#121b17]">{r.requesterName}</td>
                  <td className="px-4 py-3 text-[#49524f]">
                    {r.bankName} {r.bankAccountMasked}
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-[#121b17]">{formatIDR(r.amount)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#49524f]">{formatDateTime(r.submittedAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${STATUS_STYLE[r.status]}`}>
                      {STATUS_LABEL[r.status]}
                    </span>
                    {r.status === 'ditolak' && r.note && (
                      <p className="mt-1 max-w-[160px] text-[11px] text-[#78827e]">{r.note}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {r.status === 'diajukan' && (
                      <button
                        type="button"
                        onClick={() => handleProcess(r.id)}
                        className="rounded-md border border-[#cdd4d1] px-3 py-1.5 text-[12.5px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
                      >
                        Proses
                      </button>
                    )}
                    {r.status === 'diproses' && (
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleComplete(r.id, r.bookingId)}
                          className="rounded-md bg-[#14342b] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#1d4a3c]"
                        >
                          Selesaikan
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(r.id, r.bookingId)}
                          className="rounded-md border border-status-bad/30 px-3 py-1.5 text-[12.5px] font-semibold text-status-bad hover:bg-status-bad-bg"
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
