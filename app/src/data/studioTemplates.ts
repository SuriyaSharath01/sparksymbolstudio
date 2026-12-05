import { searchMulberrySymbols, type MulberrySymbol } from './symbols';
import { lookupHybridConcept, searchHybridSymbols } from '../utils/hybridSymbolFactory';
import type { StudioCell, StudioPage } from '../types/studio';

export interface StudioTemplateSpec {
  id: string;
  name: string;
  badge: string;
  description: string;
  columns: 2 | 3 | 4 | 5;
  orientation: 'portrait' | 'landscape';
  defaultBackground: string;
  items: {
    query: string;
    caption: string;
    borderColor: string;
    backgroundColor: string;
    displayMode?: StudioCell['displayMode'];
    negated?: boolean;
  }[];
}

export const STUDIO_CLINICAL_TEMPLATES: StudioTemplateSpec[] = [
  {
    id: 'mealtime_placemat',
    name: 'Mealtime Communication Placemat',
    badge: 'InPrint Layout',
    description: 'Laminate-ready dining board for requesting drinks, seconds, breaks, or help.',
    columns: 4,
    orientation: 'landscape',
    defaultBackground: '#FAFAF5',
    items: [
      { query: 'I want', caption: 'I want', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'drink', caption: 'Drink please', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'more', caption: 'More food', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'finished', caption: 'All finished', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'help', caption: 'Help please', borderColor: '#E11D48', backgroundColor: '#FFF1F2' },
      { query: 'toilet', caption: 'Toilet', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'break', caption: 'Quiet break', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'no', caption: 'No thank you', borderColor: '#DC2626', backgroundColor: '#FEF2F2', negated: true },
    ],
  },
  {
    id: 'zones_regulation',
    name: 'Zones of Regulation Feelings Map',
    badge: 'Sensory & PBS',
    description: '4-zone emotional check-in paired with concrete sensory regulation actions.',
    columns: 4,
    orientation: 'landscape',
    defaultBackground: '#FFFFFF',
    items: [
      { query: 'tired', caption: 'Blue: Tired / Sad', borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
      { query: 'happy', caption: 'Green: Calm / Ready', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'worried', caption: 'Yellow: Worried / Frustrated', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'angry', caption: 'Red: Angry / Overwhelmed', borderColor: '#DC2626', backgroundColor: '#FEF2F2' },
      { query: 'sleep', caption: 'Rest / Sit down', borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
      { query: 'thumbs up', caption: 'Good to go', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'water', caption: 'Drink cold water', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'quiet', caption: 'Quiet space', borderColor: '#DC2626', backgroundColor: '#FEF2F2' },
    ],
  },
  {
    id: 'colourful_semantics',
    name: 'Colourful Semantics Sentence Grid',
    badge: 'SALT Grammar',
    description: 'Who (Amber) • Doing What (Green) • What (Orange) • Where (Blue).',
    columns: 4,
    orientation: 'landscape',
    defaultBackground: '#FFFFFF',
    items: [
      { query: 'I', caption: 'I', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'drink', caption: 'am drinking', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'tea', caption: 'a cup of tea', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'kitchen', caption: 'in the kitchen', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'staff', caption: 'Support staff', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'walk', caption: 'is walking', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'dog', caption: 'outside', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'park', caption: 'in the park', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
    ],
  },
  {
    id: 'weekly_timetable',
    name: 'Weekly Routine Timetable (Mon–Fri)',
    badge: '5-Day Schedule',
    description: 'Clear 5-column weekday overview reducing transition uncertainty.',
    columns: 5,
    orientation: 'landscape',
    defaultBackground: '#FAFAF5',
    items: [
      { query: 'calendar', caption: 'Monday', borderColor: '#0F172A', backgroundColor: '#F1F5F9', displayMode: 'text-only' },
      { query: 'calendar', caption: 'Tuesday', borderColor: '#0F172A', backgroundColor: '#F1F5F9', displayMode: 'text-only' },
      { query: 'calendar', caption: 'Wednesday', borderColor: '#0F172A', backgroundColor: '#F1F5F9', displayMode: 'text-only' },
      { query: 'calendar', caption: 'Thursday', borderColor: '#0F172A', backgroundColor: '#F1F5F9', displayMode: 'text-only' },
      { query: 'calendar', caption: 'Friday', borderColor: '#0F172A', backgroundColor: '#F1F5F9', displayMode: 'text-only' },
      { query: 'shopping', caption: 'Food Shop', borderColor: '#E36C2B', backgroundColor: '#FFFFFF' },
      { query: 'swimming', caption: 'Swimming', borderColor: '#0284C7', backgroundColor: '#FFFFFF' },
      { query: 'cooking', caption: 'Cooking Club', borderColor: '#059669', backgroundColor: '#FFFFFF' },
      { query: 'walk', caption: 'Park Walk', borderColor: '#059669', backgroundColor: '#FFFFFF' },
      { query: 'music', caption: 'Music Session', borderColor: '#D97706', backgroundColor: '#FFFFFF' },
    ],
  },
  {
    id: 'environmental_signage',
    name: 'Door & Room Wayfinding Plaque',
    badge: 'Environmental Signage',
    description: 'High-contrast A4/A3 room identification and directional signage for care homes & clinics.',
    columns: 2,
    orientation: 'landscape',
    defaultBackground: '#FFFFFF',
    items: [
      { query: 'toilet', caption: 'Accessible Toilet', borderColor: '#0F172A', backgroundColor: '#FEF08A' },
      { query: 'quiet', caption: 'Quiet Sensory Room', borderColor: '#0F172A', backgroundColor: '#ECFDF5' },
      { query: 'kitchen', caption: 'Dining & Kitchen', borderColor: '#0F172A', backgroundColor: '#EFF6FF' },
      { query: 'exit', caption: 'Way Out / Garden', borderColor: '#0F172A', backgroundColor: '#FFF7ED' },
    ],
  },
  {
    id: 'accessible_survey',
    name: 'CQC & Service-User Feedback Survey',
    badge: 'Accessible Survey',
    description: '5-point symbolised Easy-Read survey for service-user voice, reviews, and CQC evidence.',
    columns: 5,
    orientation: 'landscape',
    defaultBackground: '#FAFAF5',
    items: [
      { query: 'happy', caption: '1. Very Happy', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'thumbs up', caption: '2. Good / Okay', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'thinking', caption: '3. Not Sure', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'worried', caption: '4. Unhappy', borderColor: '#EA580C', backgroundColor: '#FFF7ED' },
      { query: 'angry', caption: '5. Need Help Now', borderColor: '#DC2626', backgroundColor: '#FEF2F2' },
    ],
  },
  {
    id: 'gotalk_9_overlay',
    name: 'GoTalk 9+ Core & Needs Overlay',
    badge: 'GoTalk 9+ (3×3)',
    description: 'True-scale 3×3 hardware pocket grid calibrated for Attainment GoTalk 9+ overlays.',
    columns: 3,
    orientation: 'portrait',
    defaultBackground: '#FFFFFF',
    items: [
      { query: 'I want', caption: 'I want', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'help', caption: 'Help please', borderColor: '#E11D48', backgroundColor: '#FFF1F2' },
      { query: 'stop', caption: 'Stop / Finished', borderColor: '#DC2626', backgroundColor: '#FEF2F2' },
      { query: 'drink', caption: 'Drink', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'food', caption: 'Eat / Snack', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'toilet', caption: 'Toilet', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'more', caption: 'More', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'break', caption: 'Quiet break', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'pain', caption: 'Hurt / Pain', borderColor: '#DC2626', backgroundColor: '#FEF2F2' },
    ],
  },
  {
    id: 'gotalk_20_overlay',
    name: 'GoTalk 20+ Shift & Classroom Overlay',
    badge: 'GoTalk 20+ (5×4)',
    description: '20-location 5×4 overlay layout calibrated for GoTalk 20+ AAC devices.',
    columns: 5,
    orientation: 'landscape',
    defaultBackground: '#FFFFFF',
    items: [
      { query: 'I want', caption: 'I want', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'yes', caption: 'Yes', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'no', caption: 'No', borderColor: '#DC2626', backgroundColor: '#FEF2F2', negated: true },
      { query: 'help', caption: 'Help', borderColor: '#E11D48', backgroundColor: '#FFF1F2' },
      { query: 'more', caption: 'More', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'drink', caption: 'Drink', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'food', caption: 'Eat', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'toilet', caption: 'Toilet', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'medicine', caption: 'Meds', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'sleep', caption: 'Rest', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'happy', caption: 'Happy', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'tired', caption: 'Tired', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'worried', caption: 'Worried', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'pain', caption: 'Pain', borderColor: '#DC2626', backgroundColor: '#FEF2F2' },
      { query: 'loud', caption: 'Too loud', borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
      { query: 'walk', caption: 'Walk', borderColor: '#059669', backgroundColor: '#ECFDF5' },
      { query: 'music', caption: 'Music', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'home', caption: 'Home', borderColor: '#E36C2B', backgroundColor: '#FFF7ED' },
      { query: 'family', caption: 'Family', borderColor: '#D97706', backgroundColor: '#FFFBEB' },
      { query: 'finished', caption: 'Finished', borderColor: '#334155', backgroundColor: '#F1F5F9' },
    ],
  },
];

export function instantiateStudioTemplate(
  spec: StudioTemplateSpec,
  symbols: MulberrySymbol[],
  overrideBackground?: string
): StudioPage {
  const cells: StudioCell[] = spec.items.map((item, idx) => {
    const cleanQ = item.query.toLowerCase().trim();
    const hybridHit =
      lookupHybridConcept(cleanQ) ||
      (cleanQ.includes(' ') ? searchHybridSymbols(item.query, 1)[0] : undefined);
    const hit = hybridHit ? undefined : searchMulberrySymbols(symbols, item.query, 'All', 1)[0];
    const hasHybridComposite = Boolean(
      hybridHit && (hybridHit.secondarySrc || hybridHit.overlay !== 'none')
    );
    return {
      id: `tpl-${spec.id}-${Date.now()}-${idx}`,
      symbolId: hybridHit?.id || hit?.id || `tpl-sym-${idx}`,
      symbolSrc: hybridHit?.primarySrc || hit?.svgPath || '',
      caption: item.caption,
      displayMode: item.displayMode || 'symbol-text-below',
      negated: item.negated ?? hybridHit?.overlay === 'negation',
      composite: hasHybridComposite && hybridHit
        ? {
            layout: hybridHit.layout,
            secondarySrc: hybridHit.secondarySrc,
            secondaryLabel: hybridHit.secondaryLabel,
            overlay: hybridHit.overlay,
          }
        : undefined,
      style: {
        borderColor: item.borderColor,
        borderWidth: 2,
        borderStyle: 'solid',
        borderRadius: 14,
        backgroundColor: item.backgroundColor,
      },
    };
  });

  return {
    id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: spec.name,
    orientation: spec.orientation,
    background: overrideBackground || spec.defaultBackground,
    columns: spec.columns,
    gapPx: 14,
    templateBadge: spec.badge,
    cells,
  };
}
