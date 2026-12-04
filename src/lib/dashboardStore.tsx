import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './auth';
import { getDayQuota } from './quota';
import type {
  AddOns,
  Booking,
  Participant,
  RefundRequest,
  VehicleSelection,
  VisitorProfile,
} from '../types/dashboard';
import type { DestinationId } from '../types/tnbts';

interface DashboardState {
  profile: VisitorProfile;
  bookings: Booking[];
  refundRequests: RefundRequest[];
}

const CODE_PREFIX: Record<DestinationId, string> = {
  bromo: 'BRM',
  semeru: 'SMR',
  'ranu-regulo': 'RRG',
};

function storageKey(email: string) {
  return `tnbts.dashboard.${email}`;
}

function emptyProfile(name: string, email: string): VisitorProfile {
  return {
    name,
    nik: '',
    birthDate: '',
    gender: 'P',
    nationality: 'wni',
    email,
    address: '',
    whatsapp: '',
    whatsappVerified: false,
    registeredAt: new Date().toISOString(),
  };
}

function readState(email: string, name: string): DashboardState {
  try {
    const raw = localStorage.getItem(storageKey(email));
    if (raw) return JSON.parse(raw) as DashboardState;
  } catch {
    // fall through to a fresh state
  }
  return { profile: emptyProfile(name, email), bookings: [], refundRequests: [] };
}

function writeState(email: string, state: DashboardState) {
  localStorage.setItem(storageKey(email), JSON.stringify(state));
}

function generateBookingCode(destinationId: DestinationId, visitDate: string): string {
  const d = new Date(visitDate);
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `${CODE_PREFIX[destinationId]}-${yy}${mm}${dd}-${rand}`;
}

export interface CreateBookingInput {
  destinationId: DestinationId;
  visitDate: string;
  days: number;
  entryGate: string;
  participants: Participant[];
  vehicle: VehicleSelection;
  addOns: AddOns;
  pricing: { label: string; detail: string; amount: number }[];
  total: number;
  paymentMethod: string;
}

interface DashboardContextValue {
  profile: VisitorProfile;
  bookings: Booking[];
  refundRequests: RefundRequest[];
  updateProfile: (patch: Partial<VisitorProfile>) => void;
  sendWhatsappCode: () => void;
  confirmWhatsappCode: (code: string) => boolean;
  createBooking: (input: CreateBookingInput) => Booking;
  requestRefund: (bookingId: string, reason: string) => RefundRequest | null;
  rescheduleBooking: (bookingId: string, newDate: string) => boolean;
  resetDemoData: () => void;
}

function demoState(name: string, email: string): DashboardState {
  const today = new Date();
  const iso = (daysFromToday: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysFromToday);
    return d.toISOString();
  };

  const confirmed: Booking = {
    id: generateBookingCode('bromo', iso(6)),
    destinationId: 'bromo',
    visitDate: iso(6),
    days: 1,
    entryGate: 'Cemoro Lawang',
    participants: [
      {
        id: 'p1',
        name,
        nationality: 'wni',
        nik: '3507154408960002',
        birthDate: '1996-08-04',
        gender: 'P',
        phone: '081234567890',
        isLeader: true,
      },
      {
        id: 'p2',
        name: 'Bagus Wicaksono',
        nationality: 'wni',
        nik: '3507154408960004',
        birthDate: '1994-02-11',
        gender: 'L',
        phone: '081234567891',
        isLeader: false,
      },
    ],
    vehicle: { jeep: 1, motorcycle: 0 },
    addOns: { droneUnits: 0, preweddingDays: 0 },
    pricing: [
      { label: 'Tiket masuk WNI', detail: '2 orang × 1 hari biasa', amount: 58000 },
      { label: 'Jeep / roda 4', detail: '1 unit', amount: 20000 },
      { label: 'Asuransi kunjungan', detail: 'Wajib · per orang per hari', amount: 5000 },
    ],
    total: 83000,
    status: 'terkonfirmasi',
    paymentMethod: 'QRIS Mandiri',
    createdAt: iso(-1),
    paidAt: iso(-1),
  };

  const cancelled: Booking = {
    id: generateBookingCode('ranu-regulo', iso(4)),
    destinationId: 'ranu-regulo',
    visitDate: iso(4),
    days: 2,
    entryGate: 'Ranu Pani',
    participants: [
      {
        id: 'p1',
        name,
        nationality: 'wni',
        nik: '3507154408960002',
        birthDate: '1996-08-04',
        gender: 'P',
        phone: '081234567890',
        isLeader: true,
      },
    ],
    vehicle: { jeep: 0, motorcycle: 0 },
    addOns: { droneUnits: 0, preweddingDays: 0 },
    pricing: [{ label: 'Tiket masuk WNI', detail: '2 orang × 2 hari', amount: 86000 }],
    total: 86000,
    status: 'dibatalkan',
    paymentMethod: 'QRIS Mandiri',
    createdAt: iso(-10),
    paidAt: iso(-10),
    cancelReason: 'force majeure',
  };

  const used: Booking = {
    id: generateBookingCode('bromo', iso(-30)),
    destinationId: 'bromo',
    visitDate: iso(-30),
    days: 1,
    entryGate: 'Cemoro Lawang',
    participants: confirmed.participants,
    vehicle: { jeep: 1, motorcycle: 0 },
    addOns: { droneUnits: 0, preweddingDays: 0 },
    pricing: confirmed.pricing,
    total: 83000,
    status: 'selesai',
    paymentMethod: 'QRIS Mandiri',
    createdAt: iso(-45),
    paidAt: iso(-45),
  };

  return {
    profile: {
      ...emptyProfile(name, email),
      nik: '3507154408960002',
      birthDate: '1996-08-04',
      gender: 'P',
      nationality: 'wni',
      address: 'Jl. Ijen No. 21, Kota Malang',
      whatsapp: '081234567890',
      whatsappVerified: false,
      registeredAt: iso(-120),
    },
    bookings: [confirmed, cancelled, used],
    refundRequests: [],
  };
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<DashboardState>(() =>
    user ? readState(user.email ?? '', user.name) : { profile: emptyProfile('', ''), bookings: [], refundRequests: [] }
  );

  useEffect(() => {
    if (user) setState(readState(user.email ?? '', user.name));
  }, [user]);

  const persist = useCallback(
    (next: DashboardState) => {
      setState(next);
      if (user) writeState(user.email ?? '', next);
    },
    [user]
  );

  const updateProfile = useCallback(
    (patch: Partial<VisitorProfile>) => {
      persist({ ...state, profile: { ...state.profile, ...patch } });
    },
    [state, persist]
  );

  const sendWhatsappCode = useCallback(() => {
    // Local-only stand-in: no real WhatsApp message is sent.
  }, []);

  const confirmWhatsappCode = useCallback(
    (code: string) => {
      if (!/^\d{6}$/.test(code)) return false;
      persist({ ...state, profile: { ...state.profile, whatsappVerified: true } });
      return true;
    },
    [state, persist]
  );

  const createBooking = useCallback(
    (input: CreateBookingInput): Booking => {
      const now = new Date().toISOString();
      const booking: Booking = {
        id: generateBookingCode(input.destinationId, input.visitDate),
        destinationId: input.destinationId,
        visitDate: input.visitDate,
        days: input.days,
        entryGate: input.entryGate,
        participants: input.participants,
        vehicle: input.vehicle,
        addOns: input.addOns,
        pricing: input.pricing,
        total: input.total,
        status: 'terkonfirmasi',
        paymentMethod: input.paymentMethod,
        createdAt: now,
        paidAt: now,
      };
      persist({ ...state, bookings: [booking, ...state.bookings] });
      return booking;
    },
    [state, persist]
  );

  const requestRefund = useCallback(
    (bookingId: string, reason: string): RefundRequest | null => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking || booking.status !== 'dibatalkan' || booking.refundRequestId) return null;

      const refund: RefundRequest = {
        id: `RF-${bookingId}`,
        bookingId,
        reason,
        amount: booking.total,
        status: 'diajukan',
        submittedAt: new Date().toISOString(),
      };

      persist({
        ...state,
        refundRequests: [refund, ...state.refundRequests],
        bookings: state.bookings.map((b) =>
          b.id === bookingId ? { ...b, refundRequestId: refund.id } : b
        ),
      });
      return refund;
    },
    [state, persist]
  );

  const rescheduleBooking = useCallback(
    (bookingId: string, newDate: string): boolean => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking || booking.destinationId !== 'bromo' || booking.status !== 'terkonfirmasi') {
        return false;
      }
      const dayQuota = getDayQuota('bromo', new Date(newDate));
      if (dayQuota.closed || dayQuota.remaining < booking.participants.length) return false;

      persist({
        ...state,
        bookings: state.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, visitDate: newDate, rescheduledFrom: b.rescheduledFrom ?? b.visitDate }
            : b
        ),
      });
      return true;
    },
    [state, persist]
  );

  const resetDemoData = useCallback(() => {
    if (!user) return;
    persist(demoState(user.name, user.email ?? ''));
  }, [user, persist]);

  return (
    <DashboardContext.Provider
      value={{
        profile: state.profile,
        bookings: state.bookings,
        refundRequests: state.refundRequests,
        updateProfile,
        sendWhatsappCode,
        confirmWhatsappCode,
        createBooking,
        requestRefund,
        rescheduleBooking,
        resetDemoData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used inside DashboardProvider');
  }
  return ctx;
}
