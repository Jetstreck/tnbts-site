import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAdminDashboard } from '../../lib/adminStore';
import { useGateOps } from '../../lib/gateOpsStore';
import { DESTINATIONS } from '../../data/tnbtsData';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import { SimulatedDataNotice } from '../../components/admin/SimulatedDataNotice';

type Tab = 'pengunjung' | 'blacklist' | 'gate' | 'tamu';

function maskIdentity(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 4) return trimmed;
  return `${trimmed.slice(0, 4)} •••• •••• ${trimmed.slice(-4)}`;
}

export function AdminUsersPage() {
  const { state, toggleBlacklist } = useAdminDashboard();
  const { guests } = useGateOps();
  const [tab, setTab] = useState<Tab>('pengunjung');
  const [query, setQuery] = useState('');

  const stats = useMemo(
    () => ({
      total: state.visitors.length,
      verified: state.visitors.filter((v) => v.whatsappVerified).length,
      blacklisted: state.visitors.filter((v) => v.blacklisted).length,
    }),
    [state.visitors]
  );

  const visibleVisitors = useMemo(() => {
    const base = tab === 'blacklist' ? state.visitors.filter((v) => v.blacklisted) : state.visitors;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (v) => v.name.toLowerCase().includes(q) || v.email.toLowerCase().includes(q)
    );
  }, [state.visitors, tab, query]);

  const handleToggle = (id: string, name: string, blacklisted: boolean) => {
    const action = blacklisted ? 'Buka blacklist untuk' : 'Blacklist akun';
    if (!window.confirm(`${action} ${name}?`)) return;
    toggleBlacklist(id);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Pengguna" description="Akun pengunjung, daftar blacklist, dan akun operator gate." />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard label="Akun terdaftar" value={stats.total.toLocaleString('id-ID')} />
        <AdminStatCard label="WhatsApp terverifikasi" value={stats.verified.toLocaleString('id-ID')} />
        <AdminStatCard label="Blacklist" value={stats.blacklisted} valueClassName="text-status-bad" />
      </div>

      <div className="flex gap-6 overflow-x-auto border-b border-[#e2ebe5]">
        {([
          ['pengunjung', 'Pengunjung'],
          ['blacklist', 'Riwayat blacklist'],
          ['gate', 'Operator gate'],
          ['tamu', 'Tamu di tempat'],
        ] as [Tab, string][]).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`shrink-0 whitespace-nowrap border-b-2 pb-3 text-[14px] font-medium transition-colors ${
              tab === key ? 'border-[#14342b] text-[#14342b]' : 'border-transparent text-[#78827e] hover:text-[#121b17]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'gate' ? (
        <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
          <table className="w-full min-w-[560px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                <th className="px-4 py-3 font-medium">Nama</th>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">Pos</th>
                <th className="px-4 py-3 font-medium">Destinasi</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {state.gateStaff.map((g) => (
                <tr key={g.id}>
                  <td className="px-4 py-3 font-medium text-[#121b17]">{g.name}</td>
                  <td className="px-4 py-3 font-mono text-[#49524f]">@{g.username}</td>
                  <td className="px-4 py-3 text-[#49524f]">{g.gateName}</td>
                  <td className="px-4 py-3 text-[#49524f]">{g.destinationLabel}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-status-ok-bg px-2.5 py-1 text-[12px] font-semibold text-status-ok">
                      Aktif
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'tamu' ? (
        <div className="space-y-4">
          <SimulatedDataNotice>
            Dicatat oleh petugas gate saat ada peserta bergabung di luar booking asal — terpisah
            dari data booking untuk keperluan laporan dan pembukuan.
          </SimulatedDataNotice>
          {guests.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#78827e]">
              Belum ada peserta tambahan yang dicatat di pintu masuk.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
              <table className="w-full min-w-170 text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                    <th className="px-4 py-3 font-medium">Nama</th>
                    <th className="px-4 py-3 font-medium">Identitas</th>
                    <th className="px-4 py-3 font-medium">Telepon</th>
                    <th className="px-4 py-3 font-medium">Tiket terkait</th>
                    <th className="px-4 py-3 font-medium">Pintu masuk</th>
                    <th className="px-4 py-3 font-medium">Ditambahkan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ebe5]">
                  {guests.map((g) => (
                    <tr key={g.id}>
                      <td className="px-4 py-3 font-medium text-[#121b17]">{g.name}</td>
                      <td className="px-4 py-3 font-mono text-[#49524f]">{maskIdentity(g.identityNumber)}</td>
                      <td className="px-4 py-3 text-[#49524f]">{g.phone || '—'}</td>
                      <td className="px-4 py-3 font-mono text-[#49524f]">{g.ticketNumber}</td>
                      <td className="px-4 py-3 text-[#49524f]">
                        {g.gateName}
                        {g.destinationId && (
                          <span className="ml-1.5 text-[12px] text-[#a3aea7]">
                            · {DESTINATIONS.find((d) => d.id === g.destinationId)?.shortName.id}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#78827e]">
                        {new Intl.DateTimeFormat('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(g.addedAt))}{' '}
                        · @{g.addedBy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="relative sm:max-w-xs">
            <Search className="pointer-events-none absolute inset-y-0 left-3 flex h-full w-4 items-center text-[#78827e]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama atau email"
              className="h-10 w-full rounded-lg border border-[#cdd4d1] bg-white pl-9 pr-3 text-[13.5px] text-[#121b17] placeholder:text-[#a3aea7] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            />
          </div>

          {visibleVisitors.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#78827e]">
              {tab === 'blacklist' ? 'Belum ada akun yang di-blacklist.' : 'Tidak ada akun yang cocok dengan pencarian ini.'}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
              <table className="w-full min-w-[720px] text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                    <th className="px-4 py-3 font-medium">Nama</th>
                    <th className="px-4 py-3 font-medium">NIK / paspor</th>
                    <th className="px-4 py-3 font-medium">Telepon</th>
                    <th className="px-4 py-3 text-right font-medium">Booking</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2ebe5]">
                  {visibleVisitors.map((v) => (
                    <tr key={v.id} className="hover:bg-[#f9faf8]">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#121b17]">{v.name}</p>
                        <p className="text-[12px] text-[#78827e]">{v.email}</p>
                      </td>
                      <td className="px-4 py-3 text-[#49524f]">{v.nikMasked}</td>
                      <td className="px-4 py-3 text-[#49524f]">
                        {v.phone}
                        {v.whatsappVerified && (
                          <span className="ml-1.5 rounded-full bg-status-ok-bg px-1.5 py-0.5 text-[10.5px] font-semibold text-status-ok">
                            WA
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#49524f]">{v.bookingCount}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                            v.blacklisted ? 'bg-status-bad-bg text-status-bad' : 'bg-status-ok-bg text-status-ok'
                          }`}
                        >
                          {v.blacklisted ? 'Blacklist' : 'Aktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggle(v.id, v.name, v.blacklisted)}
                          className={`rounded-md border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                            v.blacklisted
                              ? 'border-[#cdd4d1] text-[#29322e] hover:border-[#14342b]'
                              : 'border-status-bad/30 text-status-bad hover:bg-status-bad-bg'
                          }`}
                        >
                          {v.blacklisted ? 'Buka blacklist' : 'Blacklist'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
