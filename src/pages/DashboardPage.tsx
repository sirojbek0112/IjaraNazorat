import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Clock,
  Edit3,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { PropertyCard } from '../components/cards/PropertyCard';
import { formatUsd } from '../utils/format';

type TabKey =
  | 'overview'
  | 'profile'
  | 'listings'
  | 'favorites'
  | 'recent'
  | 'notifications'
  | 'settings';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    user,
    loginDemo,
    logout,
    updateProfile,
    properties,
    deleteProperty,
    favorites,
    recentlyViewed,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationRead,
    clearNotifications,
    theme,
    toggleTheme,
    resetAllDemoData,
  } = useApp();

  const [tab, setTab] = useState<TabKey>('overview');
  const [nameInput, setNameInput] = useState(user?.name || 'Sardorbek Alimov');
  const [emailInput, setEmailInput] = useState(user?.email || 'demo@ijaranazorat.uz');
  const [phoneInput, setPhoneInput] = useState(user?.phone || '+998 90 123 45 67');
  const [bioInput, setBioInput] = useState(user?.bio || '');

  const myListings = useMemo(
    () => properties.filter((p) => p.isUserCreated),
    [properties]
  );

  const favProperties = useMemo(
    () => properties.filter((p) => favorites.includes(p.id)),
    [properties, favorites]
  );

  const recentProperties = useMemo(
    () =>
      recentlyViewed
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [recentlyViewed, properties]
  );

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      loginDemo(emailInput, nameInput);
    } else {
      updateProfile({
        name: nameInput,
        email: emailInput,
        phone: phoneInput,
        bio: bioInput,
      });
    }
  };

  const NAV_ITEMS: { id: TabKey; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Umumiy ko‘rinish', icon: LayoutDashboard },
    { id: 'profile', label: 'Shaxsiy ma’lumotlar', icon: UserIcon },
    { id: 'listings', label: 'Mening e’lonlarim', icon: Home, badge: myListings.length },
    { id: 'favorites', label: 'Sevimlilar', icon: Heart, badge: favProperties.length },
    { id: 'recent', label: 'So‘nggi ko‘rilganlar', icon: Clock },
    { id: 'notifications', label: 'Bildirishnomalar', icon: Bell, badge: unreadCount },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">
            Shaxsiy kabinet (demo)
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            {user ? `Salom, ${user.name}` : 'Demo kabinet'}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {!user && (
            <Link
              to="/login"
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#101D32]"
            >
              Kirish sahifasi
            </Link>
          )}
          <Link
            to="/create-listing"
            className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Yangi e’lon
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3 dark:border-slate-800 dark:bg-[#101D32]">
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors lg:w-full ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#64748B] hover:bg-slate-100 hover:text-[#101D32] dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                          active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {user && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="mt-2 hidden w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-50 lg:flex dark:hover:bg-rose-950/25"
                >
                  <LogOut className="h-4 w-4" />
                  Chiqish
                </button>
              )}
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">Mening e’lonlarim</p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums">{myListings.length}</p>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">Sevimlilar</p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums">{favProperties.length}</p>
                </div>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-[#101D32]">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">O‘qilmagan xabarlar</p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums">{unreadCount}</p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-[#101D32]">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">So‘nggi ko‘rilgan uylar</h2>
                  <button
                    type="button"
                    onClick={() => setTab('recent')}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Barchasi
                  </button>
                </div>
                {recentProperties.length === 0 ? (
                  <p className="mt-4 text-sm text-[#64748B]">Hali uy ko‘rilmagan.</p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {recentProperties.slice(0, 2).map((p) => (
                      <PropertyCard key={p.id} property={p} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={handleProfileSave}
              className="space-y-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#101D32]"
            >
              <h2 className="font-display text-xl font-bold">Shaxsiy ma’lumotlar</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                    To‘liq ism
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                  Email
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#64748B] dark:text-slate-400">
                  Qisqacha ma’lumot
                </label>
                <textarea
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-sm outline-none focus:border-[#2563EB] dark:border-slate-700 dark:bg-[#0B1220]"
                />
              </div>
              <button
                type="submit"
                className="btn-shine h-11 rounded-xl bg-[#2563EB] px-6 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Saqlash
              </button>
            </form>
          )}

          {tab === 'listings' && (
            <div className="space-y-4">
              {myListings.length === 0 ? (
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-12 text-center dark:border-slate-800 dark:bg-[#101D32]">
                  <h3 className="font-display text-lg font-bold">Siz hali e’lon joylashtirmadingiz</h3>
                  <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
                    7 bosqichli forma orqali o‘z demo e’loningizni yarating — u darhol katalogga
                    tushadi.
                  </p>
                  <Link
                    to="/create-listing"
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Birinchi e’lonni qo‘shish
                  </Link>
                </div>
              ) : (
                myListings.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#101D32]"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="h-20 w-28 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <Link
                          to={`/properties/${p.id}`}
                          className="font-display text-base font-bold hover:text-[#2563EB]"
                        >
                          {p.title}
                        </Link>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {p.district}, {p.region} · {formatUsd(p.priceMonthly)}/oy
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/create-listing?edit=${p.id}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Tahrirlash
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteProperty(p.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        O‘chirish
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'favorites' && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {favProperties.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-[#E2E8F0] bg-white p-12 text-center dark:border-slate-800 dark:bg-[#101D32]">
                  Sevimlilar ro‘yxati bo‘sh.
                </div>
              ) : (
                favProperties.map((p) => <PropertyCard key={p.id} property={p} />)
              )}
            </div>
          )}

          {tab === 'recent' && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {recentProperties.length === 0 ? (
                <div className="col-span-full rounded-3xl border border-[#E2E8F0] bg-white p-12 text-center dark:border-slate-800 dark:bg-[#101D32]">
                  So‘nggi ko‘rilgan uylar yo‘q.
                </div>
              ) : (
                recentProperties.map((p) => <PropertyCard key={p.id} property={p} />)
              )}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-[#101D32]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4 dark:border-slate-800">
                <h2 className="font-display text-lg font-bold">Bildirishnomalar</h2>
                <div className="flex gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[#2563EB] hover:underline"
                  >
                    Barchasini o‘qilgan qilish
                  </button>
                  <button
                    type="button"
                    onClick={clearNotifications}
                    className="text-slate-500 hover:text-rose-500"
                  >
                    Tozalash
                  </button>
                </div>
              </div>
              {notifications.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#64748B]">Bildirishnomalar yo‘q.</p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`cursor-pointer py-4 transition-opacity ${
                        n.read ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#101D32] dark:text-white">
                            {n.title}
                          </p>
                          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                            {n.message}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] text-[#64748B]">{n.createdAt}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-[#101D32]">
              <h2 className="font-display text-xl font-bold">Sozlamalar</h2>
              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold">Ko‘rinish rejimi</p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Hozirgi rejim: {theme === 'dark' ? 'Tungi (Dark)' : 'Yorug‘ (Light)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  Rejimni almashtirish
                </button>
              </div>
              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-semibold">Demo ma’lumotlarni tiklash</p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Barcha localStorage o‘zgarishlarini boshlang‘ich holatga qaytaradi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetAllDemoData}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/30"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tiklash
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
