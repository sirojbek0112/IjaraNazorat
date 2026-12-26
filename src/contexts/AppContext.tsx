import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_PROPERTIES } from '../data/properties';
import { storage } from '../services/storage';
import type {
  DemoNotification,
  Property,
  ReportSubmission,
  ToastMessage,
  User,
} from '../types';
import { getInitials } from '../utils/format';

const DEFAULT_NOTIFICATIONS: DemoNotification[] = [
  {
    id: 'notif-1',
    title: 'Xush kelibsiz — IjaraNazorat Demo',
    message:
      'Barcha e’lonlar, narxlar tahlili va shartnoma namunalari frontend demo rejimida localStorage orqali ishlaydi.',
    createdAt: 'Bugun',
    read: false,
    type: 'info',
  },
  {
    id: 'notif-2',
    title: 'Past narx ogohlantirishi',
    message:
      'Chilonzor tumanidagi demo e’lon ($230) o‘rtacha bozor ko‘rsatkichidan 51% past ekani aniqlandi.',
    createdAt: 'Kecha',
    read: false,
    type: 'warning',
  },
];

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  properties: Property[];
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'viewsCount'>) => Property;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  recentlyViewed: string[];
  recordView: (id: string) => void;
  user: User | null;
  loginDemo: (emailOrPhone: string, name?: string, isDemoGoogle?: boolean) => void;
  registerDemo: (data: { name: string; email: string; phone: string; role: 'ijarachi' | 'uy_egasi' }) => void;
  updateProfile: (patch: Partial<User>) => void;
  logout: () => void;
  notifications: DemoNotification[];
  unreadCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  reports: ReportSubmission[];
  submitReport: (report: Omit<ReportSubmission, 'id' | 'createdAt' | 'status'>) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetAllDemoData: () => void;
  introReplayKey: number;
  replayIntro: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storage.getTheme());
  const [properties, setProperties] = useState<Property[]>(() =>
    storage.getProperties(INITIAL_PROPERTIES)
  );
  const [favorites, setFavorites] = useState<string[]>(() => storage.getFavorites());
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => storage.getRecent());
  const [user, setUser] = useState<User | null>(() => storage.getUser());
  const [notifications, setNotifications] = useState<DemoNotification[]>(() =>
    storage.getNotifications(DEFAULT_NOTIFICATIONS)
  );
  const [reports, setReports] = useState<ReportSubmission[]>(() => storage.getReports());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [introReplayKey, setIntroReplayKey] = useState(0);

  // Sync theme with <html class="dark">
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storage.saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    storage.saveProperties(properties);
  }, [properties]);

  useEffect(() => {
    storage.saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    storage.saveRecent(recentlyViewed);
  }, [recentlyViewed]);

  useEffect(() => {
    storage.saveUser(user);
  }, [user]);

  useEffect(() => {
    storage.saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    storage.saveReports(reports);
  }, [reports]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      return next;
    });
  }, []);

  const addNotification = useCallback(
    (title: string, message: string, type: DemoNotification['type'] = 'info') => {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title,
          message,
          createdAt: 'Hozirgina',
          read: false,
          type,
        },
        ...prev,
      ]);
    },
    []
  );

  const addProperty = useCallback(
    (data: Omit<Property, 'id' | 'createdAt' | 'viewsCount'>) => {
      const created: Property = {
        ...data,
        id: `user-${Date.now()}`,
        isUserCreated: true,
        createdAt: new Date().toISOString().slice(0, 10),
        viewsCount: 1,
      };
      setProperties((prev) => [created, ...prev]);
      addNotification(
        'Yangi e’lon joylashtirildi',
        `“${created.title}” katalogga qo‘shildi (localStorage).`,
        'success'
      );
      pushToast({
        title: 'E’lon muvaffaqiyatli saqlandi',
        description: 'Endi u katalog va xaritada ko‘rinadi.',
        variant: 'success',
      });
      return created;
    },
    [addNotification, pushToast]
  );

  const updateProperty = useCallback(
    (id: string, patch: Partial<Property>) => {
      setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      pushToast({
        title: 'O‘zgarishlar saqlandi',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const deleteProperty = useCallback(
    (id: string) => {
      setProperties((prev) => prev.filter((p) => p.id !== id));
      setFavorites((prev) => prev.filter((fid) => fid !== id));
      setRecentlyViewed((prev) => prev.filter((rid) => rid !== id));
      pushToast({
        title: 'E’lon o‘chirildi',
        description: 'Ro‘yxat localStorage’dan yangilandi.',
        variant: 'info',
      });
    },
    [pushToast]
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
        pushToast({
          title: exists ? 'Sevimlilardan olib tashlandi' : 'Sevimlilarga qo‘shildi',
          variant: exists ? 'info' : 'success',
        });
        return next;
      });
    },
    [pushToast]
  );

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const recordView = useCallback((id: string) => {
    setRecentlyViewed((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
  }, []);

  const loginDemo = useCallback(
    (emailOrPhone: string, name?: string, isDemoGoogle?: boolean) => {
      const displayName = name || (isDemoGoogle ? 'Demo Google Foydalanuvchi' : 'Sardorbek Alimov');
      const nextUser: User = {
        id: 'user-demo-1',
        name: displayName,
        email: emailOrPhone.includes('@') ? emailOrPhone : 'demo@ijaranazorat.uz',
        phone: emailOrPhone.includes('@') ? '+998 90 123 45 67' : emailOrPhone,
        role: 'uy_egasi',
        joinedAt: '2026-yil dekabr',
        avatarInitials: getInitials(displayName),
        bio: 'Toshkent bo‘ylab uzoq muddatli ijara e’lonlarini kuzatuvchi demo profil.',
        isDemoGoogle,
      };
      setUser(nextUser);
      pushToast({
        title: `Xush kelibsiz, ${nextUser.name}!`,
        description: 'Demo hisobga kirish amalga oshirildi.',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const registerDemo = useCallback(
    (data: { name: string; email: string; phone: string; role: 'ijarachi' | 'uy_egasi' }) => {
      const nextUser: User = {
        id: `user-${Date.now()}`,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        joinedAt: '2026-yil dekabr',
        avatarInitials: getInitials(data.name),
        bio:
          data.role === 'uy_egasi'
            ? 'Xonadon egasi (demo profil).'
            : 'Yangi xonadon izlovchi ijarachi (demo profil).',
      };
      setUser(nextUser);
      addNotification(
        'Demo profil yaratildi',
        'Shaxsiy kabinet va e’lon boshqaruvi ochildi.',
        'success'
      );
      pushToast({
        title: 'Ro‘yxatdan o‘tish muvaffaqiyatli',
        description: 'Profil localStorage’da saqlandi.',
        variant: 'success',
      });
    },
    [addNotification, pushToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<User>) => {
      setUser((prev) => {
        if (!prev) return null;
        const name = patch.name ?? prev.name;
        return {
          ...prev,
          ...patch,
          avatarInitials: getInitials(name),
        };
      });
      pushToast({
        title: 'Profil ma’lumotlari yangilandi',
        variant: 'success',
      });
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    pushToast({
      title: 'Hisobdan chiqildi',
      variant: 'info',
    });
  }, [pushToast]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const submitReport = useCallback(
    (report: Omit<ReportSubmission, 'id' | 'createdAt' | 'status'>) => {
      const created: ReportSubmission = {
        ...report,
        id: `rep-${Date.now()}`,
        createdAt: new Date().toLocaleDateString('uz-UZ'),
        status: 'qabul_qilindi',
      };
      setReports((prev) => [created, ...prev]);
      addNotification(
        'Shikoyat qabul qilindi (demo)',
        `“${report.propertyTitle}” bo‘yicha murojaat saqlandi.`,
        'warning'
      );
      pushToast({
        title: 'Murojaatingiz qabul qilindi',
        description: 'Ishonchlilik markazi ro‘yxatiga qo‘shildi.',
        variant: 'success',
      });
    },
    [addNotification, pushToast]
  );

  const resetAllDemoData = useCallback(() => {
    storage.clearAllDemoData();
    setProperties(INITIAL_PROPERTIES);
    setFavorites(['prop-101', 'prop-102']);
    setRecentlyViewed(['prop-101', 'prop-103']);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setReports([]);
    setUser(null);
    pushToast({
      title: 'Demo ma’lumotlar tiklandi',
      variant: 'info',
    });
  }, [pushToast]);

  const replayIntro = useCallback(() => {
    storage.clearIntroSeen();
    setIntroReplayKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      properties,
      addProperty,
      updateProperty,
      deleteProperty,
      favorites,
      toggleFavorite,
      isFavorite,
      recentlyViewed,
      recordView,
      user,
      loginDemo,
      registerDemo,
      updateProfile,
      logout,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      markNotificationRead,
      clearNotifications,
      reports,
      submitReport,
      toasts,
      pushToast,
      dismissToast,
      resetAllDemoData,
      introReplayKey,
      replayIntro,
    }),
    [
      theme,
      toggleTheme,
      properties,
      addProperty,
      updateProperty,
      deleteProperty,
      favorites,
      toggleFavorite,
      isFavorite,
      recentlyViewed,
      recordView,
      user,
      loginDemo,
      registerDemo,
      updateProfile,
      logout,
      notifications,
      unreadCount,
      markAllNotificationsRead,
      markNotificationRead,
      clearNotifications,
      reports,
      submitReport,
      toasts,
      pushToast,
      dismissToast,
      resetAllDemoData,
      introReplayKey,
      replayIntro,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
