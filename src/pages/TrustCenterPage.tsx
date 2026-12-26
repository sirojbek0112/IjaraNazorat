import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Flag,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { DISTRICTS_DATA } from '../data/regions';
import { SAFETY_TIPS } from '../data/documents';
import { STATUS_LABELS } from '../data/properties';
import { formatUsd } from '../utils/format';

export function TrustCenterPage() {
  const { properties, reports, submitReport } = useApp();
  const [selectedPropertyId, setSelectedPropertyId] = useState(
    properties[0]?.id || ''
  );
  const [reason, setReason] = useState('Juda past yoki shubhali narx');
  const [details, setDetails] = useState('');

  const checkedCount = useMemo(
    () => properties.filter((p) => p.demoStatus === 'demo_checked').length,
    [properties]
  );

  // Automatic low-price detector comparing against district demo average
  const suspiciousListings = useMemo(() => {
    return properties
      .map((p) => {
        const dist = DISTRICTS_DATA.find(
          (d) => d.name.toLowerCase() === p.district.toLowerCase()
        );
        const avg = dist?.avgPriceUsd || 550;
        const diffPercent = Math.round(((p.priceMonthly - avg) / avg) * 100);
        return { property: p, avg, diffPercent };
      })
      .filter(
        (item) =>
          item.property.demoStatus === 'suspicious_price' ||
          item.diffPercent <= -35
      );
  }, [properties]);

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = properties.find((p) => p.id === selectedPropertyId);
    if (!target) return;
    submitReport({
      propertyId: target.id,
      propertyTitle: target.title,
      reason,
      details: details.trim() || 'Shubhali e’lon sifatida belgilandi.',
    });
    setDetails('');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          Ishonchlilik markazi
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
          Shubhali e’lonlarni aniqlash va xavfsiz ijara
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base dark:text-slate-400">
          Bu bo‘limda haqiqiy davlat kadastr integratsiyasi mavjud emas — barcha holatlar demo
          ko‘rsatkichlar sifatida aniq ajratilgan. Maqsad: narx farqlarini tahlil qilish va
          ijarachini ogohlantirish mexanizmini ko‘rsatish.
        </p>
      </div>

      {/* Explicit Demo Transparency Banner */}
      <div className="mt-7 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-[#101D32] dark:border-blue-500/25 dark:bg-blue-950/30 dark:text-blue-100">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-blue-400" />
        <p className="text-xs leading-relaxed sm:text-sm">
          Hech bir e’lon real yuridik tekshiruvdan o‘tgan deb e’lon qilinmaydi. «Demo tekshirilgan»
          belgisi faqat interfeysda hujjat tekshiruvi holatini namoyish etish uchun ishlatiladi.
        </p>
      </div>

      {/* Metrics row */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-[#101D32]">
          <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          <p className="mt-4 font-display text-3xl font-bold tabular-nums">{checkedCount} ta</p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Demo tekshirilgan e’lonlar
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-[#101D32]">
          <AlertTriangle className="h-6 w-6 text-amber-500" />
          <p className="mt-4 font-display text-3xl font-bold tabular-nums">
            {suspiciousListings.length} ta
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Past narx ogohlantirishi aniqlangan
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-[#101D32]">
          <Flag className="h-6 w-6 text-[#2563EB]" />
          <p className="mt-4 font-display text-3xl font-bold tabular-nums">{reports.length} ta</p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Yuborilgan demo shikoyatlar
          </p>
        </div>
      </div>

      {/* Suspicious Price Detector */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-[#101D32] dark:text-white">
          Juda past narxli e’lonlar ogohlantirishi
        </h2>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Tuman o‘rtacha demo narxidan 35% yoki undan ko‘proq arzon ko‘rsatilgan takliflar avtomatik
          ajratib ko‘rsatiladi.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {suspiciousListings.map(({ property, avg, diffPercent }) => (
            <div
              key={property.id}
              className="rounded-2xl border border-amber-300/60 bg-amber-50/40 p-5 dark:border-amber-500/30 dark:bg-amber-950/15"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {STATUS_LABELS[property.demoStatus]} · {diffPercent}% farq
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#101D32] dark:text-white">
                    {property.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                    {property.district}, {property.region}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono-tabular text-xl font-bold text-amber-700 dark:text-amber-400">
                    {formatUsd(property.priceMonthly)}
                  </p>
                  <p className="text-[11px] text-[#64748B] tabular-nums dark:text-slate-400">
                    o‘rtacha {formatUsd(avg)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-amber-200/70 pt-3 dark:border-amber-500/20">
                <span className="text-xs text-[#64748B] dark:text-slate-400">
                  Demo indeks: {property.demoTrustScore}%
                </span>
                <Link
                  to={`/properties/${property.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#101D32] hover:text-[#2563EB] dark:text-white dark:hover:text-blue-400"
                >
                  E’lonni ko‘rish <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Report Form + Safety Guide */}
      <section className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleReportSubmit}
          className="rounded-3xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#101D32]"
        >
          <h2 className="font-display text-xl font-bold text-[#101D32] dark:text-white">
            Shikoyat yuborish (demo)
          </h2>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Murojaatingiz brauzeringizdagi localStorage ro‘yxatiga qo‘shiladi.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                E’lonni tanlang
              </label>
              <select
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({formatUsd(p.priceMonthly)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                Sabab
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
              >
                <option>Juda past yoki shubhali narx</option>
                <option>Soxta suratlar yoki noto‘g‘ri manzil</option>
                <option>Oldindan zaklat so‘raldi</option>
                <option>Uy egasi aloqaga chiqmayapti</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#64748B] dark:text-slate-400">
                Izoh
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Muammoni qisqacha tasvirlab bering..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
              />
            </div>

            <button
              type="submit"
              className="btn-shine h-11 w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Shikoyatni saqlash
            </button>
          </div>
        </form>

        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-[#101D32] dark:text-white">
            Xavfsizlik tavsiyalari
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {SAFETY_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]"
              >
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <h3 className="mt-3 font-display text-base font-semibold">{tip.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
                  {tip.description}
                </p>
              </div>
            ))}
          </div>

          {reports.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
              <h3 className="font-display text-sm font-bold">
                Yuborilgan murojaatlar ({reports.length})
              </h3>
              <ul className="mt-3 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {reports.slice(0, 5).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#101D32] dark:text-white">
                        {r.propertyTitle}
                      </p>
                      <p className="text-[#64748B] dark:text-slate-400">
                        {r.reason} · {r.createdAt}
                      </p>
                    </div>
                    <span className="shrink-0 font-medium text-emerald-600 dark:text-emerald-400">
                      Qabul qilindi
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
