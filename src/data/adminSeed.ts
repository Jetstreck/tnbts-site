import { DESTINATIONS, addDays, toISODate } from './tnbtsData';
import {
  ADD_ON_PRICE,
  BASE_PRICE_WNI,
  DAY_LIMIT,
  INSURANCE_PER_PERSON_PER_DAY,
  MAX_CAPACITY,
  VEHICLE_PRICE,
  WNA_MULTIPLIER,
  buildPricingLines,
} from '../lib/quota';
import type { DestinationId, VisitorNationality } from '../types/tnbts';
import type {
  AddOnConfig,
  AdminBooking,
  AdminGateStaffRow,
  AdminParticipant,
  AdminRefundRequest,
  AdminState,
  AdminTransaction,
  AdminVisitorRow,
  HolidayConfig,
  SitePricing,
  SiteRules,
} from '../types/admin';

const DESTINATION_IDS: DestinationId[] = ['bromo', 'semeru', 'ranu-regulo'];
const CODE_PREFIX: Record<DestinationId, string> = { bromo: 'BRM', semeru: 'SMR', 'ranu-regulo': 'RRG' };
const PAYMENT_METHODS = ['QRIS Mandiri', 'Virtual Account Mandiri', 'Kartu Debit/Kredit'];

const FIRST_NAMES = [
  'Agus', 'Diah', 'Yoga', 'Hendra', 'Siti', 'Yuni', 'Laras', 'Rangga', 'Dewi', 'Nadia',
  'Fajar', 'Ayu', 'Bayu', 'Rina', 'Arif', 'Tiara', 'Wulan', 'Intan', 'Galih', 'Reza',
  'Kartika', 'Ratna', 'Andi', 'Mei', 'Eko', 'Bagus', 'Rizky', 'Aditya', 'Fitri', 'Dwi',
];
const LAST_NAMES = [
  'Wahyu Santoso', 'Saputra', 'Ayu Santoso', 'Eka Wijaya', 'Lestari', 'Indah Hidayat',
  'Nur Maharani', 'Pratama', 'Setiawan', 'Wibowo', 'Anggraini', 'Hakim', 'Susanto',
  'Permana', 'Kurniawan', 'Rahmawati', 'Nugroho', 'Maharani', 'Purnama', 'Firmansyah',
];
const FOREIGN_NAMES = [
  'Michael Carter', 'Sophie Laurent', 'Liam Watanabe', 'Felix Jensen', 'Olivia Rossi',
  'Emma Novak', 'Daniel Watanabe', 'Mei Lin Meyer', 'Mia Watanabe', 'Liam Schmidt',
];
const NIK_PREFIXES = ['3374', '3507', '3513', '3573', '3404', '3508', '3171', '3273', '3514'];
const PASSPORT_LETTERS = ['G', 'D', 'K', 'X', 'O', 'F', 'Z'];
const BANKS = ['Bank Mandiri', 'BRI', 'BNI', 'BCA'];
const GATE_ASSIGNMENTS: { gateName: string; destinationLabel: string }[] = [
  { gateName: 'Cemoro Lawang', destinationLabel: 'Gunung Bromo' },
  { gateName: 'Wonokitri', destinationLabel: 'Gunung Bromo' },
  { gateName: 'Pos Ranu Pani', destinationLabel: 'Pendakian Semeru' },
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

function pad(n: number, len = 2): string {
  return String(n).padStart(len, '0');
}

function randomName(nationality: VisitorNationality): string {
  if (nationality === 'wna') return pick(FOREIGN_NAMES);
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
}

function maskedNik(nationality: VisitorNationality): string {
  if (nationality === 'wna') {
    return `${pick(PASSPORT_LETTERS)}${randomInt(100, 999)} •••• •••• ${pad(randomInt(0, 9999), 4)}`;
  }
  return `${pick(NIK_PREFIXES)} •••• •••• ${pad(randomInt(0, 9999), 4)}`;
}

function maskedBankAccount(): { bankName: string; masked: string } {
  return { bankName: pick(BANKS), masked: `•••• ${pad(randomInt(0, 9999), 4)}` };
}

function bookingCode(destinationId: DestinationId, visitDate: string, serial: number): string {
  const d = new Date(visitDate);
  return `${CODE_PREFIX[destinationId]}-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(serial, 4)}`;
}

function randomBirthDate(): string {
  const year = randomInt(1965, 2006);
  const month = randomInt(1, 12);
  const day = randomInt(1, 28);
  return `${year}-${pad(month)}-${pad(day)}`;
}

function randomPhone(): string {
  return `08${randomInt(10, 99)}${randomInt(1000000, 9999999)}`;
}

function destinationWeightedPick(): DestinationId {
  const r = Math.random();
  if (r < 0.68) return 'bromo';
  if (r < 0.85) return 'semeru';
  return 'ranu-regulo';
}

interface BookingSeedResult {
  booking: AdminBooking;
  accountId: string;
}

function generateBooking(today: Date, serial: number): BookingSeedResult {
  const destinationId = destinationWeightedPick();
  const dest = DESTINATIONS.find((d) => d.id === destinationId)!;
  const offset = randomInt(-14, 30);
  const visitDateObj = addDays(today, offset);
  const visitDate = visitDateObj.toISOString();
  const days = destinationId === 'bromo' ? 1 : randomInt(1, DAY_LIMIT[destinationId]);
  const participantCount = randomInt(1, 8);
  const isWna = Math.random() < 0.1;

  const nationalities: VisitorNationality[] = Array.from({ length: participantCount }, () =>
    isWna && Math.random() < 0.6 ? 'wna' : 'wni'
  );

  const leaderName = randomName(nationalities[0]);
  const participants: AdminParticipant[] = nationalities.map((nationality, i) => ({
    name: i === 0 ? leaderName : randomName(nationality),
    nationality,
    nikMasked: maskedNik(nationality),
    birthDate: randomBirthDate(),
    gender: Math.random() < 0.5 ? 'L' : 'P',
    phone: randomPhone(),
    isLeader: i === 0,
  }));

  const vehicle = {
    jeep: destinationId === 'bromo' && Math.random() < 0.3 ? 1 : 0,
    motorcycle: Math.random() < 0.08 ? 1 : 0,
  };
  const addOns = {
    droneUnits: Math.random() < 0.03 ? 1 : 0,
    preweddingDays: Math.random() < 0.02 ? 1 : 0,
  };

  const { lines, total: ticketTotal } = buildPricingLines({
    destinationId,
    visitDate: visitDateObj,
    days,
    participantNationalities: nationalities,
    vehicle,
    addOns,
  });

  const isPast = offset < 0;
  let status: AdminBooking['status'];
  let paymentStatus: AdminBooking['paymentStatus'];
  if (isPast) {
    const r = Math.random();
    status = r < 0.08 ? 'dibatalkan' : 'selesai';
    paymentStatus = status === 'dibatalkan' ? 'menunggu' : 'lunas';
  } else {
    const r = Math.random();
    if (r < 0.55) {
      status = 'menunggu_bayar';
      paymentStatus = Math.random() < 0.05 ? 'gagal' : 'menunggu';
    } else {
      status = 'terkonfirmasi';
      paymentStatus = 'lunas';
    }
  }

  const createdAtObj = addDays(visitDateObj, -randomInt(0, 6));
  createdAtObj.setHours(randomInt(7, 23), randomInt(0, 59));
  const createdAt = createdAtObj.toISOString();
  const paidAt = paymentStatus === 'lunas' ? addDays(createdAtObj, 0).toISOString() : undefined;

  const scans =
    status === 'selesai'
      ? [
          {
            scannedAt: visitDateObj.toISOString(),
            gateName: pick(dest.gates),
            scannedBy: 'gate',
          },
        ]
      : [];

  const accountId = `V-${randomInt(1000, 9999)}`;
  const emailSlug = leaderName.toLowerCase().replace(/[^a-z]+/g, '.');

  const booking: AdminBooking = {
    id: bookingCode(destinationId, visitDate, serial),
    destinationId,
    visitDate,
    days,
    entryGate: pick(dest.gates),
    participants,
    pricing: lines,
    total: ticketTotal,
    status,
    paymentStatus,
    paymentMethod: pick(PAYMENT_METHODS),
    createdAt,
    paidAt,
    cancelReason: status === 'dibatalkan' ? 'force majeure' : undefined,
    accountRef: accountId,
    accountEmail: `${emailSlug}${randomInt(1, 99)}@example.com`,
    scans,
  };

  return { booking, accountId };
}

export function generateAdminSeed(): AdminState {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const bookings: AdminBooking[] = [];
  const accountBookingCount = new Map<string, { name: string; email: string; count: number }>();

  const BOOKING_COUNT = 130;
  for (let i = 0; i < BOOKING_COUNT; i++) {
    const { booking, accountId } = generateBooking(today, i + 1);
    bookings.push(booking);
    const leader = booking.participants[0];
    const existing = accountBookingCount.get(accountId);
    if (existing) {
      existing.count += 1;
    } else {
      accountBookingCount.set(accountId, { name: leader.name, email: booking.accountEmail, count: 1 });
    }
  }
  bookings.sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  // Transactions derive from bookings that have an actual payment attempt recorded.
  const transactions: AdminTransaction[] = bookings
    .filter((b) => b.paymentStatus !== 'menunggu')
    .map((b, i) => ({
      id: `TX-${pad(i + 1, 5)}`,
      bookingId: b.id,
      payerName: b.participants[0].name,
      method: b.paymentMethod,
      amount: b.total,
      status: (b.paymentStatus === 'lunas' ? 'lunas' : 'gagal') as 'lunas' | 'gagal',
      time: b.paidAt ?? b.createdAt,
    }))
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

  // Refunds: pulled from a sample of cancelled bookings.
  const cancelledBookings = bookings.filter((b) => b.status === 'dibatalkan');
  const refundStatuses: AdminRefundRequest['status'][] = ['diajukan', 'diajukan', 'diajukan', 'diajukan', 'diproses', 'diproses', 'selesai', 'ditolak'];
  const refunds: AdminRefundRequest[] = cancelledBookings.slice(0, refundStatuses.length).map((b, i) => {
    const { bankName, masked } = maskedBankAccount();
    const submittedAtObj = addDays(new Date(b.visitDate), 0);
    submittedAtObj.setHours(randomInt(0, 23), randomInt(0, 59));
    return {
      id: `RF-${pad(101 + i)}`,
      bookingId: b.id,
      requesterName: b.participants[0].name,
      bankName,
      bankAccountMasked: masked,
      amount: b.total,
      status: refundStatuses[i],
      submittedAt: submittedAtObj.toISOString(),
      processedAt: refundStatuses[i] === 'selesai' || refundStatuses[i] === 'ditolak' ? new Date().toISOString() : undefined,
    };
  });
  refunds.forEach((r) => {
    bookings.find((b) => b.id === r.bookingId)!.refundRequestId = r.id;
  });

  // Visitor rows: aggregate unique accounts seen across the generated bookings.
  const visitors: AdminVisitorRow[] = Array.from(accountBookingCount.entries()).map(([id, info], i) => ({
    id,
    name: info.name,
    email: info.email,
    nikMasked: maskedNik('wni'),
    phone: randomPhone(),
    whatsappVerified: Math.random() < 0.45,
    bookingCount: info.count,
    blacklisted: i < 2 && Math.random() < 0.5,
  }));
  // Guarantee at least a couple of blacklisted rows so the tab isn't empty on first load.
  if (!visitors.some((v) => v.blacklisted) && visitors.length > 2) {
    visitors[0].blacklisted = true;
    visitors[1].blacklisted = true;
  }

  const gateStaff: AdminGateStaffRow[] = [
    { id: 'GS-1', name: 'Petugas Gate', username: 'gate', gateName: 'Cemoro Lawang', destinationLabel: 'Gunung Bromo', active: true },
    ...GATE_ASSIGNMENTS.slice(1).map((g, i) => ({
      id: `GS-${i + 2}`,
      name: `Petugas ${g.gateName}`,
      username: `gate.${g.gateName.toLowerCase().replace(/\s+/g, '')}`,
      gateName: g.gateName,
      destinationLabel: g.destinationLabel,
      active: true,
    })),
  ];

  const pricing: SitePricing[] = DESTINATION_IDS.map((destinationId) => ({
    destinationId,
    wniNormal: BASE_PRICE_WNI[destinationId].normal,
    wniHoliday: BASE_PRICE_WNI[destinationId].holiday,
    wnaNormal: BASE_PRICE_WNI[destinationId].normal * WNA_MULTIPLIER,
    wnaHoliday: BASE_PRICE_WNI[destinationId].holiday * WNA_MULTIPLIER,
  }));

  const addOns: AddOnConfig[] = [
    {
      id: 'addon-insurance',
      name: 'Asuransi kunjungan',
      mandatory: true,
      sites: ['bromo', 'semeru', 'ranu-regulo'],
      price: INSURANCE_PER_PERSON_PER_DAY,
      basis: 'per_orang_per_hari',
    },
    {
      id: 'addon-pendamping',
      name: 'Pendamping pendakian',
      mandatory: true,
      sites: ['semeru'],
      price: 150000,
      basis: 'per_hari',
    },
    {
      id: 'addon-drone',
      name: 'Izin drone',
      mandatory: false,
      sites: ['bromo', 'ranu-regulo'],
      price: ADD_ON_PRICE.dronePermit,
      basis: 'per_unit',
    },
    {
      id: 'addon-prewedding',
      name: 'Izin foto prewedding',
      mandatory: false,
      sites: ['bromo', 'ranu-regulo'],
      price: ADD_ON_PRICE.preweddingPerDay,
      basis: 'per_hari',
    },
  ];

  const holidays: HolidayConfig[] = [
    { id: 'hol-1', date: toISODate(new Date(today.getFullYear(), 11, 24)), name: 'Cuti bersama Natal' },
    { id: 'hol-2', date: toISODate(new Date(today.getFullYear(), 11, 25)), name: 'Hari Raya Natal' },
    { id: 'hol-3', date: toISODate(new Date(today.getFullYear() + 1, 0, 1)), name: 'Tahun Baru Masehi' },
  ];

  const siteRules: SiteRules[] = DESTINATIONS.map((dest) => ({
    destinationId: dest.id,
    active: true,
    baseQuota: MAX_CAPACITY[dest.id],
    requirements: dest.requirements.id,
  }));

  const activityLog = [
    {
      id: 'log-1',
      at: addDays(today, -3).toISOString(),
      actor: 'Admin Balai',
      action: 'Ubah tarif',
      object: 'Izin drone (Bromo, Ranu Regulo)',
      before: 'Rp 1.500.000',
      after: 'Rp 2.000.000',
    },
  ];

  return {
    bookings,
    transactions,
    refunds,
    visitors,
    gateStaff,
    pricing,
    vehiclePricing: { jeep: VEHICLE_PRICE.jeep, motorcycle: VEHICLE_PRICE.motorcycle },
    addOns,
    holidays,
    siteRules,
    quotaOverrides: [],
    activityLog,
  };
}
