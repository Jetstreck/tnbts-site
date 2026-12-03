import type { BookingSelection } from '../components/BookingDock';

const KEY = 'tnbts.pendingBooking';

interface StoredIntent {
  destinationId: BookingSelection['destinationId'];
  visitDate: string;
  visitors: number;
  nationality: BookingSelection['nationality'];
}

export function savePendingBooking(selection: BookingSelection) {
  const payload: StoredIntent = {
    destinationId: selection.destinationId,
    visitDate: selection.visitDate.toISOString(),
    visitors: selection.visitors,
    nationality: selection.nationality,
  };
  sessionStorage.setItem(KEY, JSON.stringify(payload));
}

export function peekPendingBooking(): BookingSelection | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredIntent;
    return {
      destinationId: stored.destinationId,
      visitDate: new Date(stored.visitDate),
      visitors: stored.visitors,
      nationality: stored.nationality,
    };
  } catch {
    return null;
  }
}

export function clearPendingBooking() {
  sessionStorage.removeItem(KEY);
}

export function resolvePostAuthPath(fromPath?: string | null): string {
  if (peekPendingBooking()) return '/pengunjung/pesan';
  if (fromPath) return fromPath;
  return '/pengunjung';
}
