import type { Language } from '../types/transit';

export interface VoiceStrings {
  // UI
  title: string;
  subtitlePassenger: string;
  subtitleAdmin: string;
  placeholder: string;
  listening: string;
  tapToSpeak: string;
  unsupported: string;
  micDenied: string;
  noSpeech: string;
  speakOn: string;
  speakOff: string;
  clearChat: string;
  close: string;
  you: string;
  tryAsking: string;
  openRoute: string;
  openReport: string;
  openTrack: string;
  openAdminRoutes: string;
  openAdminQueue: string;
  openAdminOverview: string;
  departures: string;
  towards: string;
  reliabilityLabel: string;
  openIssues: string;
  passFree: string;
  transferAt: string;
  greetingPassenger: (name: string) => string;
  greetingAdmin: (name: string) => string;
  suggestionsPassenger: string[];
  suggestionsAdmin: string[];
  // Replies
  help: (admin: boolean) => string;
  notUnderstood: string;
  needTwoStops: string;
  journeyBest: (p: {
    from: string;
    to: string;
    codes: string;
    dep: string;
    arr: string;
    dur: number;
    fare: number;
    pass: boolean;
    count: number;
  }) => string;
  journeyNote: (code: string, status: string, delay: number) => string;
  journeyCancelledNote: (code: string) => string;
  noJourney: (from: string, to: string) => string;
  routeInfo: (p: { code: string; name: string; status: string; delay: number; advisory: string; reliability: number }) => string;
  routeNotAtStop: (code: string, stop: string) => string;
  routeNextAtStop: (code: string, stop: string, times: string) => string;
  stopBuses: (p: { stop: string; n: number; codes: string; nextCode: string; nextTime: string; toward: string }) => string;
  noBusesAtStop: (stop: string) => string;
  disruptions: (n: number, list: string) => string;
  noDisruptions: string;
  allRoutes: (n: number, codes: string) => string;
  complaintFound: (id: string, status: string, team: string) => string;
  complaintNotFound: (id: string) => string;
  myComplaints: (n: number) => string;
  noMyComplaints: string;
  reportOpen: (code: string) => string;
  adminOnly: string;
  adminSummary: (p: { open: number; urgent: number; disrupted: number; rel: number; resolved: number; worst: string }) => string;
  adminComplaints: (p: { n: number; urgent: number; route: string }) => string;
  adminNoComplaints: string;
  adminAttention: (codes: string) => string;
  adminTopCategory: (label: string, count: number) => string;
  routeUpdated: (code: string, status: string, delay: number) => string;
  complaintUpdated: (id: string, status: string) => string;
  noDirectForAction: (from: string, to: string) => string;
}

const en: VoiceStrings = {
  title: 'Voice Assistant',
  subtitlePassenger: 'Ask about buses, delays, fares or complaints',
  subtitleAdmin: 'Ask about routes, complaints & operations',
  placeholder: 'Type, or tap the mic and ask…',
  listening: 'Listening… speak now',
  tapToSpeak: 'Tap the mic to speak',
  unsupported: "Voice input isn't supported in this browser (try Chrome or Edge). You can type your question instead.",
  micDenied: 'Microphone access is blocked. Allow it in your browser settings to use voice.',
  noSpeech: "I didn't catch that. Please try again.",
  speakOn: 'Spoken replies on',
  speakOff: 'Spoken replies off',
  clearChat: 'Clear',
  close: 'Close',
  you: 'You',
  tryAsking: 'Try asking',
  openRoute: 'Open route details',
  openReport: 'Open report form',
  openTrack: 'Track complaint',
  openAdminRoutes: 'Open Route Status',
  openAdminQueue: 'Open Complaint Queue',
  openAdminOverview: 'Open Overview',
  departures: 'Next departures',
  towards: 'towards',
  reliabilityLabel: 'on-time',
  openIssues: 'open issues',
  passFree: '₹0 (Pass)',
  transferAt: 'Transfer at',
  greetingPassenger: (n) => `Hi ${n}! Ask me things like “Bus from Gandhipuram to Airport” or “Is route 70 delayed?”.`,
  greetingAdmin: (n) => `Hello ${n}. Ask for a “summary”, “urgent complaints” or “routes needing attention”, or say “mark route 70 delayed by 15 minutes”.`,
  suggestionsPassenger: [
    'Bus from Gandhipuram to Airport',
    'Is route 70 delayed?',
    'Buses at Ukkadam',
    'Which buses are cancelled?',
    'Report a problem on route 70',
  ],
  suggestionsAdmin: [
    'Give me a summary',
    'Show urgent complaints',
    'Which routes need attention?',
    'Cancel the bus from Ukkadam to Airport',
    'Delay route 70 by 15 minutes',
    'Buses from Ukkadam to Singanallur',
  ],
  help: (admin) =>
    admin
      ? 'I can find buses between stops, show route status and next departures, summarise operations, list urgent complaints, rank routes needing attention, and update a route status or complaint by voice.'
      : 'I can find buses between two stops, show route status and next departures at a stop, list delayed or cancelled buses, open the report form, and look up a complaint by its ID.',
  notUnderstood: "Sorry, I didn't understand that. Try “Bus from Gandhipuram to Airport” or “Route 70 status”.",
  needTwoStops: 'Please tell me both stops, for example “from Gandhipuram to Airport”.',
  journeyBest: (p) =>
    `Best option from ${p.from} to ${p.to}: bus ${p.codes}. Leaves ${p.dep}, arrives ${p.arr}, about ${p.dur} minutes, ${p.pass ? 'free with your pass' : `fare ₹${p.fare}`}. ${p.count > 1 ? `${p.count} options found.` : ''}`.trim(),
  journeyNote: (code, status, delay) => `Note: route ${code} is ${status}${delay ? ` by ${delay} minutes` : ''}.`,
  journeyCancelledNote: (code) => `Route ${code} has cancelled trips right now, so please check the alternatives below.`,
  noJourney: (f, t) => `I couldn't find a direct or one-transfer bus from ${f} to ${t}.`,
  routeInfo: (p) =>
    `Route ${p.code}, ${p.name}, is ${p.status}${p.delay ? ` by ${p.delay} minutes` : ''}. ${p.advisory} Reliability ${p.reliability} percent.`,
  routeNotAtStop: (c, s) => `Route ${c} does not stop at ${s}.`,
  routeNextAtStop: (c, s, tms) => `Next route ${c} buses at ${s}: ${tms}.`,
  stopBuses: (p) =>
    `${p.n} ${p.n === 1 ? 'route serves' : 'routes serve'} ${p.stop}: ${p.codes}. The next bus is route ${p.nextCode} at ${p.nextTime} towards ${p.toward}.`,
  noBusesAtStop: (s) => `No buses serve ${s} in the sample timetable.`,
  disruptions: (n, list) => `${n} ${n === 1 ? 'route has' : 'routes have'} service disruptions: ${list}.`,
  noDisruptions: 'All routes are running on time right now.',
  allRoutes: (n, codes) => `There are ${n} bus routes: ${codes}.`,
  complaintFound: (id, st, team) => `Complaint ${id} is ${st}, handled by ${team}.`,
  complaintNotFound: (id) => `I couldn't find complaint ${id}.`,
  myComplaints: (n) => `You have ${n} ${n === 1 ? 'complaint' : 'complaints'} on this device.`,
  noMyComplaints: "You haven't submitted any complaints yet. Say “report a problem on route 70” to start.",
  reportOpen: (c) => (c ? `Opening the report form for route ${c}.` : 'Opening the report form.'),
  adminOnly: 'That action is only available to the admin account.',
  adminSummary: (p) =>
    `${p.open} open complaints, ${p.urgent} urgent. ${p.disrupted} routes disrupted. Average reliability ${p.rel} percent. Resolution rate ${p.resolved} percent. Route ${p.worst} needs the most attention.`,
  adminComplaints: (p) =>
    `${p.n} ${p.n === 1 ? 'complaint' : 'complaints'}${p.route ? ` on route ${p.route}` : ''}, ${p.urgent} urgent. Showing the most important first.`,
  adminNoComplaints: 'No matching complaints found.',
  adminAttention: (codes) => `Routes needing the most attention: ${codes}.`,
  adminTopCategory: (l, c) => `The most common issue is ${l} with ${c} reports.`,
  routeUpdated: (code, st, d) => `Done. Route ${code} is now ${st}${d ? ` by ${d} minutes` : ''}, and commuters can see it immediately.`,
  complaintUpdated: (id, st) => `Done. Complaint ${id} is now ${st}.`,
  noDirectForAction: (from, to) => `There isn't a single direct route from ${from} to ${to}. Specify a route number like 1A or 11 to update its status.`,
};

const ta: VoiceStrings = {
  title: 'குரல் உதவியாளர்',
  subtitlePassenger: 'பேருந்துகள், தாமதங்கள், கட்டணம், புகார்கள் பற்றிக் கேளுங்கள்',
  subtitleAdmin: 'வழித்தடங்கள், புகார்கள், செயல்பாடுகள் பற்றிக் கேளுங்கள்',
  placeholder: 'தட்டச்சு செய்யவும் அல்லது மைக்கைத் தட்டிப் பேசவும்…',
  listening: 'கேட்கிறேன்… பேசுங்கள்',
  tapToSpeak: 'பேச மைக்கைத் தட்டவும்',
  unsupported: 'இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை (Chrome அல்லது Edge பயன்படுத்தவும்). தட்டச்சு செய்யலாம்.',
  micDenied: 'மைக்ரோஃபோன் அனுமதி தடுக்கப்பட்டுள்ளது. உலாவி அமைப்புகளில் அனுமதிக்கவும்.',
  noSpeech: 'எனக்குப் புரியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  speakOn: 'குரல் பதில் இயக்கத்தில்',
  speakOff: 'குரல் பதில் நிறுத்தம்',
  clearChat: 'அழி',
  close: 'மூடு',
  you: 'நீங்கள்',
  tryAsking: 'இப்படிக் கேளுங்கள்',
  openRoute: 'வழித்தட விவரம்',
  openReport: 'புகார் படிவம்',
  openTrack: 'புகார் நிலை',
  openAdminRoutes: 'வழித்தட நிலை',
  openAdminQueue: 'புகார் வரிசை',
  openAdminOverview: 'மேற்பார்வை',
  departures: 'அடுத்த புறப்பாடுகள்',
  towards: 'நோக்கி',
  reliabilityLabel: 'நேரத்தவறாமை',
  openIssues: 'திறந்த புகார்கள்',
  passFree: '₹0 (பாஸ்)',
  transferAt: 'மாற்றம்:',
  greetingPassenger: (n) => `வணக்கம் ${n}! “காந்திபுரம் இருந்து விமான நிலையம் பேருந்து” அல்லது “70 பேருந்து தாமதமா?” என்று கேளுங்கள்.`,
  greetingAdmin: (n) => `வணக்கம் ${n}. “சுருக்கம் சொல்”, “அவசர புகார்கள்”, “கவனம் தேவைப்படும் வழிகள்” என்று கேளுங்கள்.`,
  suggestionsPassenger: [
    'காந்திபுரம் இருந்து விமான நிலையம் பேருந்து',
    '70 பேருந்து தாமதமா?',
    'உக்கடம் பேருந்துகள்',
    'ரத்தான பேருந்துகள்',
  ],
  suggestionsAdmin: ['சுருக்கம் சொல்', 'அவசர புகார்கள்', 'கவனம் தேவைப்படும் வழிகள்', 'உக்கடம் இருந்து விமான நிலையம் பேருந்தை ரத்து செய்', '70 பேருந்தை 15 நிமிடம் தாமதமாக்கு'],
  help: (admin) =>
    admin
      ? 'நிறுத்தங்களுக்கிடையே பேருந்துகள், வழித்தட நிலை, செயல்பாட்டுச் சுருக்கம், அவசரப் புகார்கள், கவனம் தேவைப்படும் வழிகளைக் காட்டுவேன்; வழித்தட நிலை அல்லது புகாரையும் புதுப்பிப்பேன்.'
      : 'இரு நிறுத்தங்களுக்கிடையே பேருந்துகள், வழித்தட நிலை, அடுத்த புறப்பாடு, தாமதம் அல்லது ரத்தான பேருந்துகள், புகார் படிவம், புகார் எண் தேடல் ஆகியவற்றில் உதவுவேன்.',
  notUnderstood: 'மன்னிக்கவும், புரியவில்லை. “காந்திபுரம் இருந்து விமான நிலையம் பேருந்து” அல்லது “70 பேருந்து நிலை” என்று முயற்சிக்கவும்.',
  needTwoStops: 'இரு நிறுத்தங்களையும் சொல்லுங்கள், எ.கா. “காந்திபுரம் இருந்து விமான நிலையம்”.',
  journeyBest: (p) =>
    `${p.from} இருந்து ${p.to} செல்ல சிறந்த வழி: பேருந்து ${p.codes}. புறப்பாடு ${p.dep}, சேரும் நேரம் ${p.arr}, சுமார் ${p.dur} நிமிடம், ${p.pass ? 'பாஸில் இலவசம்' : `கட்டணம் ₹${p.fare}`}. ${p.count > 1 ? `${p.count} வழிகள் உள்ளன.` : ''}`.trim(),
  journeyNote: (code, status, delay) => `குறிப்பு: ${code} வழித்தடம் ${status}${delay ? ` (${delay} நிமிடம்)` : ''}.`,
  journeyCancelledNote: (code) => `${code} வழித்தடத்தில் சில பயணங்கள் ரத்து. கீழே உள்ள மாற்று வழிகளைப் பாருங்கள்.`,
  noJourney: (f, t) => `${f} இருந்து ${t} செல்ல நேரடி அல்லது ஒரு மாற்றத்துடன் பேருந்து இல்லை.`,
  routeInfo: (p) =>
    `${p.code} வழித்தடம், ${p.name}: ${p.status}${p.delay ? ` (${p.delay} நிமிடம்)` : ''}. ${p.advisory} நம்பகத்தன்மை ${p.reliability} சதவீதம்.`,
  routeNotAtStop: (c, s) => `${c} வழித்தடம் ${s} நிறுத்தத்தில் நிற்காது.`,
  routeNextAtStop: (c, s, tms) => `${s} நிறுத்தத்தில் ${c} பேருந்துகள்: ${tms}.`,
  stopBuses: (p) =>
    `${p.stop} நிறுத்தத்தில் ${p.n} வழித்தடங்கள்: ${p.codes}. அடுத்த பேருந்து ${p.nextCode}, ${p.nextTime} மணிக்கு, ${p.toward} நோக்கி.`,
  noBusesAtStop: (s) => `${s} நிறுத்தத்திற்கு மாதிரி அட்டவணையில் பேருந்து இல்லை.`,
  disruptions: (n, list) => `${n} வழித்தடங்களில் இடையூறு: ${list}.`,
  noDisruptions: 'அனைத்து பேருந்துகளும் சரியான நேரத்தில் இயங்குகின்றன.',
  allRoutes: (n, codes) => `மொத்தம் ${n} வழித்தடங்கள்: ${codes}.`,
  complaintFound: (id, st, team) => `புகார் ${id}: ${st}. பொறுப்பு: ${team}.`,
  complaintNotFound: (id) => `புகார் ${id} கிடைக்கவில்லை.`,
  myComplaints: (n) => `இந்தச் சாதனத்தில் ${n} புகார்கள் உள்ளன.`,
  noMyComplaints: 'இன்னும் புகார் இல்லை. “70 வழித்தடத்தில் புகார்” என்று சொல்லுங்கள்.',
  reportOpen: (c) => (c ? `${c} வழித்தடத்திற்கான புகார் படிவம் திறக்கிறேன்.` : 'புகார் படிவம் திறக்கிறேன்.'),
  adminOnly: 'இந்தச் செயல் நிர்வாகி கணக்கிற்கு மட்டுமே.',
  adminSummary: (p) =>
    `${p.open} திறந்த புகார்கள், ${p.urgent} அவசரம். ${p.disrupted} வழித்தடங்களில் இடையூறு. சராசரி நம்பகத்தன்மை ${p.rel} சதவீதம். தீர்வு விகிதம் ${p.resolved} சதவீதம். வழித்தடம் ${p.worst}-க்கு அதிக கவனம் தேவை.`,
  adminComplaints: (p) => `${p.n} புகார்கள்${p.route ? ` (வழித்தடம் ${p.route})` : ''}, ${p.urgent} அவசரம்.`,
  adminNoComplaints: 'பொருந்தும் புகார்கள் இல்லை.',
  adminAttention: (codes) => `அதிக கவனம் தேவைப்படும் வழிகள்: ${codes}.`,
  adminTopCategory: (l, c) => `அதிகமான பிரச்சனை: ${l}, ${c} புகார்கள்.`,
  routeUpdated: (code, st, d) => `முடிந்தது. வழித்தடம் ${code} இப்போது ${st}${d ? ` (${d} நிமிடம்)` : ''}.`,
  complaintUpdated: (id, st) => `முடிந்தது. புகார் ${id} இப்போது ${st}.`,
  noDirectForAction: (from, to) => `${from} இருந்து ${to} செல்ல நேரடி வழித்தடம் இல்லை. பேருந்து எண்ணைச் சொல்லி மாற்றவும் (எ.கா. 1A அல்லது 11).`,
};

const hi: VoiceStrings = {
  title: 'वॉइस असिस्टेंट',
  subtitlePassenger: 'बस, देरी, किराया या शिकायत के बारे में पूछें',
  subtitleAdmin: 'रूट, शिकायतों और संचालन के बारे में पूछें',
  placeholder: 'टाइप करें या माइक दबाकर बोलें…',
  listening: 'सुन रहा हूँ… बोलिए',
  tapToSpeak: 'बोलने के लिए माइक दबाएँ',
  unsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है (Chrome या Edge आज़माएँ)। आप टाइप कर सकते हैं।',
  micDenied: 'माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र सेटिंग में अनुमति दें।',
  noSpeech: 'मैं समझ नहीं पाया। कृपया फिर कोशिश करें।',
  speakOn: 'बोलकर जवाब चालू',
  speakOff: 'बोलकर जवाब बंद',
  clearChat: 'साफ़ करें',
  close: 'बंद करें',
  you: 'आप',
  tryAsking: 'ऐसे पूछें',
  openRoute: 'रूट विवरण खोलें',
  openReport: 'शिकायत फ़ॉर्म खोलें',
  openTrack: 'शिकायत ट्रैक करें',
  openAdminRoutes: 'रूट स्थिति खोलें',
  openAdminQueue: 'शिकायत कतार खोलें',
  openAdminOverview: 'ओवरव्यू खोलें',
  departures: 'अगली बसें',
  towards: 'की ओर',
  reliabilityLabel: 'समयबद्धता',
  openIssues: 'खुली शिकायतें',
  passFree: '₹0 (पास)',
  transferAt: 'ट्रांसफ़र:',
  greetingPassenger: (n) => `नमस्ते ${n}! पूछें “गांधीपुरम से एयरपोर्ट बस” या “रूट 70 देरी से है?”।`,
  greetingAdmin: (n) => `नमस्ते ${n}। कहें “सारांश बताओ”, “जरूरी शिकायतें” या “किन रूट पर ध्यान चाहिए”।`,
  suggestionsPassenger: ['गांधीपुरम से एयरपोर्ट बस', 'रूट 70 देरी से है?', 'उक्कडम की बसें', 'रद्द बसें दिखाओ'],
  suggestionsAdmin: ['सारांश बताओ', 'जरूरी शिकायतें', 'किन रूट पर ध्यान चाहिए', 'उक्कडम से एयरपोर्ट बस रद्द करो', 'रूट 70 को 15 मिनट लेट करो'],
  help: (admin) =>
    admin
      ? 'मैं स्टॉप के बीच बसें, रूट की स्थिति, संचालन सारांश, जरूरी शिकायतें और ध्यान देने योग्य रूट बता सकता हूँ, और रूट या शिकायत की स्थिति अपडेट भी कर सकता हूँ।'
      : 'मैं दो स्टॉप के बीच बसें, रूट की स्थिति, अगली बस, देरी या रद्द बसें बता सकता हूँ, शिकायत फ़ॉर्म खोल सकता हूँ और शिकायत आईडी खोज सकता हूँ।',
  notUnderstood: 'माफ़ कीजिए, समझ नहीं आया। “गांधीपुरम से एयरपोर्ट बस” या “रूट 70 स्थिति” आज़माएँ।',
  needTwoStops: 'कृपया दोनों स्टॉप बताएँ, जैसे “गांधीपुरम से एयरपोर्ट”।',
  journeyBest: (p) =>
    `${p.from} से ${p.to} के लिए सबसे अच्छा विकल्प: बस ${p.codes}। प्रस्थान ${p.dep}, आगमन ${p.arr}, लगभग ${p.dur} मिनट, ${p.pass ? 'पास में मुफ़्त' : `किराया ₹${p.fare}`}। ${p.count > 1 ? `${p.count} विकल्प मिले।` : ''}`.trim(),
  journeyNote: (code, status, delay) => `ध्यान दें: रूट ${code} ${status}${delay ? ` (${delay} मिनट)` : ''}।`,
  journeyCancelledNote: (code) => `रूट ${code} की कुछ ट्रिप रद्द हैं, नीचे दिए विकल्प देखें।`,
  noJourney: (f, t) => `${f} से ${t} के लिए सीधी या एक ट्रांसफ़र वाली बस नहीं मिली।`,
  routeInfo: (p) =>
    `रूट ${p.code}, ${p.name}: ${p.status}${p.delay ? ` (${p.delay} मिनट)` : ''}। ${p.advisory} समयबद्धता ${p.reliability} प्रतिशत।`,
  routeNotAtStop: (c, s) => `रूट ${c} ${s} पर नहीं रुकता।`,
  routeNextAtStop: (c, s, tms) => `${s} पर रूट ${c} की अगली बसें: ${tms}।`,
  stopBuses: (p) =>
    `${p.stop} पर ${p.n} रूट हैं: ${p.codes}। अगली बस रूट ${p.nextCode}, ${p.nextTime} बजे, ${p.toward} की ओर।`,
  noBusesAtStop: (s) => `नमूना समय-सारणी में ${s} के लिए कोई बस नहीं है।`,
  disruptions: (n, list) => `${n} रूट में बाधा है: ${list}।`,
  noDisruptions: 'सभी बसें अभी समय पर चल रही हैं।',
  allRoutes: (n, codes) => `कुल ${n} बस रूट हैं: ${codes}।`,
  complaintFound: (id, st, team) => `शिकायत ${id}: ${st}। जिम्मेदार टीम: ${team}।`,
  complaintNotFound: (id) => `शिकायत ${id} नहीं मिली।`,
  myComplaints: (n) => `इस डिवाइस पर आपकी ${n} शिकायतें हैं।`,
  noMyComplaints: 'आपने अभी कोई शिकायत दर्ज नहीं की। कहें “रूट 70 पर शिकायत”।',
  reportOpen: (c) => (c ? `रूट ${c} के लिए शिकायत फ़ॉर्म खोल रहा हूँ।` : 'शिकायत फ़ॉर्म खोल रहा हूँ।'),
  adminOnly: 'यह कार्य केवल एडमिन खाते के लिए है।',
  adminSummary: (p) =>
    `${p.open} खुली शिकायतें, ${p.urgent} जरूरी। ${p.disrupted} रूट प्रभावित। औसत समयबद्धता ${p.rel} प्रतिशत। समाधान दर ${p.resolved} प्रतिशत। रूट ${p.worst} पर सबसे ज़्यादा ध्यान चाहिए।`,
  adminComplaints: (p) => `${p.n} शिकायतें${p.route ? ` (रूट ${p.route})` : ''}, ${p.urgent} जरूरी।`,
  adminNoComplaints: 'कोई मेल खाती शिकायत नहीं मिली।',
  adminAttention: (codes) => `सबसे ज़्यादा ध्यान वाले रूट: ${codes}।`,
  adminTopCategory: (l, c) => `सबसे आम समस्या ${l} है, ${c} रिपोर्ट।`,
  routeUpdated: (code, st, d) => `हो गया। रूट ${code} अब ${st}${d ? ` (${d} मिनट)` : ''} है।`,
  complaintUpdated: (id, st) => `हो गया। शिकायत ${id} अब ${st} है।`,
  noDirectForAction: (from, to) => `${from} से ${to} तक कोई सीधी बस नहीं है। कृपया रूट नंबर (जैसे 1A या 11) बताएँ।`,
};

export const VOICE_STRINGS: Record<Language, VoiceStrings> = { en, ta, hi };

export const SPEECH_LANG: Record<Language, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};
