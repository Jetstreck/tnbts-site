import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { useLocale } from '../hooks/useLocale';
import { EASE_EDITORIAL } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

interface HeroSlide {
  id: string;
  desktopSrc: string;
  mobileSrc: string;
  objectPosition: string;
  alt: { id: string; en: string };
  extraScrim?: boolean;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'bromo-sunrise',
    desktopSrc: '/images/hero-bromo-caldera.jpg',
    mobileSrc: '/images/hero-bromo-caldera.jpg',
    objectPosition: 'center center',
    alt: {
      id: 'Panorama matahari terbit di Kaldera Tengger dengan Gunung Batok, Kawah Bromo, dan Semeru di kejauhan',
      en: 'Sunrise panorama across the Tengger Caldera showing Mount Batok, Bromo crater, and distant Semeru',
    },
  },
  {
    id: 'bromo-crater',
    desktopSrc: '/images/hero-bromo-crater.jpg',
    mobileSrc: '/images/hero-bromo-crater.jpg',
    objectPosition: 'center 42%',
    alt: {
      id: 'Bibir kawah aktif Gunung Bromo dengan kepulan asap belerang dan punggungan vulkanik',
      en: 'Active crater rim of Mount Bromo with volcanic steam plume and sculpted ridges',
    },
    extraScrim: true,
  },
  {
    id: 'sea-of-sand',
    desktopSrc: '/images/dest-bromo.jpg',
    mobileSrc: '/images/dest-bromo.jpg',
    objectPosition: 'center center',
    alt: {
      id: 'Hamparan Lautan Pasir Bromo, Pura Luhur Poten, dan lereng Gunung Batok di pagi hari',
      en: 'Bromo Sea of Sand volcanic plain, Pura Luhur Poten, and Mount Batok slopes at dawn',
    },
  },
  {
    id: 'ranu-regulo',
    desktopSrc: '/images/hero-ranu-regulo.jpg',
    mobileSrc: '/images/dest-ranu-regulo.jpg',
    objectPosition: 'center 55%',
    alt: {
      id: 'Permukaan tenang Danau Ranu Regulo memantulkan hutan pegunungan di kaki Semeru',
      en: 'Calm waters of Lake Ranu Regulo reflecting montane forest at the foot of Semeru',
    },
    extraScrim: true,
  },
  {
    id: 'mount-semeru',
    desktopSrc: '/images/hero-semeru.jpg',
    mobileSrc: '/images/dest-semeru.jpg',
    objectPosition: 'center 45%',
    alt: {
      id: 'Kerucut megah Gunung Semeru menjulang di atas lanskap dataran tinggi Jawa Timur saat senja',
      en: 'Majestic volcanic peak of Mount Semeru rising over the East Java highlands at dusk',
    },
  },
];

const SLIDE_DURATION_MS = 7000;

interface HeroSectionProps {
  onPlanVisit: () => void;
  onExploreDestinations: () => void;
}

export function HeroSection({
  onPlanVisit,
  onExploreDestinations,
}: HeroSectionProps) {
  const { locale, t } = useLocale();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const [loadedIndices, setLoadedIndices] = useState<number[]>([0]);

  const advanceSlide = useCallback(() => {
    setActiveIndex((current) => {
      const next = (current + 1) % HERO_SLIDES.length;
      setExitingIndex(current);
      setLoadedIndices((prev) =>
        prev.includes(next) ? prev : [...prev, next]
      );
      return next;
    });
  }, []);

  // Clear exiting state after the 1.4s crossfade completes so scale resets invisibly
  useEffect(() => {
    if (exitingIndex === null) return;
    const timer = window.setTimeout(() => setExitingIndex(null), 1450);
    return () => window.clearTimeout(timer);
  }, [exitingIndex]);

  // Preload next slide seamlessly before crossfade
  useEffect(() => {
    if (prefersReducedMotion) return;

    const nextIndex = (activeIndex + 1) % HERO_SLIDES.length;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const nextSlide = HERO_SLIDES[nextIndex];
    const preloadSrc = isMobile ? nextSlide.mobileSrc : nextSlide.desktopSrc;

    const img = new Image();
    img.src = preloadSrc;

    const timer = window.setTimeout(() => {
      setLoadedIndices((prev) =>
        prev.includes(nextIndex) ? prev : [...prev, nextIndex]
      );
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [activeIndex, prefersReducedMotion]);

  // Continuous automatic 7-second slideshow progression
  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = window.setInterval(advanceSlide, SLIDE_DURATION_MS);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion, advanceSlide]);

  // Subtle GSAP vertical parallax on outer media wrapper
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !bgParallaxRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to(bgParallaxRef.current, {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label={t({
        id: 'Taman Nasional Bromo Tengger Semeru',
        en: 'Bromo Tengger Semeru National Park',
      })}
      className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden bg-[#0c0d0c] pt-32 pb-24 text-white sm:pb-28 lg:min-h-[94svh] lg:pb-32"
    >
      {/* Layered Cinematic Background Slideshow */}
      <div
        ref={bgParallaxRef}
        className="pointer-events-none absolute -top-12 right-0 bottom-0 left-0 will-change-transform"
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          const isExiting = index === exitingIndex;
          const shouldMount = loadedIndices.includes(index);

          if (!shouldMount) return null;

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className="absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
              style={{
                opacity: isActive ? 1 : 0,
                zIndex: isActive ? 2 : isExiting ? 1 : 0,
              }}
            >
              <picture className="block h-full w-full">
                <source
                  media="(max-width: 767px)"
                  srcSet={slide.mobileSrc}
                />
                <img
                  src={slide.desktopSrc}
                  alt={t(slide.alt)}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
                  style={{
                    objectPosition: slide.objectPosition,
                    transform:
                      isExiting && !prefersReducedMotion
                        ? 'scale(1.04)'
                        : 'scale(1)',
                    animation:
                      isActive && !prefersReducedMotion
                        ? 'heroZoom 7600ms linear forwards'
                        : 'none',
                  }}
                  className="h-full w-full object-cover will-change-transform"
                />
              </picture>
            </div>
          );
        })}

        {/* Consistent Neutral Black / Charcoal Cinematic Overlay */}
        <div
          className={`absolute inset-0 z-10 transition-opacity duration-700 ${
            activeSlide.extraScrim
              ? 'bg-gradient-to-r from-black/78 via-black/38 to-black/14'
              : 'bg-gradient-to-r from-black/72 via-black/28 to-transparent'
          }`}
        />
        <div
          className={`absolute inset-0 z-10 transition-opacity duration-700 ${
            activeSlide.extraScrim
              ? 'bg-gradient-to-t from-black/84 via-black/24 to-black/32'
              : 'bg-gradient-to-t from-black/78 via-black/14 to-black/28'
          }`}
        />
      </div>

      {/* Stationary Foreground Editorial Composition */}
      <div className="relative z-20 mx-auto w-full max-w-[1260px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-4xl">
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.14, ease: EASE_EDITORIAL }}
            className="type-hero text-white"
          >
            {locale === 'id' ? (
              <>
                Menjaga Sakralitas
                <br />
                Kaldera Purba Nusantara.
              </>
            ) : (
              <>
                Safeguarding Java’s
                <br />
                Ancient Volcanic Caldera.
              </>
            )}
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28, ease: EASE_EDITORIAL }}
            className="mt-6 max-w-[560px] text-[17px] font-normal leading-[1.65] text-white/95 sm:text-[18.5px]"
          >
            {t({
              id: 'Izin masuk resmi kawasan Gunung Bromo, Danau Ranu Regulo, dan Jalur Pendakian Semeru dalam satu layanan terpadu.',
              en: 'Official conservation entry permits for Mount Bromo, Lake Ranu Regulo, and the Semeru Alpine Trail in one unified gateway.',
            })}
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.4, ease: EASE_EDITORIAL }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={onPlanVisit}
              className="group inline-flex h-12.5 items-center gap-2.5 rounded-full bg-white px-6.5 text-[15px] font-semibold text-[#14342b] transition-colors duration-200 hover:bg-[#e8f1ec]"
            >
              <span>
                {t({
                  id: 'Rencanakan Kunjungan',
                  en: 'Plan Your Visit',
                })}
              </span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={onExploreDestinations}
              className="inline-flex h-12.5 items-center rounded-full border border-white/40 px-5.5 text-[15px] font-semibold text-white transition-colors hover:border-white/70 hover:bg-white/10"
            >
              {t({ id: 'Jelajahi Kawasan', en: 'Explore Zones' })}
            </button>
          </motion.div>

          {/* Minimal Segmented Progress Indicator (Automatic Only) */}
          <div
            aria-hidden="true"
            className="mt-10 grid w-[176px] grid-cols-5 gap-2 sm:mt-12 sm:w-[220px]"
          >
            {HERO_SLIDES.map((slide, index) => {
              const isActive = index === activeIndex;
              return (
                <span
                  key={slide.id}
                  className="block h-[2px] overflow-hidden rounded-full bg-white/28"
                >
                  {isActive && (
                    <span
                      key={activeIndex}
                      className="block h-full w-full origin-left rounded-full bg-white"
                      style={{
                        animation: prefersReducedMotion
                          ? 'none'
                          : `heroProgress ${SLIDE_DURATION_MS}ms linear forwards`,
                      }}
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
