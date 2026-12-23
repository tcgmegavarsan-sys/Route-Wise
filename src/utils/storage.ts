import type { BusRoute, Complaint, Language, ThemeMode } from '../types/transit';
import { INITIAL_ROUTES } from '../data/networkData';
import { SEED_COMPLAINTS } from '../data/seedComplaints';

const KEYS = {
  routes: 'routewise_cbe_routes_v2',
  complaints: 'routewise_cbe_complaints_v2',
  bookmarks: 'routewise_cbe_bookmarks_v2',
  myComplaintIds: 'routewise_cbe_my_ids_v2',
  theme: 'routewise_theme_v1',
  language: 'routewise_lang_v1',
  userId: 'routewise_user_id_v1',
} as const;

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore
  }
}

export function loadLanguage(): Language {
  try {
    const saved = localStorage.getItem(KEYS.language);
    if (saved === 'en' || saved === 'ta' || saved === 'hi') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(KEYS.language, lang);
  } catch {
    // ignore
  }
}

export function loadUserId(): string | null {
  try {
    return localStorage.getItem(KEYS.userId);
  } catch {
    return null;
  }
}

export function saveUserId(userId: string | null): void {
  try {
    if (userId) localStorage.setItem(KEYS.userId, userId);
    else localStorage.removeItem(KEYS.userId);
  } catch {
    // ignore
  }
}

export function loadRoutes(): BusRoute[] {
  try {
    const raw = localStorage.getItem(KEYS.routes);
    if (!raw) return INITIAL_ROUTES;
    const parsed = JSON.parse(raw) as BusRoute[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ROUTES;
  } catch {
    return INITIAL_ROUTES;
  }
}

export function saveRoutes(routes: BusRoute[]): void {
  try {
    localStorage.setItem(KEYS.routes, JSON.stringify(routes));
  } catch {
    // ignore quota errors
  }
}

export function loadComplaints(): Complaint[] {
  try {
    const raw = localStorage.getItem(KEYS.complaints);
    if (!raw) return SEED_COMPLAINTS;
    const parsed = JSON.parse(raw) as Complaint[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_COMPLAINTS;
  } catch {
    return SEED_COMPLAINTS;
  }
}

export function saveComplaints(complaints: Complaint[]): void {
  try {
    localStorage.setItem(KEYS.complaints, JSON.stringify(complaints));
  } catch {
    // ignore quota errors
  }
}

export function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.bookmarks);
    if (!raw) return ['r-1a', 'r-70'];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : ['r-1a', 'r-70'];
  } catch {
    return ['r-1a', 'r-70'];
  }
}

export function saveBookmarks(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.bookmarks, JSON.stringify(ids));
  } catch {
    // ignore quota errors
  }
}

export function loadMyComplaintIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.myComplaintIds);
    if (!raw) return ['RW-2026-1042', 'RW-2026-1041', 'RW-2026-1037'];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed)
      ? parsed
      : ['RW-2026-1042', 'RW-2026-1041', 'RW-2026-1037'];
  } catch {
    return ['RW-2026-1042', 'RW-2026-1041', 'RW-2026-1037'];
  }
}

export function saveMyComplaintIds(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.myComplaintIds, JSON.stringify(ids));
  } catch {
    // ignore quota errors
  }
}

export function resetDemoStorage(): void {
  try {
    localStorage.removeItem(KEYS.routes);
    localStorage.removeItem(KEYS.complaints);
    localStorage.removeItem(KEYS.bookmarks);
    localStorage.removeItem(KEYS.myComplaintIds);
  } catch {
    // ignore
  }
}

export function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  // Use fixed reference clock friendly fallback if user's OS date differs from 2026-12-22
  const now = Date.now();
  const diffMin = Math.floor((now - then) / 60000);
  if (Number.isNaN(diffMin)) return iso;
  if (diffMin >= 0 && diffMin < 1) return 'Just now';
  if (diffMin >= 1 && diffMin < 60) return `${diffMin}m ago`;
  if (diffMin >= 60 && diffMin < 1440) return `${Math.floor(diffMin / 60)}h ago`;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export function formatRupees(amount: number): string {
  const rounded = Math.round(amount);
  return `₹${rounded}`;
}

export function exportCsv(filename: string, rows: Record<string, string | number>[]): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
