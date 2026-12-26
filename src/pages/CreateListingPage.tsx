import { useEffect, useState, type DragEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  AMENITIES_OPTIONS,
  ASSET_IMAGES,
  DISTRICTS_BY_REGION,
  PROPERTY_TYPE_LABELS,
  REGIONS_LIST,
  RENOVATION_LABELS,
} from '../data/properties';
import type { OwnerType, PropertyType, RenovationType } from '../types';
import { formatUsd } from '../utils/format';

const STEPS = [
  'Asosiy',
  'Manzil',
  'Narx',
  'Rasmlar',
  'Qulayliklar',
  'Ko‘rib chiqish',
  'Tayyor',
];

const REGION_COORDS: Record<string, [number, number]> = {
  'Toshkent shahri': [41.3111, 69.2797],
  Samarqand: [39.6542, 66.9597],
  Buxoro: [39.7747, 64.4286],
  'Farg‘ona': [40.3864, 71.7864],
  Namangan: [41.0011, 71.6683],
  Andijon: [40.7821, 72.3442],
};

export function CreateListingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { properties, addProperty, updateProperty, user, pushToast } = useApp();

  const existing = editId ? properties.find((p) => p.id === editId) : undefined;

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState(existing?.title || '');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    existing?.propertyType || 'kvartira'
  );
  const [rooms, setRooms] = useState(existing?.rooms || 2);
  const [areaSqm, setAreaSqm] = useState(existing?.areaSqm || 68);
  const [floor, setFloor] = useState(existing?.floor || 4);
  const [totalFloors, setTotalFloors] = useState(existing?.totalFloors || 9);

  const [region, setRegion] = useState(existing?.region || 'Toshkent shahri');
  const [district, setDistrict] = useState(
    existing?.district || 'Mirzo Ulug‘bek'
  );
  const [address, setAddress] = useState(existing?.address || '');

  const [priceMonthly, setPriceMonthly] = useState(existing?.priceMonthly || 650);
  const [depositMonths, setDepositMonths] = useState(existing?.depositMonths || 1);
  const [furnished, setFurnished] = useState(existing?.furnished ?? true);
  const [renovation, setRenovation] = useState<RenovationType>(
    existing?.renovation || 'yevro'
  );
  const [ownerType, setOwnerType] = useState<OwnerType>(
    existing?.ownerType || 'egasi'
  );
  const [ownerName, setOwnerName] = useState(
    existing?.ownerName || user?.name || 'Uy egasi (demo)'
  );
  const [ownerPhone, setOwnerPhone] = useState(
    existing?.ownerPhone || user?.phone || '+998 90 123 45 67'
  );

  const [images, setImages] = useState<string[]>(
    existing?.images || [ASSET_IMAGES.living, ASSET_IMAGES.studio]
  );
  const [amenities, setAmenities] = useState<string[]>(
    existing?.amenities || ['Tezkor Wi-Fi', 'Konditsioner', 'Balkon', 'Lift']
  );
  const [description, setDescription] = useState(
    existing?.description ||
      'Yorug‘ va shinam xonadon, qulay transport infratuzilmasi va barcha zarur jihozlar bilan ta’minlangan.'
  );
  const [dragOver, setDragOver] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const allowed = DISTRICTS_BY_REGION[region] || [];
    if (allowed.length > 0 && !allowed.includes(district)) {
      setDistrict(allowed[0]);
    }
  }, [region, district]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files)
      .slice(0, 4)
      .forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setImages((prev) => [...prev.slice(0, 5), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const validateAndNext = () => {
    setErrorMsg('');
    if (step === 0 && title.trim().length < 6) {
      setErrorMsg('E’lon sarlavhasi kamida 6 belgidan iborat bo‘lsin.');
      return;
    }
    if (step === 1 && address.trim().length < 4) {
      setErrorMsg('Ko‘cha yoki mo‘ljal manzilini kiriting.');
      return;
    }
    if (step === 2 && (priceMonthly <= 0 || Number.isNaN(priceMonthly))) {
      setErrorMsg('To‘g‘ri oylik narx kiriting.');
      return;
    }
    if (step === 3 && images.length === 0) {
      setErrorMsg('Kamida bitta rasm qo‘shing.');
      return;
    }
    setStep((s) => Math.min(s + 1, 5));
  };

  const handlePublish = () => {
    const baseCoord = REGION_COORDS[region] || [41.3111, 69.2797];
    const jitterLat = (Math.random() - 0.5) * 0.04;
    const jitterLng = (Math.random() - 0.5) * 0.04;

    const payload = {
      title: title.trim(),
      region,
      district,
      address: address.trim(),
      priceMonthly: Number(priceMonthly),
      priceUzs: Number(priceMonthly) * 12800,
      depositMonths: Number(depositMonths),
      rooms: Number(rooms),
      areaSqm: Number(areaSqm),
      floor: Number(floor),
      totalFloors: Number(totalFloors),
      propertyType,
      furnished,
      renovation,
      ownerType,
      ownerName: ownerName.trim() || 'Uy egasi (demo)',
      ownerPhone: ownerPhone.trim() || '+998 90 123 45 67',
      ownerJoined: '2026-yil dekabr',
      demoStatus: 'needs_review' as const,
      demoTrustScore: 78,
      isFeatured: false,
      isUserCreated: true,
      lat: existing?.lat ?? baseCoord[0] + jitterLat,
      lng: existing?.lng ?? baseCoord[1] + jitterLng,
      images,
      description: description.trim(),
      amenities,
    };

    if (existing) {
      updateProperty(existing.id, payload);
      setCreatedId(existing.id);
    } else {
      const created = addProperty(payload);
      setCreatedId(created.id);
    }
    setStep(6);
  };

  return (
    <div className="mx-auto max-w-[920px] px-5 pt-28 pb-20 sm:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
          {existing ? 'E’lonni tahrirlash' : 'Yangi e’lon joylashtirish'}
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight">
          {existing ? 'Ma’lumotlarni yangilang' : '7 qadamda uyingizni katalogga qo‘shing'}
        </h1>
      </div>

      {/* Step Indicator */}
      <div className="mb-8 overflow-x-auto pb-2">
        <div className="flex min-w-[540px] items-center justify-between gap-2">
          {STEPS.map((label, idx) => {
            const done = idx < step;
            const current = idx === step;
            return (
              <div key={label} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  disabled={idx > step || step === 6}
                  onClick={() => idx < step && setStep(idx)}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : current
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-[#E2E8F0] bg-white text-slate-400 dark:border-slate-700 dark:bg-[#101D32]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : idx + 1}
                </button>
                <span
                  className={`whitespace-nowrap text-[11px] font-medium ${
                    current
                      ? 'text-[#101D32] dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {label}
                </span>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`h-[2px] flex-1 rounded-full ${
                      done ? 'bg-emerald-500' : 'bg-[#E2E8F0] dark:bg-slate-800'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#101D32]">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold">1. Asosiy ma’lumotlar</h2>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    E’lon sarlavhasi
                  </label>
                  <input
                    type="text"
                    placeholder="Masalan: Yunusobod markazida yorug‘ 2 xonali kvartira"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Uy turi
                    </label>
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    >
                      {Object.entries(PROPERTY_TYPE_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Xonalar soni
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={rooms}
                      onChange={(e) => setRooms(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Maydon (m²)
                    </label>
                    <input
                      type="number"
                      min={15}
                      value={areaSqm}
                      onChange={(e) => setAreaSqm(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Qavat
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={floor}
                      onChange={(e) => setFloor(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Jami qavat
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={totalFloors}
                      onChange={(e) => setTotalFloors(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold">2. Manzil va joylashuv</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Viloyat
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    >
                      {REGIONS_LIST.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Tuman
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    >
                      {(DISTRICTS_BY_REGION[region] || []).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Ko‘cha, uy va mo‘ljal
                  </label>
                  <input
                    type="text"
                    placeholder="Masalan: Amir Temur shoh ko‘chasi, 45 (metro yonida)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold">3. Narx va shartlar</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Oylik ijara narxi ($ USD)
                    </label>
                    <input
                      type="number"
                      min={50}
                      value={priceMonthly}
                      onChange={(e) => setPriceMonthly(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Depozit (oy)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      value={depositMonths}
                      onChange={(e) => setDepositMonths(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      Ta’mir holati
                    </label>
                    <select
                      value={renovation}
                      onChange={(e) => setRenovation(e.target.value as RenovationType)}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    >
                      {Object.entries(RENOVATION_LABELS).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                      E’lon beruvchi
                    </label>
                    <select
                      value={ownerType}
                      onChange={(e) => setOwnerType(e.target.value as OwnerType)}
                      className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                    >
                      <option value="egasi">Uy egasi</option>
                      <option value="agentlik">Agentlik</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Ismingiz"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                  <input
                    type="tel"
                    placeholder="+998 90 ..."
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={furnished}
                    onChange={(e) => setFurnished(e.target.checked)}
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                  Mebel va asosiy texnikalar mavjud
                </label>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold">4. Uy rasmlari</h2>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
                    dragOver
                      ? 'border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/20'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-700 dark:bg-[#0B1220]'
                  }`}
                >
                  <Upload className="h-8 w-8 text-[#2563EB]" />
                  <p className="mt-3 text-sm font-semibold">
                    Rasmlarni bu yerga tashlang yoki tanlang
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                    PNG, JPG (demo: brauzer localStorage xotirasida saqlanadi)
                  </p>
                  <label className="mt-4 cursor-pointer rounded-xl bg-[#101D32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]">
                    Fayl tanlash
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFiles(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((src, i) => (
                      <div
                        key={i}
                        className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-slate-700"
                      >
                        <img
                          src={src}
                          alt={`Rasm ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          aria-label="Rasmni o‘chirish"
                          className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white opacity-90 hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                  <p className="mb-2 text-xs text-[#64748B] dark:text-slate-400">
                    Yoki tayyor demo arxitektura suratlaridan qo‘shing:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Mehmonxona', url: ASSET_IMAGES.living },
                      { label: 'Penthouse', url: ASSET_IMAGES.penthouse },
                      { label: 'Studiya', url: ASSET_IMAGES.studio },
                      { label: 'Ko‘cha', url: ASSET_IMAGES.district },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          if (!images.includes(preset.url)) {
                            setImages((prev) => [...prev, preset.url]);
                            pushToast({ title: `${preset.label} surati qo‘shildi`, variant: 'info' });
                          }
                        }}
                        className="rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium hover:border-[#2563EB] dark:border-slate-700"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold">5. Qulayliklar va tavsif</h2>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES_OPTIONS.map((item) => {
                    const active = amenities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleAmenity(item)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#101D32] hover:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-slate-300'
                        }`}
                      >
                        {active ? '✓ ' : ''}
                        {item}
                      </button>
                    );
                  })}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Batafsil tavsif
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-5">
                <h2 className="font-display text-xl font-bold">6. E’lonni ko‘rib chiqish</h2>
                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-700 dark:bg-[#0B1220]">
                  <img
                    src={images[0]}
                    alt={title}
                    className="aspect-[16/8] w-full object-cover"
                  />
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {PROPERTY_TYPE_LABELS[propertyType]} · {district}, {region}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold">{title}</h3>
                        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">{address}</p>
                      </div>
                      <p className="font-display text-2xl font-bold text-[#2563EB] tabular-nums dark:text-blue-400">
                        {formatUsd(priceMonthly)}/oy
                      </p>
                    </div>
                    <p className="mt-3 text-xs text-[#64748B] tabular-nums dark:text-slate-300">
                      {rooms} xona · {areaSqm} m² · {floor}/{totalFloors}-qavat ·{' '}
                      {furnished ? 'Mebelli' : 'Mebelsiz'} · {RENOVATION_LABELS[renovation]}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                      {description}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
                <h2 className="mt-4 font-display text-2xl font-bold">
                  {existing ? 'E’lon yangilandi!' : 'E’lon muvaffaqiyatli joylashtirildi!'}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B] dark:text-slate-400">
                  Ma’lumotlar localStorage’ga saqlandi. Endi uni katalog va xaritada ko‘rishingiz
                  mumkin.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  {createdId && (
                    <button
                      type="button"
                      onClick={() => navigate(`/properties/${createdId}`)}
                      className="rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      E’lonni ochish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate('/properties')}
                    className="rounded-xl border border-[#E2E8F0] px-6 py-3 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Katalogga o‘tish
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {errorMsg && step < 6 && (
          <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/30 dark:text-rose-300">
            {errorMsg}
          </p>
        )}

        {step < 6 && (
          <div className="mt-8 flex items-center justify-between border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setStep((s) => Math.max(0, s - 1));
              }}
              disabled={step === 0}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-5 text-sm font-semibold transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Oldingi
            </button>

            {step < 5 ? (
              <button
                type="button"
                onClick={validateAndNext}
                className="btn-shine inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Keyingi qadam
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                className="btn-shine inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-500 px-6 text-sm font-semibold text-[#0B1220] hover:bg-emerald-400"
              >
                <Check className="h-4 w-4" />
                {existing ? 'Saqlash' : 'Joylashtirish'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
