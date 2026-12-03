import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface AuthSubmitButtonProps {
  loading: boolean;
  children: ReactNode;
}

export function AuthSubmitButton({ loading, children }: AuthSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-12.5 w-full items-center justify-center gap-2.5 rounded-full bg-[#14342b] text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#1d4a3c] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      <span>{children}</span>
    </button>
  );
}
