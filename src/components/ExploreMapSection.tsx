import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { DESTINATIONS } from '../data/tnbtsData';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL, VIEWPORT_ONCE } from '../lib/motion';
import type { DestinationId } from '../types/tnbts';

interface ExploreMapSectionProps {
  onOpenDestination: (id: DestinationId) => void;
}

const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const REGION_CENTER: [number, number] = [112.934, -7.989];

export function ExploreMapSection({ onOpenDestination }: ExploreMapSectionProps) {
  const { t } = useLocale();
  const prefersReducedMotion = useReducedMotion();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerElsRef = useRef<Record<string, HTMLDivElement>>({});

  const [selectedId, setSelectedId] = useState<DestinationId>('bromo');
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  const selectedDest =
    DESTINATIONS.find((d) => d.id === selectedId) ?? DESTINATIONS[0];

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: MAP_STYLE_URL,
        center: REGION_CENTER,
        zoom: 10.4,
        pitch: 32,
        attributionControl: { compact: true },
        cooperativeGestures: true,
      });
    } catch {
      setMapFailed(true);
      return;
    }

    mapRef.current = map;

    map.on('load', () => setMapReady(true));
    map.on('error', () => setMapFailed(true));
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Place markers once the map has loaded
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    DESTINATIONS.forEach((dest) => {
      const el = document.createElement('div');
      el.className = 'relative flex h-7 w-7 cursor-pointer items-center justify-center';
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', dest.name.en);
      el.innerHTML = `
        <span class="absolute inset-0 rounded-full" style="background:#183f34;${
          prefersReducedMotion ? '' : 'animation: markerPulse 2600ms ease-out infinite;'
        }"></span>
        <span class="relative h-3 w-3 rounded-full border-2 border-white shadow-[0_2px_6px_rgba(0,0,0,0.35)]" style="background:#183f34;"></span>
      `;
      el.addEventListener('click', () => setSelectedId(dest.id));

      markerElsRef.current[dest.id] = el;

      new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([dest.coordinates.lng, dest.coordinates.lat])
        .addTo(map);
    });
  }, [mapReady, prefersReducedMotion]);

  // Reflect selection: fly to marker + visually emphasize the active pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    Object.entries(markerElsRef.current).forEach(([id, el]) => {
      const dot = el.querySelector('span:last-child') as HTMLElement | null;
      if (!dot) return;
      dot.style.background = id === selectedId ? '#285849' : '#183f34';
      el.style.transform = id === selectedId ? 'scale(1.25)' : 'scale(1)';
    });

    map.flyTo({
      center: [selectedDest.coordinates.lng, selectedDest.coordinates.lat],
      zoom: Math.max(map.getZoom(), 10.6),
      duration: prefersReducedMotion ? 0 : 900,
      essential: true,
    });
  }, [selectedId, mapReady, selectedDest, prefersReducedMotion]);

  return (
    <section
      id="peta-kawasan"
      className="mx-auto max-w-[1260px] px-5 py-24 sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left editorial anchor */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
          className="lg:col-span-4"
        >
          <p className="type-eyebrow text-[#285849]">
            {t({ id: 'Jelajahi Kawasan', en: 'Explore the Region' })}
          </p>
          <h2 className="type-section-sm mt-3 text-[#202820]">
            {t({
              id: 'Satu lanskap, tiga titik jelajah.',
              en: 'One landscape, three points of entry.',
            })}
          </h2>
          <p className="mt-4 max-w-sm text-[16px] leading-[1.65] text-[#3a4436]">
            {t({
              id: 'Pilih titik pada peta untuk melihat gambaran singkat setiap kawasan sebelum merencanakan kunjungan.',
              en: 'Select a point on the map to preview each zone before planning your visit.',
            })}
          </p>

          {/* Destination chips */}
          <div className="mt-7 flex flex-col gap-2">
            {DESTINATIONS.map((dest) => {
              const active = dest.id === selectedId;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setSelectedId(dest.id)}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#183f34] bg-[#e7eae1]'
                      : 'border-[#e6e2d3] hover:border-[#d8cdb7] hover:bg-[#f1efe6]'
                  }`}
                >
                  <MapPin
                    className={`h-4 w-4 shrink-0 ${active ? 'text-[#183f34]' : 'text-[#7c8575]'}`}
                  />
                  <span
                    className={`text-[15px] font-semibold ${active ? 'text-[#183f34]' : 'text-[#202820]'}`}
                  >
                    {t(dest.name)}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-6 text-[12.5px] leading-[1.6] text-[#7c8575]">
            {t({
              id: 'Peta eksplorasi dengan koordinat perkiraan untuk tujuan referensi — bukan peta batas resmi kawasan konservasi.',
              en: 'An exploration map using approximate coordinates for reference only — not an official conservation boundary survey.',
            })}
          </p>
        </motion.div>

        {/* Map canvas */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.85, ease: EASE_EDITORIAL }}
          className="relative lg:col-span-8"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-[#e6e2d3] bg-[#e7eae1] sm:aspect-[16/11]">
            {!mapFailed ? (
              <div ref={mapContainerRef} className="tnbts-map absolute inset-0 h-full w-full" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
                <MapPin className="h-6 w-6 text-[#7c8575]" />
                <p className="text-[14.5px] text-[#56604f]">
                  {t({
                    id: 'Peta interaktif tidak dapat dimuat saat ini. Silakan coba lagi nanti.',
                    en: 'The interactive map could not be loaded right now. Please try again later.',
                  })}
                </p>
              </div>
            )}

            {/* Compact info panel for the selected destination */}
            {!mapFailed && (
              <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-4 sm:left-4 sm:right-auto sm:max-w-[320px]">
                <div className="pointer-events-auto rounded-xl border border-[#e6e2d3] bg-white/96 p-4 shadow-[0_24px_56px_-20px_rgba(21,63,52,0.35)] backdrop-blur-sm">
                  <h3 className="text-[18px] font-semibold text-[#202820]">
                    {t(selectedDest.name)}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-[#3a4436]">
                    {t(selectedDest.tagline)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDestination(selectedDest.id)}
                    className="group mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#183f34] transition-colors hover:text-[#285849]"
                  >
                    <span>{t({ id: 'Lihat Kawasan', en: 'Explore Zone' })}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
