import type { PledgeItem } from '@/types';

export interface ConservationGuide {
  id: string;
  title: string;
  titleHi: string;
  tag: string;
  summary: string;
  points: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const CONSERVATION_GUIDES: ConservationGuide[] = [
  {
    id: 'sewage-impact',
    title: 'How Untreated Sewage Impacts River Ecology',
    titleHi: 'अनुपचारित सीवेज नदी पारिस्थितिकी को कैसे प्रभावित करता है',
    tag: 'Wastewater & DO',
    summary:
      'When domestic greywater and untreated sewage bypass treatment plants, aerobic bacteria consume dissolved oxygen to decompose organic matter.',
    points: [
      'High Biological Oxygen Demand (BOD) strips dissolved oxygen needed by fish and macroinvertebrates.',
      'Excess nitrogen and phosphorus trigger algal blooms that block sunlight to submerged aquatic plants.',
      'Complete drain interception and diversion to Sewage Treatment Plants (STPs) is the highest-impact structural intervention.',
    ],
  },
  {
    id: 'ghat-etiquette',
    title: 'Responsible Behaviour at River Ghats',
    titleHi: 'नदी घाटों पर जिम्मेदार व्यवहार',
    tag: 'Cultural Stewardship',
    summary:
      'Protecting sacred riverfronts means honoring cultural traditions without introducing persistent plastics, synthetic dyes, or detergents.',
    points: [
      'Separate plastic bags and foil from flowers; place floral offerings (nirmalya) in designated composting bins.',
      'Avoid washing clothes, vehicles, or chemical soaps directly in river waters.',
      'Use biodegradable earthen lamps and natural clay idols instead of plaster of Paris or synthetic paints.',
    ],
  },
  {
    id: 'biodiversity',
    title: 'Why Freshwater Biodiversity Matters',
    titleHi: 'मीठे पानी की जैव विविधता क्यों महत्वपूर्ण है',
    tag: 'Ecosystem Resilience',
    summary:
      'Healthy riparian vegetation, native fish populations, and benthic organisms form a living filtration network that stabilizes riverbanks and water clarity.',
    points: [
      'Riparian buffer grasses trap agricultural silt and absorb excess nutrients before they reach the main channel.',
      'Diverse aquatic insects serve as natural bio-indicators of sustained dissolved oxygen levels.',
      'Protecting sandbanks and rocky gorges preserves breeding habitats for native Narmada species.',
    ],
  },
  {
    id: 'student-action',
    title: 'Student-Led Citizen Science & Cleanup Action',
    titleHi: 'छात्र-नेतृत्व नागरिक विज्ञान एवं स्वच्छता अभियान',
    tag: 'Youth Leadership',
    summary:
      'Schools and colleges in Jabalpur can pair visual shoreline audits with structured cleanup drives and transparent data reporting.',
    points: [
      'Adopt a 500-meter ghat stretch for monthly dry-waste segregation audits.',
      'Photograph and log drain outflows or plastic accumulation zones using standardized citizen reports.',
      'Host campus workshops on zero-plastic events and household greywater awareness.',
    ],
  },
];

export const INITIAL_PLEDGES: PledgeItem[] = [
  {
    id: 'pledge-plastic',
    title: 'Zero Single-Use Plastic at Ghats',
    titleHi: 'घाटों पर सिंगल-यूज प्लास्टिक का पूर्ण बहिष्कार',
    description: 'Carry reusable water bottles and cloth bags whenever visiting the Narmada riverbank.',
    category: 'Waste Prevention',
    completed: false,
  },
  {
    id: 'pledge-nirmalya',
    title: 'Compost Ritual Offerings (Nirmalya)',
    titleHi: 'पूजा सामग्री का जैविक खाद हेतु पृथक्करण',
    description: 'Always remove plastic wrappers and use designated floral composting bins instead of river immersion.',
    category: 'Cultural Care',
    completed: false,
  },
  {
    id: 'pledge-detergent',
    title: 'No Soap or Vehicle Washing in River',
    titleHi: 'नदी में साबुन या वाहन धोने से परहेज',
    description: 'Prevent phosphate detergents and oil residues from entering shallow ghat zones.',
    category: 'Chemical Safety',
    completed: false,
  },
  {
    id: 'pledge-report',
    title: 'Document & Report Local Drain Issues',
    titleHi: 'स्थानीय नालों व प्रदूषण की जिम्मेदार रिपोर्टिंग',
    description: 'Log clear, factual observations of waste dumping or suspected untreated discharge.',
    category: 'Citizen Science',
    completed: false,
  },
  {
    id: 'pledge-cleanup',
    title: 'Join One Community Cleanup Per Quarter',
    titleHi: 'प्रत्येक तिमाही में एक सामूहिक सफाई अभियान में भागीदारी',
    description: 'Participate in or organize a local ghat cleanup with students or neighborhood groups.',
    category: 'Community Action',
    completed: false,
  },
];

export const CONSERVATION_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'What happens to Dissolved Oxygen (DO) when untreated organic sewage enters a river?',
    options: [
      'DO rapidly increases because bacteria release oxygen',
      'DO drops because microbes consume oxygen while breaking down organic matter',
      'DO remains completely unchanged regardless of sewage load',
      'DO turns directly into pH buffer salts',
    ],
    correctIndex: 1,
    explanation:
      'Microorganisms decomposing organic waste consume dissolved oxygen, raising BOD and stressing fish and aquatic insects.',
  },
  {
    id: 'q2',
    question: 'Which water quality indicator measures the oxygen required by microbes to decompose organic waste over 5 days?',
    options: [
      'Turbidity (NTU)',
      'Biological Oxygen Demand (BOD)',
      'Water Temperature (°C)',
      'Electrical Conductivity',
    ],
    correctIndex: 1,
    explanation:
      'BOD (Biological Oxygen Demand) quantifies biodegradable organic pollution; lower BOD indicates cleaner, less organically stressed water.',
  },
  {
    id: 'q3',
    question: 'Why does turbulent water over waterfalls like Dhuandhar at Bhedaghat often show higher Dissolved Oxygen?',
    options: [
      'Churning water traps and dissolves atmospheric oxygen through physical reaeration',
      'Marble rocks release pure oxygen gas into the water',
      'Higher water speed removes all minerals from water',
      'Sunlight evaporates oxygen out of calm pools',
    ],
    correctIndex: 0,
    explanation:
      'Cascades and rapids increase air-water contact surface area, driving natural atmospheric reaeration.',
  },
  {
    id: 'q4',
    question: 'What is the most effective long-term way to prevent untreated urban drains from polluting the Narmada?',
    options: [
      'Adding perfume to storm drains',
      'Intercepting drains and diverting wastewater to functioning Sewage Treatment Plants (STPs)',
      'Covering drains with plastic sheets',
      'Waiting only for monsoon floods to dilute waste',
    ],
    correctIndex: 1,
    explanation:
      'Complete sewer connectivity and drain diversion to operational STPs eliminates untreated organic and pathogen loads before discharge.',
  },
];

export const CONSERVATION_CHECKLIST_TEXT = `NARMADA ENVIRONMENTAL INTELLIGENCE SYSTEM
Citizen & Student River Conservation Action Checklist
=====================================================

1. AT THE RIVER GHATS
[ ] Carry a reusable steel/glass bottle; avoid single-use PET bottles and sachets.
[ ] Remove all plastic bags/foil before placing flowers in Nirmalya compost bins.
[ ] Never wash clothes, utensils, or vehicles directly in river water.
[ ] Dispose of dry wrappers in segregated municipal bins away from the flood bank.

2. AT HOME & ON CAMPUS (JABALPUR WATERSHED)
[ ] Never pour cooking oil, paint, expired medicines, or solvents down household drains.
[ ] Support household sewer connection compliance rather than open stormwater dumping.
[ ] Organize a quarterly 1-hour ghat audit and shoreline dry-waste collection drive.
[ ] Educate visitors on why soaps and plastics harm freshwater aquatic biodiversity.

3. RESPONSIBLE CITIZEN REPORTING
[ ] Record exact location, date/time, and visual evidence before logging an issue.
[ ] Distinguish observed facts (e.g., "foaming drain outlet") from unverified assumptions.
[ ] Share educational findings with local conservation clubs and student eco-teams.

Note: This checklist is an educational community guide created for demonstration under Project Narmada.
`;
