import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DESTINATIONS, formatDateLong, formatIDR, toISODate } from '../../data/tnbtsData';
import { getDayQuota } from '../../lib/quota';
import { useAdminDashboard } from '../../lib/adminStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import { SimulatedDataNotice } from '../../components/admin/SimulatedDataNotice';
import type { DestinationId } from '../../types/tnbts';

const DESTINATION_COLORS: Record<DestinationId, string> = {
  bromo: '#285849',
  semeru: '#a15c07',
  'ranu-regulo': '#187a4d',
};

function formatCompactIDR(amount: number): string {
  if (amount >= 1_000_000) return `Rp ${Math.round(amount / 1_000_000)} jt`;
  if (amount >= 1_000) return `Rp ${Math.round(amount / 1_000)} rb`;
  return formatIDR(amount);
}

function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export function AdminOverviewPage() {
  const { state } = useAdminDashboard();
  const { bookings, transactions, refunds, siteRules } = state;

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const todayISO = toISODate(today);

  const stats = useMemo(() => {
    const createdToday = bookings.filter((b) => b.createdAt.slice(0, 10) === todayISO);
    const peopleCreatedToday = createdToday.reduce((sum, b) => sum + b.participants.length, 0);

    const scheduledToday = bookings.filter(
      (b) => b.visitDate.slice(0, 10) === todayISO && (b.status === 'terkonfirmasi' || b.status === 'selesai')
    );
    const peopleScheduledToday = scheduledToday.reduce((sum, b) => sum + b.participants.length, 0);

    const awaitingPayment = bookings.filter((b) => b.paymentStatus === 'menunggu');
    const awaitingPaymentTotal = awaitingPayment.reduce((sum, b) => sum + b.total, 0);

    const paidToday = transactions.filter(
      (t) => t.time.slice(0, 10) === todayISO && t.status === 'lunas'
    );
    const revenueToday = paidToday.reduce((sum, t) => sum + t.amount, 0);

    const refundsNeedingAction = refunds.filter((r) => r.status === 'diajukan');

    return {
      createdTodayCount: createdToday.length,
      peopleCreatedToday,
      scheduledTodayCount: scheduledToday.length,
      peopleScheduledToday,
      awaitingPaymentCount: awaitingPayment.length,
      awaitingPaymentTotal,
      revenueToday,
      paidTodayCount: paidToday.length,
      refundsNeedingActionCount: refundsNeedingAction.length,
    };
  }, [bookings, transactions, refunds, todayISO]);

  const chartDays = useMemo(() => {
    const days: { iso: string; byDestination: Record<DestinationId, number> }[] = [];
    for (let offset = -13; offset <= 14; offset++) {
      const d = new Date(today);
      d.setDate(d.getDate() + offset);
      const iso = toISODate(d);
      const byDestination: Record<DestinationId, number> = { bromo: 0, semeru: 0, 'ranu-regulo': 0 };
      for (const b of bookings) {
        if (b.visitDate.slice(0, 10) !== iso) continue;
        if (b.status !== 'terkonfirmasi' && b.status !== 'selesai') continue;
        byDestination[b.destinationId] += b.participants.length;
      }
      days.push({ iso, byDestination });
    }
    return days;
  }, [bookings, today]);

  const chartMax = Math.max(
    1,
    ...chartDays.map((d) => d.byDestination.bromo + d.byDestination.semeru + d.byDestination['ranu-regulo'])
  );
  const chartTotals = useMemo(() => {
    const totals: Record<DestinationId, number> = { bromo: 0, semeru: 0, 'ranu-regulo': 0 };
    chartDays.forEach((d) => {
      (Object.keys(totals) as DestinationId[]).forEach((id) => {
        totals[id] += d.byDestination[id];
      });
    });
    return totals;
  }, [chartDays]);

  const quotaToday = useMemo(
    () =>
      DESTINATIONS.map((dest) => {
        const rules = siteRules.find((r) => r.destinationId === dest.id);
        const baseQuota = rules?.baseQuota ?? 0;
        const dayQuota = getDayQuota(dest.id, today);
        const remaining = dayQuota.closed ? 0 : dayQuota.remaining;
        const terisi = Math.max(0, baseQuota - remaining);
        const percent = baseQuota === 0 ? 0 : Math.min(100, Math.round((terisi / baseQuota) * 100));
        return { dest, baseQuota, remaining, terisi, percent };
      }),
    [siteRules, today]
  );

  const recentBookings = useMemo(
    () =>
      [...bookings]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    [bookings]
  );

  const monthRevenue = useMemo(() => {
    const month = today.getMonth();
    const year = today.getFullYear();
    const monthly = transactions.filter((t) => {
      const d = new Date(t.time);
      return t.status === 'lunas' && d.getMonth() === month && d.getFullYear() === year;
    });
    const total = monthly.reduce((sum, t) => sum + t.amount, 0);
    const byMethod = new Map<string, { amount: number; count: number }>();
    monthly.forEach((t) => {
      const entry = byMethod.get(t.method) ?? { amount: 0, count: 0 };
      entry.amount += t.amount;
      entry.count += 1;
      byMethod.set(t.method, entry);
    });
    const breakdown = Array.from(byMethod.entries())
      .map(([method, v]) => ({ method, ...v, percent: total === 0 ? 0 : Math.round((v.amount / total) * 100) }))
      .sort((a, b) => b.amount - a.amount);
    return { total, count: monthly.length, breakdown };
  }, [transactions, today]);

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Ringkasan" description={formatDateLong(today, 'id')} />

      <SimulatedDataNotice>
        Seluruh angka pada dasbor admin ini berasal dari data simulasi yang dibuat sekali di
        perangkat ini — bukan sistem reservasi nasional yang sesungguhnya.
      </SimulatedDataNotice>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <AdminStatCard
          label="Booking dibuat hari ini"
          value={stats.createdTodayCount}
          sub={`${stats.peopleCreatedToday} orang`}
        />
        <AdminStatCard
          label="Pengunjung terjadwal hari ini"
          value={stats.peopleScheduledToday}
          sub={`${stats.scheduledTodayCount} booking`}
        />
        <AdminStatCard
          label="Menunggu pembayaran"
          value={stats.awaitingPaymentCount}
          sub={formatIDR(stats.awaitingPaymentTotal)}
          valueClassName="text-status-warn"
        />
        <AdminStatCard
          label="Penerimaan hari ini"
          value={formatCompactIDR(stats.revenueToday)}
          sub={`${stats.paidTodayCount} transaksi`}
        />
        <AdminStatCard
          label="Refund perlu tindakan"
          value={stats.refundsNeedingActionCount}
          valueClassName="text-status-bad"
          action={
            <Link to="/admin/refund" className="text-[13px] font-semibold text-[#14342b] hover:underline">
              Buka antrean
            </Link>
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Pengunjung per hari</p>
          <p className="mt-1 text-[12.5px] text-[#78827e]">
            Orang dengan booking terkonfirmasi atau sudah masuk, H-13 sampai H+14.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-[12.5px]">
            {DESTINATIONS.map((dest) => (
              <span key={dest.id} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: DESTINATION_COLORS[dest.id] }}
                />
                {dest.shortName.id}
                <span className="tabular-nums text-[#78827e]">
                  {chartTotals[dest.id].toLocaleString('id-ID')}
                </span>
              </span>
            ))}
          </div>
          <div className="mt-4 flex h-40 items-end gap-0.75">
            {chartDays.map((day) => {
              const total = day.byDestination.bromo + day.byDestination.semeru + day.byDestination['ranu-regulo'];
              const isToday = day.iso === todayISO;
              return (
                <div key={day.iso} className="group relative flex flex-1 flex-col items-stretch justify-end">
                  <div className="flex flex-col-reverse" style={{ height: `${(total / chartMax) * 160}px` }}>
                    {(['bromo', 'semeru', 'ranu-regulo'] as DestinationId[]).map((id) => {
                      const v = day.byDestination[id];
                      if (v === 0) return null;
                      return (
                        <div
                          key={id}
                          style={{
                            height: `${(v / chartMax) * 160}px`,
                            backgroundColor: DESTINATION_COLORS[id],
                          }}
                        />
                      );
                    })}
                  </div>
                  <div
                    className={`mt-1 h-1 rounded-full ${isToday ? 'bg-[#14342b]' : 'bg-transparent'}`}
                  />
                  <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#0d2d25] px-2 py-1 text-[11px] text-white group-hover:block">
                    {shortDate(day.iso)} · {total} orang
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-[#a3aea7]">
            <span>{shortDate(chartDays[0].iso)}</span>
            <span className="font-semibold text-[#121b17]">Hari ini</span>
            <span>{shortDate(chartDays[chartDays.length - 1].iso)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Kuota hari ini</p>
          <div className="mt-4 space-y-4">
            {quotaToday.map(({ dest, baseQuota, terisi, percent }) => (
              <div key={dest.id}>
                <div className="flex items-baseline justify-between">
                  <p className="text-[13.5px] font-medium text-[#121b17]">{dest.shortName.id}</p>
                  <p className="font-mono text-[13px] tabular-nums text-[#49524f]">
                    {terisi} / {baseQuota}
                  </p>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e8f1ec]">
                  <div
                    className="h-full rounded-full bg-status-ok transition-[width] duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1 text-[12px] text-[#78827e]">{baseQuota - terisi} sisa</p>
              </div>
            ))}
          </div>
          <Link
            to="/admin/kuota"
            className="mt-4 inline-block text-[13px] font-semibold text-[#14342b] hover:underline"
          >
            Atur kuota
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[14.5px] font-semibold text-[#121b17]">Booking terbaru</p>
            <Link to="/admin/booking" className="text-[13px] font-semibold text-[#14342b] hover:underline">
              Semua booking
            </Link>
          </div>
          <div className="mt-3 divide-y divide-[#e2ebe5]">
            {recentBookings.map((b) => (
              <Link
                key={b.id}
                to={`/admin/booking/${b.id}`}
                className="flex items-center justify-between gap-3 py-3 text-[13.5px] hover:bg-[#f9faf8]"
              >
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-[#121b17]">{b.id}</p>
                  <p className="mt-0.5 truncate text-[12.5px] text-[#78827e]">{b.participants[0].name}</p>
                </div>
                <p className="shrink-0 font-medium text-[#121b17]">{formatIDR(b.total)}</p>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                    b.paymentStatus === 'lunas'
                      ? 'bg-status-ok-bg text-status-ok'
                      : b.paymentStatus === 'gagal'
                        ? 'bg-status-bad-bg text-status-bad'
                        : 'bg-status-warn-bg text-status-warn'
                  }`}
                >
                  {b.paymentStatus === 'lunas' ? 'Lunas' : b.paymentStatus === 'gagal' ? 'Gagal' : 'Menunggu'}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-[14.5px] font-semibold text-[#121b17]">Penerimaan bulan ini</p>
            <Link to="/admin/laporan" className="text-[13px] font-semibold text-[#14342b] hover:underline">
              Laporan
            </Link>
          </div>
          <p className="mt-3 font-mono text-[1.4rem] font-semibold tabular-nums text-[#121b17]">
            {formatIDR(monthRevenue.total)}
          </p>
          <p className="text-[12.5px] text-[#78827e]">{monthRevenue.count} transaksi berhasil</p>
          <div className="mt-4 space-y-3">
            {monthRevenue.breakdown.map((m) => (
              <div key={m.method}>
                <div className="flex items-baseline justify-between text-[13px]">
                  <p className="font-medium text-[#121b17]">{m.method}</p>
                  <p className="tabular-nums text-[#78827e]">{m.percent}%</p>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#e8f1ec]">
                  <div
                    className="h-full rounded-full bg-status-ok"
                    style={{ width: `${m.percent}%` }}
                  />
                </div>
                <p className="mt-1 text-[11.5px] text-[#78827e]">
                  {formatIDR(m.amount)} · {m.count} transaksi
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
