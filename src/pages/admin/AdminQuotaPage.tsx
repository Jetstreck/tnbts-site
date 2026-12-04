import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DESTINATIONS } from '../../data/tnbtsData';
import { MAX_CAPACITY, getDayQuota, isHolidayRate } from '../../lib/quota';
import { useAdminDashboard } from '../../lib/adminStore';
import { getSiteConfig, setSiteConfig } from '../../lib/siteConfig';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { SimulatedDataNotice } from '../../components/admin/SimulatedDataNotice';
import type { DestinationId } from '../../types/tnbts';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface DayDisplay {
  max: number;
  used: number;
  remaining: number;
  closed: boolean;
}

function computeDayDisplay(
  destinationId: DestinationId,
  date: Date,
  baseQuota: number,
  overrideQuota?: number,
  overrideClosed?: boolean
): DayDisplay {
  const max = overrideQuota ?? baseQuota;
  if (overrideClosed) {
    return { max, used: max, remaining: 0, closed: true };
  }
  const raw = getDayQuota(destinationId, date);
  const rawMax = MAX_CAPACITY[destinationId];
  const percentUsed = raw.closed ? 1 : 1 - raw.remaining / rawMax;
  const used = Math.min(max, Math.round(percentUsed * max));
  return { max, used, remaining: Math.max(0, max - used), closed: false };
}

export function AdminQuotaPage() {
  const { state, setQuotaOverride, setQuotaForMonth, closeQuotaDate, reopenQuotaDate, updateSiteRules } =
    useAdminDashboard();
  const [destinationId, setDestinationId] = useState<DestinationId>('bromo');
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const [monthCursor, setMonthCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedISO, setSelectedISO] = useState(() => isoDate(today));

  const dest = DESTINATIONS.find((d) => d.id === destinationId)!;
  const rules = state.siteRules.find((r) => r.destinationId === destinationId)!;

  const overridesByDate = useMemo(() => {
    const map = new Map<string, { quota?: number; closed?: boolean; closeReason?: string }>();
    state.quotaOverrides
      .filter((o) => o.destinationId === destinationId)
      .forEach((o) => map.set(o.date, o));
    return map;
  }, [state.quotaOverrides, destinationId]);

  const calendarCells = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [monthCursor]);

  const selectedDate = useMemo(() => {
    const [y, m, d] = selectedISO.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [selectedISO]);
  const selectedOverride = overridesByDate.get(selectedISO);
  const selectedDisplay = computeDayDisplay(
    destinationId,
    selectedDate,
    rules.baseQuota,
    selectedOverride?.quota,
    selectedOverride?.closed
  );

  const activeBookingsOnDate = useMemo(
    () =>
      state.bookings.filter(
        (b) =>
          b.destinationId === destinationId &&
          b.visitDate.slice(0, 10) === selectedISO &&
          b.status !== 'dibatalkan'
      ),
    [state.bookings, destinationId, selectedISO]
  );
  const byGate = useMemo(() => {
    const map = new Map<string, number>();
    activeBookingsOnDate.forEach((b) => {
      map.set(b.entryGate, (map.get(b.entryGate) ?? 0) + b.participants.length);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [activeBookingsOnDate]);

  const [quotaDraft, setQuotaDraft] = useState(String(selectedDisplay.max));
  useEffect(() => {
    setQuotaDraft(String(selectedDisplay.max));
  }, [destinationId, selectedISO]); // eslint-disable-line react-hooks/exhaustive-deps

  const [closeReason, setCloseReason] = useState('');
  const [cancelActive, setCancelActive] = useState(true);
  useEffect(() => {
    setCloseReason('');
  }, [destinationId, selectedISO]);

  const [hikeLimitDraft, setHikeLimitDraft] = useState(() => String(getSiteConfig().semeruHikeLimit.max));

  const handleSaveHikeLimit = () => {
    const value = Number(hikeLimitDraft);
    if (!Number.isInteger(value) || value < 0) {
      window.alert('Masukkan jumlah pendakian maksimum yang valid.');
      return;
    }
    setSiteConfig({ semeruHikeLimit: { max: value, perYear: true } });
  };

  const [rulesActive, setRulesActive] = useState(rules.active);
  const [baseQuotaDraft, setBaseQuotaDraft] = useState(String(rules.baseQuota));
  const [requirementsDraft, setRequirementsDraft] = useState(rules.requirements.join('\n'));
  useEffect(() => {
    setRulesActive(rules.active);
    setBaseQuotaDraft(String(rules.baseQuota));
    setRequirementsDraft(rules.requirements.join('\n'));
  }, [destinationId, rules.active, rules.baseQuota, rules.requirements]);

  const handleBulkEdit = () => {
    const input = window.prompt(
      `Kuota harian baru untuk seluruh tanggal di ${MONTH_NAMES[monthCursor.getMonth()]} ${monthCursor.getFullYear()}:`,
      String(rules.baseQuota)
    );
    if (input === null) return;
    const value = Number(input);
    if (!Number.isFinite(value) || value < 0) {
      window.alert('Masukkan angka kuota yang valid.');
      return;
    }
    setQuotaForMonth(destinationId, monthCursor.getFullYear(), monthCursor.getMonth(), value);
  };

  const handleSaveDayQuota = () => {
    const value = Number(quotaDraft);
    if (!Number.isFinite(value) || value < 0) {
      window.alert('Masukkan angka kuota yang valid.');
      return;
    }
    setQuotaOverride(destinationId, selectedISO, value);
  };

  const handleCloseDate = () => {
    if (!closeReason.trim()) {
      window.alert('Isi alasan penutupan tanggal.');
      return;
    }
    if (
      !window.confirm(
        cancelActive
          ? `Tutup ${selectedISO} dan batalkan ${activeBookingsOnDate.length} booking aktif?`
          : `Tutup ${selectedISO} tanpa membatalkan booking aktif?`
      )
    )
      return;
    closeQuotaDate(destinationId, selectedISO, closeReason.trim(), cancelActive);
  };

  const handleSaveRules = () => {
    const baseQuota = Number(baseQuotaDraft);
    if (!Number.isFinite(baseQuota) || baseQuota < 0) {
      window.alert('Masukkan angka kuota bawaan yang valid.');
      return;
    }
    const requirements = requirementsDraft
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean);
    updateSiteRules(destinationId, { active: rulesActive, baseQuota, requirements });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kuota & site"
        description="Atur kuota harian, tutup tanggal tertentu, dan ubah aturan setiap site."
        actions={
          <div className="flex overflow-hidden rounded-lg border border-[#cdd4d1]">
            {DESTINATIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDestinationId(d.id)}
                className={`px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                  destinationId === d.id ? 'bg-[#14342b] text-white' : 'bg-white text-[#49524f] hover:bg-[#f6f7f6]'
                }`}
              >
                {d.shortName.id}
              </button>
            ))}
          </div>
        }
      />

      <SimulatedDataNotice>
        Angka kuota di halaman ini diawali dari pola acak deterministik yang sama dengan kalender
        pengunjung, lalu diskalakan ke kuota yang Anda atur — perubahan di sini belum terhubung ke
        mesin reservasi pengunjung yang sesungguhnya.
      </SimulatedDataNotice>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[14.5px] font-semibold text-[#121b17]">Kalender kuota · {dest.name.id}</p>
              <p className="mt-1 text-[12.5px] text-[#78827e]">
                Kuota bawaan {rules.baseQuota} orang/hari. Klik tanggal untuk mengatur.
              </p>
            </div>
            <button
              type="button"
              onClick={handleBulkEdit}
              className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#cdd4d1] px-3 text-[12.5px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
            >
              Atur kuota massal
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-[14px] font-semibold text-[#121b17]">
              {MONTH_NAMES[monthCursor.getMonth()]} {monthCursor.getFullYear()}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMonthCursor((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
                aria-label="Bulan sebelumnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#cdd4d1] hover:border-[#14342b]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMonthCursor((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
                aria-label="Bulan berikutnya"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#cdd4d1] hover:border-[#14342b]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11.5px] text-[#78827e]">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1 font-medium">
                {w}
              </div>
            ))}
            {calendarCells.map((date, i) => {
              if (!date) return <div key={`e-${i}`} />;
              const iso = isoDate(date);
              const override = overridesByDate.get(iso);
              const display = computeDayDisplay(destinationId, date, rules.baseQuota, override?.quota, override?.closed);
              const holiday = isHolidayRate(date);
              const isSelected = iso === selectedISO;
              const isToday = iso === isoDate(today);
              const percentUsed = display.max === 0 ? 0 : display.used / display.max;
              const statusColor = display.closed
                ? 'text-status-bad'
                : percentUsed >= 0.85
                  ? 'text-status-warn'
                  : 'text-status-ok';
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedISO(iso)}
                  className={`flex h-[58px] flex-col items-center justify-center gap-0.5 rounded-lg border text-[11px] transition-colors ${
                    isSelected
                      ? 'border-[#14342b] bg-[#f2f7f4]'
                      : isToday
                        ? 'border-[#cdd4d1]'
                        : 'border-transparent hover:bg-[#f6f7f6]'
                  }`}
                >
                  <span className={`text-[12.5px] font-semibold ${holiday ? 'text-status-bad' : 'text-[#121b17]'}`}>
                    {date.getDate()}
                  </span>
                  {display.closed ? (
                    <span className="text-status-bad">Tutup</span>
                  ) : (
                    <>
                      <span className={statusColor}>{display.remaining} sisa</span>
                      <span className="tabular-nums text-[#a3aea7]">
                        {display.used}/{display.max}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11.5px] text-[#78827e]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-status-ok" /> tersedia
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-status-warn" /> hampir penuh (≥85%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-status-bad" /> penuh / tutup
            </span>
            <span>Tanggal merah = tarif libur</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-[14.5px] font-semibold text-[#121b17]">
                {new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate)}
              </p>
              <span
                className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                  selectedDisplay.closed ? 'bg-status-bad-bg text-status-bad' : 'bg-status-ok-bg text-status-ok'
                }`}
              >
                {selectedDisplay.closed ? 'Tutup' : 'Buka'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[#f6f7f6] px-2 py-2">
                <p className="font-mono text-[14px] font-semibold tabular-nums text-[#121b17]">
                  {activeBookingsOnDate.length}
                </p>
                <p className="text-[11px] text-[#78827e]">Booking aktif</p>
              </div>
              <div className="rounded-lg bg-[#f6f7f6] px-2 py-2">
                <p className="font-mono text-[14px] font-semibold tabular-nums text-[#121b17]">
                  {selectedDisplay.remaining}
                </p>
                <p className="text-[11px] text-[#78827e]">Sisa kuota</p>
              </div>
              <div className="rounded-lg bg-[#f6f7f6] px-2 py-2">
                <p className="font-mono text-[14px] font-semibold tabular-nums text-[#121b17]">
                  {selectedDisplay.max === 0 ? 0 : Math.round((selectedDisplay.used / selectedDisplay.max) * 100)}%
                </p>
                <p className="text-[11px] text-[#78827e]">Terisi</p>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-[12.5px] font-medium text-[#121b17]">Kuota tanggal ini</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={quotaDraft}
                  onChange={(e) => setQuotaDraft(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                />
                <button
                  type="button"
                  onClick={handleSaveDayQuota}
                  className="h-10 shrink-0 rounded-lg border border-[#cdd4d1] px-4 text-[13px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
                >
                  Simpan
                </button>
              </div>
            </div>

            {byGate.length > 0 && (
              <div className="mt-4">
                <p className="text-[12.5px] font-medium text-[#121b17]">Per pintu masuk</p>
                <div className="mt-2 space-y-2">
                  {byGate.map(([gate, count]) => (
                    <div key={gate} className="flex items-center justify-between text-[13px]">
                      <span className="text-[#121b17]">{gate}</span>
                      <span className="tabular-nums text-[#78827e]">{count} orang</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-[#e2ebe5] pt-4">
              {selectedDisplay.closed ? (
                <button
                  type="button"
                  onClick={() => reopenQuotaDate(destinationId, selectedISO)}
                  className="h-10 w-full rounded-lg bg-[#14342b] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
                >
                  Buka tanggal
                </button>
              ) : (
                <>
                  <p className="text-[12.5px] font-medium text-[#121b17]">Tutup tanggal ini</p>
                  <textarea
                    value={closeReason}
                    onChange={(e) => setCloseReason(e.target.value)}
                    placeholder="Contoh: Status Waspada, jalur ditutup sementara."
                    rows={2}
                    className="mt-1.5 w-full rounded-lg border border-[#cdd4d1] px-3 py-2 text-[13.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                  />
                  <p className="mt-1 text-[11.5px] text-[#78827e]">Alasan tampil ke pengunjung.</p>
                  <label className="mt-2 flex items-start gap-2 text-[12.5px] text-[#121b17]">
                    <input
                      type="checkbox"
                      checked={cancelActive}
                      onChange={(e) => setCancelActive(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#14342b]"
                    />
                    Batalkan {activeBookingsOnDate.length} booking aktif sebagai force majeure
                    (pengunjung dapat mengajukan refund)
                  </label>
                  <button
                    type="button"
                    onClick={handleCloseDate}
                    className="mt-3 h-10 w-full rounded-lg bg-status-bad text-[13.5px] font-semibold text-white transition-colors hover:opacity-90"
                  >
                    Tutup tanggal
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <div className="flex items-center justify-between">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Aturan site · {dest.name.id}</p>
          <label className="flex items-center gap-2 text-[13px] font-medium text-[#121b17]">
            <input
              type="checkbox"
              checked={rulesActive}
              onChange={(e) => setRulesActive(e.target.checked)}
              className="h-4 w-4 rounded accent-[#14342b]"
            />
            Site aktif
          </label>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[12.5px] font-medium text-[#121b17]">Kuota bawaan / hari</label>
            <input
              type="number"
              min={0}
              value={baseQuotaDraft}
              onChange={(e) => setBaseQuotaDraft(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            />
          </div>
          <div>
            <label className="text-[12.5px] font-medium text-[#121b17]">Checklist persyaratan</label>
            <textarea
              value={requirementsDraft}
              onChange={(e) => setRequirementsDraft(e.target.value)}
              rows={4}
              className="mt-1.5 w-full rounded-lg border border-[#cdd4d1] px-3 py-2 text-[13.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            />
            <p className="mt-1 text-[11.5px] text-[#78827e]">
              Satu poin per baris. Pengunjung wajib mencentang semuanya.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSaveRules}
          className="mt-4 h-10 rounded-lg bg-[#14342b] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
        >
          Simpan aturan
        </button>
      </div>

      {destinationId === 'semeru' && (
        <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
          <p className="text-[14.5px] font-semibold text-[#121b17]">Batas frekuensi pendakian</p>
          <p className="mt-1 text-[12.5px] text-[#78827e]">
            Maksimal berapa kali satu akun pengunjung boleh memesan pendakian Semeru per tahun
            kalender. Diterapkan saat pengunjung memilih Semeru di alur pemesanan.
          </p>
          <div className="mt-3 flex items-end gap-2">
            <div>
              <label className="text-[12.5px] font-medium text-[#121b17]">Maks. pendakian / tahun</label>
              <input
                type="number"
                min={0}
                value={hikeLimitDraft}
                onChange={(e) => setHikeLimitDraft(e.target.value)}
                className="mt-1.5 h-10 w-40 rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveHikeLimit}
              className="h-10 rounded-lg border border-[#cdd4d1] px-4 text-[13px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
            >
              Simpan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
