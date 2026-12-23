import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  FileWarning,
  Paperclip,
  SearchCheck,
  ShieldCheck,
  X,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  COMPLAINT_CATEGORIES,
  type BusRoute,
  type Complaint,
  type ComplaintCategory,
  type Language,
  type Severity,
} from '../../types/transit';
import { TRANSLATIONS } from '../../i18n/translations';
import { getRouteName, getStopName } from '../../i18n/networkLabels';
import { STOP_MAP } from '../../data/networkData';
import { RoutePill } from '../common/StatusBadge';

interface ReportIssueFormProps {
  language: Language;
  routes: BusRoute[];
  initialRouteId?: string;
  initialStopId?: string;
  onSubmitComplaint: (complaint: Complaint) => void;
  onTrackComplaint: (complaintId: string) => void;
}

export function ReportIssueForm({
  language,
  routes,
  initialRouteId,
  initialStopId,
  onSubmitComplaint,
  onTrackComplaint,
}: ReportIssueFormProps) {
  const t = TRANSLATIONS[language];
  const [category, setCategory] = useState<ComplaintCategory>('delay_no_show');
  const [routeId, setRouteId] = useState<string>(initialRouteId || routes[1]?.id || routes[0]?.id || '');
  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === routeId) ?? routes[0],
    [routes, routeId]
  );

  const routeStops = useMemo(
    () =>
      selectedRoute
        ? selectedRoute.stops
            .map((rs) => STOP_MAP[rs.stopId])
            .filter(Boolean)
        : [],
    [selectedRoute]
  );

  const [stopId, setStopId] = useState<string>(() => {
    if (
      initialStopId &&
      selectedRoute?.stops.some((s) => s.stopId === initialStopId)
    ) {
      return initialStopId;
    }
    return selectedRoute?.stops[0]?.stopId ?? '';
  });

  const [incidentDate, setIncidentDate] = useState('2026-12-22');
  const [incidentTime, setIncidentTime] = useState('10:00');
  const [tripRef, setTripRef] = useState('');
  const [severity, setSeverity] = useState<Severity>('medium');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<Complaint | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRouteChange = (newRouteId: string) => {
    setRouteId(newRouteId);
    const nextRoute = routes.find((r) => r.id === newRouteId);
    if (nextRoute && !nextRoute.stops.some((s) => s.stopId === stopId)) {
      setStopId(nextRoute.stops[0]?.stopId ?? '');
    }
  };

  const categoryMeta =
    COMPLAINT_CATEGORIES.find((c) => c.value === category) ??
    COMPLAINT_CATEGORIES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.trim().length < 15) {
      setError('Please describe what happened in at least 15 characters so our operations team can investigate.');
      return;
    }
    setError('');

    const nowIso = new Date().toISOString();
    const randomNum = Math.floor(1050 + Math.random() * 8900);
    const id = `RW-2026-${randomNum}`;

    const newComplaint: Complaint = {
      id,
      category,
      routeId: selectedRoute.id,
      stopId: stopId || routeStops[0]?.id || '',
      incidentDate,
      incidentTime,
      tripRef: tripRef.trim() || undefined,
      severity,
      description: description.trim(),
      contactInfo: contactInfo.trim() || undefined,
      attachmentName,
      status: 'submitted',
      assignedTeam: categoryMeta.defaultTeam,
      slaTargetHours:
        severity === 'high'
          ? Math.min(12, categoryMeta.defaultSlaHours)
          : categoryMeta.defaultSlaHours,
      createdAt: nowIso,
      updatedAt: nowIso,
      timeline: [
        {
          id: `t-${randomNum}-1`,
          timestamp: nowIso,
          author: 'Passenger',
          authorRole: 'passenger',
          status: 'submitted',
          message: attachmentName
            ? `Complaint submitted via RouteWise web portal with attachment (${attachmentName}).`
            : 'Complaint submitted via RouteWise web portal.',
        },
        {
          id: `t-${randomNum}-2`,
          timestamp: nowIso,
          author: 'Auto-Triage',
          authorRole: 'system',
          message: `Routed to ${categoryMeta.defaultTeam} queue. Expected first response within ${
            severity === 'high'
              ? Math.min(12, categoryMeta.defaultSlaHours)
              : categoryMeta.defaultSlaHours
          } hours.`,
        },
      ],
    };

    onSubmitComplaint(newComplaint);
    setSubmitted(newComplaint);
  };

  const handleCopyId = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(submitted.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (submitted) {
    const subRoute = routes.find((r) => r.id === submitted.routeId);
    const subStop = STOP_MAP[submitted.stopId];

    return (
      <div className="max-w-2xl mx-auto">
        <div className="rounded-3xl border border-emerald-200 dark:border-emerald-800/70 bg-white dark:bg-slate-900 p-8 shadow-sm text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 ring-8 ring-emerald-50/60">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {t.reportSubmittedTitle}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-md mx-auto">
              Save this tracking ID to follow progress and read responses directly from our transit operations team.
            </p>
          </div>

          {/* Reference ID Box */}
          <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.trackingRefLabel}
            </div>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {submitted.id}
              </span>
              <button
                onClick={handleCopyId}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Summary Grid */}
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 p-4 text-left grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Route & Stop</span>
              <div className="mt-1 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                {subRoute && <RoutePill code={subRoute.code} color={subRoute.color} size="sm" />}
                <span>{subStop ? getStopName(subStop, language) : submitted.stopId}</span>
              </div>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Assigned Department</span>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                {submitted.assignedTeam}
              </div>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Issue Type</span>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                {categoryMeta.label}
              </div>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Target Response SLA</span>
              <div className="mt-1 flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                <Clock className="h-3.5 w-3.5" />
                Within {submitted.slaTargetHours} hours
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onTrackComplaint(submitted.id)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 shadow-xs transition-colors cursor-pointer"
            >
              <SearchCheck className="h-4 w-4" />
              {t.trackThisComplaint}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setSubmitted(null);
                setDescription('');
                setTripRef('');
                setAttachmentName(undefined);
              }}
              className="w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t.submitAnother}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t.reportTitle}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t.reportSubtitle}
            </p>
          </div>
        </div>

        {/* 1. Category Grid */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            {t.step1}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {COMPLAINT_CATEGORIES.map((cat) => {
              const selected = category === cat.value;
              return (
                <button
                  type="button"
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-blue-500/15'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {cat.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {cat.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Route, Stop & Timing */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            {t.step2}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {t.busRoute}
              </span>
              <select
                value={routeId}
                onChange={(e) => handleRouteChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.code} — {getRouteName(r, language)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {t.boardingStop}
              </span>
              <select
                value={stopId}
                onChange={(e) => setStopId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              >
                {routeStops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {getStopName(s, language)} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Date
              </span>
              <input
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm font-mono font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Time
                </span>
                <input
                  type="time"
                  value={incidentTime}
                  onChange={(e) => setIncidentTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3 py-2.5 text-sm font-mono font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Trip (optional)
                </span>
                <input
                  type="text"
                  value={tripRef}
                  onChange={(e) => setTripRef(e.target.value)}
                  placeholder="e.g. 09:30"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Severity & Description */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              {t.step3}
            </label>
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1 gap-1">
              {(
                [
                  { id: 'low', label: 'Minor', activeClass: 'bg-white text-slate-900 shadow-xs' },
                  { id: 'medium', label: 'Moderate', activeClass: 'bg-amber-500 text-white shadow-xs' },
                  { id: 'high', label: 'Urgent', activeClass: 'bg-red-600 text-white shadow-xs' },
                ] as const
              ).map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setSeverity(s.id)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    severity === s.id
                      ? s.activeClass
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              {t.descriptionLabel} <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include details like how long you waited, whether the display board showed the right time, or bus number if visible..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Email or Phone for updates (optional)
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="you@example.com or +91 98422..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Attach photo evidence (optional)
              </label>
              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center gap-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-800/70 px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:bg-blue-50/30 cursor-pointer truncate">
                  <Paperclip className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {attachmentName || 'Choose image filename...'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setAttachmentName(file.name);
                    }}
                  />
                </label>
                {attachmentName && (
                  <button
                    type="button"
                    onClick={() => setAttachmentName(undefined)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 cursor-pointer"
                    aria-label="Remove attachment"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs font-semibold text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Auto-assigned to:{' '}
            <strong className="text-slate-800 dark:text-slate-100">{categoryMeta.defaultTeam}</strong>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-blue-800 transition-colors cursor-pointer"
          >
            {t.submitComplaint}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Helpful Sidebar */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            What happens after you submit?
          </div>
          <ol className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                1
              </span>
              <span>
                You receive an instant <strong className="text-slate-800 dark:text-slate-100">Tracking ID</strong> (like <span className="font-mono">RW-2026-1042</span>).
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                2
              </span>
              <span>
                The depot or safety team reviews the trip log and posts progress notes directly to your timeline.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-200">
                3
              </span>
              <span>
                Aggregated reports automatically highlight problem routes inside the Admin Console so systemic fixes happen faster.
              </span>
            </li>
          </ol>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-900 p-5 text-white space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-300">
            Expected response windows
          </div>
          <ul className="space-y-1.5 text-xs text-slate-200 pt-1">
            <li className="flex justify-between">
              <span>Safety & Unannounced Cancels</span>
              <span className="font-mono font-semibold text-white">12h</span>
            </li>
            <li className="flex justify-between">
              <span>Delays / No-Shows / Signage</span>
              <span className="font-mono font-semibold text-white">24h</span>
            </li>
            <li className="flex justify-between">
              <span>Overcrowding / Capacity</span>
              <span className="font-mono font-semibold text-white">48h</span>
            </li>
            <li className="flex justify-between">
              <span>Stop Shelter Maintenance</span>
              <span className="font-mono font-semibold text-white">72h</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
