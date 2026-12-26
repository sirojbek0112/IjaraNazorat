import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  DISTRICTS_DATA,
  MONTHLY_PRICE_TRENDS,
  PROPERTY_TYPE_SHARE,
  ROOMS_PRICE_DATA,
} from '../data/regions';
import { formatUsd } from '../utils/format';

type RegionKey = 'toshkent' | 'samarqand' | 'buxoro' | 'vodiy';

const REGION_OPTIONS: { key: RegionKey; label: string; color: string }[] = [
  { key: 'toshkent', label: 'Toshkent', color: '#2563EB' },
  { key: 'samarqand', label: 'Samarqand', color: '#10B981' },
  { key: 'buxoro', label: 'Buxoro', color: '#6366F1' },
  { key: 'vodiy', label: 'Vodiy', color: '#F59E0B' },
];

export function AnalyticsPage() {
  const { theme } = useApp();
  const [region, setRegion] = useState<RegionKey>('toshkent');
  const [timeframe, setTimeframe] = useState<'6m' | '12m'>('12m');

  const gridStroke = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const axisColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: theme === 'dark' ? '#101D32' : '#FFFFFF',
    borderColor: theme === 'dark' ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    fontSize: '12px',
  };

  const activeRegion = REGION_OPTIONS.find((r) => r.key === region)!;

  const trendData = useMemo(
    () => (timeframe === '6m' ? MONTHLY_PRICE_TRENDS.slice(-6) : MONTHLY_PRICE_TRENDS),
    [timeframe]
  );

  const summary = useMemo(() => {
    const first = trendData[0][region];
    const last = trendData[trendData.length - 1][region];
    const change = (((last - first) / first) * 100).toFixed(1);
    const maxDistrict = [...DISTRICTS_DATA].sort((a, b) => b.avgPriceUsd - a.avgPriceUsd)[0];
    const minDistrict = [...DISTRICTS_DATA].sort((a, b) => a.avgPriceUsd - b.avgPriceUsd)[0];
    return { last, change, maxDistrict, minDistrict };
  }, [trendData, region]);

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
            Bozor tahlili
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#101D32] sm:text-4xl dark:text-white">
            Ijara narxlari analitikasi
          </h1>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400">
            <Info className="h-3.5 w-3.5 text-[#2563EB]" />
            Barcha grafik va raqamlar o‘quv va demo maqsadida shakllantirilgan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-[#E2E8F0] bg-white p-1 dark:border-slate-700 dark:bg-[#101D32]">
            {REGION_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRegion(opt.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  region === opt.key
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#64748B] hover:text-[#101D32] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex rounded-xl border border-[#E2E8F0] bg-white p-1 dark:border-slate-700 dark:bg-[#101D32]">
            {(['6m', '12m'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  timeframe === tf
                    ? 'bg-[#101D32] text-white dark:bg-slate-200 dark:text-[#101D32]'
                    : 'text-[#64748B] hover:text-[#101D32] dark:text-slate-300'
                }`}
              >
                {tf === '6m' ? '6 oy' : '12 oy'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            {activeRegion.label} o‘rtacha narxi
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums">
            {formatUsd(summary.last)}
          </p>
          <p className="mt-1 text-xs text-emerald-600 tabular-nums dark:text-emerald-400">
            +{summary.change}% ({timeframe === '6m' ? 'so‘nggi 6 oy' : 'so‘nggi 12 oy'})
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
          <p className="text-xs text-[#64748B] dark:text-slate-400">Eng qimmat hudud</p>
          <p className="mt-2 font-display text-2xl font-bold">{summary.maxDistrict.name}</p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums dark:text-slate-400">
            {formatUsd(summary.maxDistrict.avgPriceUsd)} / oy (demo)
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
          <p className="text-xs text-[#64748B] dark:text-slate-400">Eng arzon hudud</p>
          <p className="mt-2 font-display text-2xl font-bold">{summary.minDistrict.name}</p>
          <p className="mt-1 text-xs text-[#64748B] tabular-nums dark:text-slate-400">
            {formatUsd(summary.minDistrict.avgPriceUsd)} / oy (demo)
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
          <p className="text-xs text-[#64748B] dark:text-slate-400">Eng faol mavsum</p>
          <p className="mt-2 font-display text-2xl font-bold">Avgust–Sentabr</p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Talab indeksi 96 ballgacha ko‘tariladi
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Area Chart */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-[#101D32]">
          <h2 className="font-display text-lg font-bold">
            Oylar bo‘yicha narx o‘zgarishi ({activeRegion.label})
          </h2>
          <div className="mt-4 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="activeRegGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeRegion.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={activeRegion.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`$${v}`, activeRegion.label]} />
                <Area
                  type="monotone"
                  dataKey={region}
                  stroke={activeRegion.color}
                  strokeWidth={2.8}
                  fill="url(#activeRegGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-[#101D32]">
          <h2 className="font-display text-lg font-bold">Uy turlari ulushi</h2>
          <div className="mt-4 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={PROPERTY_TYPE_SHARE}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={3}
                >
                  {PROPERTY_TYPE_SHARE.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Ulush']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {PROPERTY_TYPE_SHARE.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-2 text-[#64748B] dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
                  {item.name}
                </span>
                <span className="font-mono-tabular font-semibold text-[#101D32] dark:text-white">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart by Rooms */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#101D32]">
          <h2 className="font-display text-lg font-bold">Xonalar soni bo‘yicha taqqoslash</h2>
          <div className="mt-4 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ROOMS_PRICE_DATA} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="rooms" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`$${v}`, '']} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="toshkent" name="Toshkent" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="samarqand" name="Samarqand" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="buxoro" name="Buxoro" fill="#6366F1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart All Regions */}
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#101D32]">
          <h2 className="font-display text-lg font-bold">Hududlar dinamikasi</h2>
          <div className="mt-4 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`$${v}`, '']} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {REGION_OPTIONS.map((r) => (
                  <Line
                    key={r.key}
                    type="monotone"
                    dataKey={r.key}
                    name={r.label}
                    stroke={r.color}
                    strokeWidth={r.key === region ? 3 : 1.7}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* District comparison table */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#101D32]">
        <div className="border-b border-[#E2E8F0] px-6 py-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold">Hududlar bo‘yicha jadval (demo)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs text-[#64748B] dark:border-slate-800 dark:text-slate-400">
                <th className="px-6 py-3 font-medium">Hudud</th>
                <th className="px-6 py-3 font-medium">Viloyat</th>
                <th className="px-6 py-3 text-right font-medium">O‘rtacha narx</th>
                <th className="px-6 py-3 text-right font-medium">Demo e’lonlar</th>
                <th className="px-6 py-3 text-right font-medium">Yillik o‘zgarish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
              {DISTRICTS_DATA.map((d) => (
                <tr key={d.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3.5 font-medium text-[#101D32] dark:text-white">{d.name}</td>
                  <td className="px-6 py-3.5 text-[#64748B] dark:text-slate-400">{d.region}</td>
                  <td className="px-6 py-3.5 text-right font-mono-tabular font-semibold">{formatUsd(d.avgPriceUsd)}</td>
                  <td className="px-6 py-3.5 text-right font-mono-tabular">{d.listingsCount} ta</td>
                  <td className="px-6 py-3.5 text-right font-mono-tabular text-emerald-600 dark:text-emerald-400">
                    +{d.changePercent}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
