import { createContext, useContext, useState, type ReactNode } from 'react';

export type AccountRole = 'pengunjung' | 'gate' | 'admin';

export interface AuthUser {
  name: string;
  role: AccountRole;
  /** Visitor accounts identify by email. */
  email?: string;
  /** Gate/admin staff accounts identify by username instead of email. */
  username?: string;
  /** Gate-only assignment metadata, used for display and future per-staff scan attribution. */
  gateName?: string;
  destinationLabel?: string;
}

interface StoredAccount extends AuthUser {
  password: string;
}

export type AuthErrorCode =
  | 'EMAIL_EXISTS'
  | 'INVALID_CREDENTIALS'
  | 'UNKNOWN';

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode) {
    super(code);
    this.code = code;
  }
}

const ACCOUNTS_KEY = 'tnbts.auth.accounts';
const SESSION_KEY = 'tnbts.auth.session';

// Temporary development-only demo accounts, seeded into local storage so the
// single /login form can resolve any of them by username or email. Clearly
// not production credentials — swap this whole module for real backend
// authentication later.
const SEED_ACCOUNTS: StoredAccount[] = [
  {
    name: 'Petugas Gate',
    role: 'gate',
    username: 'gate',
    password: 'gate12345',
    gateName: 'Cemoro Lawang',
    destinationLabel: 'Gunung Bromo',
  },
  {
    name: 'Admin TNBTS',
    role: 'admin',
    username: 'admin',
    password: 'admin12345',
  },
  {
    name: 'Pengunjung Demo',
    role: 'pengunjung',
    email: 'user@mail.com',
    password: 'users12345',
  },
];

// Local-only stand-in until a real backend exists; accounts and sessions
// live in this browser only and never leave the device.
function readAccounts(): StoredAccount[] {
  let accounts: StoredAccount[] = [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    accounts = raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    accounts = [];
  }

  const missingSeeds = SEED_ACCOUNTS.filter(
    (seed) =>
      !accounts.some(
        (a) =>
          (seed.username && a.username === seed.username) ||
          (seed.email && a.email === seed.email)
      )
  );
  if (missingSeeds.length > 0) {
    accounts = [...accounts, ...missingSeeds];
    writeAccounts(accounts);
  }
  return accounts;
}

function writeAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function readSession(): AuthUser | null {
  const fromLocal = localStorage.getItem(SESSION_KEY);
  const fromSession = sessionStorage.getItem(SESSION_KEY);
  const raw = fromLocal ?? fromSession;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthUser;
    return { ...parsed, role: parsed.role ?? 'pengunjung' };
  } catch {
    return null;
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toSessionUser(account: StoredAccount): AuthUser {
  return {
    name: account.name,
    role: account.role ?? 'pengunjung',
    email: account.email,
    username: account.username,
    gateName: account.gateName,
    destinationLabel: account.destinationLabel,
  };
}

interface AuthContextValue {
  user: AuthUser | null;
  status: 'idle' | 'loading';
  login: (input: {
    identity: string;
    password: string;
    remember: boolean;
  }) => Promise<AuthUser>;
  register: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readSession());
  const [status, setStatus] = useState<'idle' | 'loading'>('idle');

  const login = async ({
    identity,
    password,
    remember,
  }: {
    identity: string;
    password: string;
    remember: boolean;
  }) => {
    setStatus('loading');
    try {
      await delay(650);
      const accounts = readAccounts();
      const normalized = identity.trim().toLowerCase();
      const account = accounts.find(
        (a) =>
          (a.email && a.email.toLowerCase() === normalized) ||
          (a.username && a.username.toLowerCase() === normalized)
      );
      if (!account || account.password !== password) {
        throw new AuthError('INVALID_CREDENTIALS');
      }
      const sessionUser = toSessionUser(account);
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      const store = remember ? localStorage : sessionStorage;
      store.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return sessionUser;
    } finally {
      setStatus('idle');
    }
  };

  const register = async ({
    name,
    email,
    password,
  }: {
    name: string;
    email: string;
    password: string;
  }) => {
    setStatus('loading');
    try {
      await delay(650);
      const accounts = readAccounts();
      const normalizedEmail = email.trim().toLowerCase();
      if (accounts.some((a) => a.email === normalizedEmail)) {
        throw new AuthError('EMAIL_EXISTS');
      }
      const newAccount: StoredAccount = {
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: 'pengunjung',
      };
      writeAccounts([...accounts, newAccount]);
      const sessionUser = toSessionUser(newAccount);
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return sessionUser;
    } finally {
      setStatus('idle');
    }
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
