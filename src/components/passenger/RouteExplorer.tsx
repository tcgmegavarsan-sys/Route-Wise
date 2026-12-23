import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Clock,
  Flag,
  Search,
  CheckCircle2,
  Users,
  IndianRupee,
} from 'lucide-react';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  getRouteDirection,
  getRouteName,
  getStopName,
  HUB_TAG,
} from '../../i18n/networkLabels';
import type {
  BusRoute,
  Language,
  ServiceStatus,
  Stop,
  ThemeMode,
  UserAccount,
} from '../../types/transit';
import { STOP_MAP } from '../../data/networkData';
import {
  formatMinutesToTime,
  getDeparturesAtStop,
  parseTimeToMinutes,
} from '../../utils/journeyPlanner';
import { RoutePill, ServiceStatusBadge } from '../common/StatusBadge';
import { SchematicMap } from './SchematicMap';

interface RouteExplorerProps {
  routes: BusRoute[];
  stops: Stop[];
  selectedRouteId: string;
  theme: ThemeMode;
  language: Language;
  user: UserAccount;
  onSelectRouteId: (routeId: string) => void;
  bookmarks: string[];
  onToggleBookmark: (routeId: string) => void;
  onReportRoute: (routeId: string, stopId?: string) => void;
}

export function RouteExplorer({
  routes,
  stops,
  selectedRouteId,
  theme,
  language,
  user,
  onSelectRouteId,
  bookmarks,
  onToggleBookmark,
  onReportRoute,
}: RouteExplorerProps) {
  const t = TRANSLATIONS[language];
  const hasPass = user.role === 'pass';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'disrupted' | 'saved' | ServiceStatus>('all');
  const [refTime, setRefTime] = useState('10:00');

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((r) => {
      if (statusFilter === 'disrupted' && r.status === 'on_time') return false;
      if (statusFilter === 'saved' && !bookmarks.includes(r.id)) return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'disrupted' &&
        statusFilter !== 'saved' &&
        r.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      const matchesStop = r.stops.some((s) => {
        const stop = STOP_MAP[s.stopId];
        return (
          stop?.name.toLowerCase().includes(q) ||
          getStopName(s.stopId, language).toLowerCase().includes(q)
        );
      });
      return (
        r.code.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        getRouteName(r, language).toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        matchesStop
      );
    });
  }, [routes, search, statusFilter, bookmarks, language]);

  const activeRoute =
    routes.find((r) => r.id === selectedRouteId) ??
    filteredRoutes[0] ??
    routes[0];

  const refMinutes = parseTimeToMinutes(refTime);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.routesTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.routesSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.showTimesAfter}
          </span>
          <input
            type="time"
            value={refTime}
            onChange={(e) => setRefTime(e.target.value || '10:00')}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white tabular-nums focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchRoutePlaceholder}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: t.allRoutes },
                { id: 'disrupted', label: t.disrupted },
                { id: 'saved', label: t.saved },
                { id: 'on_time', label: t.onTimeFilter },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {filteredRoutes.map((route) => {
              const isSelected = activeRoute?.id === route.id;
              return (
                <button
                  key={route.id}
                  onClick={() => onSelectRouteId(route.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/35 ring-2 ring-blue-500/15 shadow-xs'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RoutePill code={route.code} color={route.color} />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {getRouteName(route, language)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {getRouteDirection(route, language)}
                        </div>
                      </div>
                    </div>
                    <ServiceStatusBadge
                      status={route.status}
                      delayMinutes={route.delayMinutes}
                      language={language}
                      compact
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {hasPass ? t.freeWithPass : `₹${Math.round(route.fare)}`} · {route.frequencyMinutes.peak}m peak
                    </span>
                    <span
                      className={`font-semibold ${
                        route.reliabilityPct >= 90
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : route.reliabilityPct >= 80
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {route.reliabilityPct}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail */}
        {activeRoute && (
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <RoutePill code={activeRoute.code} color={activeRoute.color} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {getRouteName(activeRoute, language)}
                      </h2>
                      <ServiceStatusBadge
                        status={activeRoute.status}
                        delayMinutes={activeRoute.delayMinutes}
                        language={language}
                      />
                    </div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                      {getRouteDirection(activeRoute, language)} · {activeRoute.depot}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
                      {activeRoute.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onToggleBookmark(activeRoute.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      bookmarks.includes(activeRoute.id)
                        ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        bookmarks.includes(activeRoute.id) ? 'fill-current' : ''
                      }`}
                    />
                    {bookmarks.includes(activeRoute.id) ? t.saved : t.save}
                  </button>
                  <button
                    onClick={() => onReportRoute(activeRoute.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {t.reportProblem}
                  </button>
                </div>
              </div>

              <div
                className={`rounded-xl border px-4 py-3 flex items-start gap-2.5 text-sm ${
                  activeRoute.status === 'on_time'
                    ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                    : activeRoute.status === 'cancelled'
                      ? 'border-red-200 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/40 text-red-900 dark:text-red-200'
                      : activeRoute.status === 'diverted'
                        ? 'border-violet-200 dark:border-violet-800/70 bg-violet-50/70 dark:bg-violet-950/40 text-violet-900 dark:text-violet-200'
                        : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                }`}
              >
                {activeRoute.status === 'on_time' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <p className="font-semibold text-xs uppercase tracking-wider opacity-80">
                    {t.serviceAdvisory}
                  </p>
                  <p className="text-sm leading-snug">{activeRoute.advisoryMessage}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> {t.serviceHours}
                  </div>
                  <div className="text-sm font-bold font-mono text-slate-900 dark:text-white mt-1 tabular-nums">
                    {activeRoute.operatingHours.firstDeparture}–{activeRoute.operatingHours.lastDeparture}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.peakFrequency}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {activeRoute.frequencyMinutes.peak} min
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Users className="h-3 w-3" /> {t.dailyRiders}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {activeRoute.dailyRidership.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 p-3">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <IndianRupee className="h-3 w-3" /> {t.standardFare}
                  </div>
                  <div
                    className={`text-sm font-bold mt-1 tabular-nums ${
                      hasPass
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {hasPass ? t.freeWithPass : `₹${Math.round(activeRoute.fare)}`}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/50">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.stopSequence}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {activeRoute.stops.length} stops ·{' '}
                  {activeRoute.stops[activeRoute.stops.length - 1].offsetMinutes} min
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-x-auto">
                {activeRoute.stops.map((rs, idx) => {
                  const stop = STOP_MAP[rs.stopId];
                  const deps = getDeparturesAtStop(activeRoute, idx, refMinutes, 4, false);
                  const isFirst = idx === 0;
                  const isLast = idx === activeRoute.stops.length - 1;

                  return (
                    <div
                      key={rs.stopId}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className="h-3 w-3 rounded-full border-2 shrink-0"
                          style={{
                            borderColor: activeRoute.color,
                            backgroundColor: isFirst || isLast ? activeRoute.color : 'transparent',
                          }}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {stop ? getStopName(stop, language) : rs.stopId}
                            </span>
                            {stop?.isHub && (
                              <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                                {HUB_TAG[language]}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {rs.platform} · +{rs.offsetMinutes} min · {stop?.zone}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pl-6 sm:pl-0">
                        {deps.map((depMin, dIdx) => {
                          const adj =
                            activeRoute.status === 'delayed' ||
                            activeRoute.status === 'diverted'
                              ? activeRoute.delayMinutes
                              : 0;
                          const isCancelledFirst =
                            activeRoute.status === 'cancelled' && dIdx === 0;
                          return (
                            <span
                              key={`${rs.stopId}-${dIdx}`}
                              className={`rounded-lg border px-2 py-1 text-xs font-mono font-semibold tabular-nums ${
                                isCancelledFirst
                                  ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300 line-through'
                                  : dIdx === 0 && adj > 0
                                    ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                                    : dIdx === 0
                                      ? 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {formatMinutesToTime(depMin + adj)}
                            </span>
                          );
                        })}
                        <button
                          onClick={() => onReportRoute(activeRoute.id, rs.stopId)}
                          className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-300 transition-colors cursor-pointer"
                          title={t.reportIssue}
                        >
                          <Flag className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <SchematicMap
              routes={routes}
              stops={stops}
              theme={theme}
              language={language}
              highlightedRouteIds={[activeRoute.id]}
              onSelectRoute={(id) => onSelectRouteId(id)}
              compact
            />
          </div>
        )}
      </div>
    </div>
  );
}
