import type { BusRoute, Language, Stop } from '../types/transit';
import { STOP_MAP } from '../data/networkData';

export const STOP_NAMES: Record<string, { en: string; ta: string; hi: string }> = {
  thudiyalur: {
    en: 'Thudiyalur',
    ta: 'துடியலூர்',
    hi: 'थुडियालुर',
  },
  goundampalayam: {
    en: 'Goundampalayam',
    ta: 'கவுண்டம்பாளையம்',
    hi: 'गौंडमपालयम',
  },
  'saibaba-colony': {
    en: 'Saibaba Colony',
    ta: 'சாய்பாபா காலனி',
    hi: 'साईबाबा कॉलोनी',
  },
  saravanampatti: {
    en: 'Saravanampatti IT',
    ta: 'சரவணம்பட்டி ஐடி பூங்கா',
    hi: 'सरवनमपट्टी आईटी',
  },
  ganapathy: {
    en: 'Ganapathy',
    ta: 'கணபதி',
    hi: 'गणपति',
  },
  kalapatti: {
    en: 'Kalapatti',
    ta: 'காளப்பட்டி',
    hi: 'कालापट्टी',
  },
  marudhamalai: {
    en: 'Marudhamalai',
    ta: 'மருதமலை',
    hi: 'मरुदमलाई',
  },
  vadavalli: {
    en: 'Vadavalli',
    ta: 'வடவள்ளி',
    hi: 'वडवल्ली',
  },
  'lawley-road': {
    en: 'Lawley Rd (TNAU)',
    ta: 'லாலி ரோடு (TNAU)',
    hi: 'लॉली रोड (TNAU)',
  },
  'rs-puram': {
    en: 'R.S. Puram',
    ta: 'ஆர்.எஸ். புரம்',
    hi: 'आर.एस. पुरम',
  },
  gandhipuram: {
    en: 'Gandhipuram',
    ta: 'காந்திபுரம்',
    hi: 'गांधीपुरम',
  },
  brookefields: {
    en: 'Brookefields',
    ta: 'புரூக்பீல்ட்ஸ்',
    hi: 'ब्रुकफील्ड्स',
  },
  'railway-junction': {
    en: 'Coimbatore Jn',
    ta: 'கோவை ரயில் நிலையம்',
    hi: 'कोयंबटूर जंक्शन',
  },
  'town-hall': {
    en: 'Town Hall',
    ta: 'டவுன் ஹால்',
    hi: 'टाउन हॉल',
  },
  ukkadam: {
    en: 'Ukkadam',
    ta: 'உக்கடம்',
    hi: 'उक्कडम',
  },
  'lakshmi-mills': {
    en: 'Lakshmi Mills',
    ta: 'லட்சுமி மில்ஸ்',
    hi: 'लक्ष्मी मिल्स',
  },
  peelamedu: {
    en: 'Peelamedu',
    ta: 'பீளமேடு',
    hi: 'पीलमेडु',
  },
  'hope-college': {
    en: 'Hope College',
    ta: 'ஹோப் காலேஜ்',
    hi: 'होप कॉलेज',
  },
  airport: {
    en: 'Coimbatore Airport',
    ta: 'கோவை விமான நிலையம்',
    hi: 'कोयंबटूर एयरपोर्ट',
  },
  chinniyampalayam: {
    en: 'Chinniyampalayam',
    ta: 'சின்னியம்பாளையம்',
    hi: 'चिन्नियमपालयम',
  },
  ramanathapuram: {
    en: 'Ramanathapuram',
    ta: 'ராமநாதபுரம்',
    hi: 'रामनाथपुरम',
  },
  singanallur: {
    en: 'Singanallur',
    ta: 'சிங்காநல்லூர்',
    hi: 'सिंगानल्लूर',
  },
  ondipudur: {
    en: 'Ondipudur',
    ta: 'ஒண்டிபுதூர்',
    hi: 'ओंडीपुदुर',
  },
  kovaipudur: {
    en: 'Kovaipudur',
    ta: 'கோவைப்புதூர்',
    hi: 'कोवईपुदुर',
  },
  kuniyamuthur: {
    en: 'Kuniyamuthur',
    ta: 'குனியமுத்தூர்',
    hi: 'कुनियामुथुर',
  },
  sundarapuram: {
    en: 'Sundarapuram',
    ta: 'சுந்தராபுரம்',
    hi: 'सुंदरापुरम',
  },
  podanur: {
    en: 'Podanur Jn',
    ta: 'போத்தனூர் சந்திப்பு',
    hi: 'पोदनूर जंक्शन',
  },
};

export const ROUTE_LABELS: Record<
  string,
  { name: Record<Language, string>; direction: Record<Language, string> }
> = {
  'r-1a': {
    name: {
      en: 'Marudhamalai – Ondipudur',
      ta: 'மருதமலை – ஒண்டிபுதூர்',
      hi: 'मरुदमलाई – ओंडीपुदुर',
    },
    direction: {
      en: 'Marudhamalai ↔ Ondipudur',
      ta: 'மருதமலை ↔ ஒண்டிபுதூர்',
      hi: 'मरुदमलाई ↔ ओंडीपुदुर',
    },
  },
  'r-70': {
    name: {
      en: 'Gandhipuram – Podanur',
      ta: 'காந்திபுரம் – போத்தனூர்',
      hi: 'गांधीपुरम – पोदनूर',
    },
    direction: {
      en: 'Gandhipuram ↔ Podanur Jn',
      ta: 'காந்திபுரம் ↔ போத்தனூர் சந்திப்பு',
      hi: 'गांधीपुरम ↔ पोदनूर जंक्शन',
    },
  },
  'r-s1': {
    name: {
      en: 'Thudiyalur – Airport IT',
      ta: 'துடியலூர் – விமான நிலையம் IT',
      hi: 'थुडियालुर – एयरपोर्ट आईटी',
    },
    direction: {
      en: 'Thudiyalur ↔ Coimbatore Airport',
      ta: 'துடியலூர் ↔ கோவை விமான நிலையம்',
      hi: 'थुडियालुर ↔ कोयंबटूर एयरपोर्ट',
    },
  },
  'r-11': {
    name: {
      en: 'Avinashi Rd Airport Flyer',
      ta: 'அவிநாசி சாலை விமான நிலைய விரைவு',
      hi: 'अविनाशी रोड एयरपोर्ट फ़्लायर',
    },
    direction: {
      en: 'Coimbatore Jn ↔ Chinniyampalayam',
      ta: 'கோவை ரயில் நிலையம் ↔ சின்னியம்பாளையம்',
      hi: 'कोयंबटूर जंक्शन ↔ चिन्नियमपालयम',
    },
  },
  'r-45b': {
    name: {
      en: 'Ukkadam – Saravanampatti',
      ta: 'உக்கடம் – சரவணம்பட்டி',
      hi: 'उक्कडम – सरवनमपट्टी',
    },
    direction: {
      en: 'Ukkadam ↔ Saravanampatti IT',
      ta: 'உக்கடம் ↔ சரவணம்பட்டி ஐடி பூங்கா',
      hi: 'उक्कडम ↔ सरवनमपट्टी आईटी',
    },
  },
  'r-33d': {
    name: {
      en: 'Kovaipudur – Goundampalayam',
      ta: 'கோவைப்புதூர் – கவுண்டம்பாளையம்',
      hi: 'कोवईपुदुर – गौंडमपालयम',
    },
    direction: {
      en: 'Kovaipudur ↔ Goundampalayam',
      ta: 'கோவைப்புதூர் ↔ கவுண்டம்பாளையம்',
      hi: 'कोवईपुदुर ↔ गौंडमपालयम',
    },
  },
  'r-19c': {
    name: {
      en: 'Singanallur – Thudiyalur',
      ta: 'சிங்காநல்லூர் – துடியலூர்',
      hi: 'सिंगानल्लूर – थुडियालुर',
    },
    direction: {
      en: 'Singanallur ↔ Thudiyalur',
      ta: 'சிங்காநல்லூர் ↔ துடியலூர்',
      hi: 'सिंगानल्लूर ↔ थुडियालुर',
    },
  },
  'r-90a': {
    name: {
      en: 'Ukkadam – Airport (Trichy Rd)',
      ta: 'உக்கடம் – விமான நிலையம் (திருச்சி சாலை)',
      hi: 'उक्कडम – एयरपोर्ट (त्रिची रोड)',
    },
    direction: {
      en: 'Ukkadam ↔ Coimbatore Airport',
      ta: 'உக்கடம் ↔ கோவை விமான நிலையம்',
      hi: 'उक्कडम ↔ कोयंबटूर एयरपोर्ट',
    },
  },
};

export const HUB_TAG: Record<Language, string> = {
  en: 'Hub',
  ta: 'முனையம்',
  hi: 'हब',
};

export function getStopName(stopOrId: Stop | string, lang: Language): string {
  const id = typeof stopOrId === 'string' ? stopOrId : stopOrId.id;
  const entry = STOP_NAMES[id];
  if (entry) return entry[lang];
  if (typeof stopOrId === 'string') return STOP_MAP[id]?.name ?? id;
  return stopOrId.name;
}

export function getRouteName(route: BusRoute, lang: Language): string {
  return ROUTE_LABELS[route.id]?.name[lang] ?? route.name;
}

export function getRouteDirection(route: BusRoute, lang: Language): string {
  return ROUTE_LABELS[route.id]?.direction[lang] ?? route.directionLabel;
}
