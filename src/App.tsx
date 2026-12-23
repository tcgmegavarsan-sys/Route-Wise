import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type {
  AdminTab,
  AppMode,
  BusRoute,
  Complaint,
  ComplaintStatus,
  Language,
  PassengerTab,
  ServiceStatus,
  Severity,
  ThemeMode,
  UserAccount,
} from './types/transit';
import { INITIAL_ROUTES, STOPS } from './data/networkData';
import { SEED_COMPLAINTS } from './data/seedComplaints';
import { DEMO_ACCOUNTS } from './data/accounts';
import { TRANSLATIONS } from './i18n/translations';
import {
  loadBookmarks,
  loadComplaints,
  loadLanguage,
  loadMyComplaintIds,
  loadRoutes,
  loadTheme,
  loadUserId,
  resetDemoStorage,
  saveBookmarks,
  saveComplaints,
  saveLanguage,
  saveMyComplaintIds,
  saveRoutes,
  saveTheme,
  saveUserId,
} from './utils/storage';
import { Navbar } from './components/common/Navbar';
import { VoiceAssistant } from './components/common/VoiceAssistant';
import { LoginPage } from './components/auth/LoginPage';
import { ServiceAlertsStrip } from './components/passenger/ServiceAlertsStrip';
import { JourneyPlanner } from './components/passenger/JourneyPlanner';
import { RouteExplorer } from './components/passenger/RouteExplorer';
import { ReportIssueForm } from './components/passenger/ReportIssueForm';
import { TrackComplaint } from './components/passenger/TrackComplaint';
import { AdminDashboard } from './components/admin/AdminDashboard';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadTheme);
  const [language, setLanguage] = useState<Language>(loadLanguage);
  const [user, setUser] = useState<UserAccount | null>(() => {
    const id = loadUserId();
    return DEMO_ACCOUNTS.find((a) => a.id === id) ?? null;
  });

  const [mode, setMode] = useState<AppMode>(() =>
    user?.role === 'admin' ? 'admin' : 'passenger'
  );
  const [passengerTab, setPassengerTab] = useState<PassengerTab>('planner');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');

  const [routes, setRoutes] = useState<BusRoute[]>(loadRoutes);
  const [complaints, setComplaints] = useState<Complaint[]>(loadComplaints);
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [myComplaintIds, setMyComplaintIds] = useState<string[]>(loadMyComplaintIds);

  const [plannerOrigin, setPlannerOrigin] = useState('gandhipuram');
  const [plannerDest, setPlannerDest] = useState('airport');
  const [plannerTime, setPlannerTime] = useState('10:00');

  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[1]?.id ?? routes[0].id);
  const [reportPrefill, setReportPrefill] = useState<{ routeId?: string; stopId?: string }>({});
  const [trackPrefillId, setTrackPrefillId] = useState<string | undefined>(undefined);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    saveRoutes(routes);
  }, [routes]);

  useEffect(() => {
    saveComplaints(complaints);
  }, [complaints]);

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveMyComplaintIds(myComplaintIds);
  }, [myComplaintIds]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleLogin = (account: UserAccount) => {
    setUser(account);
    saveUserId(account.id);
    setMode(account.role === 'admin' ? 'admin' : 'passenger');
    setPassengerTab('planner');
    setAdminTab('overview');
  };

  const handleLogout = () => {
    setUser(null);
    saveUserId(null);
    setMode('passenger');
    setVoiceOpen(false);
  };

  const handleToggleBookmark = (routeId: string) => {
    setBookmarks((prev) =>
      prev.includes(routeId)
        ? prev.filter((id) => id !== routeId)
        : [...prev, routeId]
    );
  };

  const handleInspectRoute = (routeId: string) => {
    setSelectedRouteId(routeId);
    setMode('passenger');
    setPassengerTab('routes');
  };

  const handleReportRoute = (routeId?: string, stopId?: string) => {
    setReportPrefill({ routeId, stopId });
    setMode('passenger');
    setPassengerTab('report');
  };

  const handleShowJourneyInPlanner = (originId: string, destinationId: string, time: string) => {
    setPlannerOrigin(originId);
    setPlannerDest(destinationId);
    setPlannerTime(time);
    setMode('passenger');
    setPassengerTab('planner');
  };

  const handleSubmitComplaint = (newComplaint: Complaint) => {
    setComplaints((prev) => [newComplaint, ...prev]);
    setMyComplaintIds((prev) => [newComplaint.id, ...prev.filter((x) => x !== newComplaint.id)]);
    showToast(`${newComplaint.id} ✓`);
  };

  const handleTrackComplaint = (complaintId: string) => {
    setTrackPrefillId(complaintId);
    setMode('passenger');
    setPassengerTab('track');
  };

  const handleAddPassengerNote = (complaintId: string, message: string) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) =>
      prev.map((c) =>
        c.id !== complaintId
          ? c
          : {
              ...c,
              updatedAt: nowIso,
              timeline: [
                ...c.timeline,
                {
                  id: `t-${Date.now()}`,
                  timestamp: nowIso,
                  author: 'Passenger',
                  authorRole: 'passenger',
                  message,
                },
              ],
            }
      )
    );
    showToast(`${complaintId} ✓`);
  };

  const handleUpdateRouteStatus = (
    routeId: string,
    patch: Pick<
      BusRoute,
      'status' | 'delayMinutes' | 'advisoryMessage' | 'affectedTrips'
    >
  ) => {
    const nowIso = new Date().toISOString();
    setRoutes((prev) =>
      prev.map((r) =>
        r.id !== routeId ? r : { ...r, ...patch, lastUpdated: nowIso }
      )
    );
    const r = routes.find((rt) => rt.id === routeId);
    showToast(`Route ${r?.code ?? routeId} ✓`);
  };

  const handleVoiceMutateRouteStatus = (
    routeId: string,
    status: ServiceStatus,
    delay: number
  ) => {
    const advisory =
      status === 'on_time'
        ? 'Operating normally along full corridor.'
        : status === 'cancelled'
          ? 'Selected departures cancelled (updated via Operations Voice Assistant).'
          : status === 'diverted'
            ? `Route diverted; allow +${delay} min extra travel time.`
            : `Service delayed by ~${delay} min due to corridor traffic.`;
    handleUpdateRouteStatus(routeId, {
      status,
      delayMinutes: status === 'delayed' || status === 'diverted' ? delay : 0,
      advisoryMessage: advisory,
      affectedTrips: status === 'on_time' ? 'None' : 'Active trips',
    });
  };

  const handleUpdateComplaint = (
    complaintId: string,
    patch: {
      status: ComplaintStatus;
      severity: Severity;
      assignedTeam: string;
      publicNote?: string;
    }
  ) => {
    const nowIso = new Date().toISOString();
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id !== complaintId) return c;
        const statusChanged = c.status !== patch.status;
        const teamChanged = c.assignedTeam !== patch.assignedTeam;
        const shouldAddEntry = Boolean(patch.publicNote || statusChanged || teamChanged);
        const autoMsg =
          patch.publicNote ||
          [
            statusChanged ? `Status updated to ${patch.status.replace('_', ' ')}.` : '',
            teamChanged ? `Reassigned to ${patch.assignedTeam}.` : '',
          ]
            .filter(Boolean)
            .join(' ');

        return {
          ...c,
          status: patch.status,
          severity: patch.severity,
          assignedTeam: patch.assignedTeam,
          updatedAt: nowIso,
          timeline: shouldAddEntry
            ? [
                ...c.timeline,
                {
                  id: `t-${Date.now()}`,
                  timestamp: nowIso,
                  author: patch.assignedTeam,
                  authorRole: 'authority',
                  status: statusChanged ? patch.status : undefined,
                  message: autoMsg,
                },
              ]
            : c.timeline,
        };
      })
    );
    showToast(`${complaintId} ✓`);
  };

  const handleVoiceMutateComplaintStatus = (id: string, status: ComplaintStatus) => {
    const target = complaints.find((c) => c.id === id);
    if (!target) return;
    handleUpdateComplaint(id, {
      status,
      severity: target.severity,
      assignedTeam: target.assignedTeam,
      publicNote: `Status updated to ${status.replace('_', ' ')} via Operations Voice Assistant.`,
    });
  };

  const handleResetDemoData = () => {
    resetDemoStorage();
    setRoutes(INITIAL_ROUTES);
    setComplaints(SEED_COMPLAINTS);
    setBookmarks(['r-1a', 'r-70']);
    setMyComplaintIds(['RW-2026-1042', 'RW-2026-1041', 'RW-2026-1037']);
    showToast('Sample Coimbatore schedule and complaint data restored.');
  };

  if (!user) {
    return (
      <LoginPage
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onLanguageChange={setLanguage}
        onLogin={handleLogin}
      />
    );
  }

  const effectiveMode: AppMode = user.role === 'admin' ? mode : 'passenger';
  const disruptedCount = routes.filter((r) => r.status !== 'on_time').length;
  const openComplaintsCount = complaints.filter(
    (c) => c.status !== 'resolved' && c.status !== 'dismissed'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar
        mode={effectiveMode}
        onModeChange={setMode}
        passengerTab={passengerTab}
        onPassengerTabChange={(tab) => {
          setPassengerTab(tab);
          if (tab !== 'report') setReportPrefill({});
        }}
        adminTab={adminTab}
        onAdminTabChange={setAdminTab}
        disruptedCount={disruptedCount}
        openComplaintsCount={openComplaintsCount}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onLanguageChange={setLanguage}
        user={user}
        onLogout={handleLogout}
        voiceOpen={voiceOpen}
        onToggleVoice={() => setVoiceOpen((v) => !v)}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {effectiveMode === 'passenger' ? (
          <>
            {(passengerTab === 'planner' || passengerTab === 'routes') && (
              <ServiceAlertsStrip
                routes={routes}
                language={language}
                onInspectRoute={handleInspectRoute}
              />
            )}

            {passengerTab === 'planner' && (
              <JourneyPlanner
                routes={routes}
                stops={STOPS}
                bookmarks={bookmarks}
                theme={theme}
                language={language}
                user={user}
                originId={plannerOrigin}
                destinationId={plannerDest}
                departureTime={plannerTime}
                onOriginChange={setPlannerOrigin}
                onDestinationChange={setPlannerDest}
                onDepartureTimeChange={setPlannerTime}
                onToggleBookmark={handleToggleBookmark}
                onReportRoute={handleReportRoute}
                onInspectRoute={handleInspectRoute}
              />
            )}

            {passengerTab === 'routes' && (
              <RouteExplorer
                routes={routes}
                stops={STOPS}
                selectedRouteId={selectedRouteId}
                theme={theme}
                language={language}
                user={user}
                onSelectRouteId={setSelectedRouteId}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onReportRoute={handleReportRoute}
              />
            )}

            {passengerTab === 'report' && (
              <ReportIssueForm
                key={`${reportPrefill.routeId ?? 'default'}-${reportPrefill.stopId ?? 'default'}`}
                language={language}
                routes={routes}
                initialRouteId={reportPrefill.routeId}
                initialStopId={reportPrefill.stopId}
                onSubmitComplaint={handleSubmitComplaint}
                onTrackComplaint={handleTrackComplaint}
              />
            )}

            {passengerTab === 'track' && (
              <TrackComplaint
                key={trackPrefillId ?? 'default'}
                language={language}
                complaints={complaints}
                routes={routes}
                myComplaintIds={myComplaintIds}
                initialComplaintId={trackPrefillId}
                onAddPassengerNote={handleAddPassengerNote}
                onOpenReportForm={() => {
                  setReportPrefill({});
                  setPassengerTab('report');
                }}
              />
            )}
          </>
        ) : (
          <AdminDashboard
            language={language}
            tab={adminTab}
            onTabChange={setAdminTab}
            routes={routes}
            complaints={complaints}
            onUpdateRouteStatus={handleUpdateRouteStatus}
            onUpdateComplaint={handleUpdateComplaint}
            onResetDemoData={handleResetDemoData}
            onJumpToPassengerTrack={handleTrackComplaint}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 dark:text-slate-100">RouteWise</span>
            <span>·</span>
            <span>{t.footerTagline}</span>
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            {t.footerNote} · {user.name}
          </div>
        </div>
      </footer>

      <VoiceAssistant
        open={voiceOpen}
        onOpenChange={setVoiceOpen}
        routes={routes}
        complaints={complaints}
        myComplaintIds={myComplaintIds}
        user={user}
        language={language}
        onInspectRoute={handleInspectRoute}
        onReportRoute={handleReportRoute}
        onTrackComplaint={handleTrackComplaint}
        onShowJourneyInPlanner={handleShowJourneyInPlanner}
        onAdminTab={(tab) => {
          setMode('admin');
          setAdminTab(tab);
        }}
        onMutateRouteStatus={handleVoiceMutateRouteStatus}
        onMutateComplaintStatus={handleVoiceMutateComplaintStatus}
      />

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-800 dark:border-slate-600 bg-slate-900 dark:bg-slate-800 px-4 py-3 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
