import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { AuthField } from '../components/auth/AuthField';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthPasswordField } from '../components/auth/AuthPasswordField';
import { AuthSubmitButton } from '../components/auth/AuthSubmitButton';
import { BookingContextBanner } from '../components/auth/BookingContextBanner';
import { peekPendingBooking } from '../lib/bookingIntent';
import { AuthError, useAuth } from '../lib/auth';
import { resolveRedirectForRole } from '../lib/roleRedirect';
import { useLocale } from '../hooks/useLocale';

interface FormErrors {
  identity?: string;
  password?: string;
  form?: string;
}

export function LoginPage() {
  const { locale, t } = useLocale();
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pendingBooking = useMemo(() => peekPendingBooking(), []);

  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: FormErrors = {};
    if (!identity.trim()) {
      nextErrors.identity = t({
        id: 'Username atau email wajib diisi.',
        en: 'Username or email is required.',
      });
    }
    if (!password) {
      nextErrors.password = t({ id: 'Kata sandi wajib diisi.', en: 'Password is required.' });
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      setErrors({});
      const user = await login({ identity, password, remember });
      const from = (location.state as { from?: string } | null)?.from;
      navigate(resolveRedirectForRole(user.role, from));
    } catch (err) {
      if (err instanceof AuthError && err.code === 'INVALID_CREDENTIALS') {
        setErrors({
          form: t({
            id: 'Username/email atau kata sandi salah. Periksa kembali data Anda.',
            en: 'Incorrect username/email or password. Please check your details.',
          }),
        });
      } else {
        setErrors({
          form: t({
            id: 'Terjadi kesalahan. Silakan coba lagi.',
            en: 'Something went wrong. Please try again.',
          }),
        });
      }
    }
  };

  return (
    <AuthLayout
      imageSrc="/images/hero-bromo-caldera.jpg"
      imageAlt={t({
        id: 'Panorama matahari terbit di Kaldera Tengger dengan Gunung Batok dan Kawah Bromo',
        en: 'Sunrise panorama across the Tengger Caldera with Mount Batok and Bromo crater',
      })}
      headline={
        locale === 'id' ? (
          <>
            Kembali ke Kaldera
            <br />
            yang Anda Jaga.
          </>
        ) : (
          <>
            Return to the Caldera
            <br />
            You Help Protect.
          </>
        )
      }
      supportingCopy={t({
        id: 'Masuk untuk melanjutkan pemesanan izin kunjungan kawasan konservasi.',
        en: 'Sign in to continue your conservation area visit permit reservation.',
      })}
    >
      {pendingBooking && <BookingContextBanner selection={pendingBooking} />}

      <h1 className="type-section-sm text-[#202820]">
        {t({ id: 'Selamat Datang Kembali', en: 'Welcome Back' })}
      </h1>
      <p className="mt-3 text-[15px] leading-[1.6] text-[#56604f]">
        {t({
          id: 'Masuk untuk melanjutkan perjalanan dan pemesanan Anda.',
          en: 'Sign in to continue your journey and booking.',
        })}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {errors.form && (
          <div
            role="alert"
            className="rounded-lg bg-[#fdecea] px-4 py-3 text-[13.5px] leading-[1.5] text-[#b42318]"
          >
            {errors.form}
          </div>
        )}

        <AuthField
          id="login-identity"
          label={t({ id: 'Username / Email', en: 'Username / Email' })}
          type="text"
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          error={errors.identity}
          placeholder={t({ id: 'nama@email.com atau username', en: 'nama@email.com or username' })}
          autoComplete="username"
          icon={<UserRound className="h-4 w-4" />}
        />

        <AuthPasswordField
          id="login-password"
          label={t({ id: 'Kata sandi', en: 'Password' })}
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="current-password"
          placeholder="••••••••"
        />

        <label className="flex items-center gap-2.5 text-[14px] text-[#3a4436]">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded accent-[#183f34]"
          />
          {t({ id: 'Ingat saya di perangkat ini', en: 'Remember me on this device' })}
        </label>

        <AuthSubmitButton loading={status === 'loading'}>
          {t({ id: 'Masuk', en: 'Sign In' })}
        </AuthSubmitButton>
      </form>

      <p className="mt-7 text-center text-[14.5px] text-[#56604f]">
        {t({ id: 'Belum punya akun?', en: "Don't have an account?" })}{' '}
        <Link
          to="/register"
          className="font-semibold text-[#183f34] underline-offset-2 hover:underline"
        >
          {t({ id: 'Daftar', en: 'Register' })}
        </Link>
      </p>
    </AuthLayout>
  );
}
