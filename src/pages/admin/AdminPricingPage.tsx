import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { DESTINATIONS, formatIDR } from '../../data/tnbtsData';
import { useAdminDashboard } from '../../lib/adminStore';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import type { AddOnBasis, AddOnConfig } from '../../types/admin';
import type { DestinationId } from '../../types/tnbts';

const BASIS_LABEL: Record<AddOnBasis, string> = {
  per_orang_per_hari: 'per orang per hari',
  per_hari: 'per hari',
  per_unit: 'per unit',
};

interface AddOnDraft {
  name: string;
  mandatory: boolean;
  sites: DestinationId[];
  price: string;
  basis: AddOnBasis;
}

const EMPTY_DRAFT: AddOnDraft = { name: '', mandatory: false, sites: [], price: '', basis: 'per_orang_per_hari' };

export function AdminPricingPage() {
  const { state, updateSitePricing, updateVehiclePricing, addAddOn, updateAddOn, removeAddOn, addHoliday, removeHoliday } =
    useAdminDashboard();

  const [editingSite, setEditingSite] = useState<DestinationId | null>(null);
  const [siteDraft, setSiteDraft] = useState({ wniNormal: '', wniHoliday: '', wnaNormal: '', wnaHoliday: '' });

  const [jeepDraft, setJeepDraft] = useState(String(state.vehiclePricing.jeep));
  const [motorDraft, setMotorDraft] = useState(String(state.vehiclePricing.motorcycle));

  const [addOnMode, setAddOnMode] = useState<'closed' | 'create' | string>('closed');
  const [addOnDraft, setAddOnDraft] = useState<AddOnDraft>(EMPTY_DRAFT);

  const [holidayDate, setHolidayDate] = useState('');
  const [holidayName, setHolidayName] = useState('');

  const startEditSite = (destinationId: DestinationId) => {
    const p = state.pricing.find((x) => x.destinationId === destinationId)!;
    setSiteDraft({
      wniNormal: String(p.wniNormal),
      wniHoliday: String(p.wniHoliday),
      wnaNormal: String(p.wnaNormal),
      wnaHoliday: String(p.wnaHoliday),
    });
    setEditingSite(destinationId);
  };

  const saveSite = () => {
    if (!editingSite) return;
    const values = {
      wniNormal: Number(siteDraft.wniNormal),
      wniHoliday: Number(siteDraft.wniHoliday),
      wnaNormal: Number(siteDraft.wnaNormal),
      wnaHoliday: Number(siteDraft.wnaHoliday),
    };
    if (Object.values(values).some((v) => !Number.isFinite(v) || v < 0)) {
      window.alert('Masukkan angka tarif yang valid.');
      return;
    }
    updateSitePricing(editingSite, values);
    setEditingSite(null);
  };

  const startCreateAddOn = () => {
    setAddOnDraft(EMPTY_DRAFT);
    setAddOnMode('create');
  };

  const startEditAddOn = (a: AddOnConfig) => {
    setAddOnDraft({ name: a.name, mandatory: a.mandatory, sites: a.sites, price: String(a.price), basis: a.basis });
    setAddOnMode(a.id);
  };

  const toggleDraftSite = (site: DestinationId) => {
    setAddOnDraft((d) => ({
      ...d,
      sites: d.sites.includes(site) ? d.sites.filter((s) => s !== site) : [...d.sites, site],
    }));
  };

  const saveAddOn = () => {
    const price = Number(addOnDraft.price);
    if (!addOnDraft.name.trim() || addOnDraft.sites.length === 0 || !Number.isFinite(price) || price < 0) {
      window.alert('Lengkapi nama, minimal satu site, dan harga yang valid.');
      return;
    }
    const payload = {
      name: addOnDraft.name.trim(),
      mandatory: addOnDraft.mandatory,
      sites: addOnDraft.sites,
      price,
      basis: addOnDraft.basis,
    };
    if (addOnMode === 'create') {
      addAddOn(payload);
    } else {
      updateAddOn(addOnMode, payload);
    }
    setAddOnMode('closed');
  };

  const handleRemoveAddOn = (a: AddOnConfig) => {
    if (!window.confirm(`Hapus add-on "${a.name}"?`)) return;
    removeAddOn(a.id);
  };

  const handleAddHoliday = () => {
    if (!holidayDate || !holidayName.trim()) {
      window.alert('Isi tanggal dan nama hari libur.');
      return;
    }
    addHoliday(holidayDate, holidayName.trim());
    setHolidayDate('');
    setHolidayName('');
  };

  const handleRemoveHoliday = (id: string, name: string) => {
    if (!window.confirm(`Hapus hari libur "${name}"?`)) return;
    removeHoliday(id);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tarif & add-on"
        description="Perubahan berlaku untuk booking baru. Booking yang sudah dibuat menyimpan harga saat dipesan."
      />

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <p className="text-[14.5px] font-semibold text-[#121b17]">Tarif tiket masuk</p>
        <p className="mt-1 text-[12.5px] text-[#78827e]">
          Per orang per hari. Tarif libur berlaku untuk akhir pekan dan hari libur nasional.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#e2ebe5] text-[12.5px] text-[#78827e]">
                <th className="py-2 pr-3 font-medium">Site</th>
                <th className="px-3 py-2 text-right font-medium">WNI hari biasa</th>
                <th className="px-3 py-2 text-right font-medium">WNI hari libur</th>
                <th className="px-3 py-2 text-right font-medium">WNA hari biasa</th>
                <th className="px-3 py-2 text-right font-medium">WNA hari libur</th>
                <th className="w-10 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe5]">
              {state.pricing.map((p) => {
                const dest = DESTINATIONS.find((d) => d.id === p.destinationId)!;
                const isEditing = editingSite === p.destinationId;
                return (
                  <tr key={p.destinationId}>
                    <td className="py-2.5 pr-3 font-medium text-[#121b17]">{dest.shortName.id}</td>
                    {isEditing ? (
                      <>
                        {(['wniNormal', 'wniHoliday', 'wnaNormal', 'wnaHoliday'] as const).map((field) => (
                          <td key={field} className="px-3 py-2">
                            <input
                              type="number"
                              value={siteDraft[field]}
                              onChange={(e) => setSiteDraft((d) => ({ ...d, [field]: e.target.value }))}
                              className="h-9 w-full rounded-md border border-[#cdd4d1] px-2 text-right text-[13px] focus:border-[#14342b] focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            onClick={saveSite}
                            className="rounded-md bg-[#14342b] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#1d4a3c]"
                          >
                            Simpan
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-2.5 text-right tabular-nums text-[#121b17]">{formatIDR(p.wniNormal)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-[#121b17]">{formatIDR(p.wniHoliday)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-[#121b17]">{formatIDR(p.wnaNormal)}</td>
                        <td className="px-3 py-2.5 text-right tabular-nums text-[#121b17]">{formatIDR(p.wnaHoliday)}</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => startEditSite(p.destinationId)}
                            aria-label={`Ubah tarif ${dest.shortName.id}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#78827e] hover:bg-[#f6f7f6] hover:text-[#121b17]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <p className="text-[14.5px] font-semibold text-[#121b17]">Tarif kendaraan</p>
        <p className="mt-1 text-[12.5px] text-[#78827e]">
          Per unit kendaraan yang masuk kawasan. Shuttle resmi dan jalan kaki tidak dikenai biaya.
        </p>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[13.5px] font-medium text-[#121b17]">Jeep / roda 4</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={jeepDraft}
                onChange={(e) => setJeepDraft(e.target.value)}
                className="h-9 w-32 rounded-md border border-[#cdd4d1] px-2 text-right text-[13px] focus:border-[#14342b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const v = Number(jeepDraft);
                  if (!Number.isFinite(v) || v < 0) return window.alert('Masukkan angka yang valid.');
                  updateVehiclePricing({ jeep: v });
                }}
                className="h-9 rounded-md border border-[#cdd4d1] px-3 text-[12.5px] font-semibold text-[#29322e] hover:border-[#14342b]"
              >
                Simpan
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-[13.5px] font-medium text-[#121b17]">Sepeda motor</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={motorDraft}
                onChange={(e) => setMotorDraft(e.target.value)}
                className="h-9 w-32 rounded-md border border-[#cdd4d1] px-2 text-right text-[13px] focus:border-[#14342b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const v = Number(motorDraft);
                  if (!Number.isFinite(v) || v < 0) return window.alert('Masukkan angka yang valid.');
                  updateVehiclePricing({ motorcycle: v });
                }}
                className="h-9 rounded-md border border-[#cdd4d1] px-3 text-[12.5px] font-semibold text-[#29322e] hover:border-[#14342b]"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[14.5px] font-semibold text-[#121b17]">Layanan tambahan (add-on)</p>
            <p className="mt-1 text-[12.5px] text-[#78827e]">
              Atur sifat wajib/opsional dan basis perhitungan. Add-on wajib otomatis masuk ke
              setiap booking di site terpilih.
            </p>
          </div>
          <button
            type="button"
            onClick={startCreateAddOn}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#cdd4d1] px-3 text-[12.5px] font-semibold text-[#29322e] transition-colors hover:border-[#14342b]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah add-on
          </button>
        </div>

        <div className="mt-4 divide-y divide-[#e2ebe5]">
          {state.addOns.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[13.5px] font-medium text-[#121b17]">
                  {a.name}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      a.mandatory ? 'bg-status-warn-bg text-status-warn' : 'bg-sage-100 text-pine-800'
                    }`}
                  >
                    {a.mandatory ? 'Wajib' : 'Opsional'}
                  </span>
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {a.sites.map((s) => (
                    <span key={s} className="rounded-full bg-[#f6f7f6] px-2 py-0.5 text-[11px] text-[#49524f]">
                      {DESTINATIONS.find((d) => d.id === s)?.shortName.id}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="text-right">
                  <p className="font-medium tabular-nums text-[#121b17]">{formatIDR(a.price)}</p>
                  <p className="text-[11px] text-[#78827e]">{BASIS_LABEL[a.basis]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => startEditAddOn(a)}
                  aria-label={`Ubah ${a.name}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#78827e] hover:bg-[#f6f7f6] hover:text-[#121b17]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveAddOn(a)}
                  aria-label={`Hapus ${a.name}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#78827e] hover:bg-status-bad-bg hover:text-status-bad"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {addOnMode !== 'closed' && (
          <div className="mt-4 space-y-3 rounded-xl border border-[#cdd4d1] bg-[#f9faf8] p-4">
            <p className="text-[13px] font-semibold text-[#121b17]">
              {addOnMode === 'create' ? 'Add-on baru' : 'Ubah add-on'}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Nama add-on"
                value={addOnDraft.name}
                onChange={(e) => setAddOnDraft((d) => ({ ...d, name: e.target.value }))}
                className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
              />
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Harga"
                  value={addOnDraft.price}
                  onChange={(e) => setAddOnDraft((d) => ({ ...d, price: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
                />
                <select
                  value={addOnDraft.basis}
                  onChange={(e) => setAddOnDraft((d) => ({ ...d, basis: e.target.value as AddOnBasis }))}
                  className="h-10 shrink-0 rounded-lg border border-[#cdd4d1] px-2 text-[13px] focus:border-[#14342b] focus:outline-none"
                >
                  {(Object.keys(BASIS_LABEL) as AddOnBasis[]).map((b) => (
                    <option key={b} value={b}>
                      {BASIS_LABEL[b]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-[13px] text-[#121b17]">
                <input
                  type="checkbox"
                  checked={addOnDraft.mandatory}
                  onChange={(e) => setAddOnDraft((d) => ({ ...d, mandatory: e.target.checked }))}
                  className="h-4 w-4 rounded accent-[#14342b]"
                />
                Wajib
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {DESTINATIONS.map((d) => (
                  <label key={d.id} className="flex items-center gap-1.5 text-[13px] text-[#121b17]">
                    <input
                      type="checkbox"
                      checked={addOnDraft.sites.includes(d.id)}
                      onChange={() => toggleDraftSite(d.id)}
                      className="h-4 w-4 rounded accent-[#14342b]"
                    />
                    {d.shortName.id}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={saveAddOn}
                className="h-9 rounded-lg bg-[#14342b] px-4 text-[13px] font-semibold text-white hover:bg-[#1d4a3c]"
              >
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setAddOnMode('closed')}
                className="h-9 rounded-lg border border-[#cdd4d1] px-4 text-[13px] font-semibold text-[#49524f] hover:border-[#14342b]"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#e2ebe5] bg-white p-5">
        <p className="text-[14.5px] font-semibold text-[#121b17]">Hari libur nasional</p>
        <p className="mt-1 text-[12.5px] text-[#78827e]">
          Tanggal yang memakai tarif hari libur selain akhir pekan. Tambahkan cuti bersama sesuai
          SKB pemerintah.
        </p>
        <div className="mt-4 divide-y divide-[#e2ebe5]">
          {state.holidays.map((h) => (
            <div key={h.id} className="flex items-center justify-between gap-3 py-2.5">
              <div>
                <p className="text-[13.5px] font-medium text-[#121b17]">{h.name}</p>
                <p className="text-[12px] text-[#78827e]">
                  {new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
                    new Date(`${h.date}T00:00:00`)
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveHoliday(h.id, h.name)}
                aria-label={`Hapus ${h.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#78827e] hover:bg-status-bad-bg hover:text-status-bad"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="date"
            value={holidayDate}
            onChange={(e) => setHolidayDate(e.target.value)}
            className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Nama hari libur"
            value={holidayName}
            onChange={(e) => setHolidayName(e.target.value)}
            className="h-10 flex-1 rounded-lg border border-[#cdd4d1] px-3 text-[13.5px] focus:border-[#14342b] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddHoliday}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#cdd4d1] px-4 text-[13px] font-semibold text-[#29322e] hover:border-[#14342b]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </button>
        </div>
      </div>
    </div>
  );
}
