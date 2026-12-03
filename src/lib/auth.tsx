import { createContext, useContext, useState, type ReactNode } from 'react';

export type AccountRole = 'pengunjung' | 'gate' | 'admin';

export interface AuthUser {
  name: string;
  email: string;
  role: AccountRole;
}

interface StoredAccount extends AuthUser {
  password: string;
  role: AccountRole;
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

interface AuthContextValue {
  user: AuthUser | null;
  status: 'idle' | 'loading';
  login: (input: {
    email: string;
    password: string;
    remember: boolean;
  }) => Promise<void>;
  register: (input: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
}

const ACCOUNTS_KEY = 'tnbts.auth.accounts';
const SESSION_KEY = 'tnbts.auth.session';

// Local-only stand-in until a real backend exists; accounts and sessions
// live in this browser only and never leave the device.
function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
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

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readSession());
  const [status, setStatus] = useState<'idle' | 'loading'>('idle');

  const login = async ({
    email,
    password,
    remember,
  }: {
    email: string;
    password: string;
    remember: boolean;
  }) => {
    setStatus('loading');
    try {
      await delay(650);
      const accounts = readAccounts();
      const normalizedEmail = email.trim().toLowerCase();
      const account = accounts.find((a) => a.email === normalizedEmail);
      if (!account || account.password !== password) {
        throw new AuthError('INVALID_CREDENTIALS');
      }
      const sessionUser: AuthUser = {
        name: account.name,
        email: account.email,
        role: account.role ?? 'pengunjung',
      };
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      const store = remember ? localStorage : sessionStorage;
      store.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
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
      const sessionUser: AuthUser = {
        name: newAccount.name,
        email: newAccount.email,
        role: newAccount.role,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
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
