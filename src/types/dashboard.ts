import type { DestinationId, VisitorNationality } from './tnbts';

export type BookingStatus =
  | 'menunggu_bayar'
  | 'terkonfirmasi'
  | 'selesai'
  | 'dibatalkan';

export type Gender = 'L' | 'P';

export interface Participant {
  id: string;
  name: string;
  nationality: VisitorNationality;
  nik: string;
  birthDate: string;
  gender: Gender;
  phone: string;
  isLeader: boolean;
}

export interface VehicleSelection {
  jeep: number;
  motorcycle: number;
}

export interface AddOns {
  droneUnits: number;
  preweddingDays: number;
}

export interface PriceLine {
  label: string;
  detail: string;
  amount: number;
}

export interface Booking {
  id: string;
  destinationId: DestinationId;
  visitDate: string;
  days: number;
  entryGate: string;
  participants: Participant[];
  vehicle: VehicleSelection;
  addOns: AddOns;
  pricing: PriceLine[];
  total: number;
  status: BookingStatus;
  paymentMethod?: string;
  createdAt: string;
  paidAt?: string;
  cancelReason?: string;
  refundRequestId?: string;
  /** Previous visit date, set when the visitor reschedules (Bromo only, subject to quota). */
  rescheduledFrom?: string;
}

export type RefundStatus = 'diajukan' | 'diproses' | 'selesai';

export interface RefundRequest {
  id: string;
  bookingId: string;
  reason: string;
  amount: number;
  status: RefundStatus;
  submittedAt: string;
}

export interface VisitorProfile {
  name: string;
  nik: string;
  birthDate: string;
  gender: Gender;
  nationality: VisitorNationality;
  email: string;
  address: string;
  whatsapp: string;
  whatsappVerified: boolean;
  registeredAt: string;
}
