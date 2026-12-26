import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  MapPin,
  Maximize2,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  PROPERTY_TYPE_LABELS,
  RENOVATION_LABELS,
  STATUS_LABELS,
} from '../data/properties';
import { formatFullUzs, formatUsd } from '../utils/format';
import { SafeImage } from '../components/animations/MotionPrimitives';
import { PropertyCard } from '../components/cards/PropertyCard';

const detailPinIcon = L.divIcon({
  className: 'ijara-map-marker',
  html: `<div style="width:20px;height:20px;border-radius:999px;background:#2563EB;border:3px solid #fff;box-shadow:0 6px 16px rgba(37,99,235,0.45)"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

export function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { properties, isFavorite, toggleFavorite, recordView, pushToast, submitReport } = useApp();

  const property = useMemo(
    () => properties.find((p) => p.id === id),
    [properties, id]
  );

  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState(
    'Assalomu alaykum! Ushbu uy bo‘yicha ko‘rik vaqti haqida ma’lumot olsam bo‘ladimi?'
  );
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Juda past yoki shubhali narx');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    if (property) {
      recordView(property.id);
      setActiveImage(0);
    }
  }, [property?.id, recordView]);

  useEffect(() => {
    if (!lightboxOpen || !property) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveImage((i) => (i + 1) % property.images.length);
      if (e.key === 'ArrowLeft')
        setActiveImage((i) => (i - 1 + property.images.length) % property.images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, property]);

  const similarProperties = useMemo(() => {
    if (!property) return [];
    return properties
      .filter((p) => p.id !== property.id)
      .sort(
        (a, b) =>
          Number(b.region === property.region) - Number(a.region === property.region) ||
          Math.abs(a.priceMonthly - property.priceMonthly) -
            Math.abs(b.priceMonthly - property.priceMonthly)
      )
      .slice(0, 3);
  }, [properties, property]);

  if (!property) {
    return (
      <div className="mx-auto max-w-[900px] px-5 pt-36 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold">Uy topilmadi</h1>
        <p className="mt-3 text-sm text-[#64748B]">
          Ushbu e’lon o‘chirilgan yoki manzili o‘zgargan bo‘lishi mumkin.
        </p>
        <Link
          to="/properties"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Katalogga qaytish
        </Link>
      </div>
    );
  }

  const fav = isFavorite(property.id);
  const isSuspicious = property.demoStatus === 'suspicious_price';

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) {
      pushToast({
        title: 'Ism va telefon raqamingizni kiriting',
        variant: 'warning',
      });
      return;
    }
    pushToast({
      title: 'Xabar yuborildi (demo)',
      description: `${property.ownerName}ga so‘rovingiz qayd etildi.`,
      variant: 'success',
    });
    setContactOpen(false);
    setContactName('');
    setContactPhone('');
  };

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitReport({
      propertyId: property.id,
      propertyTitle: property.title,
      reason: reportReason,
      details: reportDetails.trim() || 'Qo‘shimcha izoh kiritilmadi.',
    });
    setReportOpen(false);
    setReportDetails('');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      {/* Top breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition-colors hover:text-[#101D32] dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#101D32] transition-colors hover:border-rose-300 dark:border-slate-700 dark:bg-[#101D32] dark:text-white"
          >
            <Heart className={`h-4 w-4 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
            {fav ? 'Saqlangan' : 'Sevimliga'}
          </button>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#64748B] transition-colors hover:border-amber-400 hover:text-amber-600 dark:border-slate-700 dark:bg-[#101D32] dark:text-slate-300"
          >
            <Flag className="h-3.5 w-3.5" />
            Shikoyat
          </button>
        </div>
      </div>

      {/* Warning banner for suspicious demo listing */}
      {isSuspicious && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="text-sm">
            <p className="font-semibold">Past narx ogohlantirishi (demo namuna)</p>
            <p className="mt-0.5 text-xs opacity-90">
              Ushbu narx tuman bo‘yicha o‘rtacha ko‘rsatkichdan sezilarli past. Uyni ko‘rmasdan
              turib zaklat yubormaslik va kadastr hujjatlarini tekshirish tavsiya etiladi.
            </p>
          </div>
        </div>
      )}

      {/* Gallery */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          data-cursor="Kattalashtirish"
          className="group relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#E2E8F0] lg:col-span-9 dark:border-slate-800"
        >
          <SafeImage
            src={property.images[activeImage]}
            alt={property.title}
            loading="eager"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0B1220]/75 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm">
            <Maximize2 className="h-3.5 w-3.5" />
            {activeImage + 1} / {property.images.length} · Katta ko‘rish
          </div>
        </button>

        <div className="grid grid-cols-3 gap-3 lg:col-span-3 lg:grid-cols-1">
          {property.images.slice(0, 3).map((img, idx) => (
            <button
              key={img + idx}
              type="button"
              onClick={() => setActiveImage(idx)}
              className={`relative aspect-[4/3] overflow-hidden rounded-2xl border-2 transition-all lg:aspect-auto lg:h-full ${
                activeImage === idx
                  ? 'border-[#2563EB] shadow-md'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <SafeImage src={img} alt={`${property.title} ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Content + Sticky Owner Card */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-9 lg:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
              <span>{PROPERTY_TYPE_LABELS[property.propertyType]}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                {property.district}, {property.region}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  property.demoStatus === 'demo_checked'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : property.demoStatus === 'suspicious_price'
                      ? 'text-amber-600 dark:text-amber-400'
                      : ''
                }`}
              >
                {property.demoStatus === 'demo_checked' && <CheckCircle2 className="h-3.5 w-3.5" />}
                {STATUS_LABELS[property.demoStatus]}
              </span>
            </div>

            <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
              {property.title}
            </h1>
            <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">{property.address}</p>
          </div>

          {/* Core Specs Grid */}
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:grid-cols-4 dark:border-slate-800 dark:bg-[#101D32]">
            <div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">Xonalar</p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums">{property.rooms} xona</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">Maydon</p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums">{property.areaSqm} m²</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">Qavat</p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums">
                {property.floor} / {property.totalFloors}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">Ta’mir</p>
              <p className="mt-1 font-display text-lg font-bold">
                {RENOVATION_LABELS[property.renovation]}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="font-display text-xl font-bold text-[#101D32] dark:text-white">
              Uy haqida tavsif
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="font-display text-xl font-bold text-[#101D32] dark:text-white">
              Qulayliklar
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#101D32] dark:border-slate-800 dark:bg-[#101D32] dark:text-slate-200"
                >
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Embedded Mini Map */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#101D32] dark:text-white">
                Joylashuv (taxminiy demo nuqta)
              </h2>
              <Link
                to="/map"
                className="text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
              >
                Katta xaritada ochish
              </Link>
            </div>
            <div className="h-[320px] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-slate-800">
              <MapContainer
                center={[property.lat, property.lng]}
                zoom={14}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[property.lat, property.lng]} icon={detailPinIcon} />
              </MapContainer>
            </div>
          </div>
        </div>

        {/* Sticky Price & Owner Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xl shadow-[#101D32]/5 dark:border-slate-800 dark:bg-[#101D32]">
              <p className="text-xs text-[#64748B] dark:text-slate-400">Oylik ijara narxi</p>
              <p className="mt-1 font-display text-4xl font-bold text-[#101D32] tabular-nums dark:text-white">
                {formatUsd(property.priceMonthly)}
                <span className="ml-1.5 text-sm font-normal text-[#64748B]">/ oy</span>
              </p>
              <p className="mt-1 text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                Taxminan {formatFullUzs(property.priceUzs)} · Depozit: {property.depositMonths} oy
              </p>

              <div className="mt-6 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {property.ownerType === 'egasi' ? 'Uy egasi (demo)' : 'Agentlik (demo)'}
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-[#101D32] dark:text-white">
                  {property.ownerName}
                </p>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                  Platformada: {property.ownerJoined} dan · {property.ownerPhone}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="btn-shine flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <Phone className="h-4 w-4" />
                  Aloqa qilish
                </button>
                <Link
                  to="/documents"
                  className="flex h-11 w-full items-center justify-center rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#101D32] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                >
                  Shartnoma namunasini ko‘rish
                </Link>
              </div>

              {/* Demo Trust Meter */}
              <div className="mt-6 rounded-2xl bg-[#F8FAFC] p-4 dark:bg-[#0B1220]">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#101D32] dark:text-slate-200">
                    <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                    Demo ishonchlilik ko‘rsatkichi
                  </span>
                  <span className="font-mono-tabular font-semibold">
                    {property.demoTrustScore}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      property.demoTrustScore >= 80
                        ? 'bg-emerald-500'
                        : property.demoTrustScore >= 60
                          ? 'bg-blue-500'
                          : 'bg-amber-500'
                    }`}
                    style={{ width: `${property.demoTrustScore}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[#64748B] dark:text-slate-400">
                  Ushbu raqam real yuridik tekshiruv emas, faqat frontend demo indikatoridir.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="mt-20 border-t border-[#E2E8F0] pt-14 dark:border-slate-800">
          <h2 className="font-display text-2xl font-bold text-[#101D32] dark:text-white">
            O‘xshash takliflar
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similarProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Yopish"
              className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImage(
                  (i) => (i - 1 + property.images.length) % property.images.length
                );
              }}
              aria-label="Oldingi"
              className="absolute left-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <motion.img
              key={activeImage}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              src={property.images[activeImage]}
              alt={property.title}
              referrerPolicy="no-referrer"
              className="max-h-[85vh] max-w-[90vw] rounded-2xl object-contain"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveImage((i) => (i + 1) % property.images.length);
              }}
              aria-label="Keyingi"
              className="absolute right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact Modal */}
      <AnimatePresence>
        {contactOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setContactOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#0B1220]/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleContactSubmit}
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#101D32]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">Uy egasiga xabar</h3>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Demo rejim: xabar serverga yuborilmaydi, natija bildirishnoma sifatida ko‘rsatiladi.
              </p>
              <div className="mt-5 space-y-4">
                <input
                  type="text"
                  placeholder="Ismingiz"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
                <input
                  type="tel"
                  placeholder="+998 90 123 45 67"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
                <textarea
                  rows={3}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
              <button
                type="submit"
                className="mt-5 h-11 w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-blue-700"
              >
                So‘rov yuborish
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {reportOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReportOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#0B1220]/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleReportSubmit}
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#101D32]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">E’lon haqida shikoyat</h3>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-4">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                >
                  <option>Juda past yoki shubhali narx</option>
                  <option>Soxta suratlar yoki manzil</option>
                  <option>Oldindan zaklat talab qilindi</option>
                  <option>E’lon endi dolzarb emas</option>
                </select>
                <textarea
                  rows={3}
                  placeholder="Batafsil izoh yozing..."
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
              <button
                type="submit"
                className="mt-5 h-11 w-full rounded-xl bg-amber-500 text-sm font-semibold text-[#0B1220] hover:bg-amber-400"
              >
                Shikoyat yuborish (demo)
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
