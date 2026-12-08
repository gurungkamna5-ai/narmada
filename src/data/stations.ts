import type { MonitoringStation } from '@/types';

export const MONITORING_STATIONS: MonitoringStation[] = [
  {
    id: 'bargi-dam',
    name: 'Bargi Dam',
    nameHi: 'बरगी बांध',
    zone: 'Upstream Reservoir & Intake Zone',
    zoneHi: 'ऊपरी जलाशय एवं इनटेक क्षेत्र',
    latitude: 22.9393,
    longitude: 79.921,
    riverKilometer: 0,
    elevationM: 423,
    description:
      'Demonstration upstream baseline node near Bargi Dam spillway. Used in this model to represent regulated reservoir outflow before major Jabalpur urban drain confluences.',
    descriptionHi:
      'बरगी बांध के पास ऊपरी बेसलाइन प्रदर्शन केंद्र। यह शहर के नालों के मिलने से पहले के जलाशय प्रवाह को दर्शाता है।',
    characteristics: [
      'Deep reservoir outflow with lower organic load',
      'Lower turbidity during regulated discharge',
      'Reference baseline for downstream comparison',
    ],
    recommendedActions: [
      'Maintain catchment buffer vegetation around reservoir edges',
      'Monitor seasonal thermal stratification and dissolved oxygen',
      'Prevent agricultural fertilizer runoff from upstream villages',
    ],
    isDemonstration: true,
  },
  {
    id: 'jilhari-ghat',
    name: 'Jilhari Ghat',
    nameHi: 'जिलहरी घाट',
    zone: 'Peri-Urban Upstream Ghat',
    zoneHi: 'शहरी सीमा ऊपरी घाट',
    latitude: 23.1058,
    longitude: 79.9345,
    riverKilometer: 24,
    elevationM: 382,
    description:
      'Demonstration monitoring node near Jilhari Ghat adjacent to Gwarighat. Represents transitional river stretch experiencing seasonal bathing and local solid waste pressure.',
    descriptionHi:
      'ग्वारीघाट से सटे जिलहरी घाट के पास का प्रदर्शन निगरानी केंद्र। यह मौसमी स्नान और ठोस अपशिष्ट दबाव को दर्शाता है।',
    characteristics: [
      'Gentle bank slope with recreational bathing activity',
      'Occasional localized plastic and floral debris accumulation',
      'Moderate diurnal temperature shifts',
    ],
    recommendedActions: [
      'Install segregated dry/wet waste bins along approach steps',
      'Conduct weekend student-led bank cleanup drives',
      'Encourage biodegradable alternatives for ritual offerings',
    ],
    isDemonstration: true,
  },
  {
    id: 'gwarighat',
    name: 'Gwarighat',
    nameHi: 'ग्वारीघाट',
    zone: 'High-Footfall Cultural & Urban Stretch',
    zoneHi: 'उच्च जन-आवागमन एवं शहरी क्षेत्र',
    latitude: 23.1081,
    longitude: 79.9283,
    riverKilometer: 26,
    elevationM: 380,
    description:
      'Demonstration station modeling a high-footfall ghat corridor with dense urban proximity, ceremonial offerings, and simulated stormwater/nallah stress scenarios.',
    descriptionHi:
      'उच्च जन-आवागमन वाले घाट क्षेत्र का प्रदर्शन केंद्र, जो शहरी दबाव और नालों के संभावित प्रभाव का मॉडल प्रस्तुत करता है।',
    characteristics: [
      'Highest simulated footfall and ritual waste pressure',
      'Elevated simulated BOD/COD during peak festival periods',
      'Priority zone for greywater diversion verification',
    ],
    recommendedActions: [
      'Verify 100% interception and diversion of adjacent urban drains to STP',
      'Deploy floating trash barriers and dedicated nirmalya compost pits',
      'Establish continuous citizen water stewardship kiosks at the ghat',
    ],
    isDemonstration: true,
  },
  {
    id: 'tilwara-ghat',
    name: 'Tilwara Ghat',
    nameHi: 'तिलवारा घाट',
    zone: 'Mid-Stream Urban & Bridge Corridor',
    zoneHi: 'मध्य धारा एवं पुल गलियारा',
    latitude: 23.1146,
    longitude: 79.8763,
    riverKilometer: 33,
    elevationM: 374,
    description:
      'Demonstration node near Tilwara Ghat bridge corridor. Models downstream urban mixing, vehicular bridge runoff, and moderate organic nutrient dispersion.',
    descriptionHi:
      'तिलवारा घाट पुल क्षेत्र के पास प्रदर्शन केंद्र। यह शहरी मिश्रण और पुल अपवाह के प्रभाव का मॉडल दर्शाता है।',
    characteristics: [
      'Bridge corridor with urban stormwater runoff potential',
      'Moderate simulated turbidity spikes after rainfall events',
      'Crucial checkpoint between Gwarighat and Lamheta',
    ],
    recommendedActions: [
      'Install silt traps and vegetative swales along bridge drainage outlets',
      'Restrict washing of vehicles and commercial equipment near banks',
      'Monitor post-rain turbidity and dissolved oxygen recovery',
    ],
    isDemonstration: true,
  },
  {
    id: 'lamheta-ghat',
    name: 'Lamheta Ghat',
    nameHi: 'लम्हेटा घाट',
    zone: 'Downstream Mixing & Geological Transition',
    zoneHi: 'निचला मिश्रण एवं भू-वैज्ञानिक क्षेत्र',
    latitude: 23.1328,
    longitude: 79.8652,
    riverKilometer: 37,
    elevationM: 369,
    description:
      'Demonstration station at Lamheta Ghat modeling cumulative downstream organic load from urban tributaries before entering the Bhedaghat gorge.',
    descriptionHi:
      'भेड़ाघाट घाटी से पहले लम्हेटा घाट पर स्थित प्रदर्शन केंद्र, जो शहरी सहायक नालों के संचयी प्रभाव को दर्शाता है।',
    characteristics: [
      'Reflects cumulative upstream urban load in demonstration model',
      'Periodic simulated dissolved oxygen dips in low-flow months',
      'Rich riparian biodiversity needing buffer protection',
    ],
    recommendedActions: [
      'Restore riparian reed beds to naturally bio-filter nutrient runoff',
      'Strengthen community reporting of illegal solid waste dumping',
      'Track dry-season BOD trends closely prior to gorge entry',
    ],
    isDemonstration: true,
  },
  {
    id: 'bhedaghat',
    name: 'Bhedaghat',
    nameHi: 'भेड़ाघाट',
    zone: 'Marble Rocks Gorge & Falls Zone',
    zoneHi: 'संगमरमर चट्टान एवं धुआंधार क्षेत्र',
    latitude: 23.132,
    longitude: 79.801,
    riverKilometer: 46,
    elevationM: 356,
    description:
      'Demonstration station near Bhedaghat Marble Rocks and Dhuandhar Falls. Turbulent cascade aeration helps recover dissolved oxygen while tourism plastics remain a focus.',
    descriptionHi:
      'भेड़ाघाट संगमरमर चट्टानों और धुआंधार जलप्रपात के पास प्रदर्शन केंद्र। तेज बहाव से घुलित ऑक्सीजन सुधरती है, पर पर्यटन प्लास्टिक प्रबंधन आवश्यक है।',
    characteristics: [
      'High natural reaeration from turbulent gorge rapids',
      'Tourism-driven single-use plastic risk along viewpoints',
      'Sensitive limestone gorge aquatic habitat',
    ],
    recommendedActions: [
      'Enforce plastic-free tourist zones around Dhuandhar and boating docks',
      'Provide refillable water stations to eliminate PET bottle litter',
      'Support local boatmen associations as river guardians',
    ],
    isDemonstration: true,
  },
];

export const STATION_MAP = Object.fromEntries(
  MONITORING_STATIONS.map((s) => [s.id, s])
) as Record<MonitoringStation['id'], MonitoringStation>;
