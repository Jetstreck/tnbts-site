import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DESTINATIONS, formatIDR } from '../../data/tnbtsData';
import { downloadCsv, toCsv } from '../../lib/csv';
import { useAdminDashboard } from '../../lib/adminStore';
import { useGateOps } from '../../lib/gateOpsStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { SimulatedDataNotice } from '../../components/admin/SimulatedDataNotice';
import type { DestinationId } from '../../types/tnbts';

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function AdminReportsPage() {
  const { state } = useAdminDashboard();
  const { fines } = useGateOps();
  const today = useMemo(() => new Date(), []);
  const [from, setFrom] = useState(() => isoDate(new Date(today.getFullYear(), today.getMonth() - 1, today.getDate())));
  const [to, setTo] = useState(() => isoDate(today));
  const [site, setSite] = useState<DestinationId | 'semua'>('semua');

  const rows = useMemo(() => {
    const inRange = (visitDate: string) => {
      const d = visitDate.slice(0, 10);
      return d >= from && d <= to;
    };
    const sites = site === 'semua' ? DESTINATIONS.map((d) => d.id) : [site];
    return sites.map((destinationId) => {
      const bookings = state.bookings.filter((b) => b.destinationId === destinationId && inRange(b.visitDate));
      const pengunjung = bookings
        .filter((b) => b.paymentStatus === 'lunas' || b.paymentStatus === 'dikembalikan')
        .reduce((sum, b) => sum + b.participants.length, 0);
      const masukKawasan = bookings
        .filter((b) => b.status === 'selesai')
        .reduce((sum, b) => sum + b.participants.length, 0);
      const dibatalkan = bookings.filter((b) => b.status === 'dibatalkan').length;
      const penerimaan = bookings
        .filter((b) => b.paymentStatus === 'lunas' || b.paymentStatus === 'dikembalikan')
        .reduce((sum, b) => sum + b.total, 0);
      const refund = state.refunds
        .filter((r) => r.status === 'selesai' && bookings.some((b) => b.id === r.bookingId))
        .reduce((sum, r) => sum + r.amount, 0);
      const denda = fines
        .filter((f) => f.status === 'lunas' && f.destinationId === destinationId && inRange(f.issuedAt))
        .reduce((sum, f) => sum + f.amount, 0);
      return {
        destinationId,
        label: DESTINATIONS.find((d) => d.id === destinationId)!.name.id,
        booking: bookings.length,
        pengunjung,
        masukKawasan,
        dibatalkan,
        penerimaan,
        refund,
        denda,
        bersih: penerimaan - refund + denda,
      };
    });
  }, [state.bookings, state.refunds, fines, from, to, site]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, r) => ({
          booking: acc.booking + r.booking,
          pengunjung: acc.pengunjung + r.pengunjung,
          masukKawasan: acc.masukKawasan + r.masukKawasan,
          dibatalkan: acc.dibatalkan + r.dibatalkan,
          penerimaan: acc.penerimaan + r.penerimaan,
          refund: acc.refund + r.refund,
          denda: acc.denda + r.denda,
          bersih: acc.bersih + r.bersih,
        }),
        { booking: 0, pengunjung: 0, masukKawasan: 0, dibatalkan: 0, penerimaan: 0, refund: 0, denda: 0, bersih: 0 }
      ),
    [rows]
  );

  const handleExport = () => {
    const csvRows = rows.map((r) => ({
      Site: r.label,
      Booking: r.booking,
      Pengunjung: r.pengunjung,
      'Masuk kawasan': r.masukKawasan,
      Dibatalkan: r.dibatalkan,
      Penerimaan: r.penerimaan,
      Refund: r.refund,
      Denda: r.denda,
      Bersih: r.bersih,
    }));
    csvRows.push({
      Site: 'Total',
      Booking: totals.booking,
      Pengunjung: totals.pengunjung,
      'Masuk kawasan': totals.masukKawasan,
      Dibatalkan: totals.dibatalkan,
      Penerimaan: totals.penerimaan,
      Refund: totals.refund,
      Denda: totals.denda,
      Bersih: totals.bersih,
    });
    downloadCsv(`laporan-${from}_${to}.csv`, toCsv(csvRows));
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Laporan"
        description="Rekap booking, pengunjung, penerimaan PNBP, refund, dan denda per site."
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#cdd4d1] px-4 text-[13px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b] hover:text-[#121b17]"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor Excel (CSV)
          </button>
        }
      />

      <SimulatedDataNotice>
        Denda dihitung dari catatan petugas gate yang sudah dibayar (lihat Pembayaran → Denda).
        Ekspor PDF resmi memerlukan generator laporan di backend.
      </SimulatedDataNotice>

      <div className="flex flex-wrap items-center gap-3">
        <div>
          <label className="text-[12px] text-[#78827e]">Dari</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 block h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[12px] text-[#78827e]">Sampai</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 block h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[12px] text-[#78827e]">Site</label>
          <select
            value={site}
            onChange={(e) => setSite(e.target.value as DestinationId | 'semua')}
            className="mt-1 block h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
          >
            <option value="semua">Semua site</option>
            {DESTINATIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.shortName.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-[12.5px] text-[#78827e]">Berdasarkan tanggal kunjungan.</p>

      <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
        <table className="w-full min-w-[820px] text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
              <th className="px-4 py-3 font-medium">Site</th>
              <th className="px-4 py-3 text-right font-medium">Booking</th>
              <th className="px-4 py-3 text-right font-medium">Pengunjung</th>
              <th className="px-4 py-3 text-right font-medium">Masuk kawasan</th>
              <th className="px-4 py-3 text-right font-medium">Dibatalkan</th>
              <th className="px-4 py-3 text-right font-medium">Penerimaan</th>
              <th className="px-4 py-3 text-right font-medium">Refund</th>
              <th className="px-4 py-3 text-right font-medium">Denda</th>
              <th className="px-4 py-3 text-right font-medium">Bersih</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2ebe5]">
            {rows.map((r) => (
              <tr key={r.destinationId}>
                <td className="px-4 py-3 font-medium text-[#121b17]">{r.label}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#49524f]">{r.booking.toLocaleString('id-ID')}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#49524f]">{r.pengunjung.toLocaleString('id-ID')}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#49524f]">{r.masukKawasan.toLocaleString('id-ID')}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#49524f]">{r.dibatalkan.toLocaleString('id-ID')}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#121b17]">{formatIDR(r.penerimaan)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#121b17]">{formatIDR(r.refund)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-[#121b17]">{formatIDR(r.denda)}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums text-[#121b17]">{formatIDR(r.bersih)}</td>
              </tr>
            ))}
            <tr className="bg-[#f6f7f6] font-semibold text-[#121b17]">
              <td className="px-4 py-3">Total</td>
              <td className="px-4 py-3 text-right tabular-nums">{totals.booking.toLocaleString('id-ID')}</td>
              <td className="px-4 py-3 text-right tabular-nums">{totals.pengunjung.toLocaleString('id-ID')}</td>
              <td className="px-4 py-3 text-right tabular-nums">{totals.masukKawasan.toLocaleString('id-ID')}</td>
              <td className="px-4 py-3 text-right tabular-nums">{totals.dibatalkan.toLocaleString('id-ID')}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatIDR(totals.penerimaan)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatIDR(totals.refund)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatIDR(totals.denda)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatIDR(totals.bersih)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[12.5px] text-[#78827e]">
        Pengunjung = peserta booking yang sudah dibayar. Masuk kawasan = peserta booking berstatus
        Sudah digunakan.
      </p>
    </div>
  );
}
