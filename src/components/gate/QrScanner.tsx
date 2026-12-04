import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, Loader2, TriangleAlert } from 'lucide-react';

type ScannerState = 'idle' | 'starting' | 'scanning' | 'error';

const ELEMENT_ID = 'gate-qr-reader';
/** Ignore repeat decodes of the same code while it stays in frame. */
const RESCAN_COOLDOWN_MS = 2500;

export function QrScanner({ onDecode }: { onDecode: (text: string) => void }) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [state, setState] = useState<ScannerState>('idle');
  const [error, setError] = useState<string | null>(null);
  const lastCodeRef = useRef<{ text: string; at: number } | null>(null);

  useEffect(() => {
    return () => {
      const instance = scannerRef.current;
      if (instance) {
        instance
          .stop()
          .catch(() => {})
          .finally(() => instance.clear());
      }
    };
  }, []);

  const handleDecoded = (text: string) => {
    const now = Date.now();
    const last = lastCodeRef.current;
    if (last && last.text === text && now - last.at < RESCAN_COOLDOWN_MS) return;
    lastCodeRef.current = { text, at: now };
    onDecode(text);
  };

  const start = async () => {
    setError(null);
    setState('starting');
    try {
      const cameras = await Html5Qrcode.getCameras();
      if (!cameras.length) {
        setState('error');
        setError('Kamera tidak ditemukan di perangkat ini. Gunakan input manual di bawah.');
        return;
      }
      const instance = new Html5Qrcode(ELEMENT_ID);
      scannerRef.current = instance;
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 230 },
        (decodedText) => handleDecoded(decodedText),
        () => {
          /* per-frame decode miss — not an error, ignore */
        }
      );
      setState('scanning');
    } catch (err) {
      console.error('QR camera start failed', err);
      scannerRef.current = null;
      setState('error');
      setError('Izin kamera ditolak atau tidak tersedia. Gunakan input manual di bawah.');
    }
  };

  const stop = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    try {
      await instance?.stop();
      instance?.clear();
    } catch {
      /* ignore */
    }
    setState('idle');
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e2ebe5] bg-white">
      <div className="relative aspect-square w-full bg-[#0d2d25] sm:aspect-[4/3]">
        <div
          id={ELEMENT_ID}
          className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        />
        {state !== 'scanning' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-white/90">
            {state === 'starting' && <Loader2 className="h-6 w-6 animate-spin" />}
            {state === 'error' && <TriangleAlert className="h-6 w-6 text-[#f3b86b]" />}
            {state === 'idle' && <Camera className="h-7 w-7" />}
            <p className="text-[13.5px] leading-[1.5]">
              {state === 'starting'
                ? 'Meminta izin kamera…'
                : state === 'error'
                  ? error
                  : 'Kamera belum aktif. Aktifkan untuk memindai QR tiket.'}
            </p>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#e2ebe5] px-4 py-3">
        <p className="text-[12.5px] text-[#78827e]">
          {state === 'scanning' ? 'Arahkan kamera ke kode QR tiket.' : 'Kamera dimatikan saat tidak digunakan.'}
        </p>
        {state === 'scanning' ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-status-bad-bg px-3.5 py-1.5 text-[13px] font-semibold text-status-bad transition-colors hover:bg-status-bad hover:text-white"
          >
            <CameraOff className="h-3.5 w-3.5" />
            Hentikan
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={state === 'starting'}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#14342b] px-3.5 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1d4a3c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Camera className="h-3.5 w-3.5" />
            Mulai pindai
          </button>
        )}
      </div>
    </div>
  );
}
