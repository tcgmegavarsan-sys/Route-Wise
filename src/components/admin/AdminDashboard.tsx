import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  Cell,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit3,
  Filter,
  RotateCcw,
  Search,
  Send,
  TrendingUp,
  Clock,
  ShieldCheck,
  X,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  ASSIGNED_TEAMS,
  COMPLAINT_CATEGORIES,
  type AdminTab,
  type BusRoute,
  type Complaint,
  type ComplaintStatus,
  type Language,
  type ServiceStatus,
  type Severity,
} from '../../types/transit';
import { SEVEN_DAY_TREND, STOP_MAP } from '../../data/networkData';
import { getRouteName, getStopName } from '../../i18n/networkLabels';
import { TRANSLATIONS } from '../../i18n/translations';
import { exportCsv, formatRelativeTime } from '../../utils/storage';
import {
  ComplaintStatusBadge,
  RoutePill,
  ServiceStatusBadge,
  SeverityBadge,
} from '../common/StatusBadge';

interface AdminDashboardProps {
  language: Language;
  tab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  routes: BusRoute[];
  complaints: Complaint[];
  onUpdateRouteStatus: (
    routeId: string,
    patch: Pick<
      BusRoute,
      'status' | 'delayMinutes' | 'advisoryMessage' | 'affectedTrips'
    >
  ) => void;
  onUpdateComplaint: (
    complaintId: string,
    patch: {
      status: ComplaintStatus;
      severity: Severity;
      assignedTeam: string;
      publicNote?: string;
    }
  ) => void;
  onResetDemoData: () => void;
  onJumpToPassengerTrack: (complaintId: string) => void;
}

export function AdminDashboard({
  language,
  tab,
  onTabChange,
  routes,
  complaints,
  onUpdateRouteStatus,
  onUpdateComplaint,
  onResetDemoData,
  onJumpToPassengerTrack,
}: AdminDashboardProps) {
  const t = TRANSLATIONS[language];
  // Route status editor modal state
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<ServiceStatus>('on_time');
  const [editDelay, setEditDelay] = useState<number>(0);
  const [editAdvisory, setEditAdvisory] = useState('');
  const [editTrips, setEditTrips] = useState('None');

  // Complaint queue filter state
  const [searchQ, setSearchQ] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | ComplaintStatus>('all');
  const [filterRoute, setFilterRoute] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<'all' | Severity>('all');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string>(
    complaints[0]?.id ?? ''
  );

  // Complaint editor form state
  const [noteText, setNoteText] = useState('');
  const [draftStatus, setDraftStatus] = useState<ComplaintStatus | null>(null);
  const [draftTeam, setDraftTeam] = useState<string | null>(null);
  const [draftSeverity, setDraftSeverity] = useState<Severity | null>(null);

  // KPI calculations
  const avgReliability = useMemo(() => {
    const sum = routes.reduce((acc, r) => acc + r.reliabilityPct, 0);
    return Math.round(sum / routes.length);
  }, [routes]);

  const disruptedRoutes = useMemo(
    () => routes.filter((r) => r.status !== 'on_time'),
    [routes]
  );

  const openComplaints = useMemo(
    () =>
      complaints.filter(
        (c) => c.status !== 'resolved' && c.status !== 'dismissed'
      ),
    [complaints]
  );

  const urgentOpenCount = useMemo(
    () => openComplaints.filter((c) => c.severity === 'high').length,
    [openComplaints]
  );

  const resolvedRate = useMemo(() => {
    if (complaints.length === 0) return 0;
    const resolved = complaints.filter((c) => c.status === 'resolved').length;
    return Math.round((resolved / complaints.length) * 100);
  }, [complaints]);

  // Route analytics ranked by attention score
  const routeInsights = useMemo(() => {
    return routes
      .map((r) => {
        const routeComplaints = complaints.filter((c) => c.routeId === r.id);
        const openCount = routeComplaints.filter(
          (c) => c.status !== 'resolved' && c.status !== 'dismissed'
        ).length;
        const attentionScore =
          (100 - r.reliabilityPct) +
          openCount * 10 +
          (r.status === 'cancelled'
            ? 25
            : r.status === 'delayed'
              ? 15
              : r.status === 'diverted'
                ? 8
                : 0);
        return {
          route: r,
          code: `Rt ${r.code}`,
          color: r.color,
          totalComplaints: routeComplaints.length,
          openComplaints: openCount,
          reliability: r.reliabilityPct,
          attentionScore,
        };
      })
      .sort((a, b) => b.attentionScore - a.attentionScore);
  }, [routes, complaints]);

  // Category chart data
  const categoryData = useMemo(() => {
    return COMPLAINT_CATEGORIES.map((cat) => ({
      name: cat.shortLabel,
      count: complaints.filter((c) => c.category === cat.value).length,
      open: openComplaints.filter((c) => c.category === cat.value).length,
    })).sort((a, b) => b.count - a.count);
  }, [complaints, openComplaints]);

  // Filtered complaint queue
  const filteredComplaints = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return complaints.filter((c) => {
      if (
        filterStatus === 'open' &&
        (c.status === 'resolved' || c.status === 'dismissed')
      ) {
        return false;
      }
      if (
        filterStatus !== 'all' &&
        filterStatus !== 'open' &&
        c.status !== filterStatus
      ) {
        return false;
      }
      if (filterRoute !== 'all' && c.routeId !== filterRoute) return false;
      if (filterSeverity !== 'all' && c.severity !== filterSeverity) return false;
      if (!q) return true;
      const stopName = STOP_MAP[c.stopId]?.name.toLowerCase() ?? '';
      const localizedStop = getStopName(c.stopId, language).toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        stopName.includes(q) ||
        localizedStop.includes(q) ||
        c.assignedTeam.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQ, filterStatus, filterRoute, filterSeverity, language]);

  const selectedComplaint =
    complaints.find((c) => c.id === selectedComplaintId) ??
    filteredComplaints[0] ??
    null;

  const openRouteEditor = (route: BusRoute) => {
    setEditingRouteId(route.id);
    setEditStatus(route.status);
    setEditDelay(route.delayMinutes);
    setEditAdvisory(route.advisoryMessage);
    setEditTrips(route.affectedTrips);
  };

  const handleSaveRouteStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRouteId) return;
    onUpdateRouteStatus(editingRouteId, {
      status: editStatus,
      delayMinutes:
        editStatus === 'delayed' || editStatus === 'diverted'
          ? Math.max(0, editDelay)
          : 0,
      advisoryMessage:
        editAdvisory.trim() ||
        (editStatus === 'on_time'
          ? 'Operating normally along full corridor.'
          : 'Service disruption reported; allow extra travel time.'),
      affectedTrips: editStatus === 'on_time' ? 'None' : editTrips.trim() || 'Active trips',
    });
    setEditingRouteId(null);
  };

  const handleSelectComplaint = (c: Complaint) => {
    setSelectedComplaintId(c.id);
    setDraftStatus(c.status);
    setDraftTeam(c.assignedTeam);
    setDraftSeverity(c.severity);
    setNoteText('');
  };

  const handleSaveComplaintUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    onUpdateComplaint(selectedComplaint.id, {
      status: draftStatus ?? selectedComplaint.status,
      severity: draftSeverity ?? selectedComplaint.severity,
      assignedTeam: draftTeam ?? selectedComplaint.assignedTeam,
      publicNote: noteText.trim() || undefined,
    });
    setNoteText('');
  };

  const handleExportComplaints = () => {
    const rows = complaints.map((c) => {
      const r = routes.find((rt) => rt.id === c.routeId);
      const cat = COMPLAINT_CATEGORIES.find((m) => m.value === c.category);
      return {
        ID: c.id,
        Route: r ? `Route ${r.code} - ${r.name}` : c.routeId,
        Stop: STOP_MAP[c.stopId]?.name ?? c.stopId,
        Category: cat?.label ?? c.category,
        Severity: c.severity,
        Status: c.status,
        AssignedTeam: c.assignedTeam,
        Date: c.incidentDate,
        Time: c.incidentTime,
        Description: c.description,
      };
    });
    exportCsv('routewise-complaints-report.csv', rows);
  };

  const handleExportRoutes = () => {
    const rows = routeInsights.map((ri) => ({
      RouteCode: ri.route.code,
      RouteName: ri.route.name,
      Depot: ri.route.depot,
      FareINR: ri.route.fare,
      Status: ri.route.status,
      DelayMinutes: ri.route.delayMinutes,
      ReliabilityPct: ri.route.reliabilityPct,
      DailyRidership: ri.route.dailyRidership,
      OpenComplaints: ri.openComplaints,
      TotalComplaints: ri.totalComplaints,
      AttentionScore: ri.attentionScore,
    }));
    exportCsv('routewise-route-reliability.csv', rows);
  };

  const editingRoute = routes.find((r) => r.id === editingRouteId) ?? null;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/5 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
            Transit Authority Demo View · Changes sync live with Commuter Portal
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {tab === 'overview'
              ? t.adminOverviewTitle
              : tab === 'routes'
                ? t.adminRoutesTitle
                : t.adminQueueTitle}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={tab === 'routes' ? handleExportRoutes : handleExportComplaints}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {t.exportCsv}
          </button>
          <button
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            title="Restore initial sample schedules and complaints"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.resetDemo}
          </button>
        </div>
      </div>

      {/* KPI Strip (shown on Overview) */}
      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.kpiReliability}
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {avgReliability}%
                </span>
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                  Target: 92%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Lowest: Route {routeInsights[0]?.route.code} ({routeInsights[0]?.route.reliabilityPct}%)
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.kpiDisruptions}
                </span>
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {disruptedRoutes.length}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  of {routes.length} routes
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {disruptedRoutes.filter((r) => r.status === 'cancelled').length} cancelled ·{' '}
                {disruptedRoutes.filter((r) => r.status === 'delayed').length} delayed ·{' '}
                {disruptedRoutes.filter((r) => r.status === 'diverted').length} diverted
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.kpiOpenComplaints}
                </span>
                <Clock className="h-4 w-4 text-blue-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {openComplaints.length}
                </span>
                {urgentOpenCount > 0 && (
                  <span className="rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 px-2 py-0.5 text-[11px] font-bold text-red-700 dark:text-red-300">
                    {urgentOpenCount} urgent
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {complaints.filter((c) => c.status === 'submitted').length} awaiting first review
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.kpiResolution}
                </span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {resolvedRate}%
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {complaints.filter((c) => c.status === 'resolved').length} closed
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Out of {complaints.length} tracked commuter reports
              </p>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Complaints by Route */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.complaintsByRoute}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pinpoints corridors driving recurring passenger friction.
                  </p>
                </div>
                <button
                  onClick={() => onTabChange('complaints')}
                  className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                >
                  Open queue
                </button>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={routeInsights}
                    margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="code"
                      tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                        boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                      }}
                    />
                    <Bar
                      dataKey="totalComplaints"
                      name="Total Reports"
                      fill="#CBD5E1"
                      radius={[6, 6, 0, 0]}
                      barSize={20}
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="openComplaints"
                      name="Open / Unresolved"
                      radius={[6, 6, 0, 0]}
                      barSize={20}
                      isAnimationActive={false}
                    >
                      {routeInsights.map((entry) => (
                        <Cell
                          key={entry.route.id}
                          fill={entry.openComplaints >= 2 ? '#DC2626' : '#2563EB'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Issues by Category */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="mb-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.issuesByCategory}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Shows whether problems are punctuality, fleet, or stops.
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    margin={{ top: 4, right: 18, left: 6, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={118}
                      tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Reports"
                      fill="#2563EB"
                      radius={[0, 6, 6, 0]}
                      barSize={16}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 7-Day Trend + Priority Routes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Trend Chart */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div className="mb-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.trendTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Weekday peak congestion drives Thursday–Monday dips.
                </p>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={SEVEN_DAY_TREND}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="onTimeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[70, 100]}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      unit="%"
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="onTimePct"
                      name="On-Time %"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#onTimeGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Routes Needing Attention */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/70">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.topAttentionRoutes}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ranked by reliability gap, active disruption, and open complaints.
                  </p>
                </div>
                <button
                  onClick={() => onTabChange('routes')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                >
                  Manage all <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {routeInsights.slice(0, 5).map((item) => (
                  <div
                    key={item.route.id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <RoutePill code={item.route.code} color={item.route.color} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {getRouteName(item.route, language)}
                          </span>
                          <ServiceStatusBadge language={language}
                            status={item.route.status}
                            delayMinutes={item.route.delayMinutes}
                            compact
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 max-w-md">
                          {item.route.advisoryMessage}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right tabular-nums">
                        <div
                          className={`text-xs font-bold ${
                            item.route.reliabilityPct < 80
                              ? 'text-red-700 dark:text-red-300'
                              : item.route.reliabilityPct < 90
                                ? 'text-amber-700 dark:text-amber-300'
                                : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {item.route.reliabilityPct}% on-time
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.openComplaints} open{' '}
                          {item.openComplaints === 1 ? 'issue' : 'issues'}
                        </div>
                      </div>
                      <button
                        onClick={() => openRouteEditor(item.route)}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-300 hover:text-blue-700 cursor-pointer"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Route Status Management Tab */}
      {tab === 'routes' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-5">Route</th>
                  <th className="py-3.5 px-4">Service Status</th>
                  <th className="py-3.5 px-4">Reliability</th>
                  <th className="py-3.5 px-4">Open Issues</th>
                  <th className="py-3.5 px-4">Fare</th>
                  <th className="py-3.5 px-4">Public Advisory</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {routeInsights.map((item) => (
                  <tr
                    key={item.route.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <RoutePill code={item.route.code} color={item.route.color} />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {getRouteName(item.route, language)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.route.depot} · {item.route.dailyRidership.toLocaleString()} riders/day
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <ServiceStatusBadge language={language}
                        status={item.route.status}
                        delayMinutes={item.route.delayMinutes}
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-16 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.route.reliabilityPct >= 90
                                ? 'bg-emerald-500'
                                : item.route.reliabilityPct >= 80
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                            }`}
                            style={{ width: `${item.route.reliabilityPct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                          {item.route.reliabilityPct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => {
                          setFilterRoute(item.route.id);
                          setFilterStatus('open');
                          onTabChange('complaints');
                        }}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums whitespace-nowrap cursor-pointer ${
                          item.openComplaints >= 2
                            ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100'
                            : item.openComplaints === 1
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {item.openComplaints} open / {item.totalComplaints} total
                      </button>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums whitespace-nowrap">
                      ₹{Math.round(item.route.fare)}
                    </td>
                    <td className="py-4 px-4 max-w-xs">
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {item.route.advisoryMessage}
                      </p>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => openRouteEditor(item.route)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Complaint Triage Queue Tab */}
      {tab === 'complaints' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search ID, stop, description, team..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 pl-9 pr-3 py-2 text-xs font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(e.target.value as 'all' | 'open' | ComplaintStatus)
                }
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open Only</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Closed / Referred</option>
              </select>

              <select
                value={filterRoute}
                onChange={(e) => setFilterRoute(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Routes</option>
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    Route {r.code}
                  </option>
                ))}
              </select>

              <select
                value={filterSeverity}
                onChange={(e) =>
                  setFilterSeverity(e.target.value as 'all' | Severity)
                }
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="all">All Severities</option>
                <option value="high">Urgent</option>
                <option value="medium">Moderate</option>
                <option value="low">Minor</option>
              </select>
            </div>
          </div>

          {/* Master Detail Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Queue List */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {filteredComplaints.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No complaints match these filters.
                </div>
              ) : (
                filteredComplaints.map((c) => {
                  const r = routes.find((rt) => rt.id === c.routeId);
                  const cat = COMPLAINT_CATEGORIES.find((m) => m.value === c.category);
                  const isSelected = selectedComplaint?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => handleSelectComplaint(c)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/15'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {c.id}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <SeverityBadge severity={c.severity} />
                          <ComplaintStatusBadge language={language} status={c.status} />
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        {r && <RoutePill code={r.code} color={r.color} size="sm" />}
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                          {cat?.shortLabel ?? c.category}
                        </span>
                        <span className="text-[11px] text-slate-400">·</span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                          {getStopName(c.stopId, language)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {c.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{c.assignedTeam}</span>
                        <span>{formatRelativeTime(c.updatedAt)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Complaint Action Panel */}
            <div className="lg:col-span-7">
              {selectedComplaint ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                  <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-start justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/70">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                          {selectedComplaint.id}
                        </span>
                        <ComplaintStatusBadge language={language} status={selectedComplaint.status} />
                        <SeverityBadge severity={selectedComplaint.severity} />
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {getStopName(selectedComplaint.stopId, language)} ·{' '}
                        {selectedComplaint.incidentDate} {selectedComplaint.incidentTime}
                        {selectedComplaint.contactInfo && ` · Contact: ${selectedComplaint.contactInfo}`}
                      </p>
                    </div>
                    <button
                      onClick={() => onJumpToPassengerTrack(selectedComplaint.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-50 cursor-pointer"
                    >
                      Preview passenger view
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="p-5 space-y-5">
                    <p className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 p-3.5 text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                      {selectedComplaint.description}
                    </p>

                    {/* Status Update Controls */}
                    <form
                      onSubmit={handleSaveComplaintUpdate}
                      className="rounded-xl border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/40 dark:bg-blue-950/30 p-4 space-y-4"
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-200">
                        Update Complaint & Notify Passenger
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Status
                          </label>
                          <select
                            value={draftStatus ?? selectedComplaint.status}
                            onChange={(e) =>
                              setDraftStatus(e.target.value as ComplaintStatus)
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                          >
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="dismissed">Closed / Referred</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Priority
                          </label>
                          <select
                            value={draftSeverity ?? selectedComplaint.severity}
                            onChange={(e) =>
                              setDraftSeverity(e.target.value as Severity)
                            }
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                          >
                            <option value="low">Minor</option>
                            <option value="medium">Moderate</option>
                            <option value="high">Urgent</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1">
                            Assigned Team
                          </label>
                          <select
                            value={draftTeam ?? selectedComplaint.assignedTeam}
                            onChange={(e) => setDraftTeam(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                          >
                            {ASSIGNED_TEAMS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-200 mb-1">
                          Public update note (visible on passenger tracking page)
                        </label>
                        <textarea
                          rows={2}
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Explain the action taken (e.g. standby bus dispatched, shelter light replaced)..."
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Save & publish update
                        </button>
                      </div>
                    </form>

                    {/* Timeline History */}
                    <div className="space-y-2.5">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Timeline ({selectedComplaint.timeline.length})
                      </h4>
                      <div className="space-y-2">
                        {[...selectedComplaint.timeline].reverse().map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {entry.author}
                                </span>
                                {entry.status && (
                                  <ComplaintStatusBadge language={language} status={entry.status} />
                                )}
                              </div>
                              <span className="text-[11px] text-slate-400">
                                {formatRelativeTime(entry.timestamp)}
                              </span>
                            </div>
                            <p className="text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
                              {entry.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Select a complaint from the queue to review and post updates.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Route Status Editor Modal */}
      {editingRoute && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setEditingRouteId(null)}
        >
          <form
            onSubmit={handleSaveRouteStatus}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <RoutePill
                  code={editingRoute.code}
                  color={editingRoute.color}
                  size="lg"
                />
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Update Service Status
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{getRouteName(editingRoute, language)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingRouteId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ServiceStatus)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white"
                >
                  <option value="on_time">On Time</option>
                  <option value="delayed">Delayed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="diverted">Diverted</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Delay (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  disabled={editStatus === 'on_time' || editStatus === 'cancelled'}
                  value={editDelay}
                  onChange={(e) => setEditDelay(Number(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-mono font-semibold text-slate-900 dark:text-white disabled:opacity-40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Affected Trips
              </label>
              <input
                type="text"
                value={editTrips}
                onChange={(e) => setEditTrips(e.target.value)}
                disabled={editStatus === 'on_time'}
                placeholder="e.g. 09:30 – 11:00 southbound departures"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white disabled:opacity-40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Public Advisory Message
              </label>
              <textarea
                rows={3}
                value={editAdvisory}
                onChange={(e) => setEditAdvisory(e.target.value)}
                placeholder="Displayed immediately in the Commuter Alerts banner and Journey Planner..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingRouteId(null)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800 cursor-pointer"
              >
                Publish status update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
