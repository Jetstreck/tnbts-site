import type { AccountRole } from './auth';
import { resolvePostAuthPath } from './bookingIntent';

export function defaultPathForRole(role: AccountRole): string {
  switch (role) {
    case 'gate':
      return '/gate';
    case 'admin':
      return '/admin';
    default:
      return '/pengunjung';
  }
}

/** Where to send a user right after login, honoring the page they were trying to reach. */
export function resolveRedirectForRole(role: AccountRole, from?: string | null): string {
  if (role === 'pengunjung') return resolvePostAuthPath(from);
  const base = defaultPathForRole(role);
  return from && from.startsWith(base) ? from : base;
}
