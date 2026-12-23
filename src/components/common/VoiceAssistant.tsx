import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mic,
  MicOff,
  Repeat,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  getRouteDirection,
  getRouteName,
  getStopName,
} from '../../i18n/networkLabels';
import { SPEECH_LANG, VOICE_STRINGS } from '../../i18n/voiceStrings';
import {
  COMPLAINT_CATEGORIES,
  type AdminTab,
  type BusRoute,
  type Complaint,
  type ComplaintStatus,
  type Language,
  type ServiceStatus,
  type UserAccount,
} from '../../types/transit';
import {
  processVoiceQuery,
  type ReplyAction,
  type ReplyCard,
  type VoiceReply,
} from '../../utils/voiceAssistant';
import {
  ComplaintStatusBadge,
  RoutePill,
  ServiceStatusBadge,
  SeverityBadge,
} from './StatusBadge';

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => BrowserSpeechRecognition;

function getSpeechCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  cards?: ReplyCard[];
  actions?: { label: string; action: ReplyAction }[];
  isError?: boolean;
}

interface VoiceAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  routes: BusRoute[];
  complaints: Complaint[];
  myComplaintIds: string[];
  user: UserAccount;
  language: Language;
  onInspectRoute: (routeId: string) => void;
  onReportRoute: (routeId?: string, stopId?: string) => void;
  onTrackComplaint: (complaintId: string) => void;
  onShowJourneyInPlanner: (originId: string, destinationId: string, time: string) => void;
  onAdminTab: (tab: AdminTab) => void;
  onMutateRouteStatus: (routeId: string, status: ServiceStatus, delay: number) => void;
  onMutateComplaintStatus: (id: string, status: ComplaintStatus) => void;
}

export function VoiceAssistant({
  open,
  onOpenChange,
  routes,
  complaints,
  myComplaintIds,
  user,
  language,
  onInspectRoute,
  onReportRoute,
  onTrackComplaint,
  onShowJourneyInPlanner,
  onAdminTab,
  onMutateRouteStatus,
  onMutateComplaintStatus,
}: VoiceAssistantProps) {
  const S = VOICE_STRINGS[language];
  const isAdmin = user.role === 'admin';
  const hasPass = user.role === 'pass';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [speakEnabled, setSpeakEnabled] = useState(true);
  const [micBanner, setMicBanner] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  // Stop speech/recognition if unmounted or closed
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Reset welcome history cleanly when switching user account
  useEffect(() => {
    setMessages([]);
    setMicBanner(null);
    setInput('');
    setInterim('');
  }, [user.id]);

  // Auto-scroll to newest message
  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open, interim]);

  const speakText = (text: string) => {
    if (!speakEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = SPEECH_LANG[language];
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore synthesis failure
    }
  };

  const getCurrentMinutes = () => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  };

  const actionLabel = (action: ReplyAction, fallback: string): string => {
    if (action.kind === 'openRoute') return S.openRoute;
    if (action.kind === 'openReport') return S.openReport;
    if (action.kind === 'openTrack') return S.openTrack;
    if (action.kind === 'adminTab') {
      if (action.tab === 'routes') return S.openAdminRoutes;
      if (action.tab === 'complaints') return S.openAdminQueue;
      return S.openAdminOverview;
    }
    return fallback;
  };

  const handleAction = (action: ReplyAction) => {
    if (action.kind === 'openRoute') {
      if (isAdmin) {
        onAdminTab('routes');
      } else {
        onInspectRoute(action.routeId);
      }
    } else if (action.kind === 'openReport') {
      onReportRoute(action.routeId, action.stopId);
    } else if (action.kind === 'openTrack') {
      onTrackComplaint(action.id);
    } else if (action.kind === 'planJourney') {
      onShowJourneyInPlanner(action.originId, action.destinationId, action.time);
    } else if (action.kind === 'adminTab') {
      onAdminTab(action.tab);
    }
  };

  const submitQuery = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    setMicBanner(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: trimmed,
    };

    const reply: VoiceReply = processVoiceQuery(trimmed, {
      routes,
      complaints,
      myComplaintIds,
      user,
      language,
      nowMinutes: getCurrentMinutes(),
    });

    // Execute any mutations (e.g. admin voice status changes)
    if (reply.mutations) {
      for (const mut of reply.mutations) {
        if (mut.kind === 'routeStatus') {
          onMutateRouteStatus(mut.routeId, mut.status, mut.delay);
        } else if (mut.kind === 'complaintStatus') {
          onMutateComplaintStatus(mut.id, mut.status);
        }
      }
    }

    // Automatically sync journey planner & schematic map when user asks for buses between stops
    if (reply.syncPlan && !isAdmin) {
      onShowJourneyInPlanner(
        reply.syncPlan.originId,
        reply.syncPlan.destinationId,
        reply.syncPlan.time
      );
    }

    const assistantMsg: ChatMessage = {
      id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'assistant',
      text: reply.text,
      cards: reply.cards,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setInterim('');
    speakText(reply.text);
  };

  const toggleMic = () => {
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    const Ctor = getSpeechCtor();
    if (!Ctor) {
      setMicBanner(S.unsupported);
      return;
    }

    setMicBanner(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    try {
      const rec = new Ctor();
      rec.lang = SPEECH_LANG[language];
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      let finalTranscript = '';

      rec.onresult = (event) => {
        let live = '';
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) finalTranscript += text + ' ';
          else live += text;
        }
        setInterim((finalTranscript + live).trim());
        if (finalTranscript.trim()) {
          const spoken = finalTranscript.trim();
          finalTranscript = '';
          try {
            rec.stop();
          } catch {
            // ignore
          }
          setListening(false);
          submitQuery(spoken);
        }
      };

      rec.onerror = (ev) => {
        setListening(false);
        setInterim('');
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setMicBanner(S.micDenied);
        } else if (ev.error === 'no-speech') {
          setMicBanner(S.noSpeech);
        } else {
          setMicBanner(S.unsupported);
        }
      };

      rec.onend = () => {
        setListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setMicBanner(S.unsupported);
    }
  };

  const suggestions = isAdmin ? S.suggestionsAdmin : S.suggestionsPassenger;
  const greetingText = isAdmin
    ? S.greetingAdmin(user.name)
    : S.greetingPassenger(user.name);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#13293D] dark:bg-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500 text-white px-4 py-3 shadow-lg hover:shadow-xl transition-all cursor-pointer group"
        aria-label={S.title}
        title={S.title}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 group-hover:scale-105 transition-transform">
          <Mic className="h-4 w-4" />
        </span>
        <span className="text-xs font-bold tracking-wide pr-1">{S.title}</span>
      </button>
    );
  }

  return (
    <aside
      aria-label={S.title}
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[430px] max-h-[calc(100vh-5.5rem)] flex flex-col rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3.5 bg-[#13293D] dark:bg-slate-950 text-white border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
              listening
                ? 'bg-red-500 animate-pulse'
                : 'bg-blue-600/90'
            }`}
          >
            <Mic className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-extrabold tracking-tight leading-snug">
                {S.title}
              </span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-100 shrink-0">
                {user.roleLabel}
              </span>
            </div>
            <p className="text-[11px] text-blue-100/80 leading-snug mt-0.5">
              {isAdmin ? S.subtitleAdmin : S.subtitlePassenger}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !speakEnabled;
              setSpeakEnabled(next);
              if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
            }}
            className="rounded-lg p-1.5 text-blue-100/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            title={speakEnabled ? S.speakOn : S.speakOff}
            aria-label={speakEnabled ? S.speakOn : S.speakOff}
          >
            {speakEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-60" />
            )}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="rounded-lg p-1.5 text-blue-100/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              title={S.clearChat}
              aria-label={S.clearChat}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (listening) {
                try {
                  recognitionRef.current?.stop();
                } catch {
                  // ignore
                }
                setListening(false);
              }
              onOpenChange(false);
            }}
            className="rounded-lg p-1.5 text-blue-100/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            title={S.close}
            aria-label={S.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chat Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC] dark:bg-slate-900/95">
        {/* Welcome / Empty State */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-800/70 p-3.5 shadow-2xs space-y-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {greetingText}
            </p>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              {S.tryAsking}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submitQuery(s)}
                  className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/60 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors text-left cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Messages */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col gap-2 ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                msg.role === 'user'
                  ? 'bg-blue-700 dark:bg-blue-600 text-white rounded-br-sm'
                  : 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-sm'
              }`}
            >
              {msg.text}
            </div>

            {/* Cards */}
            {msg.cards && msg.cards.length > 0 && (
              <div className="w-full space-y-2">
                {msg.cards.map((card, idx) => {
                  if (card.kind === 'journey') {
                    const opt = card.option;
                    const firstSeg = opt.segments[0];
                    const lastSeg = opt.segments[opt.segments.length - 1];
                    return (
                      <button
                        key={`${msg.id}-j-${idx}`}
                        type="button"
                        onClick={() => {
                          if (!isAdmin) {
                            onShowJourneyInPlanner(
                              firstSeg.fromStop.id,
                              lastSeg.toStop.id,
                              opt.scheduledDeparture
                            );
                          } else {
                            onInspectRoute(firstSeg.route.id);
                          }
                        }}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 p-3 text-left hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-2xs cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {opt.segments.map((seg, sIdx) => (
                              <div key={seg.route.id} className="flex items-center gap-1">
                                <RoutePill code={seg.route.code} color={seg.route.color} size="sm" />
                                {sIdx < opt.segments.length - 1 && (
                                  <ArrowRight className="h-3 w-3 text-slate-400" />
                                )}
                              </div>
                            ))}
                            <ServiceStatusBadge
                              status={opt.worstStatus}
                              delayMinutes={opt.segments.reduce(
                                (m, s) => Math.max(m, s.delayMinutes),
                                0
                              )}
                              language={language}
                              compact
                            />
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                              {opt.totalDurationMinutes} min
                            </div>
                            <div
                              className={`text-[11px] font-bold tabular-nums ${
                                hasPass
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {hasPass ? S.passFree : `₹${Math.round(opt.totalFare)}`}
                            </div>
                          </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                          <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                            {opt.expectedDeparture} → {opt.expectedArrival}
                          </span>
                          <span className="truncate ml-2">
                            {firstSeg.platform}
                          </span>
                        </div>

                        {opt.transferStop && (
                          <div className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                            <Repeat className="h-3 w-3" />
                            {S.transferAt} {getStopName(opt.transferStop, language)} ({opt.transferWaitMinutes}m)
                          </div>
                        )}
                      </button>
                    );
                  }

                  if (card.kind === 'route') {
                    const r = card.route;
                    return (
                      <button
                        key={`${msg.id}-r-${idx}`}
                        type="button"
                        onClick={() =>
                          isAdmin ? onAdminTab('routes') : onInspectRoute(r.id)
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 p-3 text-left hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-2xs cursor-pointer space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <RoutePill code={r.code} color={r.color} size="sm" />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {getRouteName(r, language)}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {getRouteDirection(r, language)} · {hasPass ? S.passFree : `₹${Math.round(r.fare)}`}
                              </div>
                            </div>
                          </div>
                          <ServiceStatusBadge
                            status={r.status}
                            delayMinutes={r.delayMinutes}
                            language={language}
                            compact
                          />
                        </div>

                        <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                          {r.advisoryMessage}
                        </p>

                        {card.departures && card.departures.length > 0 && (
                          <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-700/70">
                            {card.departures.map((dep) => (
                              <div
                                key={dep.toward}
                                className="flex items-center justify-between gap-2 text-[10px]"
                              >
                                <span className="text-slate-500 dark:text-slate-400 truncate">
                                  <Clock className="inline h-2.5 w-2.5 mr-1" />
                                  {S.towards} {dep.toward}
                                </span>
                                <span className="font-mono font-bold text-slate-800 dark:text-slate-100 tabular-nums shrink-0">
                                  {dep.times.join(', ')}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                          <span>
                            {r.reliabilityPct}% {S.reliabilityLabel}
                          </span>
                          {card.openComplaints !== undefined && (
                            <span className="font-bold text-amber-700 dark:text-amber-300">
                              {card.openComplaints} {S.openIssues}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  }

                  if (card.kind === 'complaint') {
                    const c = card.complaint;
                    const r = routes.find((rt) => rt.id === c.routeId);
                    const cat = COMPLAINT_CATEGORIES.find((m) => m.value === c.category);
                    return (
                      <button
                        key={`${msg.id}-c-${idx}`}
                        type="button"
                        onClick={() =>
                          isAdmin
                            ? onAdminTab('complaints')
                            : onTrackComplaint(c.id)
                        }
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 p-3 text-left hover:border-blue-400 dark:hover:border-blue-500 transition-all shadow-2xs cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                            {c.id}
                          </span>
                          <div className="flex items-center gap-1">
                            <SeverityBadge severity={c.severity} />
                            <ComplaintStatusBadge status={c.status} language={language} />
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px]">
                          {r && <RoutePill code={r.code} color={r.color} size="sm" />}
                          <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {cat?.shortLabel ?? c.category}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 dark:text-slate-400 truncate">
                            {getStopName(c.stopId, language)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                          {c.description}
                        </p>
                      </button>
                    );
                  }

                  if (card.kind === 'stats') {
                    return (
                      <div
                        key={`${msg.id}-s-${idx}`}
                        className="grid grid-cols-2 gap-2"
                      >
                        {card.items.map((item) => (
                          <div
                            key={item.label}
                            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 p-2.5"
                          >
                            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                              {item.label}
                            </div>
                            <div
                              className={`text-sm font-extrabold tabular-nums mt-0.5 ${
                                item.tone === 'bad'
                                  ? 'text-red-600 dark:text-red-400'
                                  : item.tone === 'warn'
                                    ? 'text-amber-600 dark:text-amber-300'
                                    : item.tone === 'good'
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {item.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            )}

            {/* Quick Action Buttons */}
            {msg.actions && msg.actions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {msg.actions.map((act) => (
                  <button
                    key={`${act.action.kind}-${act.label}`}
                    type="button"
                    onClick={() => handleAction(act.action)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70 transition-colors cursor-pointer"
                  >
                    {actionLabel(act.action, act.label)}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Live Transcript Bubble while Listening */}
        {listening && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping shrink-0" />
            <span className="font-semibold">
              {interim || S.listening}
            </span>
          </div>
        )}

        <div ref={listEndRef} />
      </div>

      {/* Mic Warning / Info Banner */}
      {micBanner && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/60 border-t border-amber-200 dark:border-amber-800/70 text-[11px] font-medium text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
          <span>{micBanner}</span>
          <button
            type="button"
            onClick={() => setMicBanner(null)}
            className="text-amber-700 dark:text-amber-300 hover:opacity-75 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Input & Mic Footer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuery(input);
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={toggleMic}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all cursor-pointer ${
            listening
              ? 'border-red-500 bg-red-600 text-white shadow-md ring-4 ring-red-500/20'
              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400'
          }`}
          title={listening ? S.listening : S.tapToSpeak}
          aria-label={listening ? S.listening : S.tapToSpeak}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={S.placeholder}
          className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
        />

        <button
          type="submit"
          disabled={!input.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 dark:bg-blue-600 text-white hover:bg-blue-800 dark:hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Send"
        >
          {isAdmin && input.toLowerCase().includes('mark') ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </button>
      </form>
    </aside>
  );
}
