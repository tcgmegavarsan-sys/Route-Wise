import type {
  BusRoute,
  JourneyOption,
  JourneySegment,
  ServiceStatus,
  Stop,
} from '../types/transit';
import { STOP_MAP } from '../data/networkData';

export function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isPeakMinutes(minutes: number): boolean {
  const mod = ((minutes % 1440) + 1440) % 1440;
  return (mod >= 7 * 60 && mod <= 10 * 60) || (mod >= 17 * 60 && mod <= 20 * 60);
}

/**
 * Generates upcoming scheduled departure times (HH:mm) from a given stop on a route,
 * accounting for forward or reverse travel along the corridor.
 */
export function getDeparturesAtStop(
  route: BusRoute,
  stopIndex: number,
  afterMinutes: number,
  count = 4,
  reverse = false
): number[] {
  const firstMin = parseTimeToMinutes(route.operatingHours.firstDeparture);
  let lastMin = parseTimeToMinutes(route.operatingHours.lastDeparture);
  if (lastMin < firstMin) lastMin += 1440; // past midnight

  const totalRun = route.stops[route.stops.length - 1].offsetMinutes;
  const stopOffset = reverse
    ? totalRun - route.stops[stopIndex].offsetMinutes
    : route.stops[stopIndex].offsetMinutes;

  const departures: number[] = [];
  let cursor = firstMin;

  while (cursor <= lastMin && departures.length < count) {
    const atStop = cursor + stopOffset;
    if (atStop >= afterMinutes) {
      departures.push(atStop);
    }
    const headway = isPeakMinutes(cursor)
      ? route.frequencyMinutes.peak
      : route.frequencyMinutes.offPeak;
    cursor += headway;
  }

  // Fallback if searching very late at night: show first morning departures
  if (departures.length === 0) {
    let morning = firstMin;
    while (departures.length < count) {
      departures.push(morning + stopOffset);
      morning += route.frequencyMinutes.offPeak;
    }
  }

  return departures;
}

const STATUS_SEVERITY: Record<ServiceStatus, number> = {
  on_time: 0,
  diverted: 1,
  delayed: 2,
  cancelled: 3,
};

function buildSegment(
  route: BusRoute,
  fromIdx: number,
  toIdx: number,
  afterMinutes: number
): JourneySegment {
  const reverse = fromIdx > toIdx;
  const fromRouteStop = route.stops[fromIdx];
  const toRouteStop = route.stops[toIdx];
  const fromStop = STOP_MAP[fromRouteStop.stopId];
  const toStop = STOP_MAP[toRouteStop.stopId];

  const durationMinutes = Math.abs(
    toRouteStop.offsetMinutes - fromRouteStop.offsetMinutes
  );

  const upcomingMins = getDeparturesAtStop(route, fromIdx, afterMinutes, 4, reverse);
  const effectiveDelay =
    route.status === 'delayed' || route.status === 'diverted'
      ? route.delayMinutes
      : 0;

  // If the route has a cancelled alert, treat next immediate departure as cancelled
  // and still show subsequent fallback departure
  const scheduledDepMin = upcomingMins[0];
  const expectedDepMin = scheduledDepMin + effectiveDelay;
  const scheduledArrMin = scheduledDepMin + durationMinutes;
  const expectedArrMin = expectedDepMin + durationMinutes;

  const stopsInBetween: Stop[] = [];
  if (!reverse) {
    for (let i = fromIdx + 1; i < toIdx; i++) {
      stopsInBetween.push(STOP_MAP[route.stops[i].stopId]);
    }
  } else {
    for (let i = fromIdx - 1; i > toIdx; i--) {
      stopsInBetween.push(STOP_MAP[route.stops[i].stopId]);
    }
  }

  return {
    route,
    fromStop,
    toStop,
    stopsInBetween,
    scheduledDeparture: formatMinutesToTime(scheduledDepMin),
    expectedDeparture: formatMinutesToTime(expectedDepMin),
    scheduledArrival: formatMinutesToTime(scheduledArrMin),
    expectedArrival: formatMinutesToTime(expectedArrMin),
    durationMinutes,
    platform: fromRouteStop.platform,
    nextDepartures: upcomingMins.slice(1).map(formatMinutesToTime),
    status: route.status,
    delayMinutes: effectiveDelay,
  };
}

/**
 * Finds direct and best 1-transfer journey options between two stops.
 */
export function findJourneys(
  routes: BusRoute[],
  originId: string,
  destinationId: string,
  departureTimeStr: string
): JourneyOption[] {
  if (!originId || !destinationId || originId === destinationId) return [];

  const startMin = parseTimeToMinutes(departureTimeStr);
  const options: JourneyOption[] = [];

  // 1. Direct routes
  for (const route of routes) {
    const fromIdx = route.stops.findIndex((s) => s.stopId === originId);
    const toIdx = route.stops.findIndex((s) => s.stopId === destinationId);
    if (fromIdx === -1 || toIdx === -1) continue;

    const seg = buildSegment(route, fromIdx, toIdx, startMin);
    const depWait =
      (parseTimeToMinutes(seg.expectedDeparture) - startMin + 1440) % 1440;
    const totalDuration =
      seg.durationMinutes + (depWait < 120 ? depWait : 0) * 0;

    options.push({
      id: `direct-${route.id}-${originId}-${destinationId}`,
      type: 'direct',
      segments: [seg],
      totalDurationMinutes: totalDuration,
      scheduledDeparture: seg.scheduledDeparture,
      expectedDeparture: seg.expectedDeparture,
      expectedArrival: seg.expectedArrival,
      totalFare: route.fare,
      hasDisruption: route.status !== 'on_time',
      worstStatus: route.status,
      reliabilityScore: route.reliabilityPct,
    });
  }

  // 2. 1-transfer connections (only keep the fastest per unique route pair)
  const seenPairs = new Set<string>();
  const transferCandidates: JourneyOption[] = [];

  for (const r1 of routes) {
    const fromIdx = r1.stops.findIndex((s) => s.stopId === originId);
    if (fromIdx === -1) continue;
    // Skip if r1 already serves destination directly
    if (r1.stops.some((s) => s.stopId === destinationId)) continue;

    for (let t1 = 0; t1 < r1.stops.length; t1++) {
      if (t1 === fromIdx) continue;
      const transferStopId = r1.stops[t1].stopId;
      const transferStop = STOP_MAP[transferStopId];
      if (!transferStop) continue;

      for (const r2 of routes) {
        if (r2.id === r1.id) continue;
        // Skip if r2 already serves origin directly
        if (r2.stops.some((s) => s.stopId === originId)) continue;

        const t2 = r2.stops.findIndex((s) => s.stopId === transferStopId);
        const toIdx = r2.stops.findIndex((s) => s.stopId === destinationId);
        if (t2 === -1 || toIdx === -1 || t2 === toIdx) continue;

        const seg1 = buildSegment(r1, fromIdx, t1, startMin);
        const seg1ArrMin = parseTimeToMinutes(seg1.expectedArrival);
        // Allow at least 3 min interchange walk
        const seg2 = buildSegment(r2, t2, toIdx, seg1ArrMin + 3);
        const seg2DepMin = parseTimeToMinutes(seg2.expectedDeparture);
        const transferWait = (seg2DepMin - seg1ArrMin + 1440) % 1440;

        // Avoid absurdly long transfer waits
        if (transferWait > 35) continue;

        const pairKey = `${r1.id}->${r2.id}`;
        const totalDuration =
          seg1.durationMinutes + transferWait + seg2.durationMinutes;

        if (seenPairs.has(pairKey)) {
          const existingIdx = transferCandidates.findIndex(
            (o) =>
              o.segments[0].route.id === r1.id &&
              o.segments[1].route.id === r2.id
          );
          if (
            existingIdx !== -1 &&
            totalDuration < transferCandidates[existingIdx].totalDurationMinutes
          ) {
            transferCandidates[existingIdx] = {
              id: `xfer-${r1.id}-${transferStopId}-${r2.id}`,
              type: 'transfer',
              segments: [seg1, seg2],
              transferStop,
              transferWaitMinutes: transferWait,
              totalDurationMinutes: totalDuration,
              scheduledDeparture: seg1.scheduledDeparture,
              expectedDeparture: seg1.expectedDeparture,
              expectedArrival: seg2.expectedArrival,
              totalFare: Math.round(
                Math.min(r1.fare + r2.fare, Math.max(r1.fare, r2.fare) + 8)
              ),
              hasDisruption: r1.status !== 'on_time' || r2.status !== 'on_time',
              worstStatus:
                STATUS_SEVERITY[r1.status] >= STATUS_SEVERITY[r2.status]
                  ? r1.status
                  : r2.status,
              reliabilityScore: Math.round(
                (r1.reliabilityPct + r2.reliabilityPct) / 2
              ),
            };
          }
          continue;
        }

        seenPairs.add(pairKey);
        transferCandidates.push({
          id: `xfer-${r1.id}-${transferStopId}-${r2.id}`,
          type: 'transfer',
          segments: [seg1, seg2],
          transferStop,
          transferWaitMinutes: transferWait,
          totalDurationMinutes: totalDuration,
          scheduledDeparture: seg1.scheduledDeparture,
          expectedDeparture: seg1.expectedDeparture,
          expectedArrival: seg2.expectedArrival,
          totalFare: Math.round(
            Math.min(r1.fare + r2.fare, Math.max(r1.fare, r2.fare) + 8)
          ),
          hasDisruption: r1.status !== 'on_time' || r2.status !== 'on_time',
          worstStatus:
            STATUS_SEVERITY[r1.status] >= STATUS_SEVERITY[r2.status]
              ? r1.status
              : r2.status,
          reliabilityScore: Math.round(
            (r1.reliabilityPct + r2.reliabilityPct) / 2
          ),
        });
      }
    }
  }

  // Sort: direct first (unless cancelled), then by lowest duration + disruption penalty
  const combined = [...options, ...transferCandidates.slice(0, 5)];
  combined.sort((a, b) => {
    const score = (opt: JourneyOption) => {
      let s = opt.totalDurationMinutes;
      if (opt.type === 'transfer') s += 8;
      if (opt.worstStatus === 'cancelled') s += 60;
      else if (opt.worstStatus === 'delayed') s += 12;
      else if (opt.worstStatus === 'diverted') s += 6;
      return s;
    };
    return score(a) - score(b);
  });

  return combined.slice(0, 6);
}
