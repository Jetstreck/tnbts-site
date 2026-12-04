import type { DestinationId, VisitorNationality } from '../types/tnbts';

export const MAX_CAPACITY: Record<DestinationId, number> = {
  bromo: 800,
  semeru: 150,
  'ranu-regulo': 200,
};

export const BASE_PRICE_WNI: Record<DestinationId, { normal: number; holiday: number }> = {
  bromo: { normal: 29000, holiday: 34000 },
  semeru: { normal: 19000, holiday: 24000 },
  'ranu-regulo': { normal: 15000, holiday: 20000 },
};

export const WNA_MULTIPLIER = 7;

export const INSURANCE_PER_PERSON_PER_DAY = 2500;
export const VEHICLE_PRICE = { jeep: 20000, motorcycle: 5000 };
export const ADD_ON_PRICE = { dronePermit: 2_000_000, preweddingPerDay: 1_000_000 };

export const DAY_LIMIT: Record<DestinationId, number> = {
  bromo: 1,
  semeru: 4,
  'ranu-regulo': 3,
};

const DESTINATION_INDEX: Record<DestinationId, number> = {
  bromo: 0,
  semeru: 1,
  'ranu-regulo': 2,
};

// Integer avalanche hash (murmur3-style finalizer) so neighboring days don't
// collapse to near-identical seeds the way a naive string hash would.
function hashInt(x: number): number {
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x ^= x >>> 16;
  return x >>> 0;
}

function dateSeed(destinationId: DestinationId, date: Date): number {
  const dayNumber = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
  const combined = (dayNumber * 2654435761 + DESTINATION_INDEX[destinationId] * 97) >>> 0;
  return hashInt(combined) / 4294967295;
}

export function isHolidayRate(date: Date): boolean {
  const day = date.getDay();
  if (day === 0 || day === 6) return true;
  const seed = dateSeed('bromo', date);
  return seed > 0.92;
}

export interface DayQuota {
  closed: boolean;
  remaining: number;
  max: number;
  status: 'tersedia' | 'hampir_penuh' | 'penuh';
}

export function getDayQuota(destinationId: DestinationId, date: Date): DayQuota {
  const max = MAX_CAPACITY[destinationId];
  const seed = dateSeed(destinationId, date);

  if (seed < 0.03) {
    return { closed: true, remaining: 0, max, status: 'penuh' };
  }

  const remaining = Math.max(0, Math.round(max * (0.08 + seed * 0.88)));
  const percentUsed = 1 - remaining / max;
  const status = percentUsed >= 0.85 ? 'hampir_penuh' : 'tersedia';

  return { closed: false, remaining, max, status };
}

export function getEntryPrice(
  destinationId: DestinationId,
  nationality: VisitorNationality,
  date: Date
): number {
  const tier = isHolidayRate(date) ? 'holiday' : 'normal';
  const wniPrice = BASE_PRICE_WNI[destinationId][tier];
  return nationality === 'wni' ? wniPrice : wniPrice * WNA_MULTIPLIER;
}

export interface PricingLine {
  label: string;
  detail: string;
  amount: number;
}

export function buildPricingLines(params: {
  destinationId: DestinationId;
  visitDate: Date;
  days: number;
  participantNationalities: VisitorNationality[];
  vehicle: { jeep: number; motorcycle: number };
  addOns: { droneUnits: number; preweddingDays: number };
}): { lines: PricingLine[]; total: number } {
  const { destinationId, visitDate, days, participantNationalities, vehicle, addOns } = params;
  const lines: PricingLine[] = [];
  const dayWord = isHolidayRate(visitDate) ? 'hari libur' : 'hari biasa';

  (['wni', 'wna'] as const).forEach((nat) => {
    const count = participantNationalities.filter((n) => n === nat).length;
    if (count === 0) return;
    const price = getEntryPrice(destinationId, nat, visitDate);
    lines.push({
      label: `Tiket masuk ${nat.toUpperCase()}`,
      detail: `${count} orang × ${days} ${dayWord}`,
      amount: price * count * days,
    });
  });

  const totalPeople = participantNationalities.length;
  if (totalPeople > 0) {
    lines.push({
      label: 'Asuransi kunjungan',
      detail: 'Wajib · per orang per hari',
      amount: INSURANCE_PER_PERSON_PER_DAY * totalPeople * days,
    });
  }

  if (vehicle.jeep > 0) {
    lines.push({
      label: 'Jeep / roda 4',
      detail: `${vehicle.jeep} unit`,
      amount: VEHICLE_PRICE.jeep * vehicle.jeep,
    });
  }
  if (vehicle.motorcycle > 0) {
    lines.push({
      label: 'Sepeda motor',
      detail: `${vehicle.motorcycle} unit`,
      amount: VEHICLE_PRICE.motorcycle * vehicle.motorcycle,
    });
  }

  if (addOns.droneUnits > 0) {
    lines.push({
      label: 'Izin drone',
      detail: `${addOns.droneUnits} unit`,
      amount: ADD_ON_PRICE.dronePermit * addOns.droneUnits,
    });
  }
  if (addOns.preweddingDays > 0) {
    lines.push({
      label: 'Izin foto prewedding',
      detail: `${addOns.preweddingDays} hari`,
      amount: ADD_ON_PRICE.preweddingPerDay * addOns.preweddingDays,
    });
  }

  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  return { lines, total };
}
