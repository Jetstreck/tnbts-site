import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useAdminDashboard } from '../../lib/adminStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function AdminActivityLogPage() {
  const { state } = useAdminDashboard();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.activityLog;
    return state.activityLog.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.object.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q)
    );
  }, [state.activityLog, query]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Log aktivitas"
        description="Perubahan data penting oleh admin: kuota, tarif, add-on, pembatalan, refund, dan blacklist."
      />

      <div className="relative sm:max-w-xs">
        <Search className="pointer-events-none absolute inset-y-0 left-3 flex h-full w-4 items-center text-[#78827e]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari tindakan atau objek"
          className="h-10 w-full rounded-lg border border-[#cdd4d1] bg-white pl-9 pr-3 text-[13.5px] text-[#121b17] placeholder:text-[#a3aea7] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-[14px] text-[#78827e]">
          {state.activityLog.length === 0 ? 'Belum ada aktivitas tercatat.' : 'Tidak ada entri yang cocok dengan pencarian ini.'}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e2ebe5] bg-white">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                <th className="px-4 py-3 font-medium">Waktu</th>
                <th className="px-4 py-3 font-medium">Pelaku</th>
                <th className="px-4 py-3 font-medium">Tindakan</th>
                <th className="px-4 py-3 font-medium">Objek</th>
                <th className="px-4 py-3 font-medium">Sebelum</th>
                <th className="px-4 py-3 font-medium">Sesudah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-[#49524f]">{formatDateTime(log.at)}</td>
                  <td className="px-4 py-3 text-[#121b17]">{log.actor}</td>
                  <td className="px-4 py-3 font-medium text-[#121b17]">{log.action}</td>
                  <td className="px-4 py-3 text-[#49524f]">{log.object}</td>
                  <td className="px-4 py-3 text-[#78827e]">{log.before}</td>
                  <td className="px-4 py-3 text-[#121b17]">{log.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
