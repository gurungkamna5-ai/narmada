import type { Language } from '@/types';

export const TRANSLATIONS: Record<
  Language,
  {
    systemTag: string;
    heroHeadline: string;
    heroSubtitle: string;
    exploreBtn: string;
    reportBtn: string;
    demoNotice: string;
    nav: {
      overview: string;
      map: string;
      analytics: string;
      hotspots: string;
      reports: string;
      ai: string;
      conservation: string;
      simulator: string;
      about: string;
    };
    metrics: {
      healthScore: string;
      avgPh: string;
      dissolvedOxygen: string;
      bod: string;
      cod: string;
      turbidity: string;
      temperature: string;
      activeReports: string;
      highRiskLocations: string;
    };
  }
> = {
  en: {
    systemTag: 'NARMADA ENVIRONMENTAL INTELLIGENCE NETWORK',
    heroHeadline: 'Every Drop Holds a Future.',
    heroSubtitle:
      'An intelligent environmental monitoring ecosystem empowering citizens to protect the Narmada through data, technology and collective action.',
    exploreBtn: 'Explore River Intelligence',
    reportBtn: 'Report Pollution',
    demoNotice:
      'Demonstration Dataset Active — Simulated monitoring telemetry & citizen data for educational and hackathon showcase; not an official CPCB/MPPCB assessment.',
    nav: {
      overview: 'Overview',
      map: 'River Intelligence Map',
      analytics: 'Water Quality Analytics',
      hotspots: 'Pollution Hotspots',
      reports: 'Citizen Reports',
      ai: 'Narmada AI',
      conservation: 'Conservation Hub',
      simulator: 'River Futures',
      about: 'About the Project',
    },
    metrics: {
      healthScore: 'River Health Score',
      avgPh: 'Average pH',
      dissolvedOxygen: 'Dissolved Oxygen',
      bod: 'Biological Oxygen Demand',
      cod: 'Chemical Oxygen Demand',
      turbidity: 'Turbidity',
      temperature: 'Water Temperature',
      activeReports: 'Active Pollution Reports',
      highRiskLocations: 'High-Risk Locations',
    },
  },
  hi: {
    systemTag: 'नर्मदा पर्यावरण इंटेलिजेंस नेटवर्क',
    heroHeadline: 'हर बूंद में एक भविष्य बसता है।',
    heroSubtitle:
      'डेटा, तकनीक और सामूहिक जन-भागीदारी के माध्यम से नर्मदा नदी के संरक्षण हेतु नागरिकों को सशक्त बनाने वाला एक स्मार्ट पर्यावरण निगरानी तंत्र।',
    exploreBtn: 'रिवर इंटेलिजेंस देखें',
    reportBtn: 'प्रदूषण रिपोर्ट करें',
    demoNotice:
      'प्रदर्शन डेटासेट सक्रिय — यह शैक्षिक एवं हैकाथॉन प्रदर्शन हेतु सिम्युलेटेड डेटा है; यह कोई आधिकारिक CPCB/MPPCB मूल्यांकन नहीं है।',
    nav: {
      overview: 'अवलोकन',
      map: 'नदी इंटेलिजेंस मानचित्र',
      analytics: 'जल गुणवत्ता विश्लेषण',
      hotspots: 'प्रदूषण हॉटस्पॉट',
      reports: 'नागरिक रिपोर्ट्स',
      ai: 'नर्मदा AI',
      conservation: 'संरक्षण केंद्र',
      simulator: 'नदी भविष्य सिम्युलेटर',
      about: 'परियोजना एवं पद्धति',
    },
    metrics: {
      healthScore: 'नदी स्वास्थ्य स्कोर',
      avgPh: 'औसत pH मान',
      dissolvedOxygen: 'घुलित ऑक्सीजन (DO)',
      bod: 'बायोलॉजिकल ऑक्सीजन डिमांड',
      cod: 'केमिकल ऑक्सीजन डिमांड',
      turbidity: 'गंदलापन (टर्बिडिटी)',
      temperature: 'जल तापमान',
      activeReports: 'सक्रिय प्रदूषण रिपोर्ट्स',
      highRiskLocations: 'उच्च-जोखिम वाले क्षेत्र',
    },
  },
};
