import { useState } from 'react';
import { Check, Download, FileText, Info, Printer } from 'lucide-react';
import { LANDLORD_GUIDE, REQUIRED_DOCUMENTS, TENANT_GUIDE } from '../data/documents';
import { useApp } from '../contexts/AppContext';

export function DocumentsPage() {
  const { pushToast } = useApp();
  const [activeTab, setActiveTab] = useState<'contract' | 'tenant' | 'landlord' | 'checklist'>(
    'contract'
  );

  // Interactive contract preview fields
  const [landlordName, setLandlordName] = useState('Karimov Azizbek Baxtiyorovich');
  const [tenantName, setTenantName] = useState('Alimov Sardorbek Shuxratovich');
  const [address, setAddress] = useState('Toshkent sh., Mirzo Ulug‘bek t., Buyuk Ipak Yo‘li, 78');
  const [monthlyRent, setMonthlyRent] = useState('680 AQSh dollari (ekv. so‘mda)');
  const [deposit, setDeposit] = useState('680 AQSh dollari');
  const [duration, setDuration] = useState('12 oy');
  const [startDate, setStartDate] = useState('2026-12-26');

  const contractText = `TURAR-JOYNI IJARAGA BERISH SHARTNOMASI (DEMO NAMUNA)

Tuzilgan sana: ${startDate}
Shahar: Toshkent

1. TOMONLAR
1.1. Ijaraga beruvchi: ${landlordName} (keyingi o‘rinlarda «Uy egasi»).
1.2. Ijarachi: ${tenantName} (keyingi o‘rinlarda «Ijarachi»).

2. SHARTNOMA PREDMETI
2.1. Uy egasi o‘ziga tegishli bo‘lgan, ${address} manzilida joylashgan turar-joyni Ijarachiga vaqtincha yashash uchun foydalanishga topshiradi.
2.2. Ijara muddati: ${duration}.

3. IJARA HAQI VA TO‘LOV TARTIBI
3.1. Oylik ijara haqi: ${monthlyRent}.
3.2. Kafolat puli (depozit): ${deposit}. Depozit shartnoma tugaganda mulk shikastsiz topshirilgan taqdirda qaytariladi.
3.3. Kommunal to‘lovlar (elektr, suv, gaz, internet) hisoblagich ko‘rsatkichlariga muvofiq kelishuv asosida to‘lanadi.

4. TOMONLARNING MAJBURIYATLARI
4.1. Uy egasi xonadonni yashashga yaroqli holatda va hujjatlar asosida topshiradi.
4.2. Ijarachi xonadon va mebellarni asraydi, qo‘shnilar osoyishtaligiga rioya qiladi.

5. ESLATMA
Ushbu matn faqat o‘quv va tanishuv maqsadida tayyorlangan DEMO namuna bo‘lib, rasmiy yuridik maslahat yoki notarial tasdiqlangan shartnoma o‘rnini bosmaydi.

Imzolar:
Uy egasi: ___________________     Ijarachi: ___________________`;

  const handleDownload = () => {
    const blob = new Blob([contractText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ijara_shartnomasi_namuna_demo.txt';
    link.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Shartnoma namunasi yuklab olindi',
      variant: 'success',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      <div className="no-print max-w-3xl">
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
          Hujjatlar va qo‘llanmalar
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
          Ijara shartnomalari va xavfsizlik qo‘llanmalari
        </h1>
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-300/60 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/25 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Diqqat: ushbu sahifadagi barcha shartnoma namunalari demo ko‘rinishda taqdim etiladi va
            rasmiy yuridik maslahat o‘rnini bosmaydi.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {[
            { id: 'contract', label: 'Shartnoma namunasi' },
            { id: 'tenant', label: 'Ijarachi qo‘llanmasi' },
            { id: 'landlord', label: 'Uy egasi qo‘llanmasi' },
            { id: 'checklist', label: 'Kerakli hujjatlar' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#101D32] dark:border-slate-700 dark:bg-[#101D32] dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'contract' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="no-print space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-[#101D32]">
            <h2 className="font-display text-lg font-bold">Ma’lumotlarni moslashtiring</h2>
            <div>
              <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                Uy egasi (F.I.Sh.)
              </label>
              <input
                type="text"
                value={landlordName}
                onChange={(e) => setLandlordName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                Ijarachi (F.I.Sh.)
              </label>
              <input
                type="text"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                Uy manzili
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                  Oylik ijara
                </label>
                <input
                  type="text"
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                  Depozit
                </label>
                <input
                  type="text"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                  Muddat
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                  Sana
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handlePrint}
                className="btn-shine inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Printer className="h-4 w-4" />
                PDF sifatida chop etish
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#101D32] hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                Matn faylini yuklab olish (.txt)
              </button>
            </div>
          </div>

          <div className="print-area rounded-3xl border border-[#E2E8F0] bg-white p-8 shadow-sm lg:col-span-8 sm:p-10 dark:border-slate-800 dark:bg-[#101D32]">
            <div className="mb-5 flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
              <FileText className="h-4 w-4 text-[#2563EB]" />
              <span>Shartnoma namunasi — Jonli ko‘rinish</span>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#101D32] dark:text-slate-200">
              {contractText}
            </pre>
          </div>
        </div>
      )}

      {(activeTab === 'tenant' || activeTab === 'landlord') && (() => {
        const guide = activeTab === 'tenant' ? TENANT_GUIDE : LANDLORD_GUIDE;
        return (
          <div className="mt-8 rounded-3xl border border-[#E2E8F0] bg-white p-8 dark:border-slate-800 dark:bg-[#101D32]">
            <h2 className="font-display text-2xl font-bold">{guide.title}</h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">{guide.subtitle}</p>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {guide.steps.map((step) => (
                <div
                  key={step.heading}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 dark:border-slate-700 dark:bg-[#0B1220]"
                >
                  <h3 className="font-display text-base font-bold text-[#101D32] dark:text-white">
                    {step.heading}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B] dark:text-slate-300">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {activeTab === 'checklist' && (
        <div className="mt-8 rounded-3xl border border-[#E2E8F0] bg-white p-8 dark:border-slate-800 dark:bg-[#101D32]">
          <h2 className="font-display text-2xl font-bold">Kerakli hujjatlar ro‘yxati</h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
            Shartnoma imzolashdan oldin quyidagi hujjatlar mavjudligini tekshirish tavsiya etiladi.
          </p>
          <div className="mt-6 divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {REQUIRED_DOCUMENTS.map((doc) => (
              <div key={doc.name} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  <div>
                    <p className="text-sm font-semibold text-[#101D32] dark:text-white">
                      {doc.name}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">{doc.note}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-[#2563EB] dark:text-blue-400">
                  {doc.forWhom}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
