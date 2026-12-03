import { useMemo, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, User } from 'lucide-react';
import { AuthField } from '../components/auth/AuthField';
import { AuthLayout } from '../components/auth/AuthLayout';
import { AuthPasswordField } from '../components/auth/AuthPasswordField';
import { AuthSubmitButton } from '../components/auth/AuthSubmitButton';
import { BookingContextBanner } from '../components/auth/BookingContextBanner';
import { peekPendingBooking, resolvePostAuthPath } from '../lib/bookingIntent';
import { AuthError, useAuth } from '../lib/auth';
import { isValidEmail, MIN_PASSWORD_LENGTH } from '../lib/authValidation';
import { useLocale } from '../hooks/useLocale';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
  form?: string;
}

export function RegisterPage() {
  const { locale, t } = useLocale();
  const { register, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pendingBooking = useMemo(() => peekPendingBooking(), []);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextErrors: FormErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = t({ id: 'Nama lengkap wajib diisi.', en: 'Full name is required.' });
    }
    if (!email.trim()) {
      nextErrors.email = t({ id: 'Alamat email wajib diisi.', en: 'Email address is required.' });
    } else if (!isValidEmail(email)) {
      nextErrors.email = t({ id: 'Format email tidak valid.', en: 'Enter a valid email address.' });
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = t({
        id: `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`,
        en: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      });
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = t({
        id: 'Konfirmasi kata sandi tidak cocok.',
        en: 'Password confirmation does not match.',
      });
    }
    if (!agreed) {
      nextErrors.terms = t({
        id: 'Anda harus menyetujui Ketentuan Layanan.',
        en: 'You must agree to the Terms of Service.',
      });
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      setErrors({});
      await register({ name, email, password });
      const from = (location.state as { from?: string } | null)?.from;
      navigate(resolvePostAuthPath(from));
    } catch (err) {
      if (err instanceof AuthError && err.code === 'EMAIL_EXISTS') {
        setErrors({
          form: t({
            id: 'Email ini sudah terdaftar. Silakan masuk.',
            en: 'This email is already registered. Please sign in.',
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
      imageSrc="/images/hero-semeru.jpg"
      imageAlt={t({
        id: 'Kerucut megah Gunung Semeru menjulang di atas lanskap dataran tinggi Jawa Timur saat senja',
        en: 'Majestic volcanic peak of Mount Semeru rising over the East Java highlands at dusk',
      })}
      headline={
        locale === 'id' ? (
          <>
            Jadilah Bagian dari
            <br />
            Penjagaan Kaldera.
          </>
        ) : (
          <>
            Become Part of
            <br />
            Safeguarding the Caldera.
          </>
        )
      }
      supportingCopy={t({
        id: 'Daftar untuk mengakses pemesanan izin resmi kawasan konservasi.',
        en: 'Register to access official conservation area permit booking.',
      })}
    >
      {pendingBooking && <BookingContextBanner selection={pendingBooking} />}

      <h1 className="type-section-sm text-[#121b17]">
        {t({ id: 'Buat Akun', en: 'Create Account' })}
      </h1>
      <p className="mt-3 text-[15px] leading-[1.6] text-[#49524f]">
        {t({
          id: 'Satu akun untuk mengelola seluruh pemesanan izin masuk kawasan TNBTS Anda.',
          en: 'One account to manage all your TNBTS entry permit reservations.',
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
          id="register-name"
          label={t({ id: 'Nama lengkap', en: 'Full name' })}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          placeholder={t({ id: 'Sesuai KTP / paspor', en: 'As on your ID / passport' })}
          autoComplete="name"
          icon={<User className="h-4 w-4" />}
        />

        <AuthField
          id="register-email"
          label={t({ id: 'Alamat email', en: 'Email address' })}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="nama@email.com"
          autoComplete="email"
          icon={<Mail className="h-4 w-4" />}
        />

        <AuthPasswordField
          id="register-password"
          label={t({ id: 'Kata sandi', en: 'Password' })}
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="new-password"
          placeholder={t({ id: `Minimal ${MIN_PASSWORD_LENGTH} karakter`, en: `At least ${MIN_PASSWORD_LENGTH} characters` })}
        />

        <AuthPasswordField
          id="register-confirm-password"
          label={t({ id: 'Konfirmasi kata sandi', en: 'Confirm password' })}
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={errors.confirmPassword}
          autoComplete="new-password"
          placeholder="••••••••"
        />

        <div>
          <label className="flex items-start gap-2.5 text-[13.5px] leading-[1.5] text-[#29322e]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#14342b]"
            />
            <span>
              {t({
                id: 'Saya menyetujui Ketentuan Layanan dan Kebijakan Privasi TNBTS.',
                en: "I agree to TNBTS's Terms of Service and Privacy Policy.",
              })}
            </span>
          </label>
          {errors.terms && (
            <p role="alert" className="mt-1.5 text-[13px] text-[#b42318]">
              {errors.terms}
            </p>
          )}
        </div>

        <AuthSubmitButton loading={status === 'loading'}>
          {t({ id: 'Daftar Sekarang', en: 'Register Now' })}
        </AuthSubmitButton>
      </form>

      <p className="mt-7 text-center text-[14.5px] text-[#49524f]">
        {t({ id: 'Sudah punya akun?', en: 'Already have an account?' })}{' '}
        <Link
          to="/login"
          className="font-semibold text-[#14342b] underline-offset-2 hover:underline"
        >
          {t({ id: 'Masuk', en: 'Sign In' })}
        </Link>
      </p>
    </AuthLayout>
  );
}
