import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Heart, MapPin } from 'lucide-react';
import type { Property } from '../../types';
import { useApp } from '../../contexts/AppContext';
import { PROPERTY_TYPE_LABELS, STATUS_LABELS } from '../../data/properties';
import { formatUsd, formatUzs } from '../../utils/format';
import { SafeImage, TiltCard } from '../animations/MotionPrimitives';

interface PropertyCardProps {
  property: Property;
  layout?: 'grid' | 'list';
  className?: string;
}

export function PropertyCard({
  property,
  layout = 'grid',
  className = '',
}: PropertyCardProps) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(property.id);

  const isSuspicious = property.demoStatus === 'suspicious_price';
  const isChecked = property.demoStatus === 'demo_checked';

  if (layout === 'list') {
    return (
      <TiltCard
        maxTilt={2}
        cursorLabel="Ko‘rish"
        className={`group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-shadow duration-300 hover:shadow-xl hover:shadow-[#101D32]/8 dark:border-slate-800 dark:bg-[#101D32] ${className}`}
      >
        <div className="flex flex-col sm:flex-row">
          <Link
            to={`/properties/${property.id}`}
            className="relative aspect-[4/3] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-72"
          >
            <SafeImage
              src={property.images[0]}
              alt={property.title}
              fallbackTitle={property.district}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220]/55 via-transparent to-transparent" />
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleFavorite(property.id);
              }}
              aria-label={fav ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
              className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#101D32] backdrop-blur-sm transition-transform hover:scale-105 active:scale-90 dark:bg-[#0B1220]/80 dark:text-white"
            >
              <motion.span
                key={fav ? 'liked' : 'unliked'}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              >
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    fav ? 'fill-rose-500 text-rose-500' : 'text-current'
                  }`}
                />
              </motion.span>
            </button>
          </Link>

          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span>{PROPERTY_TYPE_LABELS[property.propertyType]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {property.district}, {property.region}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    isChecked
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : isSuspicious
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {isChecked && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {isSuspicious && <AlertTriangle className="h-3.5 w-3.5" />}
                  {STATUS_LABELS[property.demoStatus]}
                </span>
              </div>

              <Link to={`/properties/${property.id}`}>
                <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#101D32] transition-colors group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
                  {property.title}
                </h3>
              </Link>

              <p className="mt-2 line-clamp-2 text-sm text-[#64748B] dark:text-slate-400">
                {property.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#101D32]/80 tabular-nums dark:text-slate-300">
                <span>{property.rooms} xona</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{property.areaSqm} m²</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>
                  {property.floor}/{property.totalFloors}-qavat
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>{property.furnished ? 'Mebelli' : 'Mebelsiz'}</span>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
              <div>
                <p className="font-display text-2xl font-bold text-[#101D32] tabular-nums dark:text-white">
                  {formatUsd(property.priceMonthly)}
                  <span className="ml-1 text-xs font-normal text-[#64748B] dark:text-slate-400">
                    / oy
                  </span>
                </p>
                <p className="text-xs text-[#64748B] tabular-nums dark:text-slate-400">
                  ~{formatUzs(property.priceUzs)}
                </p>
              </div>
              <Link
                to={`/properties/${property.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D32] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] dark:bg-[#2563EB] dark:hover:bg-blue-500"
              >
                Batafsil
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </TiltCard>
    );
  }

  return (
    <TiltCard
      maxTilt={4}
      cursorLabel="Ko‘rish"
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-shadow duration-300 hover:shadow-xl hover:shadow-[#101D32]/10 dark:border-slate-800 dark:bg-[#101D32] ${className}`}
    >
      <Link
        to={`/properties/${property.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden"
      >
        <SafeImage
          src={property.images[0]}
          alt={property.title}
          fallbackTitle={property.district}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1220]/70 via-[#0B1220]/10 to-transparent" />

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(property.id);
          }}
          aria-label={fav ? 'Sevimlilardan olib tashlash' : 'Sevimlilarga qo‘shish'}
          className="absolute top-3.5 right-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#101D32] shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-90 dark:bg-[#0B1220]/75 dark:text-white"
        >
          <motion.span
            key={fav ? 'liked' : 'unliked'}
            initial={{ scale: 0.65 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 480, damping: 16 }}
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                fav ? 'fill-rose-500 text-rose-500' : 'text-current'
              }`}
            />
          </motion.span>
        </button>

        {/* Bottom scrim price */}
        <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between text-white">
          <div>
            <p className="font-display text-2xl font-bold tracking-tight tabular-nums">
              {formatUsd(property.priceMonthly)}
              <span className="ml-1 text-xs font-normal text-white/80">/ oy</span>
            </p>
            <p className="text-[11px] text-white/80 tabular-nums">
              ~{formatUzs(property.priceUzs)}
            </p>
          </div>
          <span className="text-[11px] font-medium text-white/90">
            {PROPERTY_TYPE_LABELS[property.propertyType]}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span className="inline-flex min-w-0 items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            <span className="truncate">
              {property.district}, {property.region}
            </span>
          </span>
          {isChecked && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Demo tasdiq
            </span>
          )}
          {isSuspicious && (
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              Tekshiring
            </span>
          )}
        </div>

        <Link to={`/properties/${property.id}`} className="mt-2 block">
          <h3 className="line-clamp-2 font-display text-[17px] font-semibold leading-snug text-[#101D32] transition-colors group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-blue-400">
            {property.title}
          </h3>
        </Link>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3.5 text-xs text-[#64748B] tabular-nums dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-medium text-[#101D32] dark:text-slate-200">
                {property.rooms} xona
              </span>
              <span aria-hidden="true">·</span>
              <span>{property.areaSqm} m²</span>
              <span aria-hidden="true">·</span>
              <span>
                {property.floor}/{property.totalFloors}-qavat
              </span>
            </div>
            <Link
              to={`/properties/${property.id}`}
              className="inline-flex items-center gap-1 font-semibold text-[#2563EB] transition-transform group-hover:translate-x-0.5 dark:text-blue-400"
            >
              Batafsil
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}
