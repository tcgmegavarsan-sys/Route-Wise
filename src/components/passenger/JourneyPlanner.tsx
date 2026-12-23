import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  MapPin,
  Navigation,
  Repeat,
  AlertTriangle,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  getRouteName,
  getStopName,
  HUB_TAG,
} from '../../i18n/networkLabels';
import type {
  BusRoute,
  JourneyOption,
  Language,
  Stop,
  ThemeMode,
  UserAccount,
} from '../../types/transit';
import { findJourneys, parseTimeToMinutes } from '../../utils/journeyPlanner';
import { RoutePill, ServiceStatusBadge } from '../common/StatusBadge';
import { SchematicMap } from './SchematicMap';

interface JourneyPlannerProps {
  routes: BusRoute[];
  stops: Stop[];
  bookmarks: string[];
  theme: ThemeMode;
  language: Language;
  user: UserAccount;
  originId?: string;
  destinationId?: string;
  departureTime?: string;
  onOriginChange?: (id: string) => void;
  onDestinationChange?: (id: string) => void;
  onDepartureTimeChange?: (time: string) => void;
  onToggleBookmark: (routeId: string) => void;
  onReportRoute: (routeId: string, stopId?: string) => void;
  onInspectRoute: (routeId: string) => void;
}

const QUICK_TRIPS = [
  { label: 'Gandhipuram → Podanur', from: 'gandhipuram', to: 'podanur' },
  { label: 'Thudiyalur → Airport', from: 'thudiyalur', to: 'airport' },
  { label: 'Marudhamalai → Airport', from: 'marudhamalai', to: 'airport' },
  { label: 'Ukkadam → Saravanampatti', from: 'ukkadam', to: 'saravanampatti' },
];

export function JourneyPlanner({
  routes,
  stops,
  bookmarks,
  theme,
  language,
  user,
  originId: controlledOrigin,
  destinationId: controlledDest,
  departureTime: controlledTime,
  onOriginChange,
  onDestinationChange,
  onDepartureTimeChange,
  onToggleBookmark,
  onReportRoute,
  onInspectRoute,
}: JourneyPlannerProps) {
  const t = TRANSLATIONS[language];
  const hasPass = user.role === 'pass';

  const [localOrigin, setLocalOrigin] = useState('gandhipuram');
  const [localDest, setLocalDest] = useState('airport');
  const [localTime, setLocalTime] = useState('10:00');
  const originId = controlledOrigin ?? localOrigin;
  const destinationId = controlledDest ?? localDest;
  const departureTime = controlledTime ?? localTime;
  const setOriginId = (id: string) => (onOriginChange ? onOriginChange(id) : setLocalOrigin(id));
  const setDestinationId = (id: string) => (onDestinationChange ? onDestinationChange(id) : setLocalDest(id));
  const setDepartureTime = (tm: string) => (onDepartureTimeChange ? onDepartureTimeChange(tm) : setLocalTime(tm));
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pickTarget, setPickTarget] = useState<'origin' | 'destination'>('origin');

  const sortedStops = useMemo(
    () =>
      [...stops].sort((a, b) =>
        getStopName(a, language).localeCompare(getStopName(b, language))
      ),
    [stops, language]
  );

  const journeys = useMemo(
    () => findJourneys(routes, originId, destinationId, departureTime),
    [routes, originId, destinationId, departureTime]
  );

  const activeJourney: JourneyOption | null = useMemo(() => {
    if (journeys.length === 0) return null;
    return journeys.find((j) => j.id === selectedJourneyId) ?? journeys[0];
  }, [journeys, selectedJourneyId]);

  const handleSwap = () => {
    setOriginId(destinationId);
    setDestinationId(originId);
    setSelectedJourneyId(null);
  };

  const handleMapStopClick = (stopId: string) => {
    if (pickTarget === 'origin') {
      if (stopId !== destinationId) {
        setOriginId(stopId);
        setPickTarget('destination');
      }
    } else {
      if (stopId !== originId) {
        setDestinationId(stopId);
        setPickTarget('origin');
      }
    }
    setSelectedJourneyId(null);
  };

  const bookmarkedRoutes = routes.filter((r) => bookmarks.includes(r.id));

  return (
    <div className="space-y-6">
      {/* Pass Holder Welcome Banner */}
      {hasPass && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shrink-0">
              <Ticket className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                {user.passType} · {user.passId}
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                Valid through {user.passValidThru} — city bus fares display as {t.freeWithPass}.
              </div>
            </div>
          </div>
          <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
            {t.passActive}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Planner Form + Results */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-start justify-between gap-2 mb-5">
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {t.plannerTitle}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t.plannerSubtitle}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 shrink-0">
                <Clock className="h-3 w-3" />
                {t.sampleData}
              </span>
            </div>

            <div className="space-y-3 relative">
              {/* Origin */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {t.fromStop}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50 dark:ring-emerald-950" />
                  <select
                    value={originId}
                    onChange={(e) => {
                      setOriginId(e.target.value);
                      setSelectedJourneyId(null);
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 pl-9 pr-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {sortedStops.map((s) => (
                      <option key={s.id} value={s.id} disabled={s.id === destinationId}>
                        {getStopName(s, language)} ({s.code}) {s.isHub ? `• ${HUB_TAG[language]}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Swap */}
              <div className="flex justify-end -my-1.5 relative z-10 pr-2">
                <button
                  onClick={handleSwap}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-xs hover:border-blue-400 hover:text-blue-600 transition-colors cursor-pointer"
                  title="Swap stops"
                  aria-label="Swap stops"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5 rotate-90" />
                </button>
              </div>

              {/* Destination */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {t.toStop}
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-blue-600 ring-4 ring-blue-50 dark:ring-blue-950" />
                  <select
                    value={destinationId}
                    onChange={(e) => {
                      setDestinationId(e.target.value);
                      setSelectedJourneyId(null);
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 pl-9 pr-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {sortedStops.map((s) => (
                      <option key={s.id} value={s.id} disabled={s.id === originId}>
                        {getStopName(s, language)} ({s.code}) {s.isHub ? `• ${HUB_TAG[language]}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Departure Time */}
              <div className="pt-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  {t.departAfter}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value || '10:00')}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3 py-2 text-sm font-mono font-semibold text-slate-900 dark:text-white tabular-nums focus:border-blue-500 focus:outline-none"
                  />
                  {[
                    { label: '08:15', value: '08:15' },
                    { label: '10:00', value: '10:00' },
                    { label: '13:30', value: '13:30' },
                    { label: '18:00', value: '18:00' },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => setDepartureTime(preset.value)}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                        departureTime === preset.value
                          ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-700 dark:bg-blue-950/70 dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Trips */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                <Sparkles className="h-3 w-3" />
                {t.trySampleTrip}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TRIPS.map((qt) => {
                  const isActive = originId === qt.from && destinationId === qt.to;
                  return (
                    <button
                      key={qt.label}
                      onClick={() => {
                        setOriginId(qt.from);
                        setDestinationId(qt.to);
                        setSelectedJourneyId(null);
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {getStopName(qt.from, language)} → {getStopName(qt.to, language)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {journeys.length > 0
                  ? `${journeys.length} ${t.recommendedOptions}`
                  : t.noRoutesFound}
              </h2>
              {journeys.length > 0 && (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.sortedHint}
                </span>
              )}
            </div>

            {journeys.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center">
                <Navigation className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {t.noRoutesFound}
                </p>
              </div>
            ) : (
              journeys.map((journey, index) => {
                const isSelected = activeJourney?.id === journey.id;
                const isExpanded = expandedId === journey.id;
                const waitMin =
                  (parseTimeToMinutes(journey.expectedDeparture) -
                    parseTimeToMinutes(departureTime) +
                    1440) %
                  1440;
                const primaryRoute = journey.segments[0].route;

                return (
                  <div
                    key={journey.id}
                    onClick={() => setSelectedJourneyId(journey.id)}
                    className={`rounded-2xl border bg-white dark:bg-slate-900 p-4 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {index === 0 && !journey.hasDisruption && (
                            <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                              {t.best}
                            </span>
                          )}
                          {journey.segments.map((seg, sIdx) => (
                            <div key={seg.route.id} className="flex items-center gap-1.5">
                              <RoutePill code={seg.route.code} color={seg.route.color} />
                              {sIdx < journey.segments.length - 1 && (
                                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                              )}
                            </div>
                          ))}
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {journey.type === 'direct' ? t.direct : t.oneTransfer}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <ServiceStatusBadge
                            status={journey.worstStatus}
                            delayMinutes={journey.segments.reduce(
                              (max, s) => Math.max(max, s.delayMinutes),
                              0
                            )}
                            language={language}
                            compact
                          />
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                            {journey.reliabilityScore}% {t.reliability}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {journey.totalDurationMinutes} min
                        </div>
                        {hasPass ? (
                          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {t.freeWithPass}
                          </div>
                        ) : (
                          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                            ₹{Math.round(journey.totalFare)} {t.fareLabel}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-xs">
                      <div className="flex items-center gap-2 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                        {journey.segments[0].delayMinutes > 0 && (
                          <span className="line-through text-slate-400 font-normal">
                            {journey.scheduledDeparture}
                          </span>
                        )}
                        <span
                          className={
                            journey.worstStatus === 'delayed'
                              ? 'text-amber-700 dark:text-amber-300'
                              : journey.worstStatus === 'cancelled'
                                ? 'text-red-700 dark:text-red-400 line-through'
                                : 'text-slate-900 dark:text-white'
                          }
                        >
                          {journey.expectedDeparture}
                        </span>
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                        <span>{journey.expectedArrival}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                        {journey.worstStatus === 'cancelled' ? (
                          <span className="font-semibold text-red-700 dark:text-red-400">
                            {t.statusCancelled}
                          </span>
                        ) : (
                          <span>
                            {journey.segments[0].platform}{' '}
                            {waitMin === 0 ? '(now)' : `(in ${waitMin}m)`}
                          </span>
                        )}
                      </div>
                    </div>

                    {journey.hasDisruption && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/35 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <span>
                          {journey.segments
                            .filter((s) => s.status !== 'on_time')
                            .map((s) => `${s.route.code}: ${s.route.advisoryMessage}`)
                            .join(' ')}
                        </span>
                      </div>
                    )}

                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedId(isExpanded ? null : journey.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
                            {t.hideStops} <ChevronUp className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            {t.stopDetails} <ChevronDown className="h-3.5 w-3.5" />
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleBookmark(primaryRoute.id);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            bookmarks.includes(primaryRoute.id)
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${
                              bookmarks.includes(primaryRoute.id) ? 'fill-current' : ''
                            }`}
                          />
                          {bookmarks.includes(primaryRoute.id) ? t.saved : t.save}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onReportRoute(primaryRoute.id, originId);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50 dark:hover:text-red-300 transition-colors cursor-pointer"
                        >
                          <Flag className="h-3 w-3" />
                          {t.reportIssue}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-4">
                        {journey.segments.map((seg, sIdx) => (
                          <div key={seg.route.id} className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <RoutePill code={seg.route.code} color={seg.route.color} size="sm" />
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                  {getRouteName(seg.route, language)}
                                </span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onInspectRoute(seg.route.id);
                                }}
                                className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                {t.navRoutes}
                              </button>
                            </div>

                            <div
                              className="ml-2 pl-4 border-l-2 space-y-2"
                              style={{ borderColor: seg.route.color }}
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {getStopName(seg.fromStop, language)}{' '}
                                  <span className="text-slate-400 font-normal">
                                    ({seg.platform})
                                  </span>
                                </span>
                                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                                  {seg.expectedDeparture}
                                </span>
                              </div>
                              {seg.stopsInBetween.length > 0 && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Via {seg.stopsInBetween.map((s) => getStopName(s, language)).join(' → ')} ({seg.durationMinutes} min)
                                </p>
                              )}
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {getStopName(seg.toStop, language)}
                                </span>
                                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                                  {seg.expectedArrival}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <Clock className="h-3 w-3" />
                              {seg.nextDepartures.map((tm) => (
                                <span
                                  key={tm}
                                  className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono font-medium text-slate-700 dark:text-slate-200 tabular-nums"
                                >
                                  {tm}
                                </span>
                              ))}
                            </div>

                            {sIdx === 0 && journey.transferStop && (
                              <div className="flex items-center gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 px-3 py-1.5 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                                <Repeat className="h-3.5 w-3.5" />
                                {t.oneTransfer}: {getStopName(journey.transferStop, language)} ·{' '}
                                {journey.transferWaitMinutes} min
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Interactive Map + Saved */}
        <div className="lg:col-span-7 space-y-5 lg:sticky lg:top-20">
          <div className="space-y-2">
            <SchematicMap
              routes={routes}
              stops={stops}
              theme={theme}
              language={language}
              highlightedJourney={activeJourney}
              onSelectStop={handleMapStopClick}
              onSelectRoute={(routeId) => onInspectRoute(routeId)}
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 px-1">
              <MapPin className="h-3 w-3 text-slate-400" />
              {pickTarget === 'origin' ? t.mapClickHintFrom : t.mapClickHintTo}
            </p>
          </div>

          {bookmarkedRoutes.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.savedRoutesTitle}
                  </h3>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {bookmarkedRoutes.map((route) => (
                  <button
                    key={route.id}
                    onClick={() => onInspectRoute(route.id)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 p-3 text-left hover:border-blue-400 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <RoutePill code={route.code} color={route.color} />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {getRouteName(route, language)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {hasPass ? t.freeWithPass : `₹${Math.round(route.fare)}`} · {route.frequencyMinutes.peak}m peak
                        </div>
                      </div>
                    </div>
                    <ServiceStatusBadge
                      status={route.status}
                      delayMinutes={route.delayMinutes}
                      language={language}
                      compact
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
