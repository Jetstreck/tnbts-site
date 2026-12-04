import type { DestinationId } from './tnbts';

export interface GuestRecord {
  id: string;
  ticketNumber: string;
  destinationId: DestinationId | null;
  gateName: string;
  name: string;
  identityNumber: string;
  phone: string;
  addedAt: string;
  addedBy: string;
}

export type FineStatus = 'belum_bayar' | 'lunas';

export interface FineRecord {
  id: string;
  ticketNumber: string;
  destinationId: DestinationId | null;
  gateName: string;
  reason: string;
  amount: number;
  status: FineStatus;
  qrPayload: string;
  issuedAt: string;
  issuedBy: string;
  paidAt?: string;
}
