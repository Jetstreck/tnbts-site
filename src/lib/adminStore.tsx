import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './auth';
import { generateAdminSeed } from '../data/adminSeed';
import type {
  ActivityLogEntry,
  AddOnConfig,
  AdminRefundStatus,
  AdminState,
  HolidayConfig,
  SitePricing,
  SiteRules,
  VehiclePricing,
} from '../types/admin';
import type { DestinationId } from '../types/tnbts';

function storageKey(username: string) {
  return `tnbts.admin.state.${username}`;
}

function readState(username: string): AdminState {
  try {
    const raw = localStorage.getItem(storageKey(username));
    if (raw) return JSON.parse(raw) as AdminState;
  } catch {
    // fall through to a fresh seed
  }
  return generateAdminSeed();
}

function writeState(username: string, state: AdminState) {
  localStorage.setItem(storageKey(username), JSON.stringify(state));
}

function logEntry(
  actor: string,
  action: string,
  object: string,
  before: string,
  after: string
): ActivityLogEntry {
  return {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    at: new Date().toISOString(),
    actor,
    action,
    object,
    before,
    after,
  };
}

interface AdminDashboardContextValue {
  state: AdminState;
  cancelBooking: (bookingId: string, reason: string) => void;
  setQuotaOverride: (destinationId: DestinationId, date: string, quota: number) => void;
  setQuotaForMonth: (destinationId: DestinationId, year: number, month: number, quota: number) => void;
  closeQuotaDate: (
    destinationId: DestinationId,
    date: string,
    reason: string,
    cancelActiveBookings: boolean
  ) => void;
  reopenQuotaDate: (destinationId: DestinationId, date: string) => void;
  updateSiteRules: (
    destinationId: DestinationId,
    patch: Partial<Pick<SiteRules, 'active' | 'baseQuota' | 'requirements'>>
  ) => void;
  updateSitePricing: (
    destinationId: DestinationId,
    patch: Partial<Omit<SitePricing, 'destinationId'>>
  ) => void;
  updateVehiclePricing: (patch: Partial<VehiclePricing>) => void;
  addAddOn: (addOn: Omit<AddOnConfig, 'id'>) => void;
  updateAddOn: (id: string, patch: Partial<Omit<AddOnConfig, 'id'>>) => void;
  removeAddOn: (id: string) => void;
  addHoliday: (date: string, name: string) => void;
  removeHoliday: (id: string) => void;
  advanceRefund: (id: string, status: AdminRefundStatus, note?: string) => void;
  toggleBlacklist: (visitorId: string) => void;
  resetDemoData: () => void;
}

const AdminDashboardContext = createContext<AdminDashboardContextValue | null>(null);

export function AdminDashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const username = user?.username ?? 'admin';
  const [state, setState] = useState<AdminState>(() => readState(username));

  useEffect(() => {
    setState(readState(username));
  }, [username]);

  const persist = useCallback(
    (next: AdminState) => {
      setState(next);
      writeState(username, next);
    },
    [username]
  );

  const actorName = user?.name ?? 'Admin Balai';

  const cancelBooking = useCallback(
    (bookingId: string, reason: string) => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking || booking.status === 'dibatalkan') return;
      persist({
        ...state,
        bookings: state.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'dibatalkan', cancelReason: reason } : b
        ),
        activityLog: [
          logEntry(actorName, 'Batalkan booking', bookingId, booking.status, 'dibatalkan'),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const setQuotaOverride = useCallback(
    (destinationId: DestinationId, date: string, quota: number) => {
      const rules = state.siteRules.find((r) => r.destinationId === destinationId);
      const before = state.quotaOverrides.find(
        (o) => o.destinationId === destinationId && o.date === date
      );
      const beforeValue = before?.quota ?? rules?.baseQuota ?? 0;
      const others = state.quotaOverrides.filter(
        (o) => !(o.destinationId === destinationId && o.date === date)
      );
      persist({
        ...state,
        quotaOverrides: [...others, { destinationId, date, quota, closed: before?.closed }],
        activityLog: [
          logEntry(
            actorName,
            'Ubah kuota harian',
            `${destinationId} · ${date}`,
            String(beforeValue),
            String(quota)
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const setQuotaForMonth = useCallback(
    (destinationId: DestinationId, year: number, month: number, quota: number) => {
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const dates: string[] = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(year, month, i + 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      });
      const existingByDate = new Map(
        state.quotaOverrides
          .filter((o) => o.destinationId === destinationId && dates.includes(o.date))
          .map((o) => [o.date, o])
      );
      const others = state.quotaOverrides.filter(
        (o) => !(o.destinationId === destinationId && dates.includes(o.date))
      );
      const updated = dates.map((date) => ({
        destinationId,
        date,
        quota,
        closed: existingByDate.get(date)?.closed,
      }));
      persist({
        ...state,
        quotaOverrides: [...others, ...updated],
        activityLog: [
          logEntry(
            actorName,
            'Atur kuota massal',
            `${destinationId} · ${year}-${String(month + 1).padStart(2, '0')}`,
            '—',
            `${quota}/hari untuk ${daysInMonth} tanggal`
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const closeQuotaDate = useCallback(
    (destinationId: DestinationId, date: string, reason: string, cancelActiveBookings: boolean) => {
      const others = state.quotaOverrides.filter(
        (o) => !(o.destinationId === destinationId && o.date === date)
      );
      const existing = state.quotaOverrides.find(
        (o) => o.destinationId === destinationId && o.date === date
      );
      let bookings = state.bookings;
      const logs: ActivityLogEntry[] = [
        logEntry(actorName, 'Tutup tanggal', `${destinationId} · ${date}`, 'Buka', `Ditutup: ${reason}`),
      ];
      if (cancelActiveBookings) {
        const toCancel = state.bookings.filter(
          (b) =>
            b.destinationId === destinationId &&
            b.visitDate.slice(0, 10) === date &&
            b.status !== 'dibatalkan'
        );
        if (toCancel.length > 0) {
          const cancelIds = new Set(toCancel.map((b) => b.id));
          bookings = state.bookings.map((b) =>
            cancelIds.has(b.id) ? { ...b, status: 'dibatalkan', cancelReason: 'force majeure' } : b
          );
          logs.push(
            logEntry(
              actorName,
              'Batalkan booking (force majeure)',
              `${toCancel.length} booking ${destinationId} · ${date}`,
              '—',
              'Cancelled'
            )
          );
        }
      }
      persist({
        ...state,
        bookings,
        quotaOverrides: [
          ...others,
          { destinationId, date, quota: existing?.quota, closed: true, closeReason: reason },
        ],
        activityLog: [...logs, ...state.activityLog],
      });
    },
    [state, persist, actorName]
  );

  const reopenQuotaDate = useCallback(
    (destinationId: DestinationId, date: string) => {
      const others = state.quotaOverrides.filter(
        (o) => !(o.destinationId === destinationId && o.date === date)
      );
      const existing = state.quotaOverrides.find(
        (o) => o.destinationId === destinationId && o.date === date
      );
      persist({
        ...state,
        quotaOverrides:
          existing?.quota !== undefined
            ? [...others, { destinationId, date, quota: existing.quota, closed: false }]
            : others,
        activityLog: [
          logEntry(actorName, 'Buka tanggal', `${destinationId} · ${date}`, 'Ditutup', 'Buka'),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const updateSiteRules = useCallback(
    (
      destinationId: DestinationId,
      patch: Partial<Pick<SiteRules, 'active' | 'baseQuota' | 'requirements'>>
    ) => {
      const before = state.siteRules.find((r) => r.destinationId === destinationId);
      persist({
        ...state,
        siteRules: state.siteRules.map((r) =>
          r.destinationId === destinationId ? { ...r, ...patch } : r
        ),
        activityLog: [
          logEntry(
            actorName,
            'Ubah aturan site',
            destinationId,
            before ? `kuota ${before.baseQuota}` : '—',
            patch.baseQuota !== undefined ? `kuota ${patch.baseQuota}` : 'diperbarui'
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const updateSitePricing = useCallback(
    (destinationId: DestinationId, patch: Partial<Omit<SitePricing, 'destinationId'>>) => {
      const before = state.pricing.find((p) => p.destinationId === destinationId);
      persist({
        ...state,
        pricing: state.pricing.map((p) =>
          p.destinationId === destinationId ? { ...p, ...patch } : p
        ),
        activityLog: [
          logEntry(
            actorName,
            'Ubah tarif tiket',
            destinationId,
            before ? JSON.stringify(before) : '—',
            JSON.stringify(patch)
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const updateVehiclePricing = useCallback(
    (patch: Partial<VehiclePricing>) => {
      const before = state.vehiclePricing;
      persist({
        ...state,
        vehiclePricing: { ...state.vehiclePricing, ...patch },
        activityLog: [
          logEntry(
            actorName,
            'Ubah tarif kendaraan',
            'Kendaraan',
            JSON.stringify(before),
            JSON.stringify({ ...before, ...patch })
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const addAddOn = useCallback(
    (addOn: Omit<AddOnConfig, 'id'>) => {
      const created: AddOnConfig = { ...addOn, id: `addon-${Date.now()}` };
      persist({
        ...state,
        addOns: [...state.addOns, created],
        activityLog: [
          logEntry(actorName, 'Tambah add-on', created.name, '—', `Rp ${created.price}`),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const updateAddOn = useCallback(
    (id: string, patch: Partial<Omit<AddOnConfig, 'id'>>) => {
      const before = state.addOns.find((a) => a.id === id);
      persist({
        ...state,
        addOns: state.addOns.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        activityLog: [
          logEntry(
            actorName,
            'Ubah add-on',
            before?.name ?? id,
            before ? `Rp ${before.price}` : '—',
            patch.price !== undefined ? `Rp ${patch.price}` : 'diperbarui'
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const removeAddOn = useCallback(
    (id: string) => {
      const before = state.addOns.find((a) => a.id === id);
      persist({
        ...state,
        addOns: state.addOns.filter((a) => a.id !== id),
        activityLog: [
          logEntry(actorName, 'Hapus add-on', before?.name ?? id, 'Ada', 'Dihapus'),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const addHoliday = useCallback(
    (date: string, name: string) => {
      const created: HolidayConfig = { id: `hol-${Date.now()}`, date, name };
      persist({
        ...state,
        holidays: [...state.holidays, created].sort((a, b) => a.date.localeCompare(b.date)),
        activityLog: [
          logEntry(actorName, 'Tambah hari libur', name, '—', date),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const removeHoliday = useCallback(
    (id: string) => {
      const before = state.holidays.find((h) => h.id === id);
      persist({
        ...state,
        holidays: state.holidays.filter((h) => h.id !== id),
        activityLog: [
          logEntry(actorName, 'Hapus hari libur', before?.name ?? id, 'Ada', 'Dihapus'),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const advanceRefund = useCallback(
    (id: string, status: AdminRefundStatus, note?: string) => {
      const before = state.refunds.find((r) => r.id === id);
      if (!before) return;
      persist({
        ...state,
        refunds: state.refunds.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                note: note ?? r.note,
                processedAt:
                  status === 'selesai' || status === 'ditolak'
                    ? new Date().toISOString()
                    : r.processedAt,
              }
            : r
        ),
        bookings: state.bookings.map((b) =>
          b.id === before.bookingId && status === 'selesai'
            ? { ...b, paymentStatus: 'dikembalikan' }
            : b
        ),
        activityLog: [
          logEntry(actorName, 'Proses refund', before.bookingId, before.status, status),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const toggleBlacklist = useCallback(
    (visitorId: string) => {
      const before = state.visitors.find((v) => v.id === visitorId);
      persist({
        ...state,
        visitors: state.visitors.map((v) =>
          v.id === visitorId ? { ...v, blacklisted: !v.blacklisted } : v
        ),
        activityLog: [
          logEntry(
            actorName,
            before?.blacklisted ? 'Buka blacklist' : 'Blacklist pengguna',
            before?.name ?? visitorId,
            before?.blacklisted ? 'Blacklist' : 'Aktif',
            before?.blacklisted ? 'Aktif' : 'Blacklist'
          ),
          ...state.activityLog,
        ],
      });
    },
    [state, persist, actorName]
  );

  const resetDemoData = useCallback(() => {
    persist(generateAdminSeed());
  }, [persist]);

  return (
    <AdminDashboardContext.Provider
      value={{
        state,
        cancelBooking,
        setQuotaOverride,
        setQuotaForMonth,
        closeQuotaDate,
        reopenQuotaDate,
        updateSiteRules,
        updateSitePricing,
        updateVehiclePricing,
        addAddOn,
        updateAddOn,
        removeAddOn,
        addHoliday,
        removeHoliday,
        advanceRefund,
        toggleBlacklist,
        resetDemoData,
      }}
    >
      {children}
    </AdminDashboardContext.Provider>
  );
}

export function useAdminDashboard(): AdminDashboardContextValue {
  const ctx = useContext(AdminDashboardContext);
  if (!ctx) {
    throw new Error('useAdminDashboard must be used inside AdminDashboardProvider');
  }
  return ctx;
}
