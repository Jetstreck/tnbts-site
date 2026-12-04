import type { DestinationId, VisitorNationality } from './tnbts';
import type { BookingStatus, Gender } from './dashboard';

export type AdminPaymentStatus = 'menunggu' | 'lunas' | 'gagal' | 'dikembalikan';

export interface AdminParticipant {
  name: string;
  nationality: VisitorNationality;
  nikMasked: string;
  birthDate: string;
  gender: Gender;
  phone: string;
  isLeader: boolean;
}

export interface AdminScanRecord {
  scannedAt: string;
  gateName: string;
  scannedBy: string;
}

export interface AdminBooking {
  id: string;
  destinationId: DestinationId;
  visitDate: string;
  days: number;
  entryGate: string;
  participants: AdminParticipant[];
  pricing: { label: string; detail: string; amount: number }[];
  total: number;
  status: BookingStatus;
  paymentStatus: AdminPaymentStatus;
  paymentMethod: string;
  createdAt: string;
  paidAt?: string;
  cancelReason?: string;
  accountRef: string;
  accountEmail: string;
  scans: AdminScanRecord[];
  refundRequestId?: string;
}

export interface AdminTransaction {
  id: string;
  bookingId: string;
  payerName: string;
  method: string;
  amount: number;
  status: 'lunas' | 'gagal';
  time: string;
}

export type AdminRefundStatus = 'diajukan' | 'diproses' | 'selesai' | 'ditolak';

export interface AdminRefundRequest {
  id: string;
  bookingId: string;
  requesterName: string;
  bankName: string;
  bankAccountMasked: string;
  amount: number;
  status: AdminRefundStatus;
  submittedAt: string;
  processedAt?: string;
  note?: string;
}

export interface AdminVisitorRow {
  id: string;
  name: string;
  email: string;
  nikMasked: string;
  phone: string;
  whatsappVerified: boolean;
  bookingCount: number;
  blacklisted: boolean;
}

export interface AdminGateStaffRow {
  id: string;
  name: string;
  username: string;
  gateName: string;
  destinationLabel: string;
  active: boolean;
}

export interface ActivityLogEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  object: string;
  before: string;
  after: string;
}

export interface SitePricing {
  destinationId: DestinationId;
  wniNormal: number;
  wniHoliday: number;
  wnaNormal: number;
  wnaHoliday: number;
}

export type AddOnBasis = 'per_orang_per_hari' | 'per_hari' | 'per_unit';

export interface AddOnConfig {
  id: string;
  name: string;
  mandatory: boolean;
  sites: DestinationId[];
  price: number;
  basis: AddOnBasis;
}

export interface HolidayConfig {
  id: string;
  date: string;
  name: string;
}

export interface VehiclePricing {
  jeep: number;
  motorcycle: number;
}

export interface SiteRules {
  destinationId: DestinationId;
  active: boolean;
  baseQuota: number;
  requirements: string[];
}

export interface QuotaDayOverride {
  destinationId: DestinationId;
  /** ISO date, yyyy-mm-dd */
  date: string;
  quota?: number;
  closed?: boolean;
  closeReason?: string;
}

export interface AdminState {
  bookings: AdminBooking[];
  transactions: AdminTransaction[];
  refunds: AdminRefundRequest[];
  visitors: AdminVisitorRow[];
  gateStaff: AdminGateStaffRow[];
  pricing: SitePricing[];
  vehiclePricing: VehiclePricing;
  addOns: AddOnConfig[];
  holidays: HolidayConfig[];
  siteRules: SiteRules[];
  quotaOverrides: QuotaDayOverride[];
  activityLog: ActivityLogEntry[];
}
