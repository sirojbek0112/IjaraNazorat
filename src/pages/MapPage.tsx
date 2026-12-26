import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ArrowUpRight, CheckCircle2, Heart, MapPin } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { REGIONS_LIST } from '../data/properties';
import { formatUsd } from '../utils/format';
import { SafeImage } from '../components/animations/MotionPrimitives';

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.7 });
  }, [center, zoom, map]);
  return null;
}

const REGION_CENTERS: Record<string, { center: [number, number]; zoom: number }> = {
  '': { center: [41.3111, 69.2797], zoom: 12 },
  'Toshkent shahri': { center: [41.3111, 69.2797], zoom: 12 },
  Samarqand: { center: [39.6542, 66.9597], zoom: 13 },
  Buxoro: { center: [39.7747, 64.4286], zoom: 13 },
  'Farg‘ona': { center: [40.3864, 71.7864], zoom: 13 },
  Namangan: { center: [41.0011, 71.6683], zoom: 13 },
  Andijon: { center: [40.7821, 72.3442], zoom: 12 },
};

function makePriceIcon(price: number, active: boolean, suspicious: boolean) {
  const bg = active ? '#2563EB' : suspicious ? '#D97706' : '#101D32';
  const scale = active ? 'transform:scale(1.14);' : '';
  return L.divIcon({
    className: 'ijara-map-marker',
    html: `<div style="${scale}background:${bg};color:#fff;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 8px 18px rgba(16,29,50,0.28);border:2px solid rgba(255,255,255,0.85);transition:transform 0.18s ease;">$${price.toLocaleString('en-US')}</div>`,
    iconSize: [70, 30],
    iconAnchor: [35, 15],
  });
}

export function MapPage() {
  const { properties, isFavorite, toggleFavorite } = useApp();
  const [regionFilter, setRegionFilter] = useState('Toshkent shahri');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');

  const filtered = useMemo(
    () =>
      properties.filter((p) => {
        if (regionFilter && p.region !== regionFilter) return false;
        if (p.priceMonthly > maxPrice) return false;
        return true;
      }),
    [properties, regionFilter, maxPrice]
  );

  const mapView = REGION_CENTERS[regionFilter] || REGION_CENTERS[''];

  return (
    <div className="flex h-[100dvh] flex-col pt-[64px]">
      {/* Filter strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6 dark:border-slate-800 dark:bg-[#0E182B]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#2563EB]" />
            <span className="font-display text-sm font-bold text-[#101D32] dark:text-white">
              Interaktiv xarita
            </span>
          </div>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
          >
            <option value="">Barcha hududlar</option>
            {REGIONS_LIST.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-300">
            <span>Max:</span>
            <input
              type="range"
              min={250}
              max={2000}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-28 accent-[#2563EB]"
            />
            <span className="font-mono-tabular font-semibold text-[#101D32] dark:text-white">
              {formatUsd(maxPrice)}
            </span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#64748B] tabular-nums dark:text-slate-400">
            {filtered.length} ta uy
          </span>
          <div className="flex rounded-lg border border-[#E2E8F0] p-0.5 lg:hidden dark:border-slate-700">
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                mobileView === 'map'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] dark:text-slate-300'
              }`}
            >
              Xarita
            </button>
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                mobileView === 'list'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[#64748B] dark:text-slate-300'
              }`}
            >
              Ro‘yxat
            </button>
          </div>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Sidebar List */}
        <div
          className={`w-full overflow-y-auto border-r border-[#E2E8F0] bg-[#F8FAFC] p-4 lg:block lg:w-[400px] xl:w-[430px] dark:border-slate-800 dark:bg-[#0B1220] ${
            mobileView === 'list' ? 'block' : 'hidden'
          }`}
        >
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B] dark:border-slate-800 dark:bg-[#101D32]">
              Ushbu filtr bo‘yicha xaritada e’lon topilmadi.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((p) => {
                const active = activeId === p.id;
                const fav = isFavorite(p.id);
                return (
                  <div
                    key={p.id}
                    onMouseEnter={() => setActiveId(p.id)}
                    onMouseLeave={() => setActiveId(null)}
                    className={`group overflow-hidden rounded-2xl border bg-white transition-all dark:bg-[#101D32] ${
                      active
                        ? 'border-[#2563EB] shadow-lg shadow-blue-500/10'
                        : 'border-[#E2E8F0] dark:border-slate-800'
                    }`}
                  >
                    <div className="flex gap-3 p-3">
                      <Link
                        to={`/properties/${p.id}`}
                        className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl"
                      >
                        <SafeImage
                          src={p.images[0]}
                          alt={p.title}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/properties/${p.id}`}
                            className="line-clamp-2 font-display text-sm font-semibold text-[#101D32] hover:text-[#2563EB] dark:text-white"
                          >
                            {p.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(p.id)}
                            aria-label="Sevimli"
                            className="shrink-0 p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Heart className={`h-4 w-4 ${fav ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] dark:text-slate-400">
                          <span>{p.district}</span>
                          <span>·</span>
                          <span>{p.rooms} xona</span>
                          <span>·</span>
                          <span>{p.areaSqm} m²</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tabular text-sm font-bold text-[#101D32] dark:text-white">
                            {formatUsd(p.priceMonthly)}/oy
                          </span>
                          {p.demoStatus === 'demo_checked' && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-3 w-3" /> Demo
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Leaflet Map Canvas */}
        <div className={`relative flex-1 ${mobileView === 'map' ? 'block' : 'hidden lg:block'}`}>
          <MapContainer
            center={mapView.center}
            zoom={mapView.zoom}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; OpenStreetMap'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController center={mapView.center} zoom={mapView.zoom} />
            {filtered.map((p) => (
              <Marker
                key={p.id}
                position={[p.lat, p.lng]}
                icon={makePriceIcon(
                  p.priceMonthly,
                  activeId === p.id,
                  p.demoStatus === 'suspicious_price'
                )}
                eventHandlers={{
                  mouseover: () => setActiveId(p.id),
                  mouseout: () => setActiveId(null),
                }}
              >
                <Popup>
                  <div className="overflow-hidden">
                    <SafeImage
                      src={p.images[0]}
                      alt={p.title}
                      className="h-32 w-full object-cover"
                    />
                    <div className="p-3">
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        {p.district} · {p.rooms} xona · {p.areaSqm} m²
                      </p>
                      <p className="mt-1 line-clamp-2 font-display text-sm font-semibold text-[#101D32] dark:text-white">
                        {p.title}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="font-mono-tabular text-sm font-bold text-[#2563EB] dark:text-blue-400">
                          {formatUsd(p.priceMonthly)}/oy
                        </span>
                        <Link
                          to={`/properties/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#101D32] px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-[#2563EB]"
                        >
                          Ochish <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
