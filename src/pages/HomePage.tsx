import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  ASSET_IMAGES,
  DISTRICTS_BY_REGION,
  PROPERTY_TYPE_LABELS,
  REGIONS_LIST,
} from '../data/properties';
import { DISTRICTS_DATA, MONTHLY_PRICE_TRENDS } from '../data/regions';
import { SAFETY_TIPS } from '../data/documents';
import { formatUsd } from '../utils/format';
import {
  AnimatedCounter,
  MagneticButton,
  SafeImage,
} from '../components/animations/MotionPrimitives';
import { PropertyCard } from '../components/cards/PropertyCard';

gsap.registerPlugin(ScrollTrigger);

const MAP_PINS = [
  { id: 'mirobod', name: 'Mirobod', price: '$1 080', x: '58%', y: '56%', count: 28 },
  { id: 'shayxontohur', name: 'Shayxontohur', price: '$960', x: '43%', y: '42%', count: 34 },
  { id: 'mirzo-ulugbek', name: 'Mirzo Ulug‘bek', price: '$720', x: '72%', y: '36%', count: 41 },
  { id: 'yunusobod', name: 'Yunusobod', price: '$640', x: '52%', y: '24%', count: 46 },
  { id: 'yakkasaroy', name: 'Yakkasaroy', price: '$690', x: '46%', y: '64%', count: 25 },
  { id: 'chilonzor', name: 'Chilonzor', price: '$470', x: '27%', y: '69%', count: 52 },
];

export function HomePage() {
  const navigate = useNavigate();
  const { properties, theme } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const pinnedSectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // Interactive search state
  const [region, setRegion] = useState('Toshkent shahri');
  const [district, setDistrict] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [rooms, setRooms] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Map preview active pin
  const [activePinId, setActivePinId] = useState('mirobod');
  const activeDistrict = useMemo(
    () => DISTRICTS_DATA.find((d) => d.id === activePinId) || DISTRICTS_DATA[0],
    [activePinId]
  );

  // Featured listings
  const featuredProperties = useMemo(() => {
    const feat = properties.filter((p) => p.isFeatured);
    return feat.length >= 4 ? feat.slice(0, 6) : properties.slice(0, 6);
  }, [properties]);

  // Derived stats from actual properties
  const stats = useMemo(() => {
    const total = properties.length;
    const checked = properties.filter((p) => p.demoStatus === 'demo_checked').length;
    const regions = new Set(properties.map((p) => p.region)).size;
    const avg =
      total > 0
        ? Math.round(properties.reduce((sum, p) => sum + p.priceMonthly, 0) / total)
        : 0;
    return { total, checked, regions, avg };
  }, [properties]);

  // GSAP ScrollTrigger scenes
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Hero parallax & gentle lift
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 18,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-scene',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (heroTextRef.current) {
        gsap.to(heroTextRef.current, {
          y: -48,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-scene',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Draw SVG market sparkline on scroll
      const sparkPath = document.querySelector<SVGPathElement>('.stats-spark-path');
      if (sparkPath) {
        const len = sparkPath.getTotalLength();
        gsap.set(sparkPath, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(sparkPath, {
          strokeDashoffset: 0,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.stats-scene',
            start: 'top 78%',
            once: true,
          },
        });
      }

      // Stagger stat cards
      gsap.from('.stat-card-item', {
        y: 34,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.stats-scene',
          start: 'top 80%',
          once: true,
        },
      });

      // Desktop horizontal pinned scroll for Featured Properties
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const section = pinnedSectionRef.current;
        const rail = railRef.current;
        if (!section || !rail) return;

        const getScrollDistance = () =>
          Math.max(0, rail.scrollWidth - window.innerWidth + 112);

        gsap.to(rail, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(getScrollDistance(), 360)}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
      });

      // Trust checkmarks SVG draw
      gsap.utils.toArray<SVGPathElement>('.trust-check-path').forEach((path, i) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.75,
          delay: i * 0.14,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.trust-scene',
            start: 'top 72%',
            once: true,
          },
        });
      });

      // Region cards reveal
      gsap.from('.region-reveal', {
        y: 32,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.regions-scene',
          start: 'top 78%',
          once: true,
        },
      });

      // Map pins stagger
      gsap.from('.home-map-pin', {
        scale: 0,
        y: 14,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: '.map-scene',
          start: 'top 72%',
          once: true,
        },
      });

      return () => mm.revert();
    }, rootRef);

    return () => ctx.revert();
  }, [featuredProperties.length]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (region) params.set('region', region);
    if (district) params.set('district', district);
    if (propertyType) params.set('type', propertyType);
    if (rooms) params.set('rooms', rooms);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/properties?${params.toString()}`);
  };

  const districtOptions = region ? DISTRICTS_BY_REGION[region] || [] : [];

  return (
    <div ref={rootRef} className="overflow-x-clip">
      {/* ============ SCENE 1: CINEMATIC HERO ============ */}
      <section className="hero-scene relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0B1220] pt-28 pb-12 sm:pb-16">
        {/* Background parallax architecture */}
        <div
          ref={heroBgRef}
          className="absolute inset-0 -top-10 -bottom-10 will-change-transform"
        >
          <SafeImage
            src={ASSET_IMAGES.hero}
            alt="Toshkent zamonaviy turar-joy majmuasi"
            loading="eager"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/58 to-[#0B1220]/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1220]/80 via-[#0B1220]/35 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8">
          <div ref={heroTextRef} className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-medium tracking-wide text-blue-300 sm:text-sm"
            >
              Toshkent va O‘zbekiston viloyatlari · Demo ijara platformasi
            </motion.p>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,5vw,4.1rem)] font-bold leading-[1.06] tracking-tight text-white">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="block"
                >
                  O‘zingizga mos uyni toping.
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="block text-blue-300"
                >
                  Narxini biling.
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="block"
                >
                  Ishonch bilan ijaraga oling.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg"
            >
              O‘zbekiston bo‘ylab ijara uylarini qidiring, bozor narxlarini solishtiring va
              xavfsiz shartnoma namunalari bilan tanishing.
            </motion.p>
          </div>

          {/* Interactive glass search bar */}
          <motion.form
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: 34, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.58 }}
            className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-2xl shadow-black/35 backdrop-blur-2xl sm:p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Viloyat
                </label>
                <select
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    setDistrict('');
                  }}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1B30]/75 px-3 text-sm text-white outline-none transition-colors focus:border-blue-400"
                >
                  <option value="">Barcha viloyatlar</option>
                  {REGIONS_LIST.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Tuman
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1B30]/75 px-3 text-sm text-white outline-none transition-colors focus:border-blue-400"
                >
                  <option value="">Barcha tumanlar</option>
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Uy turi
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1B30]/75 px-3 text-sm text-white outline-none transition-colors focus:border-blue-400"
                >
                  <option value="">Har qanday</option>
                  {Object.entries(PROPERTY_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-1">
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Xonalar
                </label>
                <select
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1B30]/75 px-3 text-sm text-white outline-none transition-colors focus:border-blue-400"
                >
                  <option value="">Barchasi</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  Narx oralig‘i ($ / oy)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1B30]/75 px-3 text-sm text-white placeholder:text-slate-400 outline-none tabular-nums focus:border-blue-400"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#0F1B30]/75 px-3 text-sm text-white placeholder:text-slate-400 outline-none tabular-nums focus:border-blue-400"
                  />
                </div>
              </div>

              <div className="flex items-end lg:col-span-2">
                <MagneticButton
                  type="submit"
                  cursorLabel="Qidirish"
                  className="btn-shine flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-colors hover:bg-blue-500"
                >
                  <Search className="h-4 w-4" />
                  Qidirish
                </MagneticButton>
              </div>
            </div>
          </motion.form>
        </div>
      </section>

      {/* ============ SCENE 2: MARKET STATISTICS ============ */}
      <section className="stats-scene relative border-b border-[#E2E8F0] bg-white py-20 transition-colors sm:py-24 dark:border-slate-800 dark:bg-[#0D1729]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                01. Bozor manzarasi (demo ko‘rsatkichlar)
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
                O‘zbekiston ijara bozori raqamlarda
              </h2>
            </div>

            {/* Scroll-drawn decorative SVG trendline */}
            <div className="flex items-center gap-4">
              <svg width="168" height="44" viewBox="0 0 168 44" fill="none" aria-hidden="true">
                <path
                  className="stats-spark-path"
                  d="M4 36 C28 32, 42 26, 64 28 C86 30, 102 18, 124 14 C140 11, 152 10, 164 6"
                  stroke="#2563EB"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="164" cy="6" r="3.5" fill="#10B981" />
              </svg>
              <div className="text-right">
                <p className="text-xs text-[#64748B] dark:text-slate-400">Yillik dinamika</p>
                <p className="font-mono-tabular text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  +6.4% (demo)
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              {
                label: 'Jami demo e’lonlar',
                value: stats.total,
                suffix: ' ta',
                hint: 'Katalogda faol',
              },
              {
                label: 'Demo tekshirilgan',
                value: stats.checked,
                suffix: ' ta',
                hint: 'Hujjat namunasi belgilangan',
              },
              {
                label: 'Qamrab olingan hududlar',
                value: stats.regions,
                suffix: ' ta',
                hint: 'Toshkent va viloyatlar',
              },
              {
                label: 'O‘rtacha ijara narxi',
                value: stats.avg,
                prefix: '$',
                suffix: ' / oy',
                hint: 'Demo o‘rtacha qiymat',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="stat-card-item rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 transition-colors hover:border-[#2563EB]/40 dark:border-slate-800 dark:bg-[#101D32]"
              >
                <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  {item.label}
                </p>
                <p className="mt-3 font-display text-3xl font-bold text-[#101D32] sm:text-4xl dark:text-white">
                  <AnimatedCounter
                    value={item.value}
                    prefix={item.prefix}
                    suffix={item.suffix}
                  />
                </p>
                <p className="mt-2 text-xs text-[#64748B] dark:text-slate-400">{item.hint}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SCENE 3: FEATURED PROPERTIES (HORIZONTAL PINNED SCROLL) ============ */}
      <section
        ref={pinnedSectionRef}
        className="relative flex min-h-[auto] flex-col justify-center overflow-hidden bg-[#F8FAFC] py-20 lg:min-h-[92vh] lg:py-0 dark:bg-[#0B1220]"
      >
        <div className="mx-auto mb-10 flex w-full max-w-[1320px] items-end justify-between gap-6 px-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
              02. Tanlangan uylar
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
              Eng mashhur demo takliflar
            </h2>
          </div>
          <Link
            to="/properties"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-blue-700 dark:text-blue-400"
          >
            Barcha e’lonlar
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Horizontal scroll rail — pinned on desktop, touch-scroll on mobile */}
        <div
          ref={railRef}
          className="no-scrollbar flex gap-6 overflow-x-auto px-5 pb-4 lg:overflow-visible lg:px-14"
        >
          {featuredProperties.map((property) => (
            <div
              key={property.id}
              className="w-[82vw] max-w-[390px] shrink-0 lg:w-[390px]"
            >
              <PropertyCard property={property} />
            </div>
          ))}

          {/* End CTA panel inside rail */}
          <div className="flex w-[76vw] max-w-[320px] shrink-0 flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#101D32] p-8 text-white lg:w-[320px] dark:border-slate-700">
            <div>
              <p className="text-xs font-medium text-blue-300">To‘liq katalog</p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-snug">
                Filtrlar orqali o‘zingizga mos uyni toping
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Viloyat, tuman, xonalar soni, mebel holati va narx oralig‘i bo‘yicha real qidiruv.
              </p>
            </div>
            <Link
              to="/properties"
              className="mt-8 inline-flex items-center justify-between rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              <span>Katalogni ochish</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ SCENE 4: DISTRICTS & REGIONS ============ */}
      <section className="regions-scene border-t border-[#E2E8F0] bg-white py-20 sm:py-28 dark:border-slate-800 dark:bg-[#0D1729]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                03. Hududlar bo‘yicha
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
                Toshkent tumanlari va viloyatlar
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#64748B] dark:text-slate-400">
              Har bir hududning o‘rtacha demo narxi va takliflar sonini bir qarashda solishtiring.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DISTRICTS_DATA.slice(0, 6).map((item, idx) => {
              const wide = idx === 0 || idx === 3;
              return (
                <Link
                  key={item.id}
                  to={`/properties?region=${encodeURIComponent(item.region)}&district=${encodeURIComponent(item.name)}`}
                  data-cursor="Hudud"
                  className={`region-reveal group relative overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-slate-800 ${
                    wide ? 'aspect-[16/10] sm:col-span-2 lg:aspect-[2/1]' : 'aspect-[4/3] lg:aspect-auto lg:h-full'
                  }`}
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220]/88 via-[#0B1220]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                      <span>{item.region}</span>
                      <span className="tabular-nums">{item.listingsCount} demo e’lon</span>
                    </div>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <h3 className="font-display text-xl font-bold">{item.name}</h3>
                      <p className="font-mono-tabular text-sm font-semibold text-emerald-300">
                        {formatUsd(item.avgPriceUsd)}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============ SCENE 5: INTERACTIVE MAP PREVIEW ============ */}
      <section className="map-scene relative overflow-hidden bg-[#101D32] py-20 text-white sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[420px] rounded-full bg-[#2563EB]/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-blue-300">04. Interaktiv xarita</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Uylarni tuman va narx bo‘yicha xaritada ko‘ring
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                To‘liq xarita sahifasida Leaflet va OpenStreetMap orqali markerlarni bosish,
                zoom/pan qilish va ro‘yxat bilan birgalikda solishtirish mumkin.
              </p>

              {/* Selected district dynamic readout */}
              <div className="mt-8 rounded-2xl border border-white/12 bg-white/6 p-5 backdrop-blur-md">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">{activeDistrict.region}</p>
                    <h3 className="mt-1 font-display text-2xl font-bold">
                      {activeDistrict.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-tabular text-xl font-semibold text-emerald-400">
                      {formatUsd(activeDistrict.avgPriceUsd)}
                    </p>
                    <p className="text-[11px] text-slate-400">o‘rtacha / oy</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">
                  {activeDistrict.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-300 tabular-nums">
                  <span>{activeDistrict.listingsCount} ta demo taklif</span>
                  <span className="text-emerald-400">+{activeDistrict.changePercent}% yillik</span>
                </div>
              </div>

              <div className="mt-7">
                <Link
                  to="/map"
                  className="btn-shine inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  <MapPin className="h-4 w-4" />
                  To‘liq xaritani ochish
                </Link>
              </div>
            </div>

            {/* Interactive stylized spatial grid preview */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#0B1426] p-4 shadow-2xl">
                {/* Architectural map gridlines SVG */}
                <svg
                  className="absolute inset-0 h-full w-full opacity-25"
                  viewBox="0 0 800 550"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
                      <path d="M 48 0 L 0 0 0 48" stroke="#64748B" strokeWidth="0.6" />
                    </pattern>
                  </defs>
                  <rect width="800" height="550" fill="url(#grid)" />
                  <path
                    d="M60 440 Q220 340 380 280 T740 120"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    strokeOpacity="0.6"
                  />
                  <path
                    d="M140 80 Q360 220 520 320 T720 470"
                    stroke="#10B981"
                    strokeWidth="1.8"
                    strokeOpacity="0.45"
                  />
                  <circle cx="400" cy="275" r="145" stroke="#3B82F6" strokeOpacity="0.35" strokeDasharray="6 6" />
                  <circle cx="400" cy="275" r="240" stroke="#94A3B8" strokeOpacity="0.2" />
                </svg>

                {MAP_PINS.map((pin) => {
                  const selected = pin.id === activePinId;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActivePinId(pin.id)}
                      onMouseEnter={() => setActivePinId(pin.id)}
                      style={{ left: pin.x, top: pin.y }}
                      className={`home-map-pin absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-3.5 py-1.5 text-xs font-semibold tabular-nums shadow-lg transition-all duration-200 ${
                        selected
                          ? 'z-20 scale-110 bg-[#2563EB] text-white ring-4 ring-blue-500/30'
                          : 'z-10 border border-white/15 bg-[#162642]/95 text-slate-100 hover:scale-105 hover:border-blue-400'
                      }`}
                    >
                      {pin.price}
                    </button>
                  );
                })}

                <div className="absolute bottom-4 left-4 text-[11px] text-slate-400">
                  Toshkent shahri · Nuqtani tanlang
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SCENE 6: PRICE ANALYTICS PREVIEW ============ */}
      <section className="border-b border-[#E2E8F0] bg-[#F8FAFC] py-20 sm:py-28 dark:border-slate-800 dark:bg-[#0B1220]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                05. Narxlar tahlili
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
                Oylar bo‘yicha o‘rtacha ijara narxlari
              </h2>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-blue-700 dark:text-blue-400"
            >
              <TrendingUp className="h-4 w-4" />
              Batafsil tahlil paneli
            </Link>
          </div>

          <div className="mt-10 rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-8 dark:border-slate-800 dark:bg-[#101D32]">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B] dark:text-slate-400">
              <span>Demo ma’lumotlar · O‘rtacha oylik narx (AQSh dollarida)</span>
              <div className="flex items-center gap-5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" /> Toshkent
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> Samarqand
                </span>
              </div>
            </div>

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_PRICE_TRENDS} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="homeTashGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="homeSamGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme === 'dark' ? '#1E293B' : '#E2E8F0'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    stroke={theme === 'dark' ? '#94A3B8' : '#64748B'}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke={theme === 'dark' ? '#94A3B8' : '#64748B'}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#101D32' : '#FFFFFF',
                      borderColor: theme === 'dark' ? '#334155' : '#E2E8F0',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`$${val}`, '']}
                  />
                  <Area
                    type="monotone"
                    dataKey="toshkent"
                    name="Toshkent"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#homeTashGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="samarqand"
                    name="Samarqand"
                    stroke="#10B981"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#homeSamGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SCENE 7: TRUST & SAFETY ============ */}
      <section className="trust-scene relative overflow-hidden bg-[#0B1220] py-24 text-white sm:py-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-[380px] w-[520px] rounded-full bg-emerald-500/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-emerald-400">06. Ishonchli ijara</p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                Har bir kelishuvdan oldin tekshiring.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Bu demo versiyada haqiqiy kadastr tekshiruvi mavjud emas. Ammo platforma shubhali
                past narxlarni ajratib ko‘rsatish, xavfsizlik qoidalari va shartnoma namunalarini
                taqdim etish orqali qanday ishlashini namoyish etadi.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/trust"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-emerald-400"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Ishonchlilik markazi
                </Link>
                <Link
                  to="/documents"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <FileText className="h-4 w-4" />
                  Shartnoma namunalari
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
              {SAFETY_TIPS.map((tip) => (
                <div
                  key={tip.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-emerald-400/35"
                >
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <circle cx="14" cy="14" r="13" stroke="rgba(16,185,129,0.35)" strokeWidth="1.5" />
                    <path
                      className="trust-check-path"
                      d="M8.5 14.5L12.2 18.2L19.5 10.5"
                      stroke="#10B981"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <h3 className="mt-4 font-display text-lg font-semibold">{tip.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{tip.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-white/10 pt-8 text-xs text-slate-400">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Barcha tekshiruv belgilari demo sifatida ajratilgan
            </span>
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Juda past narxli e’lonlar avtomatik ogohlantiriladi
            </span>
          </div>
        </div>
      </section>

      {/* ============ SCENE 8: FINAL CTA ============ */}
      <section className="bg-[#F8FAFC] py-20 sm:py-24 dark:bg-[#0B1220]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="animated-gradient-bg relative overflow-hidden rounded-3xl px-7 py-16 text-center text-white shadow-2xl shadow-[#101D32]/20 sm:px-14 sm:py-20">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Keyingi uyingizni qidiring yoki e’loningizni joylashtiring
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-white/85 sm:text-base">
              Yangi e’lon qo‘shish 7 qadamli qulay forma orqali ishlaydi va darhol katalogda hamda
              interaktiv xaritada paydo bo‘ladi.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton
                type="button"
                onClick={() => navigate('/create-listing')}
                cursorLabel="Boshlash"
                className="btn-shine rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#101D32] shadow-lg transition-transform hover:scale-[1.02]"
              >
                E’lon joylashtirish
              </MagneticButton>
              <Link
                to="/properties"
                className="rounded-xl border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/12"
              >
                Uylarni ko‘rish
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
