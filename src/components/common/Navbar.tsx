import {
  BusFront,
  Compass,
  FileWarning,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Mic,
  Moon,
  SearchCheck,
  ShieldCheck,
  Sun,
  Ticket,
  Route as RouteIcon,
} from 'lucide-react';
import { LANGUAGE_OPTIONS, TRANSLATIONS } from '../../i18n/translations';
import type {
  AdminTab,
  AppMode,
  Language,
  PassengerTab,
  ThemeMode,
  UserAccount,
} from '../../types/transit';

interface NavbarProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  passengerTab: PassengerTab;
  onPassengerTabChange: (tab: PassengerTab) => void;
  adminTab: AdminTab;
  onAdminTabChange: (tab: AdminTab) => void;
  disruptedCount: number;
  openComplaintsCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  user: UserAccount;
  onLogout: () => void;
  voiceOpen: boolean;
  onToggleVoice: () => void;
}

export function Navbar({
  mode,
  onModeChange,
  passengerTab,
  onPassengerTabChange,
  adminTab,
  onAdminTabChange,
  disruptedCount,
  openComplaintsCount,
  theme,
  onToggleTheme,
  language,
  onLanguageChange,
  user,
  onLogout,
  voiceOpen,
  onToggleVoice,
}: NavbarProps) {
  const t = TRANSLATIONS[language] ?? TRANSLATIONS['en'];

  const passengerNav: {
    id: PassengerTab;
    label: string;
    icon: typeof Compass;
  }[] = [
      { id: 'planner', label: t.navPlan, icon: Compass },
      { id: 'routes', label: t.navRoutes, icon: MapPin },
      { id: 'report', label: t.navReport, icon: FileWarning },
      { id: 'track', label: t.navTrack, icon: SearchCheck },
    ];

  const adminNav: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
      { id: 'overview', label: t.navOverview, icon: LayoutDashboard },
      {
        id: 'routes',
        label: t.navRouteStatus,
        icon: RouteIcon,
        badge: disruptedCount > 0 ? disruptedCount : undefined,
      },
      {
        id: 'complaints',
        label: t.navQueue,
        icon: ListChecks,
        badge: openComplaintsCount > 0 ? openComplaintsCount : undefined,
      },
    ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main Row */}
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <button
            onClick={() => {
              onModeChange('passenger');
              onPassengerTabChange('planner');
            }}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none shrink-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#13293D] dark:bg-blue-600 text-white shadow-sm transition-transform group-hover:scale-[1.03]">
              <BusFront className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Route<span className="text-blue-700 dark:text-blue-400">Wise</span>
                </span>
                <span className="hidden 2xl:inline-flex rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-100 dark:border-blue-800/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Coimbatore
                </span>
              </div>
              <p className="hidden 2xl:block text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none">
                {mode === 'passenger'
                  ? t.brandSubtitlePassenger
                  : t.brandSubtitleAdmin}
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Main navigation"
          >
            {mode === 'passenger'
              ? passengerNav.map((item) => {
                const Icon = item.icon;
                const active = passengerTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onPassengerTabChange(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs xl:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </button>
                );
              })
              : adminNav.map((item) => {
                const Icon = item.icon;
                const active = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onAdminTabChange(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs xl:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${active
                      ? 'bg-slate-900 text-white dark:bg-blue-600 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${active
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                          }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
          </nav>

          {/* Right Controls: Language, Theme, Mode Switch, Account */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher */}
            <div
              className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5"
              title="Language"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => onLanguageChange(opt.code)}
                  className={`rounded-md px-1.5 sm:px-2 py-1 text-[11px] font-bold transition-all cursor-pointer ${language === opt.code
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  title={opt.label}
                >
                  {opt.short}
                </button>
              ))}
            </div>

            {/* Voice Assistant Trigger */}
            <button
              onClick={onToggleVoice}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                voiceOpen
                  ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700'
              }`}
              title="Voice Assistant"
              aria-label="Voice Assistant"
            >
              <Mic className="h-4 w-4" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title={theme === 'dark' ? t.themeLight : t.themeDark}
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Portal Mode Switcher */}
            <div className={`${user.role === 'admin' ? 'hidden sm:inline-flex' : 'hidden'} rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5`}>
              <button
                onClick={() => onModeChange('passenger')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${mode === 'passenger'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                <BusFront className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t.modeCommuter}</span>
              </button>
              <button
                onClick={() => onModeChange('admin')}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${mode === 'admin'
                  ? 'bg-[#13293D] dark:bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{t.modeAdmin}</span>
              </button>
            </div>

            {/* Active Pass Badge */}
            {user?.role === 'pass' && (<span
              className="hidden xl:inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
              title={user?.passId ?? ''}              >
              <Ticket className="h-3 w-3" />
              {t.passActive}
            </span>
            )}

            {/* Logout */}
            <button
              onClick={onLogout}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/50 dark:hover:text-red-300 dark:hover:border-red-800/70 transition-colors cursor-pointer"
              title={`${user.name} — ${t.signOut}`}
              aria-label={t.signOut}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden 2xl:inline">{t.signOut}</span>
            </button>
          </div>
        </div>

        {/* Tablet / Mobile Secondary Nav Strip */}
        <div className="flex lg:hidden items-center justify-between gap-2 overflow-x-auto pb-2.5 -mx-1 px-1">
          <div className="flex items-center gap-1">
            {mode === 'passenger'
              ? passengerNav.map((item) => {
                const Icon = item.icon;
                const active = passengerTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onPassengerTabChange(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })
              : adminNav.map((item) => {
                const Icon = item.icon;
                const active = adminTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onAdminTabChange(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${active
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </button>
                );
              })}
          </div>
          <button
            onClick={() =>
              onModeChange(mode === 'passenger' ? 'admin' : 'passenger')
            }
            className={`${user.role === 'admin' ? 'sm:hidden' : 'hidden'} shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200`}
          >
            {mode === 'passenger' ? t.modeAdmin : t.modeCommuter}
          </button>
        </div>
      </div>
    </header>
  );
}
