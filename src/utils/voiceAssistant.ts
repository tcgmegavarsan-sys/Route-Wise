import {
  COMPLAINT_CATEGORIES,
  type AdminTab,
  type BusRoute,
  type Complaint,
  type ComplaintStatus,
  type JourneyOption,
  type Language,
  type ServiceStatus,
  type UserAccount,
} from '../types/transit';
import { STOPS, STOP_MAP } from '../data/networkData';
import { getRouteName, getStopName, STOP_NAMES } from '../i18n/networkLabels';
import { TRANSLATIONS } from '../i18n/translations';
import { VOICE_STRINGS } from '../i18n/voiceStrings';
import {
  findJourneys,
  formatMinutesToTime,
  getDeparturesAtStop,
} from './journeyPlanner';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface DepartureRow {
  toward: string;
  times: string[];
}

export type ReplyCard =
  | { kind: 'journey'; option: JourneyOption }
  | {
      kind: 'route';
      route: BusRoute;
      stopName?: string;
      departures?: DepartureRow[];
      openComplaints?: number;
    }
  | { kind: 'complaint'; complaint: Complaint }
  | {
      kind: 'stats';
      items: { label: string; value: string; tone?: 'good' | 'warn' | 'bad' }[];
    };

export type ReplyAction =
  | { kind: 'openRoute'; routeId: string }
  | { kind: 'openReport'; routeId?: string; stopId?: string }
  | { kind: 'openTrack'; id: string }
  | { kind: 'planJourney'; originId: string; destinationId: string; time: string }
  | { kind: 'adminTab'; tab: AdminTab };

export type Mutation =
  | { kind: 'routeStatus'; routeId: string; status: ServiceStatus; delay: number }
  | { kind: 'complaintStatus'; id: string; status: ComplaintStatus };

export interface VoiceReply {
  text: string;
  cards?: ReplyCard[];
  actions?: { label: string; action: ReplyAction }[];
  mutations?: Mutation[];
  syncPlan?: { originId: string; destinationId: string; time: string };
}

export interface VoiceContext {
  routes: BusRoute[];
  complaints: Complaint[];
  myComplaintIds: string[];
  user: UserAccount;
  language: Language;
  /** Current clock in minutes since midnight */
  nowMinutes: number;
}

// ---------------------------------------------------------------------------
// Stop aliases (English, Tamil, Hindi — best-effort speech spellings)
// ---------------------------------------------------------------------------

const STOP_ALIASES: Record<string, string[]> = {
  thudiyalur: ['thudiyalur', 'thudialur', 'tudiyalur', 'துடியலூர்', 'தடியலூர்', 'थुडियालुर', 'तुडियालुर'],
  goundampalayam: ['goundampalayam', 'gounden palayam', 'goundam palayam', 'கவுண்டம்பாளையம்', 'गाउंडमपालयम', 'गौंडमपालयम'],
  'saibaba-colony': ['saibaba colony', 'sai baba colony', 'saibaba', 'சாய்பாபா காலனி', 'साईबाबा कॉलोनी', 'साईं बाबा कॉलोनी'],
  saravanampatti: ['saravanampatti', 'saravanampatty', 'saravanapatti', 'it park', 'சரவணம்பட்டி', 'सरवनमपट्टी', 'सरवनंपट्टी'],
  ganapathy: ['ganapathy', 'ganapati', 'கணபதி', 'गणपति', 'गणपथी'],
  kalapatti: ['kalapatti', 'kalappatti', 'காளப்பட்டி', 'कालापट्टी'],
  marudhamalai: ['marudhamalai', 'maruthamalai', 'marudamalai', 'மருதமலை', 'मरुदमलाई', 'मरुधमलाई'],
  vadavalli: ['vadavalli', 'vadavally', 'வடவள்ளி', 'वडवल्ली'],
  'lawley-road': ['lawley road', 'lawley rd', 'lawley', 'tnau', 'லாலி ரோடு', 'லாவ்லி', 'लॉली रोड', 'टीएनएयू'],
  'rs-puram': ['r.s. puram', 'rs puram', 'r s puram', 'rspuram', 'ஆர்.எஸ். புரம்', 'ஆர் எஸ் புரம்', 'ஆர்எஸ் புரம்', 'आर एस पुरम', 'आरएस पुरम'],
  gandhipuram: ['gandhipuram', 'gandhi puram', 'gandipuram', 'காந்திபுரம்', 'गांधीपुरम', 'गाँधीपुरम'],
  brookefields: ['brookefields', 'brooke fields', 'brook fields', 'புரூக்பீல்ட்ஸ்', 'புரூக் ஃபீல்ட்ஸ்', 'ब्रुकफील्ड्स', 'ब्रुक फील्ड्स'],
  'railway-junction': ['coimbatore junction', 'coimbatore jn', 'cbe junction', 'railway station', 'railway', 'junction', 'கோவை சந்திப்பு', 'ரயில் நிலையம்', 'ரயில்வே', 'रेलवे स्टेशन', 'कोयंबटूर जंक्शन', 'जंक्शन'],
  'town-hall': ['town hall', 'townhall', 'டவுன் ஹால்', 'டவுன்ஹால்', 'टाउन हॉल', 'टाउनहॉल'],
  ukkadam: ['ukkadam', 'ukadam', 'உக்கடம்', 'उक्कडम', 'उक्कदम'],
  'lakshmi-mills': ['lakshmi mills', 'laxmi mills', 'lakshmi mill', 'லட்சுமி மில்ஸ்', 'லக்ஷ்மி மில்ஸ்', 'लक्ष्मी मिल्स'],
  peelamedu: ['peelamedu', 'pilamedu', 'peelamedu', 'பீளமேடு', 'पीलामेडु', 'पीलमेडु'],
  'hope-college': ['hope college', 'hopes college', 'hopes', 'ஹோப் காலேஜ்', 'ஹோப்ஸ்', 'होप कॉलेज', 'होप्स कॉलेज'],
  airport: ['coimbatore airport', 'airport', 'விமான நிலையம்', 'ஏர்போர்ட்', 'एयरपोर्ट', 'हवाई अड्डा', 'हवाईअड्डा'],
  chinniyampalayam: ['chinniyampalayam', 'chinnayampalayam', 'chinniyam palayam', 'சின்னியம்பாளையம்', 'चिन्नियमपालयम'],
  ramanathapuram: ['ramanathapuram', 'ramnathapuram', 'ராமநாதபுரம்', 'रामनाथपुरम'],
  singanallur: ['singanallur', 'singanalur', 'சிங்காநல்லூர்', 'सिंगानल्लूर', 'सिंगनल्लूर'],
  ondipudur: ['ondipudur', 'ondipudhur', 'ஒண்டிபுதூர்', 'ओंडीपुदुर', 'ओंडिपुदुर'],
  kovaipudur: ['kovaipudur', 'kovai pudur', 'kovaipudhur', 'கோவைப்புதூர்', 'कोवईपुदुर', 'कोवैपुदुर'],
  kuniyamuthur: ['kuniyamuthur', 'kuniamuthur', 'kuniyamuthoor', 'குனியமுத்தூர்', 'कुनियामुथुर'],
  sundarapuram: ['sundarapuram', 'sundarapuram', 'sundharapuram', 'சுந்தராபுரம்', 'सुंदरापुरम', 'सुन्दरापुरम'],
  podanur: ['podanur', 'pothanur', 'போத்தனூர்', 'पोदनूर', 'पोथनूर'],
};

// Tamil stems: "காந்திபுரம்" → "காந்திபுரத்" (before case suffixes)
function withTamilStems(list: string[]): string[] {
  const out = new Set<string>();
  for (const a of list) {
    out.add(a);
    if (a.endsWith('ம்')) out.add(a.slice(0, -2) + 'த்');
    if (a.endsWith('ு')) out.add(a.slice(0, -1));
  }
  return [...out];
}

interface StopHit {
  id: string;
  start: number;
  end: number;
}

const ALIAS_LIST: { id: string; alias: string }[] = (() => {
  const items: { id: string; alias: string }[] = [];
  for (const stop of STOPS) {
    const localized = Object.values(STOP_NAMES[stop.id] ?? {});
    const set = new Set<string>([stop.name.toLowerCase()]);
    for (const a of withTamilStems([...(STOP_ALIASES[stop.id] ?? []), ...localized])) {
      set.add(a.toLowerCase());
    }
    for (const alias of set) items.push({ id: stop.id, alias });
  }
  return items.sort((a, b) => b.alias.length - a.alias.length);
})();

export function findStops(text: string): StopHit[] {
  const taken: StopHit[] = [];
  for (const { id, alias } of ALIAS_LIST) {
    let from = 0;
    while (true) {
      const idx = text.indexOf(alias, from);
      if (idx === -1) break;
      const end = idx + alias.length;
      const overlaps = taken.some((h) => idx < h.end && end > h.start);
      if (!overlaps) taken.push({ id, start: idx, end });
      from = idx + 1;
    }
  }
  // de-duplicate by stop id keeping first occurrence
  const seen = new Set<string>();
  return taken
    .sort((a, b) => a.start - b.start)
    .filter((h) => (seen.has(h.id) ? false : (seen.add(h.id), true)));
}

// ---------------------------------------------------------------------------
// Time & route parsing
// ---------------------------------------------------------------------------

function parseTime(text: string): { minutes: number | null; masked: string } {
  let masked = text;
  let minutes: number | null = null;

  const ampm = /(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)/i.exec(text);
  if (ampm) {
    let h = Number(ampm[1]) % 12;
    const m = Number(ampm[2] ?? 0);
    if (/p/i.test(ampm[3])) h += 12;
    minutes = h * 60 + m;
    masked = masked.replace(ampm[0], ' '.repeat(ampm[0].length));
  } else {
    const hhmm = /(?<![\d.])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/.exec(text);
    if (hhmm) {
      minutes = Number(hhmm[1]) * 60 + Number(hhmm[2]);
      masked = masked.replace(hhmm[0], ' '.repeat(hhmm[0].length));
    } else if (/\bmorning\b|காலை|सुबह/.test(text)) minutes = 8 * 60;
    else if (/\bafternoon\b|மதியம்|दोपहर/.test(text)) minutes = 14 * 60;
    else if (/\bevening\b|மாலை|शाम/.test(text)) minutes = 18 * 60;
    else if (/\bnight\b|இரவு|रात/.test(text)) minutes = 21 * 60;
  }
  return { minutes, masked };
}

const ROUTE_KEY =
  '(?:route|bus|number|no\\.?|delay|cancel|divert|resume|mark|set|make|declare|ரூட்|வழித்தட[ம்த]*|பேருந்த[ா-ு]*|எண்|रूट|बस[ोंें]*|नंबर|नम्बर)';

function routeRegexes(code: string): RegExp[] {
  const c = code.toLowerCase();
  const digitLetter = /^(\d+)([a-z])$/.exec(c);
  const letterDigit = /^([a-z])(\d+)$/.exec(c);
  if (digitLetter) {
    return [new RegExp(`(?<![a-z0-9:.])${digitLetter[1]}\\s?${digitLetter[2]}(?![a-z0-9:])`, 'i')];
  }
  if (letterDigit) {
    return [new RegExp(`(?<![a-z0-9])${letterDigit[1]}\\s?${letterDigit[2]}(?![a-z0-9:])`, 'i')];
  }
  return [
    new RegExp(`${ROUTE_KEY}\\s*(?:the\\s+|this\\s+)?(?:route|bus|number|no\\.?|எண்|नंबर)?\\s*#?\\s*${c}(?![\\d:a-z])(?!\\s*(?:min|mins|minute|minutes|நிமிட|मिनट))`, 'i'),
    new RegExp(`(?<![\\d:.a-z])${c}\\s*(?:as\\s+|is\\s+)?${ROUTE_KEY}`, 'i'),
    new RegExp(`^\\s*${c}\\s*$`, 'i'),
  ];
}

function findRoutes(maskedText: string, routes: BusRoute[]): BusRoute[] {
  const hits: { route: BusRoute; idx: number }[] = [];
  for (const route of routes) {
    for (const re of routeRegexes(route.code)) {
      const m = re.exec(maskedText);
      if (m) {
        hits.push({ route, idx: m.index });
        break;
      }
    }
  }
  return hits.sort((a, b) => a.idx - b.idx).map((h) => h.route);
}

function parseComplaintId(text: string): string | null {
  const full = /rw[\s-]*2026[\s-]*(\d{3,4})/i.exec(text);
  if (full) return `RW-2026-${full[1].padStart(4, '0')}`;
  const withKw =
    /(?:complaint|புகார்|शिकायत)\s*(?:number|no\.?|id|எண்|नंबर)?\s*#?\s*(\d{4})\b/i.exec(text);
  if (withKw) return `RW-2026-${withKw[1]}`;
  return null;
}

// ---------------------------------------------------------------------------
// Keyword helpers
// ---------------------------------------------------------------------------

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

const KW = {
  help: ['help', 'what can you', 'what can i ask', 'என்ன செய்ய', 'உதவி', 'मदद', 'क्या कर सकते', 'क्या कर सकती'],
  disruption: ['delay', 'late', 'cancel', 'disrupt', 'divert', 'problem', 'not running', 'தாமத', 'ரத்', 'இடையூறு', 'மாற்று வழி', 'देरी', 'देर', 'रद्द', 'बाधा', 'डायवर्ट', 'दिक्कत'],
  delayed: ['delay', 'late', 'தாமத', 'देरी', 'देर'],
  cancelled: ['cancel', 'ரத்', 'रद्द'],
  diverted: ['divert', 'மாற்று வழி', 'डायवर्ट'],
  report: ['report a', 'report an', 'report the', 'report problem', 'report issue', 'report', 'complain about', 'file a complaint', 'raise a complaint', 'register a complaint', 'புகார் செய்', 'புகார் பதிவு', 'புகார் அளி', 'शिकायत दर्ज', 'शिकायत करन', 'शिकायत कर'],
  myComplaints: ['my complaint', 'my report', 'என் புகார்', 'எனது புகார்', 'मेरी शिकायत'],
  complaintsWord: ['complaint', 'queue', 'புகார்', 'शिकायत'],
  summary: ['summary', 'overview', 'dashboard', 'status report', 'how are we doing', 'how is the network', 'சுருக்கம்', 'நிலவரம்', 'सारांश', 'ओवरव्यू', 'स्थिति रिपोर्ट'],
  attention: ['attention', 'worst', 'most complaints', 'problem routes', 'needing', 'need help', 'priority routes', 'கவனம்', 'மோசமான', 'ध्यान', 'सबसे खराब'],
  urgent: ['urgent', 'high priority', 'critical', 'அவசர', 'जरूरी', 'ज़रूरी', 'गंभीर'],
  open: ['open', 'pending', 'unresolved', 'திறந்த', 'நிலுவை', 'खुली', 'लंबित'],
  resolvedWord: ['resolved', 'closed', 'தீர்க்கப்பட்ட', 'हल हुई', 'बंद'],
  category: ['common issue', 'top issue', 'most common', 'which category', 'பொதுவான', 'सामान्य समस्या', 'आम समस्या'],
  allRoutes: ['all routes', 'all buses', 'list routes', 'list buses', 'show routes', 'show buses', 'every route', 'அனைத்து', 'सभी रूट', 'सभी बस'],
  busWord: ['bus', 'buses', 'பேருந்து', 'बस', 'बसें'],
  statusWord: ['status', 'நிலை', 'स्थिति'],
  actionVerb: ['mark', 'set ', 'make ', 'change', 'update', 'put ', 'declare', 'turn ', 'switch', 'cancel', 'delay', 'divert', 'resume', 'அமை', 'குறி', 'மாற்ற', 'ரத்து செய்', 'தாமதமாக்கு', 'தாமதப்படுத்து', 'सेट', 'मार्क', 'बदल', 'कर दो', 'करो', 'रद्द', 'लेट कर'],
  questionMarker: ['which', 'what', 'who', 'when', 'where', 'how', 'is ', 'are ', 'show', 'list', 'any ', 'tell me', 'check ', 'எந்த', 'என்ன', 'எப்போது', 'காட்டு', 'சொல்', 'क्या', 'कौन', 'कब', 'दिखाओ', 'बताओ'],
  complaintVerb: ['resolve', 'close', 'mark', 'set ', 'move', 'dismiss', 'update', 'change', 'தீர்', 'முடி', 'हल', 'बंद', 'खारिज'],
};

function normalizeVoiceText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\bcancl+e?\b|\bcancle\b|\bcancell\b/g, 'cancel')
    .replace(/\bdely\b|\bdealy\b/g, 'delay')
    .replace(/\bdivrt\b/g, 'divert')
    .replace(/\bresum\b/g, 'resume')
    .replace(/[?!,;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseServiceStatus(text: string): ServiceStatus | null {
  if (has(text, ['on time', 'on-time', 'ontime', 'back to normal', 'normal', 'resume', 'running fine', 'சரியான நேரம்', 'समय पर', 'सामान्य'])) return 'on_time';
  if (has(text, KW.cancelled)) return 'cancelled';
  if (has(text, KW.diverted)) return 'diverted';
  if (has(text, ['delayed', 'delay', 'late', 'தாமத', 'देरी', 'देर', 'लेट'])) return 'delayed';
  return null;
}

function parseComplaintStatus(text: string): ComplaintStatus | null {
  if (has(text, ['in progress', 'progress', 'working on', 'நடவடிக்கை', 'प्रगति'])) return 'in_progress';
  if (has(text, ['under review', 'review', 'ஆய்வ', 'समीक्षा'])) return 'under_review';
  if (has(text, ['dismiss', 'refer', 'நிராகரி', 'खारिज'])) return 'dismissed';
  if (has(text, ['resolve', 'solved', 'close', 'தீர்', 'முடி', 'हल', 'बंद'])) return 'resolved';
  return null;
}

function parseDelayMinutes(text: string): number {
  const m = /(\d{1,3})\s*(?:min|minutes|mins|நிமிட|मिनट)/i.exec(text);
  return m ? Math.min(120, Number(m[1])) : 10;
}

// ---------------------------------------------------------------------------
// Presentation helpers
// ---------------------------------------------------------------------------

function statusLabel(status: ServiceStatus, lang: Language): string {
  const t = TRANSLATIONS[lang];
  return {
    on_time: t.statusOnTime,
    delayed: t.statusDelayed,
    cancelled: t.statusCancelled,
    diverted: t.statusDiverted,
  }[status];
}

function complaintStatusLabel(status: ComplaintStatus, lang: Language): string {
  const t = TRANSLATIONS[lang];
  return {
    submitted: t.cStatusSubmitted,
    under_review: t.cStatusReview,
    in_progress: t.cStatusProgress,
    resolved: t.cStatusResolved,
    dismissed: t.cStatusDismissed,
  }[status];
}

function attentionScore(route: BusRoute, complaints: Complaint[]) {
  const open = complaints.filter(
    (c) => c.routeId === route.id && c.status !== 'resolved' && c.status !== 'dismissed'
  ).length;
  const penalty =
    route.status === 'cancelled' ? 25 : route.status === 'delayed' ? 15 : route.status === 'diverted' ? 8 : 0;
  return { open, score: 100 - route.reliabilityPct + open * 10 + penalty };
}

function departureRows(route: BusRoute, stopIdx: number, now: number, lang: Language): DepartureRow[] {
  const rows: DepartureRow[] = [];
  const adj = route.status === 'delayed' || route.status === 'diverted' ? route.delayMinutes : 0;
  const last = route.stops.length - 1;
  if (stopIdx < last) {
    rows.push({
      toward: getStopName(route.stops[last].stopId, lang),
      times: getDeparturesAtStop(route, stopIdx, now, 3, false).map((m) => formatMinutesToTime(m + adj)),
    });
  }
  if (stopIdx > 0) {
    rows.push({
      toward: getStopName(route.stops[0].stopId, lang),
      times: getDeparturesAtStop(route, stopIdx, now, 3, true).map((m) => formatMinutesToTime(m + adj)),
    });
  }
  return rows;
}

function routeCard(route: BusRoute, ctx: VoiceContext, extra?: Partial<Extract<ReplyCard, { kind: 'route' }>>): ReplyCard {
  const isAdmin = ctx.user.role === 'admin';
  return {
    kind: 'route',
    route,
    openComplaints: isAdmin ? attentionScore(route, ctx.complaints).open : undefined,
    ...extra,
  };
}

// ---------------------------------------------------------------------------
// Main entry
// ---------------------------------------------------------------------------

export function processVoiceQuery(raw: string, ctx: VoiceContext): VoiceReply {
  const S = VOICE_STRINGS[ctx.language];
  const lang = ctx.language;
  const isAdmin = ctx.user.role === 'admin';
  const hasPass = ctx.user.role === 'pass';
  const lower = normalizeVoiceText(raw);

  if (!lower) return { text: S.notUnderstood };

  const isQuestion =
    raw.includes('?') ||
    has(lower, KW.questionMarker) ||
    /(?:தாமதமா|ரத்தான|ரத்தா)(?:\s|$)/.test(lower);
  const { minutes: spokenTime, masked } = parseTime(lower);
  const queryTime = spokenTime ?? ctx.nowMinutes;
  const stopHits = findStops(lower);
  const routesFound = findRoutes(masked, ctx.routes);
  const complaintId = parseComplaintId(lower);
  const serviceStatus = parseServiceStatus(lower);

  // --- 1. Admin actions (mutations) ---------------------------------------
  // Check Tamil/Hindi/English imperative action phrases for stop-to-stop or route updates
  const hasExplicitAction =
    has(lower, KW.actionVerb) ||
    /^(?:mark|set|cancel|delay|divert|resume)\b/.test(lower);
  const looksLikeRouteAction =
    !isQuestion &&
    serviceStatus !== null &&
    hasExplicitAction &&
    (routesFound.length > 0 || stopHits.length >= 2);
  const complaintStatusWord = parseComplaintStatus(lower);
  const looksLikeComplaintAction =
    complaintId !== null && complaintStatusWord !== null && has(lower, KW.complaintVerb);

  if (looksLikeRouteAction || looksLikeComplaintAction) {
    if (!isAdmin) return { text: S.adminOnly };
    if (looksLikeRouteAction) {
      let targetRoute = routesFound[0];
      if (!targetRoute && stopHits.length >= 2) {
        const s1 = stopHits[0].id;
        const s2 = stopHits[1].id;
        const directMatches = ctx.routes.filter(
          (r) =>
            r.stops.some((st) => st.stopId === s1) &&
            r.stops.some((st) => st.stopId === s2)
        );
        targetRoute = directMatches[0];
        if (!targetRoute) {
          return {
            text: S.noDirectForAction(getStopName(s1, lang), getStopName(s2, lang)),
          };
        }
      }
      const delay =
        serviceStatus === 'delayed' || serviceStatus === 'diverted' ? parseDelayMinutes(lower) : 0;
      const updatedAdvisory =
        serviceStatus === 'on_time'
          ? 'Operating normally along full corridor.'
          : serviceStatus === 'cancelled'
            ? 'Selected departures cancelled (updated via Operations Voice Assistant).'
            : serviceStatus === 'diverted'
              ? `Route diverted; allow +${delay} min extra travel time.`
              : `Service delayed by ~${delay} min due to corridor traffic.`;
      return {
        text: S.routeUpdated(targetRoute.code, statusLabel(serviceStatus!, lang), delay),
        cards: [
          routeCard(
            {
              ...targetRoute,
              status: serviceStatus!,
              delayMinutes: delay,
              advisoryMessage: updatedAdvisory,
            },
            ctx
          ),
        ],
        mutations: [{ kind: 'routeStatus', routeId: targetRoute.id, status: serviceStatus!, delay }],
        actions: [{ label: S.openAdminRoutes, action: { kind: 'adminTab', tab: 'routes' } }],
      };
    }
    const target = ctx.complaints.find((c) => c.id.toUpperCase() === complaintId);
    if (!target) return { text: S.complaintNotFound(complaintId!) };
    return {
      text: S.complaintUpdated(target.id, complaintStatusLabel(complaintStatusWord!, lang)),
      cards: [{ kind: 'complaint', complaint: { ...target, status: complaintStatusWord! } }],
      mutations: [{ kind: 'complaintStatus', id: target.id, status: complaintStatusWord! }],
      actions: [{ label: S.openAdminQueue, action: { kind: 'adminTab', tab: 'complaints' } }],
    };
  }

  // --- 2. Help --------------------------------------------------------------
  if (has(lower, KW.help)) return { text: S.help(isAdmin) };

  // --- 3. Complaint lookup by ID ---------------------------------------------
  if (complaintId) {
    const c = ctx.complaints.find((x) => x.id.toUpperCase() === complaintId);
    if (!c) return { text: S.complaintNotFound(complaintId) };
    return {
      text: S.complaintFound(c.id, complaintStatusLabel(c.status, lang), c.assignedTeam),
      cards: [{ kind: 'complaint', complaint: c }],
      actions: isAdmin
        ? [{ label: S.openAdminQueue, action: { kind: 'adminTab', tab: 'complaints' } }]
        : [{ label: S.openTrack, action: { kind: 'openTrack', id: c.id } }],
    };
  }

  // --- 4. Report a problem -----------------------------------------------------
  if (has(lower, KW.report) && !has(lower, ['reports on', 'report card'])) {
    const route = routesFound[0];
    const stopId =
      route && stopHits.length > 0 && route.stops.some((s) => s.stopId === stopHits[0].id)
        ? stopHits[0].id
        : undefined;
    return {
      text: S.reportOpen(route?.code ?? ''),
      cards: route ? [routeCard(route, ctx)] : undefined,
      actions: [{ label: S.openReport, action: { kind: 'openReport', routeId: route?.id, stopId } }],
    };
  }

  // --- 5. My complaints (commuter) ------------------------------------------
  if (!isAdmin && (has(lower, KW.myComplaints) || (has(lower, KW.complaintsWord) && routesFound.length === 0 && stopHits.length === 0))) {
    const mine = ctx.complaints.filter((c) => ctx.myComplaintIds.includes(c.id)).slice(0, 4);
    if (mine.length === 0) return { text: S.noMyComplaints };
    return {
      text: S.myComplaints(mine.length),
      cards: mine.map((c) => ({ kind: 'complaint', complaint: c }) as ReplyCard),
      actions: [{ label: S.openTrack, action: { kind: 'openTrack', id: mine[0].id } }],
    };
  }

  // --- 6. Admin insights --------------------------------------------------------
  const wantsAdminInsight =
    has(lower, KW.summary) ||
    has(lower, KW.attention) ||
    has(lower, KW.category) ||
    (has(lower, KW.complaintsWord) && isAdmin) ||
    (has(lower, KW.urgent) && has(lower, KW.complaintsWord));

  if (wantsAdminInsight) {
    if (!isAdmin) return { text: S.adminOnly };

    const ranked = ctx.routes
      .map((r) => ({ route: r, ...attentionScore(r, ctx.complaints) }))
      .sort((a, b) => b.score - a.score);

    if (has(lower, KW.attention)) {
      const top = ranked.slice(0, 3);
      return {
        text: S.adminAttention(top.map((x) => x.route.code).join(', ')),
        cards: top.map((x) => routeCard(x.route, ctx)),
        actions: [{ label: S.openAdminRoutes, action: { kind: 'adminTab', tab: 'routes' } }],
      };
    }

    if (has(lower, KW.category)) {
      const counts = COMPLAINT_CATEGORIES.map((cat) => ({
        label: cat.label,
        count: ctx.complaints.filter((c) => c.category === cat.value).length,
      })).sort((a, b) => b.count - a.count);
      return {
        text: S.adminTopCategory(counts[0].label, counts[0].count),
        cards: [
          {
            kind: 'stats',
            items: counts.slice(0, 4).map((c, i) => ({
              label: c.label,
              value: String(c.count),
              tone: i === 0 ? 'bad' : undefined,
            })),
          },
        ],
        actions: [{ label: S.openAdminOverview, action: { kind: 'adminTab', tab: 'overview' } }],
      };
    }

    if (has(lower, KW.summary) && !has(lower, KW.complaintsWord)) {
      const open = ctx.complaints.filter((c) => c.status !== 'resolved' && c.status !== 'dismissed');
      const urgent = open.filter((c) => c.severity === 'high').length;
      const disrupted = ctx.routes.filter((r) => r.status !== 'on_time').length;
      const rel = Math.round(ctx.routes.reduce((s, r) => s + r.reliabilityPct, 0) / ctx.routes.length);
      const resolved = ctx.complaints.length
        ? Math.round((ctx.complaints.filter((c) => c.status === 'resolved').length / ctx.complaints.length) * 100)
        : 0;
      const worst = ranked[0].route;
      return {
        text: S.adminSummary({ open: open.length, urgent, disrupted, rel, resolved, worst: worst.code }),
        cards: [
          {
            kind: 'stats',
            items: [
              { label: TRANSLATIONS[lang].kpiOpenComplaints, value: String(open.length), tone: open.length > 5 ? 'warn' : 'good' },
              { label: 'Urgent', value: String(urgent), tone: urgent ? 'bad' : 'good' },
              { label: TRANSLATIONS[lang].kpiDisruptions, value: `${disrupted}/${ctx.routes.length}`, tone: disrupted ? 'warn' : 'good' },
              { label: TRANSLATIONS[lang].kpiReliability, value: `${rel}%`, tone: rel < 85 ? 'warn' : 'good' },
              { label: TRANSLATIONS[lang].kpiResolution, value: `${resolved}%` },
            ],
          },
          routeCard(worst, ctx),
        ],
        actions: [{ label: S.openAdminOverview, action: { kind: 'adminTab', tab: 'overview' } }],
      };
    }

    // Complaint list (optionally filtered by route / urgency / status)
    let list = ctx.complaints.slice();
    const routeFilter = routesFound[0];
    if (routeFilter) list = list.filter((c) => c.routeId === routeFilter.id);
    if (has(lower, KW.urgent)) list = list.filter((c) => c.severity === 'high');
    if (has(lower, KW.resolvedWord)) list = list.filter((c) => c.status === 'resolved');
    else if (has(lower, ['submitted', 'new complaint', 'unassigned'])) list = list.filter((c) => c.status === 'submitted');
    else if (has(lower, ['in progress', 'in-progress'])) list = list.filter((c) => c.status === 'in_progress');
    else if (has(lower, ['under review'])) list = list.filter((c) => c.status === 'under_review');
    else list = list.filter((c) => c.status !== 'resolved' && c.status !== 'dismissed');
    const sevRank = { high: 0, medium: 1, low: 2 } as const;
    list.sort(
      (a, b) =>
        sevRank[a.severity] - sevRank[b.severity] ||
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    if (list.length === 0) return { text: S.adminNoComplaints };
    return {
      text: S.adminComplaints({
        n: list.length,
        urgent: list.filter((c) => c.severity === 'high').length,
        route: routeFilter?.code ?? '',
      }),
      cards: list.slice(0, 4).map((c) => ({ kind: 'complaint', complaint: c }) as ReplyCard),
      actions: [{ label: S.openAdminQueue, action: { kind: 'adminTab', tab: 'complaints' } }],
    };
  }

  // --- 7. Disruptions -----------------------------------------------------------
  const asksDisruption = has(lower, KW.disruption);
  if (asksDisruption && routesFound.length === 0 && stopHits.length === 0) {
    let filtered = ctx.routes.filter((r) => r.status !== 'on_time');
    if (has(lower, KW.cancelled)) filtered = filtered.filter((r) => r.status === 'cancelled');
    else if (has(lower, KW.diverted)) filtered = filtered.filter((r) => r.status === 'diverted');
    else if (has(lower, KW.delayed)) filtered = filtered.filter((r) => r.status === 'delayed');
    if (filtered.length === 0) return { text: S.noDisruptions };
    return {
      text: S.disruptions(
        filtered.length,
        filtered.map((r) => `${r.code} (${statusLabel(r.status, lang)}${r.delayMinutes ? ` +${r.delayMinutes}m` : ''})`).join(', ')
      ),
      cards: filtered.map((r) => routeCard(r, ctx)),
      actions: isAdmin ? [{ label: S.openAdminRoutes, action: { kind: 'adminTab', tab: 'routes' } }] : undefined,
    };
  }

  // --- 8. Journey between two stops -----------------------------------------
  if (stopHits.length >= 2 || (stopHits.length === 1 && routesFound.length === 0 && /\bfrom\b.*\bto\b/.test(lower))) {
    if (stopHits.length < 2) return { text: S.needTwoStops };

    let origin: string | null = null;
    let dest: string | null = null;
    for (const h of stopHits.slice(0, 2)) {
      const before = lower.slice(Math.max(0, h.start - 14), h.start);
      const after = lower.slice(h.end, h.end + 12);
      if (/(from|leaving|starting at|starting from)\s*$/.test(before) || /^\s*(से|se)(\s|$)/.test(after) || after.includes('இருந்து')) {
        origin ??= h.id;
      } else if (/(to|towards|toward|reach|for)\s*$/.test(before) || /^\s*(तक|को)(\s|$)/.test(after) || after.includes('வரை') || after.includes('க்கு') || after.includes('ுக்கு')) {
        dest ??= h.id;
      }
    }
    const [a, b] = stopHits.slice(0, 2).map((h) => h.id);
    if (origin && !dest) dest = origin === a ? b : a;
    else if (dest && !origin) origin = dest === a ? b : a;
    else if (!origin && !dest) {
      origin = a;
      dest = b;
    }
    if (origin === dest) return { text: S.needTwoStops };

    const fromName = getStopName(origin!, lang);
    const toName = getStopName(dest!, lang);
    const timeFormatted = formatMinutesToTime(queryTime);
    const options = findJourneys(ctx.routes, origin!, dest!, timeFormatted);
    if (options.length === 0) return { text: S.noJourney(fromName, toName) };

    const best = options.find((o) => o.worstStatus !== 'cancelled') ?? options[0];
    const codes = best.segments.map((s) => s.route.code).join(' → ');
    let text = S.journeyBest({
      from: fromName,
      to: toName,
      codes,
      dep: best.expectedDeparture,
      arr: best.expectedArrival,
      dur: best.totalDurationMinutes,
      fare: Math.round(best.totalFare),
      pass: hasPass,
      count: options.length,
    });
    const disrupted = best.segments.find((s) => s.route.status !== 'on_time');
    if (disrupted) {
      text +=
        ' ' +
        (disrupted.route.status === 'cancelled'
          ? S.journeyCancelledNote(disrupted.route.code)
          : S.journeyNote(disrupted.route.code, statusLabel(disrupted.route.status, lang), disrupted.route.delayMinutes));
    }
    return {
      text,
      cards: options.slice(0, 3).map((o) => ({ kind: 'journey', option: o }) as ReplyCard),
      actions: [
        { label: S.openRoute, action: { kind: 'openRoute', routeId: best.segments[0].route.id } },
      ],
      syncPlan: { originId: origin!, destinationId: dest!, time: timeFormatted },
    };
  }

  // --- 9. Route (optionally at a stop) -----------------------------------------
  if (routesFound.length > 0) {
    if (stopHits.length >= 1) {
      const route = routesFound[0];
      const stop = STOP_MAP[stopHits[0].id];
      const idx = route.stops.findIndex((s) => s.stopId === stop.id);
      if (idx === -1) return { text: S.routeNotAtStop(route.code, getStopName(stop, lang)), cards: [routeCard(route, ctx)] };
      const rows = departureRows(route, idx, queryTime, lang);
      const times = rows.flatMap((r) => r.times).slice(0, 4).join(', ');
      return {
        text: S.routeNextAtStop(route.code, getStopName(stop, lang), times),
        cards: [routeCard(route, ctx, { stopName: getStopName(stop, lang), departures: rows })],
        actions: [{ label: S.openRoute, action: { kind: 'openRoute', routeId: route.id } }],
      };
    }
    const shown = routesFound.slice(0, 3);
    const first = shown[0];
    return {
      text: shown
        .map((r) =>
          S.routeInfo({
            code: r.code,
            name: getRouteName(r, lang),
            status: statusLabel(r.status, lang),
            delay: r.status === 'delayed' || r.status === 'diverted' ? r.delayMinutes : 0,
            advisory: r.advisoryMessage,
            reliability: r.reliabilityPct,
          })
        )
        .join(' '),
      cards: shown.map((r) =>
        routeCard(r, ctx, { stopName: getStopName(r.stops[0].stopId, lang), departures: departureRows(r, 0, queryTime, lang) })
      ),
      actions: isAdmin
        ? [{ label: S.openAdminRoutes, action: { kind: 'adminTab', tab: 'routes' } }]
        : [{ label: S.openRoute, action: { kind: 'openRoute', routeId: first.id } }],
    };
  }

  // --- 10. Buses at a single stop ---------------------------------------------
  if (stopHits.length === 1) {
    const stop = STOP_MAP[stopHits[0].id];
    const stopDisplay = getStopName(stop, lang);
    const serving = ctx.routes.filter((r) => r.stops.some((s) => s.stopId === stop.id));
    if (serving.length === 0) return { text: S.noBusesAtStop(stopDisplay) };
    const entries = serving.map((r) => {
      const idx = r.stops.findIndex((s) => s.stopId === stop.id);
      return { route: r, rows: departureRows(r, idx, queryTime, lang) };
    });
    let next: { code: string; time: string; toward: string; mins: number } | null = null;
    for (const e of entries) {
      for (const row of e.rows) {
        const t = row.times[0];
        if (!t) continue;
        const [h, m] = t.split(':').map(Number);
        const mins = (h * 60 + m - queryTime + 1440) % 1440;
        if (!next || mins < next.mins) next = { code: e.route.code, time: t, toward: row.toward, mins };
      }
    }
    return {
      text: S.stopBuses({
        stop: stopDisplay,
        n: serving.length,
        codes: serving.map((r) => r.code).join(', '),
        nextCode: next?.code ?? serving[0].code,
        nextTime: next?.time ?? '--:--',
        toward: next?.toward ?? '',
      }),
      cards: entries.slice(0, 6).map((e) => routeCard(e.route, ctx, { stopName: stopDisplay, departures: e.rows })),
    };
  }

  // --- 11. List all buses ------------------------------------------------------
  if (has(lower, KW.allRoutes) || has(lower, KW.busWord) || has(lower, KW.statusWord)) {
    return {
      text: S.allRoutes(ctx.routes.length, ctx.routes.map((r) => r.code).join(', ')),
      cards: ctx.routes.map((r) => routeCard(r, ctx)),
    };
  }

  return { text: S.notUnderstood };
}
