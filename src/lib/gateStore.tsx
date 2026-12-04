import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './auth';
import { DESTINATION_LABELS, GATE_QUOTAS, findTicketByNumber } from '../data/gateData';
import type { DestinationId } from '../types/tnbts';
import type { GateTicket, ScanRecord, ScanStatus } from '../types/gate';

function storageKey(username: string) {
  return `tnbts.gate.scans.${username}`;
}

function readScans(username: string): ScanRecord[] {
  try {
    const raw = localStorage.getItem(storageKey(username));
    return raw ? (JSON.parse(raw) as ScanRecord[]) : [];
  } catch {
    return [];
  }
}

function writeScans(username: string, scans: ScanRecord[]) {
  localStorage.setItem(storageKey(username), JSON.stringify(scans));
}

function isToday(iso: string): boolean {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export interface GateQuotaInfo {
  destinationId: DestinationId;
  destinationName: string;
  total: number;
  used: number;
  remaining: number;
}

export interface ScanOutcome {
  status: ScanStatus;
  ticket: GateTicket | null;
  record: ScanRecord;
}

interface GateDashboardContextValue {
  scans: ScanRecord[];
  quotas: GateQuotaInfo[];
  scanTicket: (rawCode: string) => ScanOutcome;
  resetDemoData: () => void;
}

const GateDashboardContext = createContext<GateDashboardContextValue | null>(null);

export function GateDashboardProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const username = user?.username ?? 'gate';
  const [scans, setScans] = useState<ScanRecord[]>(() => readScans(username));

  useEffect(() => {
    setScans(readScans(username));
  }, [username]);

  const persist = useCallback(
    (next: ScanRecord[]) => {
      setScans(next);
      writeScans(username, next);
    },
    [username]
  );

  const scanTicket = useCallback(
    (rawCode: string): ScanOutcome => {
      const code = rawCode.trim().toUpperCase();
      const ticket = findTicketByNumber(code);

      let status: ScanStatus;
      if (!ticket) {
        status = 'invalid';
      } else if (scans.some((s) => s.ticketNumber === code && s.status === 'valid')) {
        status = 'duplicate';
      } else if (!isToday(ticket.visitDate)) {
        status = 'expired';
      } else {
        status = 'valid';
      }

      const record: ScanRecord = {
        id: `scan-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        ticketNumber: code,
        destinationId: ticket?.destinationId ?? null,
        destinationName: ticket?.destinationName ?? 'Tidak dikenali',
        gateName: ticket?.gateName ?? '—',
        visitorName: ticket?.visitorName ?? 'Tidak dikenali',
        visitorCount: ticket?.visitorCount ?? 0,
        status,
        scannedAt: new Date().toISOString(),
        scannedBy: username,
      };

      persist([record, ...scans]);
      return { status, ticket: ticket ?? null, record };
    },
    [scans, persist, username]
  );

  const resetDemoData = useCallback(() => {
    persist([]);
  }, [persist]);

  const quotas: GateQuotaInfo[] = (Object.keys(GATE_QUOTAS) as DestinationId[]).map(
    (destinationId) => {
      const total = GATE_QUOTAS[destinationId];
      const used = scans
        .filter((s) => s.destinationId === destinationId && s.status === 'valid' && isToday(s.scannedAt))
        .reduce((sum, s) => sum + s.visitorCount, 0);
      return {
        destinationId,
        destinationName: DESTINATION_LABELS[destinationId],
        total,
        used,
        remaining: Math.max(0, total - used),
      };
    }
  );

  return (
    <GateDashboardContext.Provider value={{ scans, quotas, scanTicket, resetDemoData }}>
      {children}
    </GateDashboardContext.Provider>
  );
}

export function useGateDashboard(): GateDashboardContextValue {
  const ctx = useContext(GateDashboardContext);
  if (!ctx) {
    throw new Error('useGateDashboard must be used inside GateDashboardProvider');
  }
  return ctx;
}
