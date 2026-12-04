import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DESTINATIONS, formatIDR } from '../../data/tnbtsData';
import { useAdminDashboard } from '../../lib/adminStore';
import { useGateOps } from '../../lib/gateOpsStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import { SimulatedDataNotice } from '../../components/admin/SimulatedDataNotice';
import { Pagination } from '../../components/admin/Pagination';

const PAGE_SIZE = 25;

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function AdminPaymentsPage() {
  const { state } = useAdminDashboard();
  const { fines, markFinePaid } = useGateOps();
  const [tab, setTab] = useState<'transaksi' | 'denda' | 'rekonsiliasi'>('transaksi');
  const [date, setDate] = useState(todayISO());
  const [statusFilter, setStatusFilter] = useState<'semua' | 'lunas' | 'gagal'>('semua');
  const [page, setPage] = useState(1);
  const [fineStatusFilter, setFineStatusFilter] = useState<'semua' | 'belum_bayar' | 'lunas'>('semua');

  const visibleFines = useMemo(() => {
    const result = fineStatusFilter === 'semua' ? fines : fines.filter((f) => f.status === fineStatusFilter);
    return [...result].sort((a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime());
  }, [fines, fineStatusFilter]);
  const unpaidFinesTotal = fines
    .filter((f) => f.status === 'belum_bayar')
    .reduce((sum, f) => sum + f.amount, 0);
  const paidFinesTotal = fines.filter((f) => f.status === 'lunas').reduce((sum, f) => sum + f.amount, 0);

  const dayTransactions = useMemo(
    () => state.transactions.filter((t) => t.time.slice(0, 10) === date),
    [state.transactions, date]
  );

  const filtered = useMemo(() => {
    const result = statusFilter === 'semua' ? dayTransactions : dayTransactions.filter((t) => t.status === statusFilter);
    return [...result].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
  }, [dayTransactions, statusFilter]);

  const lunasToday = dayTransactions.filter((t) => t.status === 'lunas');
  const totalReceived = lunasToday.reduce((sum, t) => sum + t.amount, 0);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const bookingIdFor = (bookingId: string) => state.bookings.some((b) => b.id === bookingId);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Pembayaran"
        description="Transaksi dari integrasi H2H Bank Mandiri dan pencocokan dengan mutasi bank."
      />

      <SimulatedDataNotice>
        Daftar transaksi ini dibuat dari data simulasi booking, bukan feed pembayaran bank yang
        sesungguhnya.
      </SimulatedDataNotice>

      <div className="flex items-center gap-2 border-b border-[#e2ebe5]">
        {(['transaksi', 'denda', 'rekonsiliasi'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-1 pb-3 text-[14px] font-medium capitalize transition-colors ${
              tab === t ? 'border-[#14342b] text-[#14342b]' : 'border-transparent text-[#78827e] hover:text-[#121b17]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'transaksi' ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] text-[#121b17] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] text-[#121b17] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            >
              <option value="semua">Semua status</option>
              <option value="lunas">Lunas</option>
              <option value="gagal">Gagal</option>
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminStatCard
              label={`Transaksi ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00:00`))}`}
              value={dayTransactions.length}
              sub={`${formatIDR(totalReceived)} diterima`}
            />
            <AdminStatCard label="Transaksi gagal" value={dayTransactions.filter((t) => t.status === 'gagal').length} valueClassName="text-status-bad" />
          </div>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#78827e]">
              Tidak ada transaksi pada tanggal ini.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
              <table className="w-full min-w-[640px] text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                    <th className="px-4 py-3 font-medium">Waktu</th>
                    <th className="px-4 py-3 font-medium">Kode booking</th>
                    <th className="px-4 py-3 font-medium">Pembayar</th>
                    <th className="px-4 py-3 font-medium">Metode</th>
                    <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ebe5]">
                  {pageItems.map((t) => (
                    <tr key={t.id} className="hover:bg-[#f9faf8]">
                      <td className="px-4 py-3 tabular-nums text-[#49524f]">{formatTime(t.time)}</td>
                      <td className="px-4 py-3">
                        {bookingIdFor(t.bookingId) ? (
                          <Link to={`/admin/booking/${t.bookingId}`} className="font-mono font-semibold text-[#14342b] hover:underline">
                            {t.bookingId}
                          </Link>
                        ) : (
                          <span className="font-mono text-[#121b17]">{t.bookingId}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#121b17]">{t.payerName}</td>
                      <td className="px-4 py-3 text-[#49524f]">{t.method}</td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-[#121b17]">{formatIDR(t.amount)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                            t.status === 'lunas' ? 'bg-status-ok-bg text-status-ok' : 'bg-status-bad-bg text-status-bad'
                          }`}
                        >
                          {t.status === 'lunas' ? 'Lunas' : 'Gagal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalLabel={`${filtered.length.toLocaleString('id-ID')} transaksi`}
            onPageChange={setPage}
          />
        </>
      ) : tab === 'denda' ? (
        <>
          <SimulatedDataNotice>
            Denda dicatat oleh petugas gate saat ada pelanggaran di pintu masuk, dibayar
            pengunjung lewat QR, lalu ditandai lunas secara manual di sini atau langsung di
            perangkat gate.
          </SimulatedDataNotice>

          <select
            value={fineStatusFilter}
            onChange={(e) => setFineStatusFilter(e.target.value as typeof fineStatusFilter)}
            className="h-10 rounded-lg border border-[#cdd4d1] bg-white px-3 text-[13.5px] text-[#121b17] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
          >
            <option value="semua">Semua status</option>
            <option value="belum_bayar">Belum bayar</option>
            <option value="lunas">Lunas</option>
          </select>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminStatCard label="Denda belum bayar" value={formatIDR(unpaidFinesTotal)} valueClassName="text-status-warn" />
            <AdminStatCard label="Denda sudah dibayar" value={formatIDR(paidFinesTotal)} />
          </div>

          {visibleFines.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#78827e]">Belum ada denda yang dicatat.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
              <table className="w-full min-w-170 text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                    <th className="px-4 py-3 font-medium">Diterbitkan</th>
                    <th className="px-4 py-3 font-medium">Tiket</th>
                    <th className="px-4 py-3 font-medium">Site</th>
                    <th className="px-4 py-3 font-medium">Alasan</th>
                    <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ebe5]">
                  {visibleFines.map((f) => (
                    <tr key={f.id} className="hover:bg-[#f9faf8]">
                      <td className="px-4 py-3 whitespace-nowrap text-[#49524f]">
                        {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
                          new Date(f.issuedAt)
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#121b17]">{f.ticketNumber}</td>
                      <td className="px-4 py-3 text-[#49524f]">
                        {f.destinationId ? DESTINATIONS.find((d) => d.id === f.destinationId)?.shortName.id : '—'}
                      </td>
                      <td className="px-4 py-3 text-[#121b17]">{f.reason}</td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-[#121b17]">{formatIDR(f.amount)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                            f.status === 'lunas' ? 'bg-status-ok-bg text-status-ok' : 'bg-status-warn-bg text-status-warn'
                          }`}
                        >
                          {f.status === 'lunas' ? 'Lunas' : 'Belum bayar'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {f.status === 'belum_bayar' && (
                          <button
                            type="button"
                            onClick={() => markFinePaid(f.id)}
                            className="rounded-md border border-[#cdd4d1] px-3 py-1.5 text-[12.5px] font-semibold text-[#29322e] hover:border-[#14342b]"
                          >
                            Tandai lunas
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Rekonsiliasi mutasi bank</p>
          <p className="mt-1 text-[13px] text-[#78827e]">
            Pencocokan otomatis antara transaksi sistem dan mutasi rekening Bank Mandiri memerlukan
            integrasi H2H langsung ke bank — fitur ini belum tersedia pada prototipe frontend ini.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <AdminStatCard label="Transaksi lunas (semua tanggal)" value={state.transactions.filter((t) => t.status === 'lunas').length} />
            <AdminStatCard
              label="Nominal tercocok"
              value={formatIDR(state.transactions.filter((t) => t.status === 'lunas').reduce((s, t) => s + t.amount, 0))}
              sub="Diasumsikan cocok 100% pada data simulasi"
            />
            <AdminStatCard label="Selisih belum cocok" value={formatIDR(0)} valueClassName="text-status-ok" />
          </div>
        </div>
      )}
    </div>
  );
}
