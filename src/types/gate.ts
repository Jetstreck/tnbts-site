import type { DestinationId, VisitorNationality } from './tnbts';

export type ScanStatus = 'valid' | 'expired' | 'duplicate' | 'invalid';

export interface GateTicket {
  ticketNumber: string;
  destinationId: DestinationId;
  destinationName: string;
  gateName: string;
  visitDate: string;
  visitorName: string;
  visitorCount: number;
  nationality: VisitorNationality;
}

export interface ScanRecord {
  id: string;
  ticketNumber: string;
  destinationId: DestinationId | null;
  destinationName: string;
  gateName: string;
  visitorName: string;
  visitorCount: number;
  status: ScanStatus;
  scannedAt: string;
  /** Username of the gate staff who performed the scan — supports future per-staff attribution. */
  scannedBy: string;
}
