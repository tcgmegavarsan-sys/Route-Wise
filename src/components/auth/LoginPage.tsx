import { useState } from 'react';
import {
  BusFront,
  Eye,
  EyeOff,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
  Ticket,
  UserCheck,
  Languages,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { DEMO_ACCOUNTS } from '../../data/accounts';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
} from '../../i18n/translations';
import type { Language, ThemeMode, UserAccount } from '../../types/transit';

interface LoginPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onLogin: (account: UserAccount) => void;
}

export function LoginPage({
  theme,
  onToggleTheme,
  language,
  onLanguageChange,
  onLogin,
}: LoginPageProps) {
  const t = TRANSLATIONS[language];
  const [email, setEmail] = useState('commuter@routewise.in');
  const [password, setPassword] = useState('pass123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    const found = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === cleaned && a.password === password
    );
    if (!found) {
      setError(t.loginError);
      return;
    }
    setError('');
    onLogin(found);
  };

  const handleQuickLogin = (account: UserAccount) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
    onLogin(account);
  };

  const getRoleIcon = (role: UserAccount['role']) => {
    if (role === 'pass') return Ticket;
    if (role === 'admin') return ShieldCheck;
    return UserCheck;
  };

  const getRoleColors = (role: UserAccount['role']) => {
    if (role === 'pass') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70';
    }
    if (role === 'admin') {
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/70';
    }
    return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/70';
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Utility Bar */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#13293D] dark:bg-blue-600 text-white shadow-sm">
            <BusFront className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold tracking-tight">
              Route<span className="text-blue-700 dark:text-blue-400">Wise</span>
            </span>
            <span className="rounded-full bg-blue-50 dark:bg-blue-950/70 border border-blue-100 dark:border-blue-800/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Coimbatore
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-xs">
            <Languages className="h-3.5 w-3.5 text-slate-400 ml-1.5 mr-0.5 hidden sm:block" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLanguageChange(opt.code)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                  language === opt.code
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={theme === 'dark' ? t.themeLight : t.themeDark}
            aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main Split Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg overflow-hidden">
          {/* Left Hero Column */}
          <div className="lg:col-span-5 relative bg-gradient-to-br from-[#0F2537] via-[#13293D] to-[#1E3A8A] p-8 sm:p-10 text-white flex flex-col justify-between gap-8 overflow-hidden">
            {/* Decorative Subtle Route Lines */}
            <svg
              className="pointer-events-none absolute -bottom-10 -right-10 w-72 h-72 opacity-15"
              viewBox="0 0 200 200"
              fill="none"
            >
              <path
                d="M10 170 L65 115 L125 115 L185 45"
                stroke="#38BDF8"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M15 80 L95 80 L130 140 L190 140"
                stroke="#34D399"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="10 8"
              />
              <circle cx="65" cy="115" r="7" fill="#FFFFFF" />
              <circle cx="125" cy="115" r="7" fill="#FFFFFF" />
              <circle cx="95" cy="80" r="6" fill="#FFFFFF" />
            </svg>

            <div className="space-y-4 relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-100">
                <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                {t.loginBadge}
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                {t.loginTitle}
              </h1>
              <p className="text-sm text-blue-100/85 leading-relaxed">
                {t.loginSubtitle}
              </p>
            </div>

            <div className="space-y-3 relative z-10">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5 backdrop-blur-xs">
                  <div className="text-2xl font-extrabold tabular-nums">8</div>
                  <div className="text-[11px] text-blue-100/80 font-medium">
                    City Bus Corridors
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5 backdrop-blur-xs">
                  <div className="text-2xl font-extrabold tabular-nums">27</div>
                  <div className="text-[11px] text-blue-100/80 font-medium">
                    Coimbatore Stops
                  </div>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-blue-100/90 pt-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Direct & 1-transfer routes with ₹ fares</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-300 shrink-0" />
                  <span>Delay & cancellation alerts before you wait</span>
                </li>
                <li className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-sky-300 shrink-0" />
                  <span>Monthly Bus Pass & Complaint Tracking IDs</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Form + Demo Accounts */}
          <div className="lg:col-span-7 p-6 sm:p-9 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.loginEmail}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="commuter@routewise.in"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.loginPassword}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/80 pl-4 pr-11 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                {t.loginButton}
              </button>
            </form>

            {/* Demo Accounts */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.loginDemoHeading}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.loginDemoSub}
                </p>
              </div>

              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((account) => {
                  const Icon = getRoleIcon(account.role);
                  return (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => handleQuickLogin(account)}
                      className="w-full group rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:border-blue-400 dark:hover:border-blue-500 p-3.5 text-left transition-[border-color,box-shadow] cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${getRoleColors(
                              account.role
                            )}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {account.roleLabel}
                              </span>
                              {account.passId && (
                                <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                                  {account.passId}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {account.description}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                              <span>{account.email}</span>
                              <span className="text-slate-400 dark:text-slate-500">|</span>
                              <span>pw: <strong>{account.password}</strong></span>
                            </div>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-400 group-hover:bg-blue-700 group-hover:text-white group-hover:border-blue-700 transition-colors shrink-0">
                          {t.loginUseAccount}
                          <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
