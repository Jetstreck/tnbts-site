import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';
import { useAuth } from '../../lib/auth';

export function AdminOverviewPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard-atmosphere flex min-h-screen flex-col items-center justify-center px-5 py-10 text-center">
      <BrandMark className="h-12 w-12" />
      <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f1ec] text-[#14342b]">
        <ShieldCheck className="h-6 w-6" />
      </div>
      <h1 className="font-editorial mt-5 text-[2rem] text-[#121b17]">Admin Dashboard</h1>
      <p className="mt-2 max-w-sm text-[14.5px] leading-[1.6] text-[#49524f]">
        Masuk sebagai <span className="font-semibold text-[#121b17]">{user?.name}</span>. Halaman
        ini adalah placeholder prototipe — fitur administrasi penuh akan dikembangkan pada tahap
        berikutnya.
      </p>
      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#14342b] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
      >
        <LogOut className="h-4 w-4" />
        Keluar
      </button>
    </div>
  );
}
