import type { Language } from '../types/transit';

export interface Translations {
  brandSubtitlePassenger: string;
  brandSubtitleAdmin: string;
  navPlan: string;
  navRoutes: string;
  navReport: string;
  navTrack: string;
  navOverview: string;
  navRouteStatus: string;
  navQueue: string;
  modeCommuter: string;
  modeAdmin: string;
  alertsLabel: string;
  allOnSchedule: string;
  activeAdvisories: string;
  viewDetails: string;
  hideDetails: string;
  sampleData: string;
  signOut: string;
  passActive: string;
  themeDark: string;
  themeLight: string;
  // Login
  loginBadge: string;
  loginTitle: string;
  loginSubtitle: string;
  loginEmail: string;
  loginPassword: string;
  loginButton: string;
  loginError: string;
  loginDemoHeading: string;
  loginDemoSub: string;
  loginUseAccount: string;
  loginPassCovered: string;
  // Journey Planner
  plannerTitle: string;
  plannerSubtitle: string;
  fromStop: string;
  toStop: string;
  departAfter: string;
  trySampleTrip: string;
  recommendedOptions: string;
  noRoutesFound: string;
  sortedHint: string;
  direct: string;
  oneTransfer: string;
  best: string;
  fareLabel: string;
  freeWithPass: string;
  reliability: string;
  stopDetails: string;
  hideStops: string;
  save: string;
  saved: string;
  reportIssue: string;
  savedRoutesTitle: string;
  mapTitle: string;
  mapHub: string;
  mapDelayed: string;
  mapCancelled: string;
  mapClickHintFrom: string;
  mapClickHintTo: string;
  // Routes Explorer
  routesTitle: string;
  routesSubtitle: string;
  showTimesAfter: string;
  searchRoutePlaceholder: string;
  allRoutes: string;
  disrupted: string;
  onTimeFilter: string;
  serviceAdvisory: string;
  serviceHours: string;
  peakFrequency: string;
  dailyRiders: string;
  standardFare: string;
  stopSequence: string;
  reportProblem: string;
  // Report Form
  reportTitle: string;
  reportSubtitle: string;
  step1: string;
  step2: string;
  step3: string;
  busRoute: string;
  boardingStop: string;
  dateLabel: string;
  timeLabel: string;
  descriptionLabel: string;
  submitComplaint: string;
  reportSubmittedTitle: string;
  trackingRefLabel: string;
  trackThisComplaint: string;
  submitAnother: string;
  // Track Complaint
  trackTitle: string;
  trackSubtitle: string;
  checkStatus: string;
  recentReports: string;
  progressLog: string;
  newReport: string;
  postNote: string;
  // Admin
  adminOverviewTitle: string;
  adminRoutesTitle: string;
  adminQueueTitle: string;
  exportCsv: string;
  resetDemo: string;
  kpiReliability: string;
  kpiDisruptions: string;
  kpiOpenComplaints: string;
  kpiResolution: string;
  complaintsByRoute: string;
  issuesByCategory: string;
  trendTitle: string;
  topAttentionRoutes: string;
  // Status labels
  statusOnTime: string;
  statusDelayed: string;
  statusCancelled: string;
  statusDiverted: string;
  cStatusSubmitted: string;
  cStatusReview: string;
  cStatusProgress: string;
  cStatusResolved: string;
  cStatusDismissed: string;
  footerTagline: string;
  footerNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandSubtitlePassenger: 'City Bus Schedules, Alerts & Support',
    brandSubtitleAdmin: 'TNSTC Coimbatore Operations Console',
    navPlan: 'Plan Journey',
    navRoutes: 'Routes & Times',
    navReport: 'Report Issue',
    navTrack: 'Track Complaint',
    navOverview: 'Overview & Insights',
    navRouteStatus: 'Route Status',
    navQueue: 'Complaint Queue',
    modeCommuter: 'Commuter',
    modeAdmin: 'Admin',
    alertsLabel: 'alerts',
    allOnSchedule: 'Coimbatore bus corridors are operating on schedule.',
    activeAdvisories: 'Active Service Advisories',
    viewDetails: 'View details',
    hideDetails: 'Hide details',
    sampleData: 'Sample schedule',
    signOut: 'Sign out',
    passActive: 'Pass Active',
    themeDark: 'Dark mode',
    themeLight: 'Light mode',
    loginBadge: 'Coimbatore City Transit Portal',
    loginTitle: 'Sign in to RouteWise',
    loginSubtitle: 'Access your saved routes, bus pass benefits, complaint tracking, or operations console.',
    loginEmail: 'Email address',
    loginPassword: 'Password',
    loginButton: 'Sign in',
    loginError: 'Invalid email or password. Use one of the demo accounts below.',
    loginDemoHeading: 'Quick Demo Accounts',
    loginDemoSub: 'Click any account to auto-fill and sign in instantly.',
    loginUseAccount: 'Use & Sign In',
    loginPassCovered: 'Monthly Pass Active',
    plannerTitle: 'Plan your Coimbatore bus trip',
    plannerSubtitle: 'Compare routes, transfers, fares (₹), and active delays before you leave.',
    fromStop: 'From stop',
    toStop: 'To stop',
    departAfter: 'Depart after',
    trySampleTrip: 'Try a sample trip',
    recommendedOptions: 'Recommended Options',
    noRoutesFound: 'No routes found',
    sortedHint: 'Sorted by fastest & most reliable',
    direct: 'Direct',
    oneTransfer: '1 Transfer',
    best: 'Best',
    fareLabel: 'fare',
    freeWithPass: '₹0 (Pass)',
    reliability: 'reliability',
    stopDetails: 'Stop details & next buses',
    hideStops: 'Hide stops',
    save: 'Save',
    saved: 'Saved',
    reportIssue: 'Report issue',
    savedRoutesTitle: 'Your Saved Routes',
    mapTitle: 'Coimbatore Bus Network',
    mapHub: 'Major Hub',
    mapDelayed: 'Delayed / Diverted',
    mapCancelled: 'Cancelled',
    mapClickHintFrom: 'Click any stop on the map to set your starting stop.',
    mapClickHintTo: 'Click any stop on the map to set your destination.',
    routesTitle: 'Routes & Timetables',
    routesSubtitle: 'Explore active advisories, peak frequencies, fares (₹), and departures across Coimbatore corridors.',
    showTimesAfter: 'Show times after:',
    searchRoutePlaceholder: 'Search route number or stop...',
    allRoutes: 'All Routes',
    disrupted: 'Disrupted',
    onTimeFilter: 'On Time',
    serviceAdvisory: 'Service Advisory',
    serviceHours: 'Service Hours',
    peakFrequency: 'Peak Frequency',
    dailyRiders: 'Daily Riders',
    standardFare: 'Standard Fare',
    stopSequence: 'Stop Sequence & Upcoming Departures',
    reportProblem: 'Report problem',
    reportTitle: 'Report a bus service issue',
    reportSubtitle: 'Every report gets a tracking ID and goes straight to the depot team responsible for that route.',
    step1: '1. What went wrong?',
    step2: '2. Where & when did it happen?',
    step3: '3. How urgent is this?',
    busRoute: 'Bus Route',
    boardingStop: 'Boarding Stop',
    dateLabel: 'Date',
    timeLabel: 'Time',
    descriptionLabel: 'Describe what happened',
    submitComplaint: 'Submit complaint',
    reportSubmittedTitle: 'Your report has been submitted',
    trackingRefLabel: 'Tracking Reference ID',
    trackThisComplaint: 'Track this complaint',
    submitAnother: 'Submit another report',
    trackTitle: 'Track your complaint',
    trackSubtitle: 'Enter your tracking ID to see live resolution status, assigned depot, and updates from Coimbatore transit operations.',
    checkStatus: 'Check status',
    recentReports: 'Recent & Sample Reports',
    progressLog: 'Progress & Activity Log',
    newReport: 'New report',
    postNote: 'Post note',
    adminOverviewTitle: 'Operations Overview & Insights',
    adminRoutesTitle: 'Route Status & Advisory Control',
    adminQueueTitle: 'Complaint Triage Queue',
    exportCsv: 'Export CSV',
    resetDemo: 'Reset demo data',
    kpiReliability: 'Avg On-Time Reliability',
    kpiDisruptions: 'Active Disruptions',
    kpiOpenComplaints: 'Open Complaints',
    kpiResolution: 'Resolution Rate',
    complaintsByRoute: 'Complaints by Route (Total vs Open)',
    issuesByCategory: 'Issues by Category',
    trendTitle: '7-Day On-Time Reliability Trend',
    topAttentionRoutes: 'Top Routes Needing Attention',
    statusOnTime: 'On Time',
    statusDelayed: 'Delayed',
    statusCancelled: 'Cancelled',
    statusDiverted: 'Diverted',
    cStatusSubmitted: 'Submitted',
    cStatusReview: 'Under Review',
    cStatusProgress: 'In Progress',
    cStatusResolved: 'Resolved',
    cStatusDismissed: 'Closed / Referred',
    footerTagline: 'Coimbatore City Bus Information & Accountability Platform',
    footerNote: 'Uses sample schedule & service data. Updates persist locally in your browser.',
  },
  ta: {
    brandSubtitlePassenger: 'நகரப் பேருந்து நேரங்கள், எச்சரிக்கைகள் & உதவி',
    brandSubtitleAdmin: 'தமிழ்நாடு போக்குவரத்து கோவை கட்டுப்பாட்டு மையம்',
    navPlan: 'பயணத் திட்டம்',
    navRoutes: 'வழித்தடங்கள்',
    navReport: 'புகார் பதிவு',
    navTrack: 'புகார் நிலை',
    navOverview: 'கண்காணிப்பு & தரவு',
    navRouteStatus: 'பேருந்து நிலை',
    navQueue: 'புகார் வரிசை',
    modeCommuter: 'பயணி',
    modeAdmin: 'நிர்வாகி',
    alertsLabel: 'அறிவிப்புகள்',
    allOnSchedule: 'கோயம்புத்தூர் நகரப் பேருந்துகள் அனைத்தும் குறித்த நேரத்தில் இயங்குகின்றன.',
    activeAdvisories: 'நடப்புச் சேவை அறிவிப்புகள்',
    viewDetails: 'விவரம் காண',
    hideDetails: 'மறை',
    sampleData: 'மாதிரி அட்டவணை',
    signOut: 'வெளியேறு',
    passActive: 'பாஸ் செயலில்',
    themeDark: 'இருள் வடிவம்',
    themeLight: 'ஒளி வடிவம்',
    loginBadge: 'கோயம்புத்தூர் நகரப் பேருந்து இணையதளம்',
    loginTitle: 'RouteWise-இல் உள்நுழையவும்',
    loginSubtitle: 'சேமித்த வழித்தடங்கள், பேருந்து பாஸ் சலுகைகள், புகார் கண்காணிப்பு அல்லது நிர்வாக மையத்தை அணுகவும்.',
    loginEmail: 'மின்னஞ்சல் முகவரி',
    loginPassword: 'கடவுச்சொல்',
    loginButton: 'உள்நுழைக',
    loginError: 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல். கீழே உள்ள மாதிரி கணக்குகளில் ஒன்றைப் பயன்படுத்தவும்.',
    loginDemoHeading: 'மாதிரி கணக்குகள்',
    loginDemoSub: 'உடனடியாக உள்நுழைய கீழே உள்ள கணக்கைத் தேர்வு செய்யவும்.',
    loginUseAccount: 'உள்நுழைக',
    loginPassCovered: 'மாதாந்திர பாஸ் செயலில்',
    plannerTitle: 'உங்கள் கோவை பேருந்து பயணத்தைத் திட்டமிடுங்கள்',
    plannerSubtitle: 'புறப்படுவதற்கு முன் வழித்தடங்கள், மாற்றங்கள், கட்டணம் (₹) மற்றும் தாமதங்களைப் பார்க்கவும்.',
    fromStop: 'புறப்படும் நிறுத்தம்',
    toStop: 'சேரும் நிறுத்தம்',
    departAfter: 'புறப்படும் நேரம்',
    trySampleTrip: 'மாதிரி பயணம்',
    recommendedOptions: 'பரிந்துரைக்கப்பட்ட வழிகள்',
    noRoutesFound: 'வழித்தடம் இல்லை',
    sortedHint: 'வேகமான மற்றும் நம்பகமான வரிசையில்',
    direct: 'நேரடிப் பேருந்து',
    oneTransfer: '1 மாற்றம்',
    best: 'சிறந்தது',
    fareLabel: 'கட்டணம்',
    freeWithPass: '₹0 (பாஸ்)',
    reliability: 'நம்பகத்தன்மை',
    stopDetails: 'நிறுத்த விவரம் & அடுத்த பேருந்துகள்',
    hideStops: 'நிறுத்தங்களை மறை',
    save: 'சேமி',
    saved: 'சேமிக்கப்பட்டது',
    reportIssue: 'புகார் செய்',
    savedRoutesTitle: 'சேமித்த வழித்தடங்கள்',
    mapTitle: 'கோயம்புத்தூர் பேருந்து வரைபடம்',
    mapHub: 'முக்கிய முனையம்',
    mapDelayed: 'தாமதம் / மாற்று வழி',
    mapCancelled: 'ரத்து செய்யப்பட்டது',
    mapClickHintFrom: 'புறப்படும் நிறுத்தத்தைத் தேர்வு செய்ய வரைபடத்தில் ஏதேனும் நிறுத்தத்தைத் தொடவும்.',
    mapClickHintTo: 'சேரும் நிறுத்தத்தைத் தேர்வு செய்ய வரைபடத்தில் ஏதேனும் நிறுத்தத்தைத் தொடவும்.',
    routesTitle: 'வழித்தடங்கள் & நேர அட்டவணை',
    routesSubtitle: 'கோவை நகர வழித்தடங்களின் நேரங்கள், கட்டணங்கள் (₹) மற்றும் நடப்பு அறிவிப்புகளைக் காண்க.',
    showTimesAfter: 'இதன்பின் வரும் நேரங்கள்:',
    searchRoutePlaceholder: 'பேருந்து எண் அல்லது நிறுத்தம் தேடு...',
    allRoutes: 'அனைத்து வழிகள்',
    disrupted: 'பாதிப்பு உள்ளவை',
    onTimeFilter: 'சரியான நேரம்',
    serviceAdvisory: 'சேவை அறிவிப்பு',
    serviceHours: 'சேவை நேரம்',
    peakFrequency: 'அதிர்வெண்',
    dailyRiders: 'தினசரி பயணிகள்',
    standardFare: 'சாதாரண கட்டணம்',
    stopSequence: 'நிறுத்த வரிசை & அடுத்த புறப்பாடுகள்',
    reportProblem: 'புகார் பதிவு',
    reportTitle: 'பேருந்துச் சேவை புகாரைப் பதிவு செய்க',
    reportSubtitle: 'ஒவ்வொரு புகாருக்கும் கண்காணிப்பு எண் வழங்கப்பட்டு சம்பந்தப்பட்ட பணிமனைக்கு அனுப்பப்படும்.',
    step1: '1. என்ன பிரச்சனை ஏற்பட்டது?',
    step2: '2. எங்கே, எப்போது நடந்தது?',
    step3: '3. அவசர நிலை என்ன?',
    busRoute: 'பேருந்து வழித்தடம்',
    boardingStop: 'ஏறும் நிறுத்தம்',
    dateLabel: 'தேதி',
    timeLabel: 'நேரம்',
    descriptionLabel: 'நடந்ததை விவரிக்கவும்',
    submitComplaint: 'புகாரைச் சமர்ப்பிக்கவும்',
    reportSubmittedTitle: 'உங்கள் புகார் பதிவு செய்யப்பட்டது',
    trackingRefLabel: 'கண்காணிப்பு குறிப்பு எண்',
    trackThisComplaint: 'புகார் நிலையைப் பார்',
    submitAnother: 'மற்றொரு புகார்',
    trackTitle: 'உங்கள் புகாரைக் கண்காணிக்கவும்',
    trackSubtitle: 'கண்காணிப்பு எண்ணை உள்ளிட்டு தீர்வு நிலை மற்றும் அதிகாரிகளின் பதில்களைப் பார்க்கவும்.',
    checkStatus: 'நிலையைச் சரிபார்',
    recentReports: 'சமீபத்திய & மாதிரி புகார்கள்',
    progressLog: 'முன்னேற்றப் பதிவுகள்',
    newReport: 'புதிய புகார்',
    postNote: 'குறிப்பு சேர்',
    adminOverviewTitle: 'செயல்பாட்டு மேற்பார்வை & பகுப்பாய்வு',
    adminRoutesTitle: 'வழித்தட நிலை & அறிவிப்புக் கட்டுப்பாடு',
    adminQueueTitle: 'புகார் பரிசீலனை வரிசை',
    exportCsv: 'CSV ஏற்றுமதி',
    resetDemo: 'மாதிரித் தரவு மீட்டமை',
    kpiReliability: 'சராசரி நேரத் தவறாமை',
    kpiDisruptions: 'நடப்பு இடையூறுகள்',
    kpiOpenComplaints: 'திறந்த புகார்கள்',
    kpiResolution: 'தீர்வு விகிதம்',
    complaintsByRoute: 'வழித்தட வாரியான புகார்கள்',
    issuesByCategory: 'வகை வாரியான பிரச்சனைகள்',
    trendTitle: '7-நாள் நேரத் தவறாமைப் போக்கு',
    topAttentionRoutes: 'கவனம் தேவைப்படும் வழித்தடங்கள்',
    statusOnTime: 'சரியான நேரம்',
    statusDelayed: 'தாமதம்',
    statusCancelled: 'ரத்து',
    statusDiverted: 'மாற்று வழி',
    cStatusSubmitted: 'சமர்ப்பிக்கப்பட்டது',
    cStatusReview: 'ஆய்வில் உள்ளது',
    cStatusProgress: 'நடவடிக்கையில்',
    cStatusResolved: 'தீர்க்கப்பட்டது',
    cStatusDismissed: 'முடிக்கப்பட்டது',
    footerTagline: 'கோயம்புத்தூர் நகரப் பேருந்து தகவல் & பொறுப்புணர்வு தளம்',
    footerNote: 'மாதிரி அட்டவணை மற்றும் சேவைத் தரவுகள் பயன்படுத்தப்படுகின்றன.',
  },
  hi: {
    brandSubtitlePassenger: 'सिटी बस समय, अलर्ट और यात्री सहायता',
    brandSubtitleAdmin: 'कोयंबटूर परिवहन संचालन कंसोल',
    navPlan: 'यात्रा योजना',
    navRoutes: 'रूट और समय',
    navReport: 'शिकायत दर्ज करें',
    navTrack: 'शिकायत ट्रैक करें',
    navOverview: 'समीक्षा और आंकड़े',
    navRouteStatus: 'रूट स्थिति',
    navQueue: 'शिकायत कतार',
    modeCommuter: 'यात्री',
    modeAdmin: 'एडमिन',
    alertsLabel: 'अलर्ट',
    allOnSchedule: 'कोयंबटूर बस मार्ग समय पर चल रहे हैं।',
    activeAdvisories: 'सक्रिय सेवा सूचनाएँ',
    viewDetails: 'विवरण देखें',
    hideDetails: 'छुपाएँ',
    sampleData: 'नमूना समय-सारणी',
    signOut: 'लॉग आउट',
    passActive: 'पास सक्रिय',
    themeDark: 'डार्क मोड',
    themeLight: 'लाइट मोड',
    loginBadge: 'कोयंबटूर सिटी ट्रांजिट पोर्टल',
    loginTitle: 'RouteWise में साइन इन करें',
    loginSubtitle: 'अपने सेव किए गए रूट, बस पास सुविधाएँ, शिकायत ट्रैकिंग या संचालन कंसोल देखें।',
    loginEmail: 'ईमेल पता',
    loginPassword: 'पासवर्ड',
    loginButton: 'साइन इन करें',
    loginError: 'गलत ईमेल या पासवर्ड। नीचे दिए गए डेमो खातों में से किसी एक का उपयोग करें।',
    loginDemoHeading: 'डेमो खाते',
    loginDemoSub: 'तुरंत साइन इन करने के लिए किसी भी खाते पर क्लिक करें।',
    loginUseAccount: 'साइन इन करें',
    loginPassCovered: 'मासिक पास सक्रिय',
    plannerTitle: 'अपनी कोयंबटूर बस यात्रा की योजना बनाएँ',
    plannerSubtitle: 'निकलने से पहले रूट, ट्रांसफ़र, किराया (₹) और देरी की जाँच करें।',
    fromStop: 'कहाँ से (स्टॉप)',
    toStop: 'कहाँ तक (स्टॉप)',
    departAfter: 'प्रस्थान समय',
    trySampleTrip: 'नमूना यात्रा चुनें',
    recommendedOptions: 'सुझाए गए विकल्प',
    noRoutesFound: 'कोई रूट नहीं मिला',
    sortedHint: 'सबसे तेज़ और विश्वसनीय क्रम में',
    direct: 'सीधी बस',
    oneTransfer: '1 ट्रांसफ़र',
    best: 'सर्वोत्तम',
    fareLabel: 'किराया',
    freeWithPass: '₹0 (पास)',
    reliability: 'विश्वसनीयता',
    stopDetails: 'स्टॉप विवरण और अगली बसें',
    hideStops: 'स्टॉप छुपाएँ',
    save: 'सेव करें',
    saved: 'सेव किया गया',
    reportIssue: 'शिकायत करें',
    savedRoutesTitle: 'आपके सेव किए गए रूट',
    mapTitle: 'कोयंबटूर बस नेटवर्क मानचित्र',
    mapHub: 'प्रमुख केंद्र',
    mapDelayed: 'देरी / डायवर्ट',
    mapCancelled: 'रद्द',
    mapClickHintFrom: 'शुरुआती स्टॉप चुनने के लिए मानचित्र पर किसी स्टॉप पर क्लिक करें।',
    mapClickHintTo: 'गंतव्य स्टॉप चुनने के लिए मानचित्र पर किसी स्टॉप पर क्लिक करें।',
    routesTitle: 'रूट और समय-सारणी',
    routesSubtitle: 'कोयंबटूर के सभी बस मार्गों के समय, किराया (₹) और सूचनाएँ देखें।',
    showTimesAfter: 'इसके बाद के समय:',
    searchRoutePlaceholder: 'रूट नंबर या स्टॉप खोजें...',
    allRoutes: 'सभी रूट',
    disrupted: 'प्रभावित',
    onTimeFilter: 'समय पर',
    serviceAdvisory: 'सेवा सूचना',
    serviceHours: 'सेवा समय',
    peakFrequency: 'पीक अंतराल',
    dailyRiders: 'दैनिक यात्री',
    standardFare: 'सामान्य किराया',
    stopSequence: 'स्टॉप क्रम और आगामी प्रस्थान',
    reportProblem: 'शिकायत दर्ज करें',
    reportTitle: 'बस सेवा समस्या की रिपोर्ट करें',
    reportSubtitle: 'हर शिकायत को ट्रैकिंग आईडी मिलती है और वह सीधे संबंधित डिपो टीम को भेजी जाती है।',
    step1: '1. क्या समस्या हुई?',
    step2: '2. कहाँ और कब हुआ?',
    step3: '3. यह कितना ज़रूरी है?',
    busRoute: 'बस रूट',
    boardingStop: 'चढ़ने का स्टॉप',
    dateLabel: 'तारीख',
    timeLabel: 'समय',
    descriptionLabel: 'समस्या का विवरण लिखें',
    submitComplaint: 'शिकायत जमा करें',
    reportSubmittedTitle: 'आपकी शिकायत जमा हो गई है',
    trackingRefLabel: 'ट्रैकिंग संदर्भ आईडी',
    trackThisComplaint: 'इस शिकायत को ट्रैक करें',
    submitAnother: 'एक और रिपोर्ट जमा करें',
    trackTitle: 'अपनी शिकायत ट्रैक करें',
    trackSubtitle: 'अपनी ट्रैकिंग आईडी डालकर समाधान स्थिति और अधिकारियों के अपडेट देखें।',
    checkStatus: 'स्थिति जाँचें',
    recentReports: 'हालिया और नमूना रिपोर्ट',
    progressLog: 'प्रगति और गतिविधि लॉग',
    newReport: 'नई रिपोर्ट',
    postNote: 'नोट जोड़ें',
    adminOverviewTitle: 'संचालन समीक्षा और विश्लेषण',
    adminRoutesTitle: 'रूट स्थिति और सूचना नियंत्रण',
    adminQueueTitle: 'शिकायत निपटान कतार',
    exportCsv: 'CSV निर्यात',
    resetDemo: 'डेमो डेटा रीसेट',
    kpiReliability: 'औसत समयबद्धता',
    kpiDisruptions: 'सक्रिय बाधाएँ',
    kpiOpenComplaints: 'खुली शिकायतें',
    kpiResolution: 'समाधान दर',
    complaintsByRoute: 'रूट के अनुसार शिकायतें',
    issuesByCategory: 'श्रेणी के अनुसार समस्याएँ',
    trendTitle: '7-दिवसीय समयबद्धता रुझान',
    topAttentionRoutes: 'ध्यान देने योग्य प्रमुख रूट',
    statusOnTime: 'समय पर',
    statusDelayed: 'देरी से',
    statusCancelled: 'रद्द',
    statusDiverted: 'डायवर्ट',
    cStatusSubmitted: 'जमा हुई',
    cStatusReview: 'समीक्षा में',
    cStatusProgress: 'प्रगति पर',
    cStatusResolved: 'हल हो गई',
    cStatusDismissed: 'बंद / संदर्भित',
    footerTagline: 'कोयंबटूर सिटी बस सूचना और जवाबदेही मंच',
    footerNote: 'यह नमूना समय-सारणी और सेवा डेटा का उपयोग करता है।',
  },
};

export const LANGUAGE_OPTIONS: { code: Language; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ta', label: 'தமிழ்', short: 'த' },
  { code: 'hi', label: 'हिन्दी', short: 'हि' },
];
