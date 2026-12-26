import type { DemoNotification, Property, ReportSubmission, User } from '../types';

const KEYS = {
  properties: 'ijara_nazorat_properties_v1',
  favorites: 'ijara_nazorat_favorites_v1',
  recent: 'ijara_nazorat_recent_v1',
  theme: 'ijara_nazorat_theme_v1',
  user: 'ijara_nazorat_user_v1',
  notifications: 'ijara_nazorat_notifications_v1',
  reports: 'ijara_nazorat_reports_v1',
  introSeen: 'ijara_nazorat_intro_seen_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully in demo mode
  }
}

export const storage = {
  getProperties: (fallback: Property[]) => readJson<Property[]>(KEYS.properties, fallback),
  saveProperties: (items: Property[]) => writeJson(KEYS.properties, items),

  getFavorites: () => readJson<string[]>(KEYS.favorites, ['prop-101', 'prop-102']),
  saveFavorites: (ids: string[]) => writeJson(KEYS.favorites, ids),

  getRecent: () => readJson<string[]>(KEYS.recent, ['prop-101', 'prop-103']),
  saveRecent: (ids: string[]) => writeJson(KEYS.recent, ids),

  getTheme: (): 'light' | 'dark' => {
    try {
      const val = localStorage.getItem(KEYS.theme);
      if (val === 'dark' || val === 'light') return val;
      return 'light';
    } catch {
      return 'light';
    }
  },
  saveTheme: (theme: 'light' | 'dark') => {
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      // ignore
    }
  },

  getUser: () => readJson<User | null>(KEYS.user, null),
  saveUser: (user: User | null) => {
    if (!user) {
      try {
        localStorage.removeItem(KEYS.user);
      } catch {
        // ignore
      }
      return;
    }
    writeJson(KEYS.user, user);
  },

  getNotifications: (fallback: DemoNotification[]) =>
    readJson<DemoNotification[]>(KEYS.notifications, fallback),
  saveNotifications: (items: DemoNotification[]) => writeJson(KEYS.notifications, items),

  getReports: () => readJson<ReportSubmission[]>(KEYS.reports, []),
  saveReports: (items: ReportSubmission[]) => writeJson(KEYS.reports, items),

  hasSeenIntro: () => {
    try {
      return sessionStorage.getItem(KEYS.introSeen) === '1';
    } catch {
      return true;
    }
  },
  markIntroSeen: () => {
    try {
      sessionStorage.setItem(KEYS.introSeen, '1');
    } catch {
      // ignore
    }
  },
  clearIntroSeen: () => {
    try {
      sessionStorage.removeItem(KEYS.introSeen);
    } catch {
      // ignore
    }
  },

  clearAllDemoData: () => {
    try {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
  },
};
