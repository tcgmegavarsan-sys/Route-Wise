import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquarePlus,
  Search,
  Send,
  ShieldAlert,
  User,
  Paperclip,
  ArrowRight,
  Ban,
} from 'lucide-react';
import {
  COMPLAINT_CATEGORIES,
  type BusRoute,
  type Complaint,
  type ComplaintStatus,
  type Language,
} from '../../types/transit';
import { TRANSLATIONS } from '../../i18n/translations';
import { getRouteName, getStopName } from '../../i18n/networkLabels';
import { STOP_MAP } from '../../data/networkData';
import { formatRelativeTime } from '../../utils/storage';
import {
  ComplaintStatusBadge,
  RoutePill,
  SeverityBadge,
} from '../common/StatusBadge';

interface TrackComplaintProps {
  language: Language;
  complaints: Complaint[];
  routes: BusRoute[];
  myComplaintIds: string[];
  initialComplaintId?: string;
  onAddPassengerNote: (complaintId: string, message: string) => void;
  onOpenReportForm: () => void;
}

const PROGRESS_STEPS: { status: ComplaintStatus; label: string }[] = [
  { status: 'submitted', label: 'Submitted' },
  { status: 'under_review', label: 'Under Review' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'resolved', label: 'Resolved' },
];

const STEP_INDEX: Record<ComplaintStatus, number> = {
  submitted: 0,
  under_review: 1,
  in_progress: 2,
  resolved: 3,
  dismissed: 3,
};

export function TrackComplaint({
  language,
  complaints,
  routes,
  myComplaintIds,
  initialComplaintId,
  onAddPassengerNote,
  onOpenReportForm,
}: TrackComplaintProps) {
  const t = TRANSLATIONS[language];
  const [query, setQuery] = useState(
    initialComplaintId || myComplaintIds[0] || complaints[0]?.id || ''
  );
  const [activeId, setActiveId] = useState(
    initialComplaintId || myComplaintIds[0] || complaints[0]?.id || ''
  );
  const [followUp, setFollowUp] = useState('');
  const [notFoundError, setNotFoundError] = useState('');

  const activeComplaint = useMemo(
    () =>
      complaints.find(
        (c) => c.id.toLowerCase() === activeId.trim().toLowerCase()
      ) ?? null,
    [complaints, activeId]
  );

  const recentComplaints = useMemo(() => {
    const idSet = new Set(myComplaintIds);
    const mine = complaints.filter((c) => idSet.has(c.id));
    if (mine.length >= 4) return mine.slice(0, 5);
    const extra = complaints
      .filter((c) => !idSet.has(c.id))
      .slice(0, 4 - mine.length);
    return [...mine, ...extra];
  }, [complaints, myComplaintIds]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    const match = complaints.find((c) => c.id.toUpperCase() === cleaned);
    if (!match) {
      setNotFoundError(`No complaint found with reference "${cleaned}". Check the ID or pick one of the recent reports.`);
      return;
    }
    setNotFoundError('');
    setActiveId(match.id);
  };

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeComplaint || !followUp.trim()) return;
    onAddPassengerNote(activeComplaint.id, followUp.trim());
    setFollowUp('');
  };

  const route = activeComplaint
    ? routes.find((r) => r.id === activeComplaint.routeId)
    : null;
  const stop = activeComplaint ? STOP_MAP[activeComplaint.stopId] : null;
  const catMeta = activeComplaint
    ? COMPLAINT_CATEGORIES.find((c) => c.value === activeComplaint.category)
    : null;
  const currentStep = activeComplaint ? STEP_INDEX[activeComplaint.status] : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.trackTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t.trackSubtitle}
          </p>
        </div>
        <button
          onClick={onOpenReportForm}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 self-start sm:self-auto cursor-pointer"
        >
          {t.newReport}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Lookup Bar */}
      <form
        onSubmit={handleLookup}
        className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter tracking ID (e.g. RW-2026-1042)"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 pl-10 pr-4 py-2.5 text-sm font-mono font-semibold text-slate-900 dark:text-white placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          {t.checkStatus}
        </button>
      </form>
      {notFoundError && (
        <div className="rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300">
          {notFoundError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Recent / Sample Reports */}
        <div className="lg:col-span-4 space-y-3">
          <div className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.recentReports}
          </div>
          <div className="space-y-2.5">
            {recentComplaints.map((c) => {
              const r = routes.find((rt) => rt.id === c.routeId);
              const cat = COMPLAINT_CATEGORIES.find((m) => m.value === c.category);
              const isSelected = activeComplaint?.id === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveId(c.id);
                    setQuery(c.id);
                    setNotFoundError('');
                  }}
                  className={`w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/15'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {c.id}
                    </span>
                    <ComplaintStatusBadge language={language} status={c.status} />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {r && <RoutePill code={r.code} color={r.color} size="sm" />}
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {cat?.shortLabel ?? c.category}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                    <span>{getStopName(c.stopId, language)}</span>
                    <span>{formatRelativeTime(c.updatedAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Complaint Progress */}
        <div className="lg:col-span-8">
          {!activeComplaint ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Select a complaint on the left or search by tracking ID.
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              {/* Header */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
                        {activeComplaint.id}
                      </span>
                      <ComplaintStatusBadge language={language} status={activeComplaint.status} />
                      <SeverityBadge severity={activeComplaint.severity} />
                    </div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-1.5">
                      {catMeta?.label ?? activeComplaint.category}
                    </p>
                  </div>

                  <div className="text-left sm:text-right text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                    <div>
                      Assigned:{' '}
                      <strong className="text-slate-800 dark:text-slate-100">
                        {activeComplaint.assignedTeam}
                      </strong>
                    </div>
                    <div className="flex sm:justify-end items-center gap-1 tabular-nums">
                      <Clock className="h-3 w-3" />
                      Target SLA: {activeComplaint.slaTargetHours}h
                    </div>
                  </div>
                </div>

                {/* Visual Status Stepper */}
                <div className="pt-2">
                  {activeComplaint.status === 'dismissed' ? (
                    <div className="flex items-center gap-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-4 py-3 text-xs font-medium text-stone-700 dark:text-stone-300">
                      <Ban className="h-4 w-4 text-stone-500 shrink-0" />
                      This report was closed or referred to another municipal department. See the timeline note below for details.
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = idx <= currentStep;
                        const isCurrent = idx === currentStep;
                        return (
                          <div key={step.status} className="space-y-2">
                            <div
                              className={`h-2 rounded-full transition-colors ${
                                completed
                                  ? step.status === 'resolved'
                                    ? 'bg-emerald-500'
                                    : 'bg-blue-600'
                                  : 'bg-slate-200'
                              }`}
                            />
                            <div className="flex items-center gap-1">
                              {completed && (
                                <CheckCircle2
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    step.status === 'resolved'
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-blue-600'
                                  }`}
                                />
                              )}
                              <span
                                className={`text-[11px] leading-tight ${
                                  isCurrent
                                    ? 'font-bold text-slate-900 dark:text-white'
                                    : completed
                                      ? 'font-semibold text-slate-700 dark:text-slate-200'
                                      : 'text-slate-400'
                                }`}
                              >
                                {step.label}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Incident Summary */}
              <div className="p-6 bg-slate-50/60 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  {route && (
                    <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <RoutePill code={route.code} color={route.color} size="sm" />
                      <span>{getRouteName(route, language)}</span>
                    </div>
                  )}
                  <div className="text-slate-600 dark:text-slate-300">
                    Stop: <strong className="text-slate-900 dark:text-white">{stop ? getStopName(stop, language) : activeComplaint.stopId}</strong>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    {activeComplaint.incidentDate} · {activeComplaint.incidentTime}
                  </div>
                  {activeComplaint.tripRef && (
                    <div className="text-slate-600 dark:text-slate-300">
                      Trip: <strong className="text-slate-900 dark:text-white">{activeComplaint.tripRef}</strong>
                    </div>
                  )}
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-700/80 p-3.5">
                  {activeComplaint.description}
                </p>

                {activeComplaint.attachmentName && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                    {activeComplaint.attachmentName}
                  </div>
                )}
              </div>

              {/* Timeline */}
              <div className="p-6 space-y-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.progressLog} ({activeComplaint.timeline.length})
                </h3>

                <div className="space-y-4">
                  {[...activeComplaint.timeline].reverse().map((entry) => {
                    const isAuthority = entry.authorRole === 'authority';
                    const isSystem = entry.authorRole === 'system';

                    return (
                      <div key={entry.id} className="flex gap-3.5">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                            isAuthority
                              ? 'border-blue-200 dark:border-blue-800/70 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400'
                              : isSystem
                                ? 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {isAuthority ? (
                            <ShieldAlert className="h-4 w-4" />
                          ) : isSystem ? (
                            <Clock className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>

                        <div className="flex-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">
                                {entry.author}
                              </span>
                              {isAuthority && (
                                <span className="rounded bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.5 text-[10px] font-bold uppercase text-blue-800 dark:text-blue-200">
                                  Official Update
                                </span>
                              )}
                              {entry.status && (
                                <ComplaintStatusBadge language={language} status={entry.status} />
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 tabular-nums">
                              {formatRelativeTime(entry.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-200 mt-2 leading-relaxed">
                            {entry.message}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Passenger Follow-up Box */}
                {activeComplaint.status !== 'resolved' &&
                  activeComplaint.status !== 'dismissed' && (
                    <form
                      onSubmit={handleSendNote}
                      className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5"
                    >
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                        <MessageSquarePlus className="h-4 w-4 text-blue-600" />
                        Add a follow-up note for the operations team
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={followUp}
                          onChange={(e) => setFollowUp(e.target.value)}
                          placeholder="Share additional context (e.g. bus number, updated delay)..."
                          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={!followUp.trim()}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {t.postNote}
                        </button>
                      </div>
                    </form>
                  )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
