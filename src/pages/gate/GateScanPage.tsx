import { useState, type FormEvent } from 'react';
import QRCode from 'react-qr-code';
import { ChevronDown, Gauge, KeyRound, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QrScanner } from '../../components/gate/QrScanner';
import { ScanResultCard } from '../../components/gate/ScanResultCard';
import { useAuth } from '../../lib/auth';
import { useGateDashboard, type ScanOutcome } from '../../lib/gateStore';
import { MOCK_TICKETS, SAMPLE_INVALID_CODE } from '../../data/gateData';

const SAMPLE_TICKETS = [
  { ...MOCK_TICKETS[0], note: 'Contoh tiket valid hari ini' },
  { ...MOCK_TICKETS[4], note: 'Contoh tiket kedaluwarsa (kemarin)' },
];

export function GateScanPage() {
  const { user } = useAuth();
  const { quotas, scanTicket } = useGateDashboard();
  const [manualCode, setManualCode] = useState('');
  const [lastOutcome, setLastOutcome] = useState<ScanOutcome | null>(null);
  const [samplesOpen, setSamplesOpen] = useState(false);

  const handleCode = (code: string) => {
    if (!code.trim()) return;
    const outcome = scanTicket(code);
    setLastOutcome(outcome);
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleCode(manualCode);
    setManualCode('');
  };

  const today = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-[1.9rem] text-[#121b17]">Pindai tiket</h1>
        <p className="mt-1.5 text-[15px] text-[#49524f]">
          Pos {user?.gateName} · {today}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <QrScanner onDecode={handleCode} />

          <form onSubmit={handleManualSubmit} className="rounded-2xl border border-[#e2ebe5] bg-white p-4">
            <label htmlFor="manual-code" className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#121b17]">
              <KeyRound className="h-3.5 w-3.5" />
              Input manual
            </label>
            <p className="mt-1 text-[12.5px] text-[#78827e]">
              Masukkan nomor tiket jika kamera tidak dapat digunakan.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                id="manual-code"
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="cth. BRM-261204-0101"
                className="h-11 flex-1 rounded-lg border border-[#cdd4d1] bg-white px-3.5 font-mono text-[14px] uppercase text-[#121b17] placeholder:font-sans placeholder:normal-case placeholder:text-[#a3aea7] focus:border-[#14342b] focus:outline-none focus:ring-2 focus:ring-[#14342b]/12"
              />
              <button
                type="submit"
                disabled={!manualCode.trim()}
                className="shrink-0 rounded-lg bg-[#14342b] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#1d4a3c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Validasi
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <ScanResultCard outcome={lastOutcome} />

          <div className="rounded-2xl border border-[#e2ebe5] bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#121b17]">
                <Gauge className="h-3.5 w-3.5" />
                Kuota hari ini
              </p>
              <Link to="/gate/kuota" className="text-[12.5px] font-semibold text-[#14342b] hover:underline">
                Detail
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {quotas.map((q) => (
                <div key={q.destinationId} className="flex items-center justify-between text-[13px]">
                  <span className="text-[#49524f]">{q.destinationName}</span>
                  <span className="font-mono tabular-nums text-[#121b17]">
                    {q.used} / {q.total}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11.5px] leading-[1.4] text-[#a3aea7]">
              Data simulasi untuk keperluan prototipe, bukan kuota resmi.
            </p>
          </div>
        </div>
      </div>

      {/* Mock test samples — not real backend data, purely for exercising the scan flow */}
      <div className="rounded-2xl border border-[#e2ebe5] bg-white">
        <button
          type="button"
          onClick={() => setSamplesOpen((o) => !o)}
          className="flex w-full items-center justify-between px-5 py-4"
        >
          <span className="flex items-center gap-2 text-[14px] font-semibold text-[#121b17]">
            <ScanLine className="h-4 w-4" />
            Contoh tiket untuk pengujian (data simulasi)
          </span>
          <ChevronDown className={`h-4 w-4 text-[#78827e] transition-transform ${samplesOpen ? 'rotate-180' : ''}`} />
        </button>
        {samplesOpen && (
          <div className="grid gap-4 border-t border-[#e2ebe5] px-5 py-5 sm:grid-cols-3">
            {SAMPLE_TICKETS.map((t) => (
              <div key={t.ticketNumber} className="flex flex-col items-center gap-3 rounded-xl border border-[#e2ebe5] p-4 text-center">
                <div className="rounded-lg bg-white p-2">
                  <QRCode value={t.ticketNumber} size={96} />
                </div>
                <div>
                  <p className="font-mono text-[12.5px] font-semibold text-[#121b17]">{t.ticketNumber}</p>
                  <p className="mt-1 text-[12px] text-[#78827e]">{t.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCode(t.ticketNumber)}
                  className="rounded-full bg-[#f2f7f4] px-3 py-1.5 text-[12px] font-semibold text-[#14342b] transition-colors hover:bg-[#e8f1ec]"
                >
                  Validasi kode ini
                </button>
              </div>
            ))}
            <div className="flex flex-col items-center gap-3 rounded-xl border border-[#e2ebe5] p-4 text-center">
              <div className="rounded-lg bg-white p-2">
                <QRCode value={SAMPLE_INVALID_CODE} size={96} />
              </div>
              <div>
                <p className="font-mono text-[12.5px] font-semibold text-[#121b17]">{SAMPLE_INVALID_CODE}</p>
                <p className="mt-1 text-[12px] text-[#78827e]">Contoh kode tidak valid</p>
              </div>
              <button
                type="button"
                onClick={() => handleCode(SAMPLE_INVALID_CODE)}
                className="rounded-full bg-[#f2f7f4] px-3 py-1.5 text-[12px] font-semibold text-[#14342b] transition-colors hover:bg-[#e8f1ec]"
              >
                Validasi kode ini
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
