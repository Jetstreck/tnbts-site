import { useState, type FormEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import { useDashboard } from '../../lib/dashboardStore';
import type { VisitorProfile } from '../../types/dashboard';

export function ProfilePage() {
  const { profile, updateProfile, sendWhatsappCode, confirmWhatsappCode } = useDashboard();
  const [form, setForm] = useState<VisitorProfile>(profile);
  const [saved, setSaved] = useState(false);

  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');

  const field = (key: keyof VisitorProfile, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    setSaved(true);
  };

  const startVerification = () => {
    sendWhatsappCode();
    setVerifying(true);
    setCode('');
    setCodeError('');
  };

  const confirmCode = () => {
    const ok = confirmWhatsappCode(code);
    if (!ok) {
      setCodeError('Masukkan 6 digit kode verifikasi.');
      return;
    }
    setVerifying(false);
  };

  const completeness: string[] = [];
  if (!profile.whatsappVerified) completeness.push('Nomor WhatsApp belum terverifikasi');
  if (!profile.nik) completeness.push('NIK/paspor belum diisi');
  if (!profile.address) completeness.push('Alamat belum diisi');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Akun</h1>
        <p className="mt-1.5 text-[15px] text-[#49524f]">
          Data diri, verifikasi WhatsApp, dan pengajuan refund.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <form onSubmit={handleSave} className="space-y-5 rounded-2xl bg-white p-6">
          <div>
            <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Data diri</h2>
            <p className="text-[13.5px] text-[#78827e]">Sesuai KTP atau paspor.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Nama lengkap</label>
              <input
                value={form.name}
                onChange={(e) => field('name', e.target.value)}
                className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">NIK / paspor</label>
              <input
                value={form.nik}
                onChange={(e) => field('nik', e.target.value)}
                className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              />
              <p className="mt-1 text-[12px] text-[#78827e]">Satu NIK hanya untuk satu akun.</p>
            </div>
            <div>
              <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Tanggal lahir</label>
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => field('birthDate', e.target.value)}
                className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Jenis kelamin</label>
              <select
                value={form.gender}
                onChange={(e) => field('gender', e.target.value)}
                className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Kewarganegaraan</label>
              <select
                value={form.nationality}
                onChange={(e) => field('nationality', e.target.value)}
                className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              >
                <option value="wni">WNI</option>
                <option value="wna">WNA</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Email</label>
              <input
                type="email"
                value={form.email}
                disabled
                className="h-11 w-full rounded-lg border border-[#e2ebe5] bg-[#f6f7f6] px-3.5 text-[14.5px] text-[#78827e]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Alamat</label>
            <input
              value={form.address}
              onChange={(e) => field('address', e.target.value)}
              className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            />
          </div>

          <div className="flex items-center gap-3 border-t border-[#e2ebe5] pt-5">
            <button
              type="submit"
              className="h-11 rounded-full bg-[#14342b] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4a3c]"
            >
              Simpan perubahan
            </button>
            {saved && <span className="text-[13.5px] text-status-ok">Tersimpan.</span>}
          </div>
        </form>

        <div className="rounded-2xl bg-white p-6">
          <h2 className="font-editorial text-[1.2rem] text-[#121b17]">Nomor WhatsApp</h2>
          <p className="mt-1 text-[13px] leading-[1.5] text-[#78827e]">
            Wajib terverifikasi untuk pendakian Semeru. Nomor ini juga dipakai untuk info penting
            kunjungan.
          </p>

          <div className="mt-3">
            <label className="mb-1.5 block text-[13.5px] font-semibold text-[#121b17]">Nomor</label>
            <input
              value={form.whatsapp}
              onChange={(e) => {
                field('whatsapp', e.target.value);
                updateProfile({ whatsapp: e.target.value });
              }}
              className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
            />
          </div>

          {profile.whatsappVerified ? (
            <p className="mt-3 text-[13.5px] font-medium text-status-ok">Nomor sudah terverifikasi.</p>
          ) : verifying ? (
            <div className="mt-3 space-y-2">
              <p className="text-[12.5px] text-[#78827e]">
                Masukkan 6 digit kode yang dikirim ke nomor resmi TNBTS.
              </p>
              <input
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setCodeError('');
                }}
                inputMode="numeric"
                placeholder="123456"
                className="h-11 w-full rounded-lg border border-[#cdd4d1] px-3.5 text-[14.5px] tracking-[0.3em] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              />
              {codeError && <p className="text-[12.5px] text-status-bad">{codeError}</p>}
              <button
                type="button"
                onClick={confirmCode}
                className="h-10 w-full rounded-lg bg-[#14342b] text-[13.5px] font-semibold text-white hover:bg-[#1d4a3c]"
              >
                Konfirmasi
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={startVerification}
              className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#cdd4d1] text-[13.5px] font-semibold text-[#121b17] transition-colors hover:bg-[#f6f7f6]"
            >
              <MessageCircle className="h-4 w-4" />
              Mulai verifikasi
            </button>
          )}

          <div className="mt-6 border-t border-[#e2ebe5] pt-5">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#78827e]">
              Kelengkapan
            </h3>
            {completeness.length > 0 ? (
              <ul className="mt-2 space-y-1 text-[13.5px] text-[#78827e]">
                {completeness.map((c) => (
                  <li key={c}>· {c}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13.5px] text-status-ok">Semua data lengkap.</p>
            )}
            <p className="mt-3 text-[12.5px] text-[#78827e]">
              Terdaftar sejak{' '}
              {new Date(profile.registeredAt).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
