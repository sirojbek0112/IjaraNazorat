import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  DISTRICTS_BY_REGION,
  PROPERTY_TYPE_LABELS,
  REGIONS_LIST,
  RENOVATION_LABELS,
} from '../data/properties';
import type { FilterState } from '../types';
import { PropertyCard } from '../components/cards/PropertyCard';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  region: '',
  district: '',
  propertyType: '',
  rooms: '',
  minPrice: '',
  maxPrice: '',
  minArea: '',
  furnished: '',
  renovation: '',
  ownerType: '',
  onlyChecked: false,
  sortBy: 'recommended',
};

export function PropertiesPage() {
  const { properties } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<FilterState>(() => ({
    ...DEFAULT_FILTERS,
    region: searchParams.get('region') || '',
    district: searchParams.get('district') || '',
    propertyType: searchParams.get('type') || '',
    rooms: searchParams.get('rooms') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    search: searchParams.get('q') || '',
  }));

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState(6);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Brief skeleton shimmer when filters change significantly
  useEffect(() => {
    setIsLoading(true);
    const id = window.setTimeout(() => setIsLoading(false), 180);
    return () => window.clearTimeout(id);
  }, [
    filters.region,
    filters.district,
    filters.propertyType,
    filters.rooms,
    filters.onlyChecked,
    filters.sortBy,
  ]);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'region') next.district = '';
      return next;
    });
    setVisibleCount(6);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
    setVisibleCount(6);
  };

  const districtOptions = filters.region ? DISTRICTS_BY_REGION[filters.region] || [] : [];

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const minP = filters.minPrice ? Number(filters.minPrice) : null;
    const maxP = filters.maxPrice ? Number(filters.maxPrice) : null;
    const minA = filters.minArea ? Number(filters.minArea) : null;

    const result = properties.filter((p) => {
      if (q) {
        const hay = `${p.title} ${p.region} ${p.district} ${p.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.region && p.region !== filters.region) return false;
      if (filters.district && p.district !== filters.district) return false;
      if (filters.propertyType && p.propertyType !== filters.propertyType) return false;
      if (filters.rooms) {
        if (filters.rooms === '4' ? p.rooms < 4 : p.rooms !== Number(filters.rooms)) {
          return false;
        }
      }
      if (minP !== null && !Number.isNaN(minP) && p.priceMonthly < minP) return false;
      if (maxP !== null && !Number.isNaN(maxP) && p.priceMonthly > maxP) return false;
      if (minA !== null && !Number.isNaN(minA) && p.areaSqm < minA) return false;
      if (filters.furnished === 'yes' && !p.furnished) return false;
      if (filters.furnished === 'no' && p.furnished) return false;
      if (filters.renovation && p.renovation !== filters.renovation) return false;
      if (filters.ownerType && p.ownerType !== filters.ownerType) return false;
      if (filters.onlyChecked && p.demoStatus !== 'demo_checked') return false;
      return true;
    });

    const sorted = [...result];
    switch (filters.sortBy) {
      case 'price_asc':
        sorted.sort((a, b) => a.priceMonthly - b.priceMonthly);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.priceMonthly - a.priceMonthly);
        break;
      case 'area_desc':
        sorted.sort((a, b) => b.areaSqm - a.areaSqm);
        break;
      case 'newest':
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.demoTrustScore - a.demoTrustScore);
    }
    return sorted;
  }, [properties, filters]);

  const activeFilterCount = [
    filters.region,
    filters.district,
    filters.propertyType,
    filters.rooms,
    filters.minPrice,
    filters.maxPrice,
    filters.minArea,
    filters.furnished,
    filters.renovation,
    filters.ownerType,
    filters.onlyChecked ? 'yes' : '',
  ].filter(Boolean).length;

  const displayed = filtered.slice(0, visibleCount);

  const filterSidebarContent = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#101D32] dark:text-white">
          Filtrlar
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline dark:text-blue-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Tozalash ({activeFilterCount})
          </button>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Viloyat
        </label>
        <select
          value={filters.region}
          onChange={(e) => updateFilter('region', e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        >
          <option value="">Barcha viloyatlar</option>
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
          value={filters.district}
          onChange={(e) => updateFilter('district', e.target.value)}
          disabled={!filters.region}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm outline-none focus:border-[#2563EB] disabled:opacity-50 dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        >
          <option value="">Barcha tumanlar</option>
          {districtOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Narx oralig‘i ($ / oy)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
          />
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Xonalar soni
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          {[
            { v: '', l: 'Bari' },
            { v: '1', l: '1' },
            { v: '2', l: '2' },
            { v: '3', l: '3' },
            { v: '4', l: '4+' },
          ].map((opt) => (
            <button
              key={opt.v}
              type="button"
              onClick={() => updateFilter('rooms', opt.v)}
              className={`h-9 rounded-lg text-xs font-semibold transition-colors ${
                filters.rooms === opt.v
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#101D32] hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0B1220] dark:text-slate-200'
              }`}
            >
              {opt.l}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Uy turi
        </label>
        <select
          value={filters.propertyType}
          onChange={(e) => updateFilter('propertyType', e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        >
          <option value="">Barchasi</option>
          {Object.entries(PROPERTY_TYPE_LABELS).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Minimal maydon (m²)
        </label>
        <input
          type="number"
          min={0}
          placeholder="Masalan: 60"
          value={filters.minArea}
          onChange={(e) => updateFilter('minArea', e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm tabular-nums outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Mebel mavjudligi
        </label>
        <select
          value={filters.furnished}
          onChange={(e) => updateFilter('furnished', e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        >
          <option value="">Farqi yo‘q</option>
          <option value="yes">Mebelli</option>
          <option value="no">Mebelsiz</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#64748B] dark:text-slate-400">
          Ta’mir holati
        </label>
        <select
          value={filters.renovation}
          onChange={(e) => updateFilter('renovation', e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        >
          <option value="">Barchasi</option>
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
          value={filters.ownerType}
          onChange={(e) => updateFilter('ownerType', e.target.value)}
          className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
        >
          <option value="">Barchasi</option>
          <option value="egasi">Uy egasi</option>
          <option value="agentlik">Agentlik</option>
        </select>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs font-medium text-[#101D32] dark:border-slate-700 dark:bg-[#0B1220] dark:text-slate-200">
        <input
          type="checkbox"
          checked={filters.onlyChecked}
          onChange={(e) => updateFilter('onlyChecked', e.target.checked)}
          className="h-4 w-4 rounded accent-[#2563EB]"
        />
        Faqat demo tasdiqlangan e’lonlar
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
            Uylar katalogi (demo ma’lumotlar)
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
            Ijara uylarini tanlang
          </h1>
        </div>
        <p className="text-sm text-[#64748B] tabular-nums dark:text-slate-400">
          {filtered.length} ta e’lon topildi
        </p>
      </div>

      {/* Top search & sort toolbar */}
      <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#101D32]">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Manzil, tuman yoki uy nomi bo‘yicha qidirish..."
            className="h-10 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pr-3 pl-10 text-sm outline-none transition-colors focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] px-3.5 text-xs font-semibold text-[#101D32] lg:hidden dark:border-slate-700 dark:text-white"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filtrlar {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              updateFilter('sortBy', e.target.value as FilterState['sortBy'])
            }
            aria-label="Saralash"
            className="h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
          >
            <option value="recommended">Tavsiya etilgan</option>
            <option value="price_asc">Arzonidan qimmatiga</option>
            <option value="price_desc">Qimmatidan arzoniga</option>
            <option value="area_desc">Maydoni katta</option>
            <option value="newest">Eng yangilari</option>
          </select>

          <div className="flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-700 dark:bg-[#0B1220]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Setka ko‘rinishi"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-[#2563EB] shadow-sm dark:bg-[#101D32] dark:text-blue-400'
                  : 'text-slate-500 hover:text-[#101D32] dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="Ro‘yxat ko‘rinishi"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-[#2563EB] shadow-sm dark:bg-[#101D32] dark:text-blue-400'
                  : 'text-slate-500 hover:text-[#101D32] dark:hover:text-white'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Desktop sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          {isLoading ? (
            <div
              className={`grid gap-6 ${
                viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#101D32]"
                >
                  <div className="skeleton-shimmer aspect-[4/3] w-full" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton-shimmer h-4 w-1/2 rounded" />
                    <div className="skeleton-shimmer h-5 w-4/5 rounded" />
                    <div className="skeleton-shimmer h-4 w-2/3 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayed.length === 0 ? (
            <div className="rounded-3xl border border-[#E2E8F0] bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-[#101D32]">
              <h3 className="font-display text-xl font-bold text-[#101D32] dark:text-white">
                Mos keladigan e’lon topilmadi
              </h3>
              <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
                Filtr parametrlarini kengaytirib ko‘ring yoki barcha filtrlarni tozalang.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Filtrlarni tozalash
              </button>
            </div>
          ) : (
            <>
              <motion.div
                layout
                className={`grid gap-6 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {displayed.map((property) => (
                  <motion.div
                    key={property.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <PropertyCard property={property} layout={viewMode} />
                  </motion.div>
                ))}
              </motion.div>

              {filtered.length > visibleCount && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 6)}
                    className="rounded-xl border border-[#E2E8F0] bg-white px-7 py-3 text-sm font-semibold text-[#101D32] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-slate-700 dark:bg-[#101D32] dark:text-white dark:hover:border-blue-400"
                  >
                    Yana ko‘rsatish ({filtered.length - visibleCount} ta qoldi)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFilterOpen(false)}
            className="fixed inset-0 z-50 bg-[#0B1220]/55 backdrop-blur-sm lg:hidden"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-xs flex-col bg-white dark:bg-[#101D32]"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-slate-800">
                <span className="font-display text-base font-bold">Filtrlar</span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Yopish"
                  className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterSidebarContent}</div>
              <div className="border-t border-[#E2E8F0] p-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="h-11 w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white"
                >
                  Natijalarni ko‘rish ({filtered.length})
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
