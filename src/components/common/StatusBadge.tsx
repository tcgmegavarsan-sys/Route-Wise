import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  GitBranch,
  XCircle,
  Search,
  Wrench,
  Inbox,
  Ban,
} from 'lucide-react';
import { TRANSLATIONS } from '../../i18n/translations';
import type {
  ComplaintStatus,
  Language,
  ServiceStatus,
  Severity,
} from '../../types/transit';

export function ServiceStatusBadge({
  status,
  delayMinutes = 0,
  compact = false,
  language = 'en',
}: {
  status: ServiceStatus;
  delayMinutes?: number;
  compact?: boolean;
  language?: Language;
}) {
  const t = TRANSLATIONS[language];
  const configs: Record<
    ServiceStatus,
    { label: string; classes: string; icon: typeof CheckCircle2 }
  > = {
    on_time: {
      label: t.statusOnTime,
      classes:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
      icon: CheckCircle2,
    },
    delayed: {
      label: delayMinutes > 0 ? `${t.statusDelayed} +${delayMinutes}m` : t.statusDelayed,
      classes:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
      icon: Clock,
    },
    cancelled: {
      label: t.statusCancelled,
      classes:
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/70',
      icon: XCircle,
    },
    diverted: {
      label: delayMinutes > 0 ? `${t.statusDiverted} +${delayMinutes}m` : t.statusDiverted,
      classes:
        'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70',
      icon: GitBranch,
    },
  };

  const cfg = configs[status];
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${cfg.classes} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
      <span className="tabular-nums">{cfg.label}</span>
    </span>
  );
}

export function ComplaintStatusBadge({
  status,
  language = 'en',
}: {
  status: ComplaintStatus;
  language?: Language;
}) {
  const t = TRANSLATIONS[language];
  const configs: Record<
    ComplaintStatus,
    { label: string; classes: string; icon: typeof Inbox }
  > = {
    submitted: {
      label: t.cStatusSubmitted,
      classes:
        'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      icon: Inbox,
    },
    under_review: {
      label: t.cStatusReview,
      classes:
        'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70',
      icon: Search,
    },
    in_progress: {
      label: t.cStatusProgress,
      classes:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
      icon: Wrench,
    },
    resolved: {
      label: t.cStatusResolved,
      classes:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
      icon: CheckCircle2,
    },
    dismissed: {
      label: t.cStatusDismissed,
      classes:
        'bg-stone-100 text-stone-600 border-stone-200 dark:bg-stone-900 dark:text-stone-400 dark:border-stone-700',
      icon: Ban,
    },
  };

  const cfg = configs[status];
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {cfg.label}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const configs: Record<Severity, { label: string; classes: string }> = {
    low: {
      label: 'Minor',
      classes:
        'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    },
    medium: {
      label: 'Moderate',
      classes:
        'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70',
    },
    high: {
      label: 'Urgent',
      classes:
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/70',
    },
  };
  const cfg = configs[severity];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide whitespace-nowrap ${cfg.classes}`}
    >
      {severity === 'high' && <AlertTriangle className="h-3 w-3" />}
      {cfg.label}
    </span>
  );
}

export function RoutePill({
  code,
  color,
  size = 'md',
}: {
  code: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizing =
    size === 'sm'
      ? 'min-w-[26px] h-5 px-1.5 text-[11px] rounded'
      : size === 'lg'
        ? 'min-w-[40px] h-8 px-2.5 text-sm rounded-lg'
        : 'min-w-[32px] h-6 px-2 text-xs rounded-md';

  return (
    <span
      style={{ backgroundColor: color }}
      className={`inline-flex items-center justify-center font-mono font-bold text-white shadow-xs shrink-0 ${sizing}`}
    >
      {code}
    </span>
  );
}
