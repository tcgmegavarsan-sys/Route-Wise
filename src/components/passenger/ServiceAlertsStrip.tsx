import { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { TRANSLATIONS } from '../../i18n/translations';
import { getRouteName } from '../../i18n/networkLabels';
import type { BusRoute, Language } from '../../types/transit';
import { RoutePill, ServiceStatusBadge } from '../common/StatusBadge';

interface ServiceAlertsStripProps {
  routes: BusRoute[];
  language: Language;
  onInspectRoute: (routeId: string) => void;
}

export function ServiceAlertsStrip({
  routes,
  language,
  onInspectRoute,
}: ServiceAlertsStripProps) {
  const t = TRANSLATIONS[language];
  const [expanded, setExpanded] = useState(false);
  const disrupted = routes.filter((r) => r.status !== 'on_time');

  if (disrupted.length === 0) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/40 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {routes.length} {t.allOnSchedule}
          </span>
        </div>
        <span className="text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80 hidden sm:inline tabular-nums">
          {t.sampleData}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/35 shadow-xs overflow-hidden">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-amber-950 dark:text-amber-200">
                {disrupted.length} {t.activeAdvisories}
              </span>
              <div className="flex items-center gap-1">
                {disrupted.map((r) => (
                  <RoutePill key={r.id} code={r.code} color={r.color} size="sm" />
                ))}
              </div>
            </div>
            <p className="text-xs text-amber-900/80 dark:text-amber-200/75 truncate mt-0.5">
              {disrupted
                .map(
                  (r) =>
                    `${r.code}: ${
                      r.status === 'cancelled'
                        ? t.statusCancelled
                        : r.status === 'delayed'
                          ? `+${r.delayMinutes}m`
                          : t.statusDiverted
                    }`
                )
                .join(' · ')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 shrink-0">
          <span>{expanded ? t.hideDetails : t.viewDetails}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-amber-200/80 dark:border-amber-800/60 bg-white/90 dark:bg-slate-900/90 divide-y divide-slate-100 dark:divide-slate-800">
          {disrupted.map((route) => (
            <div
              key={route.id}
              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <RoutePill code={route.code} color={route.color} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {getRouteName(route, language)}
                    </span>
                    <ServiceStatusBadge
                      status={route.status}
                      delayMinutes={route.delayMinutes}
                      language={language}
                      compact
                    />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {route.advisoryMessage}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onInspectRoute(route.id)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0 self-start sm:self-center cursor-pointer"
              >
                {t.navRoutes}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
