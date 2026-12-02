import { useLocale } from '../hooks/useLocale';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onStartBooking: () => void;
}

export function Footer({ onNavigateSection, onStartBooking }: FooterProps) {
  const { t } = useLocale();

  return (
    <footer className="border-t border-[#e2ebe5] bg-[#fafaf8] text-[#121b17]">
      <div className="mx-auto max-w-[1260px] px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Identity */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <BrandMark className="h-10.5 w-10.5 shrink-0" />
              <div>
                <p className="text-[13px] font-medium text-[#235848]">
                  {t({
                    id: 'Kementerian Kehutanan · Ditjen KSDAE',
                    en: 'Ministry of Forestry · Directorate KSDAE',
                  })}
                </p>
                <p className="text-[15.5px] font-semibold text-[#121b17]">
                  Balai Besar Taman Nasional Bromo Tengger Semeru
                </p>
              </div>
            </div>
          </div>

          {/* Essential Navigation & Contact */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-[14px] font-semibold text-[#14342b]">
                {t({ id: 'Jelajahi', en: 'Explore' })}
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[14.5px] font-medium text-[#29322e]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('destinasi')}
                    className="transition-colors hover:text-[#14342b]"
                  >
                    {t({ id: 'Destinasi', en: 'Destinations' })}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('jelajah')}
                    className="transition-colors hover:text-[#14342b]"
                  >
                    {t({ id: 'Tentang TNBTS', en: 'About TNBTS' })}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('cara-pesan')}
                    className="transition-colors hover:text-[#14342b]"
                  >
                    {t({ id: 'Rencanakan Kunjungan', en: 'Plan Your Visit' })}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('informasi')}
                    className="transition-colors hover:text-[#14342b]"
                  >
                    {t({ id: 'Informasi Terkini', en: 'Latest Info' })}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[14px] font-semibold text-[#14342b]">
                {t({ id: 'Layanan', en: 'Services' })}
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-[14.5px] font-medium text-[#29322e]">
                <li>
                  <button
                    type="button"
                    onClick={onStartBooking}
                    className="transition-colors hover:text-[#14342b]"
                  >
                    {t({ id: 'Mulai Pemesanan', en: 'Start Booking' })}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('cara-pesan')}
                    className="transition-colors hover:text-[#14342b]"
                  >
                    {t({ id: 'Ketentuan Pengunjung', en: 'Regulations' })}
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[14px] font-semibold text-[#14342b]">
                {t({ id: 'Kontak Resmi', en: 'Official Contact' })}
              </h3>
              <div className="mt-3.5 space-y-1.5 text-[14px] leading-[1.6] text-[#29322e]">
                <p>Jl. Raden Intan No. 6, Malang 65126</p>
                <p className="font-medium text-[#14342b]">+62 (0341) 491828</p>
                <p className="text-[#14342b]">helpdesk@tnbts.menlhk.go.id</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-[#e2ebe5] pt-6 text-[13.5px] text-[#3f4944] sm:flex-row sm:items-center">
          <p>
            © 2026 Balai Besar Taman Nasional Bromo Tengger Semeru.
          </p>
          <p>
            {t({
              id: 'Sistem Informasi & Reservasi Izin Masuk Kawasan',
              en: 'Official Park Information & Entry Permit Gateway',
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}
