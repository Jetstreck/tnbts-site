import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './auth';
import type { FineRecord, FineStatus, GuestRecord } from '../types/gateOps';

const STORAGE_KEY = 'tnbts.gateOps';

interface GateOpsState {
  guests: GuestRecord[];
  fines: FineRecord[];
}

function readState(): GateOpsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as GateOpsState;
  } catch {
    // fall through to an empty state
  }
  return { guests: [], fines: [] };
}

function writeState(state: GateOpsState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

type NewGuestInput = Omit<GuestRecord, 'id' | 'addedAt' | 'addedBy'>;
type NewFineInput = Omit<FineRecord, 'id' | 'status' | 'qrPayload' | 'issuedAt' | 'issuedBy'>;

interface GateOpsContextValue {
  guests: GuestRecord[];
  fines: FineRecord[];
  addGuest: (input: NewGuestInput) => GuestRecord;
  addFine: (input: NewFineInput) => FineRecord;
  markFinePaid: (id: string) => void;
}

const GateOpsContext = createContext<GateOpsContextValue | null>(null);

export function GateOpsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<GateOpsState>(() => readState());

  // Guests/fines are written from Gate and read from Admin — re-sync on mount so
  // whichever dashboard mounts this provider picks up the other's latest writes.
  useEffect(() => {
    setState(readState());
  }, []);

  const actor = user?.name ?? user?.username ?? 'Petugas';

  const addGuest = useCallback(
    (input: NewGuestInput): GuestRecord => {
      const record: GuestRecord = {
        ...input,
        id: `GU-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        addedAt: new Date().toISOString(),
        addedBy: actor,
      };
      setState((prev) => {
        const next = { ...prev, guests: [record, ...prev.guests] };
        writeState(next);
        return next;
      });
      return record;
    },
    [actor]
  );

  const addFine = useCallback(
    (input: NewFineInput): FineRecord => {
      const id = `FN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const record: FineRecord = {
        ...input,
        id,
        status: 'belum_bayar',
        qrPayload: `TNBTS-DENDA:${id}:${input.amount}`,
        issuedAt: new Date().toISOString(),
        issuedBy: actor,
      };
      setState((prev) => {
        const next = { ...prev, fines: [record, ...prev.fines] };
        writeState(next);
        return next;
      });
      return record;
    },
    [actor]
  );

  const markFinePaid = useCallback((id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        fines: prev.fines.map((f) =>
          f.id === id ? { ...f, status: 'lunas' as FineStatus, paidAt: new Date().toISOString() } : f
        ),
      };
      writeState(next);
      return next;
    });
  }, []);

  return (
    <GateOpsContext.Provider value={{ guests: state.guests, fines: state.fines, addGuest, addFine, markFinePaid }}>
      {children}
    </GateOpsContext.Provider>
  );
}

export function useGateOps(): GateOpsContextValue {
  const ctx = useContext(GateOpsContext);
  if (!ctx) {
    throw new Error('useGateOps must be used inside GateOpsProvider');
  }
  return ctx;
}
