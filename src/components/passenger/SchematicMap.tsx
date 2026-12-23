import { useState } from 'react';
import { Compass } from 'lucide-react';
import { TRANSLATIONS } from '../../i18n/translations';
import { getRouteName, getStopName } from '../../i18n/networkLabels';
import type {
  BusRoute,
  JourneyOption,
  Language,
  Stop,
  ThemeMode,
} from '../../types/transit';
import { STOP_MAP } from '../../data/networkData';

interface SchematicMapProps {
  routes: BusRoute[];
  stops: Stop[];
  theme: ThemeMode;
  language: Language;
  highlightedRouteIds?: string[];
  highlightedJourney?: JourneyOption | null;
  selectedStopId?: string | null;
  onSelectStop?: (stopId: string) => void;
  onSelectRoute?: (routeId: string) => void;
  compact?: boolean;
}

const LABEL_CONFIG: Record<
  string,
  { dx?: number; dy?: number; anchor?: 'start' | 'middle' | 'end' }
> = {
  thudiyalur: { dy: -13, anchor: 'middle' },
  goundampalayam: { dx: -10, dy: 4, anchor: 'end' },
  'saibaba-colony': { dx: -10, dy: -6, anchor: 'end' },
  saravanampatti: { dy: -14, anchor: 'middle' },
  ganapathy: { dx: 10, dy: -6, anchor: 'start' },
  kalapatti: { dy: -13, anchor: 'middle' },
  marudhamalai: { dx: 0, dy: -13, anchor: 'start' },
  vadavalli: { dy: 18, anchor: 'middle' },
  'lawley-road': { dy: -12, anchor: 'middle' },
  'rs-puram': { dx: -10, dy: 14, anchor: 'end' },
  gandhipuram: { dx: 8, dy: -13, anchor: 'middle' },
  brookefields: { dx: -10, dy: 4, anchor: 'end' },
  'railway-junction': { dx: 11, dy: 4, anchor: 'start' },
  'town-hall': { dx: -10, dy: 4, anchor: 'end' },
  ukkadam: { dx: -10, dy: 17, anchor: 'middle' },
  'lakshmi-mills': { dy: 19, anchor: 'middle' },
  peelamedu: { dy: -13, anchor: 'middle' },
  'hope-college': { dy: -13, anchor: 'middle' },
  airport: { dx: -4, dy: -14, anchor: 'end' },
  chinniyampalayam: { dx: -4, dy: 19, anchor: 'end' },
  ramanathapuram: { dy: 19, anchor: 'middle' },
  singanallur: { dy: 20, anchor: 'middle' },
  ondipudur: { dx: 0, dy: 19, anchor: 'end' },
  kovaipudur: { dx: 0, dy: -13, anchor: 'start' },
  kuniyamuthur: { dy: 19, anchor: 'middle' },
  sundarapuram: { dy: 19, anchor: 'middle' },
  podanur: { dy: 19, anchor: 'middle' },
};

export function SchematicMap({
  routes,
  stops,
  theme,
  language,
  highlightedRouteIds = [],
  highlightedJourney = null,
  selectedStopId = null,
  onSelectStop,
  onSelectRoute,
  compact = false,
}: SchematicMapProps) {
  const t = TRANSLATIONS[language];
  const isDark = theme === 'dark';
  const [hoveredStopId, setHoveredStopId] = useState<string | null>(null);
  const [hoveredRouteId, setHoveredRouteId] = useState<string | null>(null);

  const journeyRouteIds = highlightedJourney
    ? highlightedJourney.segments.map((s) => s.route.id)
    : [];
  const activeRouteIds = hoveredRouteId
    ? [hoveredRouteId]
    : journeyRouteIds.length > 0
      ? journeyRouteIds
      : highlightedRouteIds;
  const hasFilter = activeRouteIds.length > 0;

  const journeyStopIds = new Set<string>();
  if (highlightedJourney && !hoveredRouteId) {
    highlightedJourney.segments.forEach((seg) => {
      journeyStopIds.add(seg.fromStop.id);
      journeyStopIds.add(seg.toStop.id);
      seg.stopsInBetween.forEach((s) => journeyStopIds.add(s.id));
    });
  }

  const originId = highlightedJourney?.segments[0]?.fromStop.id ?? null;
  const destId =
    highlightedJourney?.segments[highlightedJourney.segments.length - 1]?.toStop
      .id ?? null;
  const transferId = highlightedJourney?.transferStop?.id ?? null;

  const hoveredStop = hoveredStopId ? STOP_MAP[hoveredStopId] : null;
  const hoveredStopRoutes = hoveredStop
    ? routes.filter((r) => r.stops.some((s) => s.stopId === hoveredStop.id))
    : [];

  const buildPolyline = (route: BusRoute, routeIndex: number) => {
    const offset = ((routeIndex % 3) - 1) * 2.2;
    return route.stops
      .map((rs) => {
        const stop = STOP_MAP[rs.stopId];
        if (!stop) return '';
        return `${stop.x + offset},${stop.y + offset}`;
      })
      .filter(Boolean)
      .join(' ');
  };

  const buildSegmentPolyline = (
    route: BusRoute,
    fromStopId: string,
    toStopId: string
  ) => {
    const fromIdx = route.stops.findIndex((s) => s.stopId === fromStopId);
    const toIdx = route.stops.findIndex((s) => s.stopId === toStopId);
    if (fromIdx === -1 || toIdx === -1) return '';
    const slice =
      fromIdx <= toIdx
        ? route.stops.slice(fromIdx, toIdx + 1)
        : route.stops.slice(toIdx, fromIdx + 1).reverse();
    return slice
      .map((rs) => {
        const stop = STOP_MAP[rs.stopId];
        return stop ? `${stop.x},${stop.y}` : '';
      })
      .filter(Boolean)
      .join(' ');
  };

  const mapBg = isDark ? '#0F172A' : '#F8FAFC';
  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const labelStroke = isDark ? '#0F172A' : '#F8FAFC';

  return (
    <div className="relative w-full rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400 ring-4 ring-blue-50 dark:ring-blue-950" />
          <span className="text-xs font-bold tracking-tight text-slate-800 dark:text-slate-100">
            {t.mapTitle}
          </span>
          <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-slate-500">
            · {routes.length} · {stops.length} stops
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-slate-800 dark:border-slate-200 bg-white dark:bg-slate-900" />
            {t.mapHub}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
            {t.mapDelayed}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dotted border-red-500" />
            {t.mapCancelled}
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div
        className={`relative w-full ${compact ? 'p-2' : 'p-3'}`}
        style={{ backgroundColor: mapBg }}
      >
        {/* Compass Rose */}
        <div className="pointer-events-none absolute top-4 right-4 z-10 flex flex-col items-center rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 px-2 py-1.5 text-slate-500 dark:text-slate-300 shadow-xs backdrop-blur-xs">
          <span className="text-[9px] font-extrabold leading-none text-slate-700 dark:text-slate-200">
            N
          </span>
          <Compass className="h-3.5 w-3.5 text-slate-400 mt-0.5" />
        </div>

        {/* Floating Hover Tooltip */}
        {hoveredStop && (
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 max-w-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 px-3.5 py-2.5 shadow-md backdrop-blur-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                {getStopName(hoveredStop, language)}
              </span>
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:text-slate-300">
                {hoveredStop.code}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {hoveredStop.zone} · {hoveredStop.facilities.slice(0, 3).join(' · ')}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {hoveredStopRoutes.map((r) => (
                <span
                  key={r.id}
                  style={{ backgroundColor: r.color }}
                  className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white"
                >
                  {r.code}
                </span>
              ))}
            </div>
          </div>
        )}

        <svg
          viewBox="0 0 880 510"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Coimbatore city bus schematic transit map"
        >
          <defs>
            <pattern
              id={`cbe-grid-${theme}`}
              width="44"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke={gridStroke}
                strokeWidth="0.6"
                strokeOpacity={isDark ? '0.8' : '0.55'}
              />
            </pattern>
            <linearGradient id={`ghatsGrad-${theme}`} x1="0" y1="0" x2="1" y2="0">
              <stop
                offset="0%"
                stopColor={isDark ? '#059669' : '#10B981'}
                stopOpacity={isDark ? '0.2' : '0.14'}
              />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="880" height="510" fill={`url(#cbe-grid-${theme})`} rx="10" />

          {/* Western Ghats Foothills tint */}
          <path
            d="M 0,0 L 145,0 Q 95,120 112,210 Q 82,340 165,510 L 0,510 Z"
            fill={`url(#ghatsGrad-${theme})`}
          />
          <text
            x="24"
            y="340"
            transform="rotate(-90 24 340)"
            fontSize="10"
            fontWeight="700"
            letterSpacing="2.5"
            fill={isDark ? '#34D399' : '#047857'}
            fillOpacity={isDark ? '0.45' : '0.38'}
          >
            WESTERN GHATS
          </text>

          {/* Noyyal River */}
          <path
            d="M 0,382 Q 150,368 280,398 T 560,390 T 880,418"
            fill="none"
            stroke={isDark ? '#0369A1' : '#BAE6FD'}
            strokeWidth="12"
            strokeLinecap="round"
            opacity={isDark ? '0.38' : '0.55'}
          />
          <text
            x="705"
            y="399"
            fontSize="8.5"
            fontWeight="600"
            fontStyle="italic"
            fill={isDark ? '#38BDF8' : '#0284C7'}
            fillOpacity={isDark ? '0.65' : '0.55'}
          >
            Noyyal River
          </text>

          {/* Road Corridor Captions */}
          <g
            fill={isDark ? '#64748B' : '#94A3B8'}
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="0.8"
          >
            <text x="364" y="92">
              METTUPALAYAM RD
            </text>
            <text x="536" y="102" transform="rotate(-28 536 102)">
              SATHY RD
            </text>
            <text x="612" y="168">
              AVINASHI RD
            </text>
            <text x="562" y="378">
              TRICHY RD
            </text>
            <text x="116" y="256" transform="rotate(18 116 256)">
              MARUDHAMALAI RD
            </text>
            <text x="275" y="486">
              PALAKKAD / POLLACHI RD
            </text>
          </g>

          {/* Route Lines */}
          {routes.map((route, idx) => {
            const isHighlighted = activeRouteIds.includes(route.id);
            const opacity = hasFilter ? (isHighlighted ? 1 : 0.24) : 0.88;
            const strokeWidth = isHighlighted && !highlightedJourney ? 6.5 : 4;
            const dash =
              route.status === 'cancelled'
                ? '4 6'
                : route.status === 'delayed' || route.status === 'diverted'
                  ? '10 6'
                  : undefined;

            return (
              <polyline
                key={route.id}
                points={buildPolyline(route, idx)}
                fill="none"
                stroke={route.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dash}
                opacity={opacity}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredRouteId(route.id)}
                onMouseLeave={() => setHoveredRouteId(null)}
                onClick={() => onSelectRoute?.(route.id)}
              />
            );
          })}

          {/* Active Journey Highlight */}
          {!hoveredRouteId &&
            highlightedJourney?.segments.map((seg) => (
              <polyline
                key={`jseg-${seg.route.id}`}
                points={buildSegmentPolyline(
                  seg.route,
                  seg.fromStop.id,
                  seg.toStop.id
                )}
                fill="none"
                stroke={seg.route.color}
                strokeWidth={7.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={1}
              />
            ))}

          {/* Stops */}
          {stops.map((stop) => {
            const isOrigin = stop.id === originId;
            const isDest = stop.id === destId;
            const isTransfer = stop.id === transferId;
            const isSelected = stop.id === selectedStopId;
            const isHovered = stop.id === hoveredStopId;
            const isOnHighlighted =
              !hasFilter ||
              journeyStopIds.has(stop.id) ||
              routes.some(
                (r) =>
                  activeRouteIds.includes(r.id) &&
                  r.stops.some((s) => s.stopId === stop.id)
              );

            const cfg = LABEL_CONFIG[stop.id] ?? {
              dx: 0,
              dy: 18,
              anchor: 'middle' as const,
            };

            return (
              <g
                key={stop.id}
                opacity={isOnHighlighted || isHovered ? 1 : 0.58}
                className="transition-opacity duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredStopId(stop.id)}
                onMouseLeave={() => setHoveredStopId(null)}
                onClick={() => onSelectStop?.(stop.id)}
              >
                {(isOrigin || isDest || isTransfer || isSelected || isHovered) && (
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r={isTransfer ? 14 : 12.5}
                    fill={
                      isOrigin
                        ? '#10B981'
                        : isDest
                          ? '#3B82F6'
                          : isTransfer
                            ? '#F59E0B'
                            : isDark
                              ? '#E2E8F0'
                              : '#0F172A'
                    }
                    fillOpacity={isHovered ? 0.18 : 0.25}
                  />
                )}

                <circle
                  cx={stop.x}
                  cy={stop.y}
                  r={
                    stop.isHub || isOrigin || isDest || isTransfer
                      ? 6.5
                      : isHovered
                        ? 5.5
                        : 4.5
                  }
                  fill={
                    isOrigin
                      ? '#10B981'
                      : isDest
                        ? '#2563EB'
                        : isTransfer
                          ? '#F59E0B'
                          : isDark
                            ? '#0F172A'
                            : '#FFFFFF'
                  }
                  stroke={
                    isOrigin
                      ? '#047857'
                      : isDest
                        ? '#1D4ED8'
                        : isTransfer
                          ? '#B45309'
                          : stop.isHub
                            ? isDark
                              ? '#F1F5F9'
                              : '#0F172A'
                            : isDark
                              ? '#94A3B8'
                              : '#475569'
                  }
                  strokeWidth={stop.isHub || isOrigin || isDest ? 2.5 : 2}
                />

                <text
                  x={stop.x + (cfg.dx ?? 0)}
                  y={stop.y + (cfg.dy ?? 18)}
                  textAnchor={cfg.anchor ?? 'middle'}
                  fontSize={stop.isHub || isOrigin || isDest ? 10.5 : 9.2}
                  fontWeight={
                    stop.isHub || isOrigin || isDest || isTransfer || isHovered
                      ? 700
                      : 500
                  }
                  fill={
                    isOrigin || isDest || stop.isHub || isHovered
                      ? isDark
                        ? '#F8FAFC'
                        : '#0F172A'
                      : isDark
                        ? '#CBD5E1'
                        : '#334155'
                  }
                  stroke={labelStroke}
                  strokeWidth={3.8}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {getStopName(stop, language)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Route Legend Pills */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
        {routes.map((r) => {
          const active = activeRouteIds.includes(r.id);
          return (
            <button
              key={r.id}
              onMouseEnter={() => setHoveredRouteId(r.id)}
              onMouseLeave={() => setHoveredRouteId(null)}
              onClick={() => onSelectRoute?.(r.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600 shadow-xs'
                  : 'border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
              title={`${getRouteName(r, language)} (${r.status.replace('_', ' ')})`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: r.color }}
              />
              <span className="font-mono">{r.code}</span>
              <span className="hidden xl:inline text-[10px] font-normal opacity-80">
                {getRouteName(r, language).split('–')[0].trim()}
              </span>
              {r.status !== 'on_time' && (
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    r.status === 'cancelled'
                      ? 'bg-red-500'
                      : r.status === 'delayed'
                        ? 'bg-amber-500'
                        : 'bg-violet-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
