import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  const { replayIntro } = useApp();

  return (
    <footer className="border-t border-[#E2E8F0] bg-white text-[#101D32] dark:border-slate-800 dark:bg-[#080E1A] dark:text-slate-200">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-bold">
              <BrandLogo size={30} />
              <span>IjaraNazorat</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
              O‘zbekiston bo‘ylab ijara uylarini qidirish, xaritada ko‘rish, narxlarni solishtirish va
              shartnoma namunalari bilan tanishish uchun zamonaviy interaktiv platforma.
            </p>
            <p className="mt-4 text-xs text-[#64748B] dark:text-slate-500">
              Demo versiya: barcha e’lonlar, narxlar tahlili va autentifikatsiya ma’lumotlari
              brauzeringizning localStorage xotirasida saqlanadi.
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-6">
            <h4 className="font-display text-sm font-semibold text-[#101D32] dark:text-white">
              Platforma
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#64748B] dark:text-slate-400">
              <li><Link to="/properties" className="transition-colors hover:text-[#2563EB]">Uylar katalogi</Link></li>
              <li><Link to="/map" className="transition-colors hover:text-[#2563EB]">Interaktiv xarita</Link></li>
              <li><Link to="/analytics" className="transition-colors hover:text-[#2563EB]">Narxlar tahlili</Link></li>
              <li><Link to="/trust" className="transition-colors hover:text-[#2563EB]">Ishonchlilik markazi</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-display text-sm font-semibold text-[#101D32] dark:text-white">
              Xizmatlar
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#64748B] dark:text-slate-400">
              <li><Link to="/documents" className="transition-colors hover:text-[#2563EB]">Shartnoma namunalari</Link></li>
              <li><Link to="/create-listing" className="transition-colors hover:text-[#2563EB]">E’lon joylashtirish</Link></li>
              <li><Link to="/favorites" className="transition-colors hover:text-[#2563EB]">Sevimlilar</Link></li>
              <li><Link to="/dashboard" className="transition-colors hover:text-[#2563EB]">Shaxsiy kabinet</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-sm font-semibold text-[#101D32] dark:text-white">
              Hududlar
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#64748B] dark:text-slate-400">
              <li><Link to="/properties?region=Toshkent+shahri" className="transition-colors hover:text-[#2563EB]">Toshkent shahri</Link></li>
              <li><Link to="/properties?region=Samarqand" className="transition-colors hover:text-[#2563EB]">Samarqand</Link></li>
              <li><Link to="/properties?region=Buxoro" className="transition-colors hover:text-[#2563EB]">Buxoro</Link></li>
              <li><Link to="/properties?region=Farg%E2%80%98ona" className="transition-colors hover:text-[#2563EB]">Farg‘ona</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center dark:border-slate-800 dark:text-slate-500">
          <p>© {new Date().getFullYear()} IjaraNazorat — Demo PropTech platformasi.</p>
          <button
            type="button"
            onClick={replayIntro}
            className="inline-flex items-center gap-1.5 font-medium text-[#64748B] transition-colors hover:text-[#2563EB] dark:text-slate-400 dark:hover:text-blue-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Intro animatsiyasini qayta ko‘rish
          </button>
        </div>
      </div>
    </footer>
  );
}
