import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Plane, Plus, Trash2 } from 'lucide-react';
import { DESTINATIONS, formatDateLong, formatIDR } from '../../data/tnbtsData';
import { useLocale } from '../../hooks/useLocale';
import { useDashboard } from '../../lib/dashboardStore';
import { peekPendingBooking, clearPendingBooking } from '../../lib/bookingIntent';
import { buildPricingLines, DAY_LIMIT } from '../../lib/quota';
import { getSiteConfig } from '../../lib/siteConfig';
import { CountStepper } from '../../components/dashboard/CountStepper';
import { QuotaCalendar } from '../../components/dashboard/QuotaCalendar';
import type { AddOns, Participant, VehicleSelection } from '../../types/dashboard';
import type { DestinationId, VisitorNationality } from '../../types/tnbts';

const STEP_LABELS = ['Kunjungan', 'Rombongan', 'Persyaratan', 'Ringkasan'];

function makeParticipant(isLeader: boolean): Participant {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    nationality: 'wni',
    nik: '',
    birthDate: '',
    gender: 'P',
    phone: '',
    isLeader,
  };
}

export function BookingWizardPage() {
  const { locale } = useLocale();
  const { profile, bookings, createBooking } = useDashboard();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [destinationId, setDestinationId] = useState<DestinationId>('bromo');
  const [visitDate, setVisitDate] = useState<Date | null>(null);
  const [days, setDays] = useState(1);
  const [entryGate, setEntryGate] = useState(DESTINATIONS[0].gates[0]);
  const [participants, setParticipants] = useState<Participant[]>([makeParticipant(true)]);
  const [vehicle, setVehicle] = useState<VehicleSelection>({ jeep: 0, motorcycle: 0 });
  const [addOns, setAddOns] = useState<AddOns>({ droneUnits: 0, preweddingDays: 0 });
  const [requirementsChecked, setRequirementsChecked] = useState<boolean[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('QRIS Mandiri');
  const [vehicleExpanded, setVehicleExpanded] = useState(false);

  const today = useMemo(() => new Date(), []);

  // Pre-fill from the homepage booking dock, if the visitor arrived mid-flow.
  useEffect(() => {
    const pending = peekPendingBooking();
    if (pending) {
      setDestinationId(pending.destinationId);
      setVisitDate(pending.visitDate);
      setParticipants(
        Array.from({ length: Math.max(1, pending.visitors) }, (_, i) => {
          if (i === 0) {
            return {
              ...makeParticipant(true),
              name: profile.name,
              nik: profile.nik,
              birthDate: profile.birthDate,
              gender: profile.gender,
              nationality: profile.nationality,
              phone: profile.whatsapp,
            };
          }
          return { ...makeParticipant(false), nationality: pending.nationality };
        })
      );
      clearPendingBooking();
    } else {
      setParticipants([
        {
          ...makeParticipant(true),
          name: profile.name,
          nik: profile.nik,
          birthDate: profile.birthDate,
          gender: profile.gender,
          nationality: profile.nationality,
          phone: profile.whatsapp,
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDest = DESTINATIONS.find((d) => d.id === destinationId) ?? DESTINATIONS[0];
  const maxDays = DAY_LIMIT[destinationId];

  useEffect(() => {
    if (!activeDest.gates.includes(entryGate)) setEntryGate(activeDest.gates[0]);
    if (days > maxDays) setDays(maxDays);
  }, [destinationId, activeDest, entryGate, days, maxDays]);

  useEffect(() => {
    setRequirementsChecked(activeDest.requirements[locale].map(() => false));
  }, [destinationId, locale, activeDest]);

  const pricing = visitDate
    ? buildPricingLines({
        destinationId,
        visitDate,
        days,
        participantNationalities: participants.map((p) => p.nationality),
        vehicle,
        addOns,
      })
    : null;

  const setVisitorCount = (count: number) => {
    setParticipants((prev) => {
      const next = [...prev];
      while (next.length < count) next.push(makeParticipant(false));
      while (next.length > count) next.pop();
      return next;
    });
  };

  const updateParticipant = (id: string, patch: Partial<Participant>) => {
    setParticipants((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const semeruHikeLimit = getSiteConfig().semeruHikeLimit;
  const semeruHikeCountThisYear = bookings.filter(
    (b) =>
      b.destinationId === 'semeru' &&
      b.status !== 'dibatalkan' &&
      new Date(b.visitDate).getFullYear() === today.getFullYear()
  ).length;
  const semeruHikeLimitReached = destinationId === 'semeru' && semeruHikeCountThisYear >= semeruHikeLimit.max;

  const step1Valid = destinationId !== null && visitDate !== null && entryGate !== '' && !semeruHikeLimitReached;
  const step2Valid = participants.every((p) => p.name.trim() && p.nik.trim() && p.birthDate && p.phone.trim());
  const step3Valid = requirementsChecked.length > 0 && requirementsChecked.every(Boolean);

  const handleSubmit = () => {
    if (!visitDate || !pricing) return;
    const booking = createBooking({
      destinationId,
      visitDate: visitDate.toISOString(),
      days,
      entryGate,
      participants,
      vehicle,
      addOns,
      pricing: pricing.lines,
      total: pricing.total,
      paymentMethod,
    });
    navigate(`/pengunjung/booking/${booking.id}`);
  };

  const inputClass =
    'h-11 w-full rounded-lg border border-[#cdd4d1] bg-white px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12';

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Pesan tiket</h1>
        <p className="mt-1.5 text-[15px] text-[#49524f]">
          Kuota ditahan setelah booking dibuat, selama batas waktu pembayaran.
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STEP_LABELS.map((label, i) => {
          const n = i + 1;
          const state = n < step ? 'done' : n === step ? 'active' : 'upcoming';
          return (
            <div key={label} className="flex shrink-0 items-center gap-2">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                  state === 'done'
                    ? 'bg-[#14342b] text-white'
                    : state === 'active'
                      ? 'border-2 border-[#14342b] text-[#14342b]'
                      : 'border border-[#cdd4d1] text-[#a3aea7]'
                }`}
              >
                {state === 'done' ? <Check className="h-3.5 w-3.5" /> : n}
              </div>
              <span
                className={`text-[14px] font-medium ${
                  state === 'upcoming' ? 'text-[#a3aea7]' : 'text-[#121b17]'
                }`}
              >
                {label}
              </span>
              {n < STEP_LABELS.length && <span className="mx-1 h-px w-6 bg-[#e2ebe5]" />}
            </div>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-8">
          {step === 1 && (
            <>
              <section>
                <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Destinasi</h2>
                <div className="mt-3 grid gap-4 sm:grid-cols-3">
                  {DESTINATIONS.map((dest) => {
                    const selected = dest.id === destinationId;
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => setDestinationId(dest.id)}
                        className="text-left"
                      >
                        <div
                          className={`relative overflow-hidden rounded-xl ${
                            selected ? 'ring-2 ring-[#14342b] ring-offset-2 ring-offset-[#fafaf8]' : ''
                          }`}
                        >
                          <img src={dest.image} alt="" className="h-28 w-full object-cover" />
                          {selected && (
                            <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#14342b] text-white">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-[14px] font-semibold text-[#121b17]">
                          {locale === 'id' ? dest.name.id : dest.name.en}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-[1.4] text-[#78827e]">
                          {locale === 'id' ? dest.tagline.id : dest.tagline.en}
                        </p>
                      </button>
                    );
                  })}
                </div>
                {semeruHikeLimitReached && (
                  <p className="mt-3 text-[13px] text-status-bad">
                    Anda sudah mencapai batas {semeruHikeLimit.max}× pendakian Semeru tahun ini.
                    Pilih destinasi lain, atau hubungi Balai Besar untuk kondisi khusus.
                  </p>
                )}
              </section>

              <section className="rounded-2xl bg-white p-5 sm:p-6">
                <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Tanggal kunjungan</h2>
                <p className="mt-1 text-[13px] text-[#78827e]">
                  Pemesanan dibuka H-30 sampai H-1. Angka pada kalender adalah sisa kuota.
                </p>
                <div className="mt-4">
                  <QuotaCalendar
                    destinationId={destinationId}
                    today={today}
                    selectedDate={visitDate}
                    onSelect={setVisitDate}
                  />
                </div>
              </section>

              <section className="grid gap-6 sm:grid-cols-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#121b17]">Pintu masuk</h2>
                  <p className="mt-1 min-h-10 text-[13px] text-[#78827e]">
                    Tiket hanya berlaku di pintu masuk untuk site yang dipesan.
                  </p>
                  <select
                    value={entryGate}
                    onChange={(e) => setEntryGate(e.target.value)}
                    className={`mt-3 ${inputClass}`}
                  >
                    {activeDest.gates.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <h2 className="text-[15px] font-semibold text-[#121b17]">Jumlah pengunjung</h2>
                  <p className="mt-1 min-h-10 text-[13px] text-[#78827e]">Maksimal 10 orang per booking.</p>
                  <div className="mt-3">
                    <CountStepper value={participants.length} onChange={setVisitorCount} min={1} max={10} />
                  </div>
                </div>
              </section>

              {maxDays > 1 && (
                <section>
                  <h2 className="text-[15px] font-semibold text-[#121b17]">Lama kunjungan</h2>
                  <p className="mt-1 text-[13px] text-[#78827e]">
                    {locale === 'id' ? activeDest.stayRange.id : activeDest.stayRange.en}
                  </p>
                  <div className="mt-3 max-w-[180px]">
                    <CountStepper value={days} onChange={setDays} min={1} max={maxDays} />
                  </div>
                </section>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <section>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Data peserta</h2>
                    <p className="mt-1 text-[13px] text-[#78827e]">
                      Peserta pertama adalah ketua rombongan. Maksimal 10 orang per booking.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVisitorCount(Math.min(10, participants.length + 1))}
                    disabled={participants.length >= 10}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#cdd4d1] px-3.5 py-2 text-[13px] font-semibold text-[#121b17] transition-colors hover:bg-white disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah peserta
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {participants.map((p, i) => (
                    <div key={p.id} className="rounded-xl bg-white p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="flex items-center gap-2 text-[14px] font-semibold text-[#121b17]">
                          Peserta {i + 1}
                          {p.isLeader && (
                            <span className="rounded-full bg-[#e8f1ec] px-2 py-0.5 text-[11.5px] font-semibold text-[#14342b]">
                              Ketua
                            </span>
                          )}
                        </p>
                        {!p.isLeader && (
                          <button
                            type="button"
                            onClick={() => setVisitorCount(participants.length - 1)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#78827e] hover:bg-[#f6f7f6] hover:text-status-bad"
                            aria-label="Hapus peserta"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          value={p.name}
                          onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                          placeholder="Nama lengkap"
                          className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[14px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                        />
                        <select
                          value={p.nationality}
                          onChange={(e) =>
                            updateParticipant(p.id, { nationality: e.target.value as VisitorNationality })
                          }
                          className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[14px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                        >
                          <option value="wni">WNI</option>
                          <option value="wna">WNA</option>
                        </select>
                        <input
                          value={p.nik}
                          onChange={(e) => updateParticipant(p.id, { nik: e.target.value })}
                          placeholder="NIK / paspor"
                          className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[14px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                        />
                        <input
                          type="date"
                          value={p.birthDate}
                          onChange={(e) => updateParticipant(p.id, { birthDate: e.target.value })}
                          className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[14px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                        />
                        <select
                          value={p.gender}
                          onChange={(e) => updateParticipant(p.id, { gender: e.target.value as 'L' | 'P' })}
                          className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[14px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                        >
                          <option value="P">Perempuan</option>
                          <option value="L">Laki-laki</option>
                        </select>
                        <input
                          value={p.phone}
                          onChange={(e) => updateParticipant(p.id, { phone: e.target.value })}
                          placeholder="Telepon"
                          className="h-10 rounded-lg border border-[#cdd4d1] px-3 text-[14px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-[15px] font-semibold text-[#121b17]">Kendaraan yang masuk kawasan</h2>
                <p className="mt-1 text-[13px] text-[#78827e]">
                  Wajib didaftarkan sesuai SOP. Kosongkan bila memakai shuttle resmi atau jalan kaki.
                </p>
                {vehicleExpanded ? (
                  <div className="mt-4 divide-y divide-[#e2ebe5] rounded-xl bg-white px-4">
                    <div className="flex items-center justify-between gap-4 py-4">
                      <div>
                        <p className="text-[14px] font-medium text-[#121b17]">Jeep / roda 4</p>
                        <p className="text-[12.5px] text-[#78827e]">Rp 20.000 per unit</p>
                      </div>
                      <CountStepper value={vehicle.jeep} onChange={(v) => setVehicle((s) => ({ ...s, jeep: v }))} max={5} />
                    </div>
                    <div className="flex items-center justify-between gap-4 py-4">
                      <div>
                        <p className="text-[14px] font-medium text-[#121b17]">Sepeda motor</p>
                        <p className="text-[12.5px] text-[#78827e]">Rp 5.000 per unit</p>
                      </div>
                      <CountStepper
                        value={vehicle.motorcycle}
                        onChange={(v) => setVehicle((s) => ({ ...s, motorcycle: v }))}
                        max={5}
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setVehicleExpanded(true)}
                    className="mt-4 flex w-full items-center justify-between rounded-xl bg-white px-4 py-3.5 text-left text-[14px] font-medium text-[#121b17] transition-colors hover:bg-[#f6f7f6]"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Plus className="h-3.5 w-3.5" />
                      Tambah kendaraan (opsional)
                    </span>
                    <ChevronDown className="h-4 w-4 text-[#78827e]" />
                  </button>
                )}
              </section>
            </>
          )}

          {step === 3 && (
            <>
              <section>
                <h2 className="text-[15px] font-semibold text-[#121b17]">Layanan tambahan</h2>
                <p className="mt-1 text-[13px] text-[#78827e]">
                  Opsional. Add-on wajib sudah otomatis masuk rincian biaya.
                </p>
                <div className="mt-4 divide-y divide-[#e2ebe5] rounded-xl bg-white px-4">
                  <div className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="text-[14px] font-medium text-[#121b17]">Izin drone</p>
                      <p className="text-[12.5px] text-[#78827e]">Rp 2.000.000 per unit</p>
                    </div>
                    <CountStepper
                      value={addOns.droneUnits}
                      onChange={(v) => setAddOns((s) => ({ ...s, droneUnits: v }))}
                      max={3}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-[14px] font-medium text-[#121b17]">
                        <Plane className="h-3.5 w-3.5 text-[#78827e]" /> Izin foto prewedding
                      </p>
                      <p className="text-[12.5px] text-[#78827e]">Rp 1.000.000 per hari</p>
                    </div>
                    <CountStepper
                      value={addOns.preweddingDays}
                      onChange={(v) => setAddOns((s) => ({ ...s, preweddingDays: v }))}
                      max={maxDays}
                    />
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-[15px] font-semibold text-[#121b17]">
                  Persyaratan {locale === 'id' ? activeDest.name.id : activeDest.name.en}
                </h2>
                <p className="mt-1 text-[13px] text-[#78827e]">
                  Centang setiap poin untuk menyatakan rombongan Anda memenuhinya.
                </p>
                <div className="mt-4 space-y-3 rounded-xl bg-white p-4">
                  {activeDest.requirements[locale].map((req, i) => (
                    <label key={req} className="flex items-start gap-3 text-[14px] leading-[1.5] text-[#121b17]">
                      <input
                        type="checkbox"
                        checked={requirementsChecked[i] ?? false}
                        onChange={(e) =>
                          setRequirementsChecked((prev) => {
                            const next = [...prev];
                            next[i] = e.target.checked;
                            return next;
                          })
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#14342b]"
                      />
                      {req}
                    </label>
                  ))}
                </div>
                {!step3Valid && (
                  <p className="mt-3 text-[13px] text-status-bad">Lengkapi seluruh persyaratan.</p>
                )}
              </section>
            </>
          )}

          {step === 4 && pricing && visitDate && (
            <>
              <section>
                <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Ringkasan pemesanan</h2>
                <dl className="mt-4 grid grid-cols-2 gap-5 text-[13.5px] sm:grid-cols-3">
                  <div>
                    <dt className="text-[#78827e]">Destinasi</dt>
                    <dd className="mt-1 font-medium text-[#121b17]">
                      {locale === 'id' ? activeDest.name.id : activeDest.name.en}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#78827e]">Tanggal</dt>
                    <dd className="mt-1 font-medium text-[#121b17]">{formatDateLong(visitDate, locale)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#78827e]">Pintu masuk</dt>
                    <dd className="mt-1 font-medium text-[#121b17]">{entryGate}</dd>
                  </div>
                  <div>
                    <dt className="text-[#78827e]">Peserta</dt>
                    <dd className="mt-1 font-medium text-[#121b17]">{participants.length} orang</dd>
                  </div>
                  <div>
                    <dt className="text-[#78827e]">Kendaraan</dt>
                    <dd className="mt-1 font-medium text-[#121b17]">
                      {vehicle.jeep + vehicle.motorcycle === 0 ? 'Tanpa kendaraan' : `${vehicle.jeep + vehicle.motorcycle} unit`}
                    </dd>
                  </div>
                </dl>
              </section>

              <section>
                <h2 className="text-[15px] font-semibold text-[#121b17]">Metode pembayaran</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {['Virtual Account', 'Kartu debit/kredit', 'QRIS Mandiri'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-lg border px-4 py-3 text-left text-[14px] font-medium transition-colors ${
                        paymentMethod === method
                          ? 'border-[#14342b] bg-white text-[#14342b] ring-1 ring-[#14342b]'
                          : 'border-[#e2ebe5] bg-white text-[#49524f] hover:border-[#cdd4d1]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[12.5px] text-[#78827e]">
                  Konfirmasi pembayaran otomatis setelah metode dipilih pada demo ini.
                </p>
              </section>
            </>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="h-11 rounded-full border border-[#cdd4d1] px-5 text-[14px] font-semibold text-[#121b17] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Kembali
            </button>
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(4, s + 1))}
                disabled={(step === 1 && !step1Valid) || (step === 2 && !step2Valid) || (step === 3 && !step3Valid)}
                className="h-11 rounded-full bg-[#14342b] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4a3c] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Lanjut
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="h-11 rounded-full bg-[#14342b] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
              >
                Bayar sekarang
              </button>
            )}
          </div>
        </div>

        <aside className="h-fit rounded-2xl bg-white p-6 lg:sticky lg:top-6">
          <h2 className="font-editorial text-[1.1rem] text-[#121b17]">Rincian biaya</h2>
          <div className="mt-3 text-[14px]">
            <p className="font-medium text-[#121b17]">{locale === 'id' ? activeDest.name.id : activeDest.name.en}</p>
            {visitDate ? (
              <p className="mt-0.5 text-[13px] text-[#78827e]">{formatDateLong(visitDate, locale)}</p>
            ) : (
              <p className="mt-0.5 text-[13px] text-[#78827e]">Tanggal belum dipilih</p>
            )}
            <p className="mt-0.5 text-[13px] text-[#78827e]">{participants.length} orang</p>
          </div>

          {pricing ? (
            <div className="mt-4 space-y-2.5 border-t border-[#e2ebe5] pt-4">
              {pricing.lines.map((line) => (
                <div key={line.label} className="flex items-start justify-between gap-3 text-[13.5px]">
                  <div>
                    <p className="text-[#121b17]">{line.label}</p>
                    <p className="text-[12px] text-[#78827e]">{line.detail}</p>
                  </div>
                  <p className="shrink-0 font-medium text-[#121b17]">{formatIDR(line.amount)}</p>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-[#e2ebe5] pt-3">
                <p className="font-semibold text-[#121b17]">Total</p>
                <p className="text-[16px] font-semibold text-[#121b17]">{formatIDR(pricing.total)}</p>
              </div>
            </div>
          ) : (
            <p className="mt-4 border-t border-[#e2ebe5] pt-4 text-[13.5px] text-[#78827e]">
              Pilih tanggal untuk melihat harga.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
