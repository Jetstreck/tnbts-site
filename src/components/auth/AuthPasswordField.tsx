import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useLocale } from '../../hooks/useLocale';
import { AuthField } from './AuthField';

interface AuthPasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
}

export function AuthPasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
}: AuthPasswordFieldProps) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);

  return (
    <AuthField
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      error={error}
      autoComplete={autoComplete}
      placeholder={placeholder}
      icon={<Lock className="h-4 w-4" />}
      rightSlot={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          aria-label={
            visible
              ? t({ id: 'Sembunyikan kata sandi', en: 'Hide password' })
              : t({ id: 'Tampilkan kata sandi', en: 'Show password' })
          }
          className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-[#78827e] transition-colors hover:bg-[#f6f7f6] hover:text-[#121b17]"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      }
    />
  );
}
