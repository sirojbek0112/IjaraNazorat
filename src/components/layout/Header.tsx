import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Moon, Plus, Sun, User as UserIcon, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { BrandLogo } from '../common/BrandLogo';

const PRIMARY_NAV = [
  { to: '/', label: 'Bosh sahifa' },
  { to: '/properties', label: 'Uylar' },
  { to: '/map', label: 'Xarita' },
  { to: '/analytics', label: 'Narxlar' },
  { to: '/trust', label: 'Ishonchlilik' },
  { to: '/documents', label: 'Hujjatlar' },
];

export function Header() {
  const { pathname } = useLocation();
  const { theme, toggleTheme, favorites, user, unreadCount } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomeHero = pathname === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
          scrolled ? 'px-3 pt-2.5 sm:px-5 sm:pt-3' : 'px-0 pt-0'
        }`}
      >
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled
              ? 'max-w-[1320px] rounded-2xl border border-[#E2E8F0]/80 bg-white/82 px-4 py-2.5 shadow-lg shadow-[#101D32]/6 backdrop-blur-xl sm:px-6 dark:border-slate-700/60 dark:bg-[#0E182B]/84'
              : isHomeHero
                ? 'max-w-[1400px] border-b border-white/10 bg-transparent px-4 py-4 sm:px-8'
                : 'max-w-full border-b border-[#E2E8F0] bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-8 dark:border-slate-800 dark:bg-[#0B1220]/90'
          }`}
        >
          {/* Zone 1: Brand wordmark */}
          <Link
            to="/"
            className={`group flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold tracking-tight transition-colors ${
              isHomeHero ? 'text-white' : 'text-[#101D32] dark:text-white'
            }`}
          >
            <span className="transition-transform duration-300 group-hover:rotate-3">
              <BrandLogo size={28} />
            </span>
            <span>IjaraNazorat</span>
          </Link>

          {/* Zone 2: Clean typographic nav links with animated active indicator */}
          <nav
            aria-label="Asosiy navigatsiya"
            className="hidden items-center gap-1 lg:flex"
          >
            {PRIMARY_NAV.map((item) => {
              const active =
                item.to === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative whitespace-nowrap shrink-0 px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                    active
                      ? isHomeHero
                        ? 'text-white'
                        : 'text-[#101D32] dark:text-white'
                      : isHomeHero
                        ? 'text-white/78 hover:text-white'
                        : 'text-[#64748B] hover:text-[#101D32] dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute right-3 bottom-0 left-3 h-[2px] rounded-full ${
                        isHomeHero
                          ? 'bg-gradient-to-r from-blue-400 to-emerald-400'
                          : 'bg-gradient-to-r from-[#2563EB] to-[#10B981]'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              to="/favorites"
              aria-label="Sevimlilar"
              className={`relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                isHomeHero
                  ? 'text-white/85 hover:bg-white/12 hover:text-white'
                  : 'text-[#64748B] hover:bg-slate-100 hover:text-[#101D32] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Heart className="h-[18px] w-[18px]" />
              {favorites.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {favorites.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Yorug‘ rejim' : 'Tungi rejim'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                isHomeHero
                  ? 'text-white/85 hover:bg-white/12 hover:text-white'
                  : 'text-[#64748B] hover:bg-slate-100 hover:text-[#101D32] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <motion.span
                key={theme}
                initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
              >
                {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
              </motion.span>
            </button>

            <Link
              to={user ? '/dashboard' : '/login'}
              className={`hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-colors sm:inline-flex ${
                isHomeHero
                  ? 'text-white/90 hover:bg-white/12'
                  : 'text-[#101D32] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <UserIcon className="h-4 w-4" />
              <span>{user ? 'Kabinet' : 'Kirish'}</span>
              {user && unreadCount > 0 && (
                <span className="ml-0.5 text-[11px] font-semibold text-[#2563EB] tabular-nums dark:text-blue-400">
                  ({unreadCount})
                </span>
              )}
            </Link>

            <Link
              to="/create-listing"
              className="btn-shine hidden h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#2563EB] px-4 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              E’lon berish
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menyu"
              className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors lg:hidden ${
                isHomeHero
                  ? 'text-white hover:bg-white/12'
                  : 'text-[#101D32] hover:bg-slate-100 dark:text-white dark:hover:bg-slate-800'
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </motion.div>
      </header>

      {/* Mobile animated drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#0B1220]/55 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-0 right-0 flex h-full w-full max-w-xs flex-col border-l border-[#E2E8F0] bg-white p-6 pt-20 shadow-2xl dark:border-slate-800 dark:bg-[#0B1220]"
            >
              <nav className="flex flex-col gap-1">
                {PRIMARY_NAV.map((item, idx) => {
                  const active =
                    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
                  return (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * idx }}
                    >
                      <Link
                        to={item.to}
                        className={`block rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                          active
                            ? 'bg-[#2563EB]/10 text-[#2563EB] dark:bg-blue-500/15 dark:text-blue-400'
                            : 'text-[#101D32] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                })}
                <Link
                  to="/favorites"
                  className="block rounded-xl px-4 py-3 text-base font-medium text-[#101D32] hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70"
                >
                  Sevimlilar ({favorites.length})
                </Link>
              </nav>

              <div className="mt-auto flex flex-col gap-2.5 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
                <Link
                  to={user ? '/dashboard' : '/login'}
                  className="flex h-11 items-center justify-center rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#101D32] dark:border-slate-700 dark:text-white"
                >
                  {user ? 'Shaxsiy kabinet' : 'Kirish / Ro‘yxatdan o‘tish'}
                </Link>
                <Link
                  to="/create-listing"
                  className="flex h-11 items-center justify-center rounded-xl bg-[#2563EB] text-sm font-semibold text-white"
                >
                  + E’lon joylashtirish
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
