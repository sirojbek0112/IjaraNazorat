import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { PropertyCard } from '../components/cards/PropertyCard';
import { formatUsd } from '../utils/format';

export function FavoritesPage() {
  const { properties, favorites } = useApp();

  const items = useMemo(
    () => properties.filter((p) => favorites.includes(p.id)),
    [properties, favorites]
  );

  const avgPrice = useMemo(() => {
    if (items.length === 0) return 0;
    return Math.round(items.reduce((s, p) => s + p.priceMonthly, 0) / items.length);
  }, [items]);

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
            Saqlangan takliflar
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight">
            Sevimli uylar
          </h1>
        </div>
        {items.length > 0 && (
          <div className="text-sm text-[#64748B] tabular-nums dark:text-slate-400">
            {items.length} ta uy · O‘rtacha narx:{' '}
            <span className="font-semibold text-[#101D32] dark:text-white">
              {formatUsd(avgPrice)}/oy
            </span>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-[#E2E8F0] bg-white px-6 py-20 text-center dark:border-slate-800 dark:bg-[#101D32]">
          <Heart className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h2 className="mt-4 font-display text-xl font-bold">
            Hali sevimli uy tanlanmagan
          </h2>
          <p className="mt-2 text-sm text-[#64748B] dark:text-slate-400">
            Yoqqan e’lonlardagi yurakcha belgisini bosing va ular shu yerda jamlanadi.
          </p>
          <Link
            to="/properties"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Uylarni ko‘rish
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
