import type { DestinationId, VisitorNationality } from '../types/tnbts';
import type { GateTicket } from '../types/gate';

export const DESTINATION_LABELS: Record<DestinationId, string> = {
  bromo: 'Gunung Bromo',
  semeru: 'Gunung Semeru',
  'ranu-regulo': 'Ranu Regulo',
};

const CODE_PREFIX: Record<DestinationId, string> = {
  bromo: 'BRM',
  semeru: 'SMR',
  'ranu-regulo': 'RRG',
};

// Simulated daily visitor quota per destination. Not backed by any booking
// system yet — purely local prototype data for the Gate Dashboard demo.
export const GATE_QUOTAS: Record<DestinationId, number> = {
  bromo: 500,
  semeru: 150,
  'ranu-regulo': 120,
};

function isoDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function ticketCode(destinationId: DestinationId, daysFromToday: number, serial: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${CODE_PREFIX[destinationId]}-${yy}${mm}${dd}-${String(serial).padStart(4, '0')}`;
}

interface SeedTicket {
  destinationId: DestinationId;
  gateName: string;
  /** 0 = valid today, negative = already expired (visit date in the past) */
  daysFromToday: number;
  serial: number;
  visitorName: string;
  visitorCount: number;
  nationality: VisitorNationality;
}

const SEED: SeedTicket[] = [
  { destinationId: 'bromo', gateName: 'Cemoro Lawang', daysFromToday: 0, serial: 101, visitorName: 'Siti Aminah', visitorCount: 2, nationality: 'wni' },
  { destinationId: 'bromo', gateName: 'Cemoro Lawang', daysFromToday: 0, serial: 102, visitorName: 'Bagus Wicaksono', visitorCount: 4, nationality: 'wni' },
  { destinationId: 'bromo', gateName: 'Wonokitri', daysFromToday: 0, serial: 103, visitorName: 'Michael Carter', visitorCount: 2, nationality: 'wna' },
  { destinationId: 'bromo', gateName: 'Coban Trisula', daysFromToday: 0, serial: 104, visitorName: 'Rangga Pratama', visitorCount: 1, nationality: 'wni' },
  { destinationId: 'bromo', gateName: 'Cemoro Lawang', daysFromToday: -1, serial: 105, visitorName: 'Dewi Lestari', visitorCount: 3, nationality: 'wni' },
  { destinationId: 'semeru', gateName: 'Pos Ranu Pani', daysFromToday: 0, serial: 201, visitorName: 'Nadia Putri', visitorCount: 2, nationality: 'wni' },
  { destinationId: 'semeru', gateName: 'Pos Ranu Pani', daysFromToday: 0, serial: 202, visitorName: 'Fajar Nugroho', visitorCount: 1, nationality: 'wni' },
  { destinationId: 'semeru', gateName: 'Pos Ranu Pani', daysFromToday: -1, serial: 203, visitorName: 'Hendra Saputra', visitorCount: 2, nationality: 'wni' },
  { destinationId: 'ranu-regulo', gateName: 'Pos Ranu Pani', daysFromToday: 0, serial: 301, visitorName: 'Ayu Kartika', visitorCount: 2, nationality: 'wni' },
  { destinationId: 'ranu-regulo', gateName: 'Pos Ranu Pani', daysFromToday: 0, serial: 302, visitorName: 'Sophie Laurent', visitorCount: 2, nationality: 'wna' },
  { destinationId: 'ranu-regulo', gateName: 'Pos Ranu Pani', daysFromToday: -1, serial: 303, visitorName: 'Bayu Setiawan', visitorCount: 1, nationality: 'wni' },
];

export const MOCK_TICKETS: GateTicket[] = SEED.map((s) => ({
  ticketNumber: ticketCode(s.destinationId, s.daysFromToday, s.serial),
  destinationId: s.destinationId,
  destinationName: DESTINATION_LABELS[s.destinationId],
  gateName: s.gateName,
  visitDate: isoDate(s.daysFromToday),
  visitorName: s.visitorName,
  visitorCount: s.visitorCount,
  nationality: s.nationality,
}));

/** A code that intentionally matches no mock ticket, for testing the "invalid" scan state. */
export const SAMPLE_INVALID_CODE = 'BRM-000000-9999';

export function findTicketByNumber(ticketNumber: string): GateTicket | undefined {
  const normalized = ticketNumber.trim().toUpperCase();
  return MOCK_TICKETS.find((t) => t.ticketNumber === normalized);
}
