import { CORE_CARDS, type CoreCardId } from './core-cards';
import type { CellCompositeConfig } from '../types/studio';
import type { FitzgeraldKeyColor } from './symbols';

export type ResourceTemplateId = 'now_next_then' | 'choice_grid' | 'routine_strip' | 'flashcards';

export interface QuickCard {
  id: string;
  title: string;
  actionText: string;
  keywords: string[];
  imageSrc: string;
  coreCardId?: CoreCardId;
  waitSeconds?: number;
  composite?: CellCompositeConfig;
  fitzgeraldColor?: FitzgeraldKeyColor;
}

export interface SupportPackItem {
  id: string;
  area:
    | 'Communication & Choice'
    | 'Routines & Transitions'
    | 'Sensory & Calm Support'
    | 'Everyday Living & Care';
  title: string;
  summary: string;
  formatLabel: string;
  cards: { slotLabel: string; cardId?: CoreCardId; label: string; subtext: string; imageSrc: string }[];
  category?: 'Adult Social Care' | 'NHS & A&E' | 'SEND & School';
  glossary?: { term: string; plainDefinition: string; symbolSrc: string }[];
  feelingsScale?: {
    level: number;
    label: string;
    prompt: string;
    supportPrompt: string;
    symbolSrc: string;
  }[];
  ealTranslations?: {
    langCode: string;
    langName: string;
    labels: Record<string, string>;
  }[];
}

const CLINICAL_FEELINGS_SCALE: NonNullable<SupportPackItem['feelingsScale']> = [
  { level: 1, label: 'Settled', prompt: 'I feel settled.', supportPrompt: 'Keep things steady.', symbolSrc: '/symbols/spark-core/yes.svg' },
  { level: 2, label: 'A little unsure', prompt: 'I feel a little unsure.', supportPrompt: 'Offer a simple choice.', symbolSrc: '/symbols/spark-core/help.svg' },
  { level: 3, label: 'Worried', prompt: 'I feel worried.', supportPrompt: 'Pause and explain what happens next.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
  { level: 4, label: 'Overwhelmed', prompt: 'This feels too much.', supportPrompt: 'Reduce demands and offer a quiet space.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
  { level: 5, label: 'Need help now', prompt: 'I need help now.', supportPrompt: 'Stay nearby and offer support.', symbolSrc: '/symbols/spark-core/help.svg' },
];

const CLINICAL_EAL_TRANSLATIONS: NonNullable<SupportPackItem['ealTranslations']> = [
  {
    langCode: 'pa',
    langName: 'Punjabi',
    labels: { pain: 'ਦਰਦ', 'pain / hurt': 'ਦਰਦ', doctor: 'ਡਾਕਟਰ', nurse: 'ਨਰਸ', help: 'ਮਦਦ', wait: 'ਉਡੀਕ ਕਰੋ', medication: 'ਦਵਾਈ', water: 'ਪਾਣੀ', toilet: 'ਪਖਾਨਾ', wash: 'ਧੋਵੋ', dressed: 'ਕੱਪੜੇ ਪਾਓ', choice: 'ਚੋਣ', break: 'ਆਰਾਮ', quiet: 'ਸ਼ਾਂਤ', noise: 'ਸ਼ੋਰ', feelings: 'ਭਾਵਨਾਵਾਂ', 'a little unsure': 'ਥੋੜ੍ਹਾ ਅਨਿਸ਼ਚਿਤ', worried: 'ਚਿੰਤਤ', overwhelmed: 'ਘਬਰਾਇਆ ਹੋਇਆ', 'need help now': 'ਹੁਣ ਮਦਦ ਚਾਹੀਦੀ ਹੈ', settled: 'ਸ਼ਾਂਤ', yes: 'ਹਾਂ', no: 'ਨਹੀਂ', finished: 'ਮੁਕੰਮਲ', now: 'ਹੁਣ', next: 'ਅਗਲਾ', 'hospital passport': 'ਹਸਪਤਾਲ ਪਾਸਪੋਰਟ' },
  },
  {
    langCode: 'ur',
    langName: 'Urdu',
    labels: { pain: 'درد', 'pain / hurt': 'درد', doctor: 'ڈاکٹر', nurse: 'نرس', help: 'مدد', wait: 'انتظار کریں', medication: 'دوا', water: 'پانی', toilet: 'بیت الخلا', wash: 'دھوئیں', dressed: 'کپڑے پہنیں', choice: 'انتخاب', break: 'وقفہ', quiet: 'خاموشی', noise: 'شور', feelings: 'احساسات', 'a little unsure': 'تھوڑا غیر یقینی', worried: 'پریشان', overwhelmed: 'بہت زیادہ پریشان', 'need help now': 'ابھی مدد چاہیے', settled: 'پرسکون', yes: 'جی ہاں', no: 'نہیں', finished: 'ختم', now: 'ابھی', next: 'اگلا', 'hospital passport': 'ہسپتال پاسپورٹ' },
  },
  {
    langCode: 'ar',
    langName: 'Arabic',
    labels: { pain: 'ألم', 'pain / hurt': 'ألم', doctor: 'طبيب', nurse: 'ممرض', help: 'مساعدة', wait: 'انتظر', medication: 'دواء', water: 'ماء', toilet: 'المرحاض', wash: 'اغسل', dressed: 'ارتدِ الملابس', choice: 'اختيار', break: 'استراحة', quiet: 'هدوء', noise: 'ضوضاء', feelings: 'مشاعر', 'a little unsure': 'غير متأكد قليلاً', worried: 'قلق', overwhelmed: 'مرهق', 'need help now': 'أحتاج إلى المساعدة الآن', settled: 'هادئ', yes: 'نعم', no: 'لا', finished: 'انتهيت', now: 'الآن', next: 'التالي', 'hospital passport': 'جواز المستشفى' },
  },
  {
    langCode: 'pl',
    langName: 'Polish',
    labels: { pain: 'ból', 'pain / hurt': 'ból', doctor: 'lekarz', nurse: 'pielęgniarka', help: 'pomoc', wait: 'poczekaj', medication: 'lek', water: 'woda', toilet: 'toaleta', wash: 'umyj', dressed: 'ubierz się', choice: 'wybór', break: 'przerwa', quiet: 'cisza', noise: 'hałas', feelings: 'uczucia', 'a little unsure': 'trochę niepewnie', worried: 'zmartwiony', overwhelmed: 'przytłoczony', 'need help now': 'potrzebuję teraz pomocy', settled: 'spokojny', yes: 'tak', no: 'nie', finished: 'skończone', now: 'teraz', next: 'następnie', 'hospital passport': 'paszport szpitalny' },
  },
  {
    langCode: 'ro',
    langName: 'Romanian',
    labels: { pain: 'durere', 'pain / hurt': 'durere', doctor: 'medic', nurse: 'asistentă', help: 'ajutor', wait: 'așteaptă', medication: 'medicament', water: 'apă', toilet: 'toaletă', wash: 'spală', dressed: 'îmbracă-te', choice: 'alegere', break: 'pauză', quiet: 'liniște', noise: 'zgomot', feelings: 'sentimente', 'a little unsure': 'puțin nesigur', worried: 'îngrijorat', overwhelmed: 'copleșit', 'need help now': 'am nevoie de ajutor acum', settled: 'liniștit', yes: 'da', no: 'nu', finished: 'am terminat', now: 'acum', next: 'urmează', 'hospital passport': 'pașaport medical' },
  },
  {
    langCode: 'uk',
    langName: 'Ukrainian',
    labels: { pain: 'біль', 'pain / hurt': 'біль', doctor: 'лікар', nurse: 'медсестра', help: 'допомога', wait: 'зачекай', medication: 'ліки', water: 'вода', toilet: 'туалет', wash: 'помийся', dressed: 'одягнися', choice: 'вибір', break: 'перерва', quiet: 'тиша', noise: 'шум', feelings: 'почуття', 'a little unsure': 'трохи невпевнено', worried: 'стурбований', overwhelmed: 'перевантажений', 'need help now': 'мені зараз потрібна допомога', settled: 'спокійний', yes: 'так', no: 'ні', finished: 'завершено', now: 'зараз', next: 'далі', 'hospital passport': 'лікарняний паспорт' },
  },
  {
    langCode: 'ne',
    langName: 'Nepali',
    labels: { pain: 'दुखाइ', 'pain / hurt': 'दुखाइ', doctor: 'डाक्टर', nurse: 'नर्स', help: 'मद्दत', wait: 'पर्खनुहोस्', medication: 'औषधि', water: 'पानी', toilet: 'शौचालय', wash: 'धुनुहोस्', dressed: 'लुगा लगाउनुहोस्', choice: 'छनोट', break: 'विश्राम', quiet: 'शान्त', noise: 'हल्ला', feelings: 'भावनाहरू', 'a little unsure': 'अलि अनिश्चित', worried: 'चिन्तित', overwhelmed: 'अत्यधिक तनावमा', 'need help now': 'अहिले मद्दत चाहिन्छ', settled: 'शान्त', yes: 'हो', no: 'होइन', finished: 'सकियो', now: 'अहिले', next: 'अर्को', 'hospital passport': 'अस्पताल पासपोर्ट' },
  },
  {
    langCode: 'te',
    langName: 'Telugu',
    labels: { pain: 'నొప్పి', 'pain / hurt': 'నొప్పి', doctor: 'వైద్యుడు', nurse: 'నర్సు', help: 'సహాయం', wait: 'వేచి ఉండండి', medication: 'మందు', water: 'నీరు', toilet: 'మరుగుదొడ్డి', wash: 'కడగండి', dressed: 'బట్టలు వేసుకోండి', choice: 'ఎంపిక', break: 'విరామం', quiet: 'నిశ్శబ్దం', noise: 'శబ్దం', feelings: 'భావాలు', 'a little unsure': 'కొంచెం అనిశ్చితంగా', worried: 'ఆందోళనగా', overwhelmed: 'తట్టుకోలేనంతగా', 'need help now': 'ఇప్పుడు సహాయం కావాలి', settled: 'ప్రశాంతంగా', yes: 'అవును', no: 'కాదు', finished: 'పూర్తయింది', now: 'ఇప్పుడు', next: 'తరువాత', 'hospital passport': 'ఆసుపత్రి పాస్‌పోర్ట్' },
  },
];

function clinicalPack(
  pack: Omit<SupportPackItem, 'category' | 'glossary' | 'feelingsScale' | 'ealTranslations'> &
    Pick<SupportPackItem, 'category' | 'glossary'>
): SupportPackItem {
  return {
    ...pack,
    feelingsScale: CLINICAL_FEELINGS_SCALE,
    ealTranslations: CLINICAL_EAL_TRANSLATIONS,
  };
}

export interface CommunityPresetStep {
  id: string;
  label: string;
  actionInstruction: string;
  imageSrc: string;
  imageAlt?: string;
  coreCardId?: CoreCardId;
  waitSeconds?: number;
}

export interface CommunityPreset {
  name: string;
  locationHint: string;
  steps: CommunityPresetStep[];
}

export const SUPPORT_PACKS: SupportPackItem[] = [
  {
    id: 'pack_comm_choice',
    area: 'Communication & Choice',
    title: 'Everyday Choice & Request Pack',
    summary:
      'Clear symbol-above-label tiles for drinks, toilet breaks, quiet time, and going home without verbal pressure.',
    formatLabel: '6-Cell Choice Sheet',
    cards: [
      {
        slotLabel: 'CHOICE 1',
        cardId: 'tea',
        label: CORE_CARDS.tea.label,
        subtext: CORE_CARDS.tea.subtext,
        imageSrc: CORE_CARDS.tea.imageSrc,
      },
      {
        slotLabel: 'CHOICE 2',
        cardId: 'hot_drink',
        label: CORE_CARDS.hot_drink.label,
        subtext: CORE_CARDS.hot_drink.subtext,
        imageSrc: CORE_CARDS.hot_drink.imageSrc,
      },
      {
        slotLabel: 'CHOICE 3',
        cardId: 'toilet',
        label: CORE_CARDS.toilet.label,
        subtext: CORE_CARDS.toilet.subtext,
        imageSrc: CORE_CARDS.toilet.imageSrc,
      },
      {
        slotLabel: 'CHOICE 4',
        cardId: 'quiet',
        label: CORE_CARDS.quiet.label,
        subtext: CORE_CARDS.quiet.subtext,
        imageSrc: CORE_CARDS.quiet.imageSrc,
      },
      {
        slotLabel: 'CHOICE 5',
        cardId: 'ear_defenders',
        label: CORE_CARDS.ear_defenders.label,
        subtext: CORE_CARDS.ear_defenders.subtext,
        imageSrc: CORE_CARDS.ear_defenders.imageSrc,
      },
      {
        slotLabel: 'CHOICE 6',
        cardId: 'home',
        label: CORE_CARDS.home.label,
        subtext: CORE_CARDS.home.subtext,
        imageSrc: CORE_CARDS.home.imageSrc,
      },
    ],
  },
  {
    id: 'pack_routines_transitions',
    area: 'Routines & Transitions',
    title: 'Community Outing & Transition Strip',
    summary:
      'Predictable step-by-step sequence for shopping, waiting in line, and returning home calmly.',
    formatLabel: '4-Step Outing Strip',
    cards: [
      {
        slotLabel: 'STEP 1',
        cardId: 'shopping_bag',
        label: CORE_CARDS.shopping_bag.label,
        subtext: CORE_CARDS.shopping_bag.subtext,
        imageSrc: CORE_CARDS.shopping_bag.imageSrc,
      },
      {
        slotLabel: 'STEP 2',
        cardId: 'queue',
        label: CORE_CARDS.queue.label,
        subtext: CORE_CARDS.queue.subtext,
        imageSrc: CORE_CARDS.queue.imageSrc,
      },
      {
        slotLabel: 'STEP 3',
        label: 'Pay at shop',
        subtext: 'Pay and pack items into bag',
        imageSrc: '/symbols/shop.svg',
      },
      {
        slotLabel: 'STEP 4',
        cardId: 'home',
        label: CORE_CARDS.home.label,
        subtext: CORE_CARDS.home.subtext,
        imageSrc: CORE_CARDS.home.imageSrc,
      },
    ],
  },
  {
    id: 'pack_sensory_calm',
    area: 'Sensory & Calm Support',
    title: 'Sensory Overload & De-escalation Cards',
    summary:
      'High-contrast pocket cards for noisy environments, group events, and immediate pause signals.',
    formatLabel: 'Pocket Flashcard Set',
    cards: [
      {
        slotLabel: 'SIGNAL 1',
        cardId: 'stop',
        label: CORE_CARDS.stop.label,
        subtext: CORE_CARDS.stop.subtext,
        imageSrc: CORE_CARDS.stop.imageSrc,
      },
      {
        slotLabel: 'SIGNAL 2',
        cardId: 'quiet',
        label: CORE_CARDS.quiet.label,
        subtext: CORE_CARDS.quiet.subtext,
        imageSrc: CORE_CARDS.quiet.imageSrc,
      },
      {
        slotLabel: 'SIGNAL 3',
        cardId: 'ear_defenders',
        label: CORE_CARDS.ear_defenders.label,
        subtext: CORE_CARDS.ear_defenders.subtext,
        imageSrc: CORE_CARDS.ear_defenders.imageSrc,
      },
      {
        slotLabel: 'SIGNAL 4',
        cardId: 'wait',
        label: CORE_CARDS.wait.label,
        subtext: CORE_CARDS.wait.subtext,
        imageSrc: CORE_CARDS.wait.imageSrc,
      },
    ],
  },
  {
    id: 'pack_everyday_living',
    area: 'Everyday Living & Care',
    title: 'Daily Home Routine & Fresh Air Pack',
    summary:
      'Now / Next / Then visual structure for morning drinks, stepping outside, and personal care.',
    formatLabel: 'Now / Next / Then Strip',
    cards: [
      {
        slotLabel: 'NOW',
        cardId: 'tea',
        label: CORE_CARDS.tea.label,
        subtext: CORE_CARDS.tea.subtext,
        imageSrc: CORE_CARDS.tea.imageSrc,
      },
      {
        slotLabel: 'NEXT',
        label: 'Go Outside',
        subtext: 'Step outside for fresh air',
        imageSrc: '/symbols/outside.svg',
      },
      {
        slotLabel: 'THEN',
        cardId: 'toilet',
        label: CORE_CARDS.toilet.label,
        subtext: CORE_CARDS.toilet.subtext,
        imageSrc: CORE_CARDS.toilet.imageSrc,
      },
    ],
  },
  {
    id: 'pack_pantry_to_pot',
    area: 'Everyday Living & Care',
    title: 'Pantry to Pot: Independent Meal Prep',
    summary:
      'Step-by-step visual kitchen routine supporting choice, hygiene, and independent cooking without verbal overload.',
    formatLabel: '6-Step Kitchen Strip',
    cards: [
      {
        slotLabel: 'STEP 1',
        label: 'Wash Hands',
        subtext: 'Wash and dry hands before touching food',
        imageSrc: '/symbols/wash_hands_,_to.svg',
      },
      {
        slotLabel: 'STEP 2',
        label: 'Choose Food',
        subtext: 'Pick ingredients from the cupboard or fridge',
        imageSrc: '/symbols/food.svg',
      },
      {
        slotLabel: 'STEP 3',
        label: 'Prepare & Cook',
        subtext: 'Follow simple visual prep steps at own pace',
        imageSrc: '/symbols/cook_,_to.svg',
      },
      {
        slotLabel: 'STEP 4',
        cardId: 'hot_drink',
        label: CORE_CARDS.hot_drink.label,
        subtext: 'Pour a drink safely with staff nearby if needed',
        imageSrc: CORE_CARDS.hot_drink.imageSrc,
      },
      {
        slotLabel: 'STEP 5',
        label: 'Eat Meal',
        subtext: 'Sit comfortably and enjoy meal without rush',
        imageSrc: '/symbols/eat_,_to.svg',
      },
      {
        slotLabel: 'STEP 6',
        label: 'All Done / Tidy',
        subtext: 'Put plate away and wipe down counter',
        imageSrc: '/symbols/finish.svg',
      },
    ],
  },
  {
    id: 'pack_post_seizure_rest',
    area: 'Sensory & Calm Support',
    title: 'Post-Seizure Rest & Recovery Check-In',
    summary:
      'Low-demand visual reassurance and recovery steps following a seizure or acute health episode.',
    formatLabel: '4-Step Recovery Strip',
    cards: [
      {
        slotLabel: 'NOW',
        cardId: 'quiet',
        label: 'Safe & Quiet Rest',
        subtext: 'Lie down or sit in a quiet, dimly lit space',
        imageSrc: CORE_CARDS.quiet.imageSrc,
      },
      {
        slotLabel: 'STEP 2',
        label: 'Water / Sips',
        subtext: 'Small sips of water only when fully alert',
        imageSrc: '/symbols/water.svg',
      },
      {
        slotLabel: 'STEP 3',
        label: 'Medication Check',
        subtext: 'Check rescue or routine medication with staff',
        imageSrc: '/symbols/tablets.svg',
      },
      {
        slotLabel: 'NEXT',
        label: 'Sleep / Rest',
        subtext: 'Uninterrupted rest until feeling steady',
        imageSrc: '/symbols/spark-core/quiet_break.svg',
      },
    ],
  },
  {
    id: 'pack_morning_autonomy',
    area: 'Routines & Transitions',
    title: 'Morning Autonomy & Open-Door Routine',
    summary:
      'Predictable self-directed morning steps respecting personal space, open-door choice, and pace.',
    formatLabel: '4-Step Morning Strip',
    cards: [
      {
        slotLabel: 'NOW',
        label: 'Wake Up & Stretch',
        subtext: 'Start the morning at your own unhurried pace',
        imageSrc: '/symbols/wake_up_,_to.svg',
      },
      {
        slotLabel: 'STEP 2',
        cardId: 'toilet',
        label: CORE_CARDS.toilet.label,
        subtext: 'Use bathroom and wash face',
        imageSrc: CORE_CARDS.toilet.imageSrc,
      },
      {
        slotLabel: 'STEP 3',
        label: 'Get Dressed',
        subtext: 'Choose clean clothes for the day',
        imageSrc: '/symbols/change_clothes_,_to.svg',
      },
      {
        slotLabel: 'NEXT',
        cardId: 'tea',
        label: 'Breakfast & Drink',
        subtext: 'Head to kitchen when ready',
        imageSrc: CORE_CARDS.tea.imageSrc,
      },
    ],
  },
  {
    id: 'pecs_phase_1_4_binder',
    area: 'Communication & Choice',
    title: 'PECS Phase I–IV Core Request Binder',
    summary: 'Essential PECS sentence starters and high-frequency core requests for Velcro communication books.',
    formatLabel: 'PECS Core Binder • 8 Cells',
    cards: [
      { slotLabel: 'STARTER 1', label: 'I want', subtext: 'Sentence strip starter', imageSrc: '/symbols/spark_want.svg' },
      { slotLabel: 'CORE 2', label: 'More', subtext: 'Request continuation', imageSrc: '/symbols/more.svg' },
      { slotLabel: 'CORE 3', label: 'Help', subtext: 'Ask staff for support', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'CORE 4', label: 'Finished', subtext: 'All done / stop', imageSrc: '/symbols/finish.svg' },
      { slotLabel: 'RESPONSE 5', label: 'Yes', subtext: 'Confirm choice', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'RESPONSE 6', label: 'No', subtext: 'Decline politely', imageSrc: '/symbols/spark-core/no.svg' },
      { slotLabel: 'NEED 7', label: 'Toilet', subtext: 'Bathroom break', imageSrc: '/symbols/toilet.svg' },
      { slotLabel: 'NEED 8', label: 'Break', subtext: 'Quiet pause time', imageSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  },
  {
    id: 'pecs_feelings_commenting',
    area: 'Communication & Choice',
    title: 'PECS Phase VI Emotions & Commenting Strip',
    summary: 'Support emotional literacy, mood check-ins, and self-advocacy across shifts.',
    formatLabel: 'Feelings Board • 6 Cells',
    cards: [
      { slotLabel: 'EMOTION 1', label: 'Happy', subtext: 'Feeling good and settled', imageSrc: '/symbols/happy_lady.svg' },
      { slotLabel: 'EMOTION 2', label: 'Sad', subtext: 'Feeling low or upset', imageSrc: '/symbols/sad_lady.svg' },
      { slotLabel: 'EMOTION 3', label: 'Angry', subtext: 'Feeling cross or frustrated', imageSrc: '/symbols/angry_lady.svg' },
      { slotLabel: 'EMOTION 4', label: 'Worried', subtext: 'Anxious or unsure', imageSrc: '/symbols/worried_lady.svg' },
      { slotLabel: 'EMOTION 5', label: 'Tired', subtext: 'Need rest or sleep', imageSrc: '/symbols/retired.svg' },
      { slotLabel: 'EMOTION 6', label: 'In Pain', subtext: 'Something hurts', imageSrc: '/symbols/spark_pain_scale.svg' },
    ],
  },
  {
    id: 'nhs_hospital_passport_pack',
    area: 'Everyday Living & Care',
    title: 'NHS Hospital Passport & Urgent Care Pack',
    summary: 'Bedside communication board for A&E, inpatient wards, and ambulance handovers (NHS AIS compliant).',
    formatLabel: 'NHS Clinical • 6 Cells',
    cards: [
      { slotLabel: 'CLINICAL 1', label: 'Hospital Passport', subtext: 'Read my care preferences', imageSrc: '/symbols/spark-core/hospital_passport.svg' },
      { slotLabel: 'CLINICAL 2', label: 'Pain / Hurt', subtext: 'Show where it hurts', imageSrc: '/symbols/spark_pain_scale.svg' },
      { slotLabel: 'CLINICAL 3', label: 'Doctor / Nurse', subtext: 'Speak with clinician', imageSrc: '/symbols/spark-core/doctor.svg' },
      { slotLabel: 'CLINICAL 4', label: 'Medication', subtext: 'Tablets & pain relief', imageSrc: '/symbols/spark_medication_round.svg' },
      { slotLabel: 'CLINICAL 5', label: 'Water / Drink', subtext: 'Thirsty or dry mouth', imageSrc: '/symbols/drink.svg' },
      { slotLabel: 'CLINICAL 6', label: 'Call Family', subtext: 'Contact next of kin', imageSrc: '/symbols/mobile_phone.svg' },
    ],
  },
  {
    id: 'body_pain_location_map',
    area: 'Everyday Living & Care',
    title: 'Body & Pain Location Check-In',
    summary: 'Help non-verbal residents pinpoint pain or discomfort quickly without distress.',
    formatLabel: 'Health Check • 6 Cells',
    cards: [
      { slotLabel: 'SYMPTOM 1', label: 'Headache', subtext: 'Pain in head', imageSrc: '/symbols/headache.svg' },
      { slotLabel: 'SYMPTOM 2', label: 'Toothache', subtext: 'Mouth or dental pain', imageSrc: '/symbols/toothache.svg' },
      { slotLabel: 'SYMPTOM 3', label: 'Tummy Ache', subtext: 'Stomach discomfort', imageSrc: '/symbols/stomach_ache.svg' },
      { slotLabel: 'SYMPTOM 4', label: 'Back Pain', subtext: 'Lower or upper back', imageSrc: '/symbols/back_ache.svg' },
      { slotLabel: 'SYMPTOM 5', label: 'Earache', subtext: 'Ear discomfort', imageSrc: '/symbols/ear.svg' },
      { slotLabel: 'SYMPTOM 6', label: 'Feeling Hot / Fever', subtext: 'Check temperature', imageSrc: '/symbols/thermometer.svg' },
    ],
  },
  {
    id: 'iddsi_mealtime_nutrition',
    area: 'Everyday Living & Care',
    title: 'IDDSI Mealtime & Hydration Support',
    summary: 'Clear visual support for dysphagia-safe meals, thickened fluids, and mealtime dignity.',
    formatLabel: 'Nutrition & SALT • 6 Cells',
    cards: [
      { slotLabel: 'MEAL 1', label: 'IDDSI Prepared Meal', subtext: 'Texture-modified dish', imageSrc: '/symbols/spark_iddsi_meal.svg' },
      { slotLabel: 'MEAL 2', label: 'Water / Drink', subtext: 'Safe hydration cup', imageSrc: '/symbols/drink.svg' },
      { slotLabel: 'MEAL 3', label: 'Hot Tea', subtext: 'Warm cuppa', imageSrc: '/symbols/drink_hot.svg' },
      { slotLabel: 'MEAL 4', label: 'Eat Slowly', subtext: 'Safe pacing prompt', imageSrc: '/symbols/eat_,_to.svg' },
      { slotLabel: 'MEAL 5', label: 'More Please', subtext: 'Request second portion', imageSrc: '/symbols/more.svg' },
      { slotLabel: 'MEAL 6', label: 'Finished Eating', subtext: 'Full and all done', imageSrc: '/symbols/finish.svg' },
    ],
  },
  {
    id: 'mental_capacity_consent',
    area: 'Communication & Choice',
    title: 'Supported Decision-Making & Consent',
    summary: 'CQC Reg. 11 & Mental Capacity Act visual prompts empowering residents to give or withhold consent.',
    formatLabel: 'CQC Reg. 11 • 6 Cells',
    cards: [
      { slotLabel: 'RIGHT 1', label: 'My Choice', subtext: 'Decide for myself', imageSrc: '/symbols/spark_consent_choice.svg' },
      { slotLabel: 'RIGHT 2', label: 'Yes, I Agree', subtext: 'Happy to go ahead', imageSrc: '/symbols/yesterday.svg' },
      { slotLabel: 'RIGHT 3', label: 'No Thank You', subtext: 'I do not want this', imageSrc: '/symbols/now.svg' },
      { slotLabel: 'RIGHT 4', label: 'Wait / Explain', subtext: 'Tell me more first', imageSrc: '/symbols/wait_,_to.svg' },
      { slotLabel: 'RIGHT 5', label: 'Ask Family / Advocate', subtext: 'Support with decision', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'RIGHT 6', label: 'Take My Time', subtext: 'No rush to decide', imageSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  },
  clinicalPack({
    id: 'uk_hospital_ae_triage_pain',
    area: 'Everyday Living & Care',
    category: 'NHS & A&E',
    title: 'Hospital A&E Triage & Pain',
    summary: 'Simple, calm prompts for describing pain, asking for help, and understanding the next step in A&E.',
    formatLabel: 'A&E Triage • Topic Pack',
    cards: [
      { slotLabel: 'PAIN', label: 'Pain / Hurt', subtext: 'Show or point to pain', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'CLINICIAN', label: 'Doctor', subtext: 'Speak with a doctor', imageSrc: '/symbols/spark-core/doctor.svg' },
      { slotLabel: 'CLINICIAN', label: 'Nurse', subtext: 'Speak with a nurse', imageSrc: '/symbols/spark-core/doctor.svg' },
      { slotLabel: 'SUPPORT', label: 'Help', subtext: 'I need help', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'PACE', label: 'Wait', subtext: 'Please give me time', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'NEXT STEP', label: 'Hospital Passport', subtext: 'Read my communication preferences', imageSrc: '/symbols/spark-core/hospital_passport.svg' },
    ],
    glossary: [
      { term: 'Triage', plainDefinition: 'A health professional checks how urgently you need care.', symbolSrc: '/symbols/spark-core/doctor.svg' },
      { term: 'Pain / Hurt', plainDefinition: 'Show or point to the place that hurts.', symbolSrc: '/symbols/spark-core/help.svg' },
      { term: 'Wait', plainDefinition: 'Stay here; a staff member will tell you what happens next.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  }),
  clinicalPack({
    id: 'uk_morning_personal_care',
    area: 'Everyday Living & Care',
    category: 'Adult Social Care',
    title: 'Morning Personal Care & Dignity',
    summary: 'Respectful, choice-led prompts for a private morning routine at the person’s pace.',
    formatLabel: 'Personal Care • Topic Pack',
    cards: [
      { slotLabel: 'CHOICE', label: 'Choice', subtext: 'Choose what feels right', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'CARE', label: 'Wash', subtext: 'Wash when you are ready', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'CARE', label: 'Toilet', subtext: 'Use the toilet', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'CARE', label: 'Dressed', subtext: 'Choose clothes', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'PACE', label: 'Wait', subtext: 'Take your time', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'SUPPORT', label: 'Help', subtext: 'Ask for support', imageSrc: '/symbols/spark-core/help.svg' },
    ],
    glossary: [
      { term: 'Personal care', plainDefinition: 'Support with washing, dressing, or using the toilet.', symbolSrc: '/symbols/spark-core/help.svg' },
      { term: 'Choice', plainDefinition: 'You can choose what happens and when.', symbolSrc: '/symbols/spark-core/yes.svg' },
      { term: 'Privacy', plainDefinition: 'Your body and personal space are respected.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  }),
  clinicalPack({
    id: 'uk_medication_gp_visit',
    area: 'Everyday Living & Care',
    category: 'NHS & A&E',
    title: 'Medication & GP Visit',
    summary: 'Accessible prompts for a GP conversation, medication questions, and asking for more time.',
    formatLabel: 'GP & Medication • Topic Pack',
    cards: [
      { slotLabel: 'VISIT', label: 'Doctor', subtext: 'Talk with the doctor', imageSrc: '/symbols/spark-core/doctor.svg' },
      { slotLabel: 'MEDICINE', label: 'Medication', subtext: 'Ask about my medicine', imageSrc: '/symbols/spark-core/hospital_passport.svg' },
      { slotLabel: 'SUPPORT', label: 'Help', subtext: 'I have a question', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'PACE', label: 'Wait', subtext: 'Please explain slowly', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'CHOICE', label: 'Yes', subtext: 'I agree / yes', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'CHOICE', label: 'No', subtext: 'I do not agree / no', imageSrc: '/symbols/spark-core/no.svg' },
    ],
    glossary: [
      { term: 'Medication', plainDefinition: 'Medicine prescribed or recommended for you.', symbolSrc: '/symbols/spark-core/hospital_passport.svg' },
      { term: 'Side effect', plainDefinition: 'An unwanted change you may notice after taking medicine.', symbolSrc: '/symbols/spark-core/help.svg' },
      { term: 'Appointment', plainDefinition: 'A planned time to speak with a health professional.', symbolSrc: '/symbols/spark-core/doctor.svg' },
    ],
  }),
  clinicalPack({
    id: 'uk_sensory_overload_calm_plan',
    area: 'Sensory & Calm Support',
    category: 'SEND & School',
    title: 'Sensory Overload & Calm Plan',
    summary: 'Low-demand communication for noticing overwhelm, requesting a break, and finding a calmer space.',
    formatLabel: 'Calm Plan • Topic Pack',
    cards: [
      { slotLabel: 'FEELING', label: 'Overwhelmed', subtext: 'This feels too much', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'NEED', label: 'Break', subtext: 'I need a break', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'SPACE', label: 'Quiet', subtext: 'I need a quiet space', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'SUPPORT', label: 'Help', subtext: 'Please support me', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'PACE', label: 'Wait', subtext: 'Give me time', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'CHOICE', label: 'No', subtext: 'Not right now', imageSrc: '/symbols/spark-core/no.svg' },
    ],
    glossary: [
      { term: 'Sensory overload', plainDefinition: 'Sounds, lights, or activity feel too much to manage.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
      { term: 'Regulation', plainDefinition: 'Finding support that helps your body and feelings feel safer.', symbolSrc: '/symbols/spark-core/help.svg' },
      { term: 'Break', plainDefinition: 'Time away from an activity to rest and recover.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  }),
  clinicalPack({
    id: 'uk_school_visual_timetable',
    area: 'Routines & Transitions',
    category: 'SEND & School',
    title: 'School Visual Timetable & Transitions',
    summary: 'Predictable, simple school-day prompts for what is happening now, next, and after a change.',
    formatLabel: 'School Transitions • Topic Pack',
    cards: [
      { slotLabel: 'NOW', label: 'Now', subtext: 'This is happening now', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'NEXT', label: 'Next', subtext: 'This happens next', imageSrc: '/symbols/spark-core/doctor.svg' },
      { slotLabel: 'TRANSITION', label: 'Wait', subtext: 'Wait while we get ready', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'SUPPORT', label: 'Help', subtext: 'Ask an adult for help', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'CHOICE', label: 'Yes', subtext: 'I am ready', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'CHOICE', label: 'No', subtext: 'I need more time', imageSrc: '/symbols/spark-core/no.svg' },
    ],
    glossary: [
      { term: 'Timetable', plainDefinition: 'A visual plan showing activities in order.', symbolSrc: '/symbols/spark-core/hospital_passport.svg' },
      { term: 'Transition', plainDefinition: 'Moving from one activity or place to another.', symbolSrc: '/symbols/spark-core/doctor.svg' },
      { term: 'Next', plainDefinition: 'The activity that will happen after this one.', symbolSrc: '/symbols/spark-core/yes.svg' },
    ],
  }),
  clinicalPack({
    id: 'uk_mealtime_hydration_choices',
    area: 'Everyday Living & Care',
    category: 'Adult Social Care',
    title: 'Mealtime & Hydration Choices',
    summary: 'Choice-based prompts for food, drinks, pacing, and saying when a meal is finished.',
    formatLabel: 'Mealtime Choices • Topic Pack',
    cards: [
      { slotLabel: 'CHOICE', label: 'Choice', subtext: 'Choose food or drink', imageSrc: '/symbols/spark-core/yes.svg' },
      { slotLabel: 'DRINK', label: 'Water', subtext: 'I would like water', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'PACE', label: 'Wait', subtext: 'Please give me time', imageSrc: '/symbols/spark-core/quiet_break.svg' },
      { slotLabel: 'SUPPORT', label: 'Help', subtext: 'I need help', imageSrc: '/symbols/spark-core/help.svg' },
      { slotLabel: 'CHOICE', label: 'No', subtext: 'No thank you', imageSrc: '/symbols/spark-core/no.svg' },
      { slotLabel: 'FINISH', label: 'Finished', subtext: 'I have finished', imageSrc: '/symbols/spark-core/yes.svg' },
    ],
    glossary: [
      { term: 'Hydration', plainDefinition: 'Having enough drinks to help your body work well.', symbolSrc: '/symbols/spark-core/help.svg' },
      { term: 'Choice', plainDefinition: 'You can choose what you would like to eat or drink.', symbolSrc: '/symbols/spark-core/yes.svg' },
      { term: 'Pacing', plainDefinition: 'Taking enough time between bites and sips.', symbolSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  }),
  {
    id: 'uk_christmas_newyear_sensory',
    area: 'Routines & Transitions',
    title: 'Christmas & New Year Sensory Support Pack',
    summary:
      'Support festive trees, Christmas dinner, party crackers, and New Year fireworks with calm quiet-break choices.',
    formatLabel: 'Festive & Sensory • 6 Cells',
    cards: [
      { slotLabel: 'FESTIVE 1', label: 'Christmas Tree & Lights', subtext: 'Decorations and twinkling lights', imageSrc: '/symbols/spark-core/christmas_tree.webp' },
      { slotLabel: 'FESTIVE 2', label: 'Christmas Dinner', subtext: 'Festive meal & familiar food choices', imageSrc: '/symbols/spark-core/christmas_dinner.webp' },
      { slotLabel: 'SENSORY 3', label: 'Party Crackers', subtext: 'Sudden snap noise — ear defenders ready', imageSrc: '/symbols/spark-core/christmas_cracker.webp' },
      { slotLabel: 'SENSORY 4', label: 'New Year Fireworks', subtext: 'Bright flashes and loud bangs outside', imageSrc: '/symbols/spark-core/fireworks.webp' },
      { slotLabel: 'PROTECT 5', label: 'Ear Defenders', subtext: 'Lower loud festive noise comfortably', imageSrc: '/symbols/spark-core/ear_defenders.webp' },
      { slotLabel: 'CALM 6', label: 'Quiet Room Break', subtext: 'Step away to rest at any time', imageSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  },
  {
    id: 'uk_hinduism_mandir_pack',
    area: 'Everyday Living & Care',
    title: 'Hinduism & Mandir Devotional Pack (CQC Reg 9)',
    summary:
      'Dignified devotional symbols for daily puja, Mandir visits, Diwali lamps, and Hindu deities in care and schools.',
    formatLabel: 'Hindu Faith & Care • 8 Cells',
    cards: [
      { slotLabel: 'DEITY 1', label: 'Lord Ganesh', subtext: 'Prayer & auspicious beginnings', imageSrc: '/symbols/spark-core/ganesh.webp' },
      { slotLabel: 'DEITY 2', label: 'Lord Krishna', subtext: 'Devotional prayer & music', imageSrc: '/symbols/spark-core/krishna.webp' },
      { slotLabel: 'DEITY 3', label: 'Lord Shiva', subtext: 'Meditation & sacred prayer', imageSrc: '/symbols/spark-core/shiva.webp' },
      { slotLabel: 'DEITY 4', label: 'Goddess Lakshmi', subtext: 'Blessings, light & prosperity', imageSrc: '/symbols/spark-core/lakshmi.webp' },
      { slotLabel: 'DEITY 5', label: 'Lord Hanuman', subtext: 'Strength, devotion & prayer', imageSrc: '/symbols/spark-core/hanuman.webp' },
      { slotLabel: 'WORSHIP 6', label: 'Hindu Mandir', subtext: 'Visiting the temple respectfully', imageSrc: '/symbols/spark-core/mandir.webp' },
      { slotLabel: 'RITUAL 7', label: 'Puja Diya Lamp', subtext: 'Lighting oil lamp & offering flowers', imageSrc: '/symbols/spark-core/puja_diya.webp' },
      { slotLabel: 'FESTIVAL 8', label: 'Diwali Festival', subtext: 'Festival of lights celebration', imageSrc: '/symbols/spark-core/diwali.webp' },
    ],
  },
  {
    id: 'uk_sikh_islamic_care_pack',
    area: 'Everyday Living & Care',
    title: 'Sikh & Islamic Daily Care & Worship Pack (CQC Reg 9)',
    summary:
      'Person-centred visual support for Gurdwara, Langar, Dastar, Mosque, Wudu washing, Prayer Mat, Halal meals, and Eid.',
    formatLabel: 'Sikh & Islam Care • 9 Cells',
    cards: [
      { slotLabel: 'SIKH 1', label: 'Sikh Gurdwara', subtext: 'Visiting the Gurdwara', imageSrc: '/symbols/spark-core/gurdwara.webp' },
      { slotLabel: 'SIKH 2', label: 'Khanda Emblem', subtext: 'Sikh faith & identity', imageSrc: '/symbols/spark-core/khanda.webp' },
      { slotLabel: 'SIKH 3', label: 'Langar Community Meal', subtext: 'Vegetarian shared meal', imageSrc: '/symbols/spark-core/langar.webp' },
      { slotLabel: 'SIKH 4', label: 'Dastar (Turban)', subtext: 'Respectful care & dressing', imageSrc: '/symbols/spark-core/dastar.webp' },
      { slotLabel: 'ISLAM 5', label: 'Mosque', subtext: 'Visiting the Mosque for prayer', imageSrc: '/symbols/spark-core/mosque.webp' },
      { slotLabel: 'ISLAM 6', label: 'Wudu (Wash Before Prayer)', subtext: 'Clean hands and face before Salah', imageSrc: '/symbols/spark-core/wudu.webp' },
      { slotLabel: 'ISLAM 7', label: 'Prayer Mat', subtext: 'Quiet space for daily prayer', imageSrc: '/symbols/spark-core/prayer_mat.webp' },
      { slotLabel: 'ISLAM 8', label: 'Halal Meal', subtext: 'Halal dietary requirement', imageSrc: '/symbols/spark-core/halal_meal.webp' },
      { slotLabel: 'ISLAM 9', label: 'Eid Celebration', subtext: 'Eid festival & family greeting', imageSrc: '/symbols/spark-core/eid.webp' },
    ],
  },
  {
    id: 'uk_christian_jewish_worship_pack',
    area: 'Everyday Living & Care',
    title: 'Christian & Jewish Worship & Festivals Pack (CQC Reg 9)',
    summary:
      'Visual prompts for parish church services, synagogue visits, Shabbat candles, and Hanukkah menorah.',
    formatLabel: 'Christian & Jewish • 4 Cells',
    cards: [
      { slotLabel: 'CHRISTIAN 1', label: 'Parish Church', subtext: 'Sunday service, hymns & prayer', imageSrc: '/symbols/spark-core/church_cross.webp' },
      { slotLabel: 'JEWISH 2', label: 'Synagogue', subtext: 'Visiting the Synagogue', imageSrc: '/symbols/spark-core/synagogue.webp' },
      { slotLabel: 'JEWISH 3', label: 'Shabbat Candles', subtext: 'Friday evening Shabbat & challah', imageSrc: '/symbols/spark-core/shabbat_candles.webp' },
      { slotLabel: 'JEWISH 4', label: 'Hanukkah Menorah', subtext: 'Lighting the Hanukkah candles', imageSrc: '/symbols/spark-core/menorah.webp' },
    ],
  },
  {
    id: 'uk_sensory_room_regulation',
    area: 'Sensory & Calm Support',
    title: 'Sensory Room & Co-Regulation Board',
    summary:
      'Visual choice grid for sensory rooms — bubble tube, fibre optics, weighted blanket, light projector, and ear defenders.',
    formatLabel: 'Sensory Room • 6 Cells',
    cards: [
      { slotLabel: 'SENSORY 1', label: 'Bubble Tube', subtext: 'Watch calm rising bubbles & soft light', imageSrc: '/symbols/spark-core/bubble_tube.webp' },
      { slotLabel: 'SENSORY 2', label: 'Fibre Optics', subtext: 'Hold soft glowing sensory strands', imageSrc: '/symbols/spark-core/fibre_optics.webp' },
      { slotLabel: 'SENSORY 3', label: 'Weighted Blanket', subtext: 'Deep pressure comfort & grounding', imageSrc: '/symbols/spark-core/weighted_blanket.webp' },
      { slotLabel: 'SENSORY 4', label: 'Sensory Light Projector', subtext: 'Gentle ceiling stars & waves', imageSrc: '/symbols/spark-core/sensory_projector.webp' },
      { slotLabel: 'SENSORY 5', label: 'Ear Defenders', subtext: 'Reduce sharp or loud background sounds', imageSrc: '/symbols/spark-core/ear_defenders.webp' },
      { slotLabel: 'SENSORY 6', label: 'Quiet Break', subtext: 'Unhurried low-demand rest', imageSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  },
  {
    id: 'uk_local_park_pub_outings',
    area: 'Routines & Transitions',
    title: 'UK Local Park, Pub & Community Outings Pack',
    summary:
      'Everyday British community outings — local park walks, pub or café lunch, garden centre, and barber/hairdresser.',
    formatLabel: 'UK Outings • 6 Cells',
    cards: [
      { slotLabel: 'OUTING 1', label: 'Local Park Walk', subtext: 'Fresh air, oak trees & bench rest', imageSrc: '/symbols/spark-core/local_park.webp' },
      { slotLabel: 'OUTING 2', label: 'Local Pub / Café Lunch', subtext: 'Choose a meal or drink at the table', imageSrc: '/symbols/spark-core/pub_cafe.webp' },
      { slotLabel: 'OUTING 3', label: 'Garden Centre', subtext: 'Plants, flowers & café visit', imageSrc: '/symbols/spark-core/garden_centre.webp' },
      { slotLabel: 'OUTING 4', label: 'Barber / Hairdresser', subtext: 'Haircut & grooming preparation', imageSrc: '/symbols/spark-core/barber_hairdresser.webp' },
      { slotLabel: 'OUTING 5', label: 'Cup of Tea', subtext: 'Warm drink break during outing', imageSrc: '/symbols/spark-core/cup_of_tea.svg' },
      { slotLabel: 'OUTING 6', label: 'Travel Back Home', subtext: 'Head back home when ready', imageSrc: '/symbols/spark-core/home.svg' },
    ],
  },
  {
    id: 'uk_weekend_party_music_pack',
    area: 'Communication & Choice',
    title: 'Weekend Party, Music & Creative Activities Pack',
    summary:
      'Support weekend socials, acoustic guitar & piano music sessions, baking, and painting with clear break signals.',
    formatLabel: 'Activities & Music • 6 Cells',
    cards: [
      { slotLabel: 'ACTIVITY 1', label: 'Acoustic Guitar', subtext: 'Live music & singalong session', imageSrc: '/symbols/spark-core/guitar.webp' },
      { slotLabel: 'ACTIVITY 2', label: 'Piano & Keyboard', subtext: 'Play keys or listen to melodies', imageSrc: '/symbols/spark-core/piano_keys.webp' },
      { slotLabel: 'ACTIVITY 3', label: 'Baking Session', subtext: 'Mix ingredients & bake together', imageSrc: '/symbols/spark-core/baking_bowl.webp' },
      { slotLabel: 'ACTIVITY 4', label: 'Painting & Art', subtext: 'Creative brushwork & colour choice', imageSrc: '/symbols/spark-core/painting_palette.webp' },
      { slotLabel: 'ACTIVITY 5', label: 'Ear Defenders', subtext: 'Protect ears if music gets loud', imageSrc: '/symbols/spark-core/ear_defenders.webp' },
      { slotLabel: 'ACTIVITY 6', label: 'Quiet Break', subtext: 'Step out for a calm 5-minute pause', imageSrc: '/symbols/spark-core/quiet_break.svg' },
    ],
  },
];

export const COMMUNITY_PRESETS: Record<string, CommunityPreset> = {
  shops: {
    name: 'Going to the Shops',
    locationHint: 'Bag, walk steadily, queue calmly, pay, head home',
    steps: [
      {
        id: 'shop_1',
        label: CORE_CARDS.shopping_bag.label,
        actionInstruction: 'Pick up shopping bag and payment card before heading out.',
        imageSrc: CORE_CARDS.shopping_bag.imageSrc,
        imageAlt: CORE_CARDS.shopping_bag.label,
        coreCardId: 'shopping_bag',
      },
      {
        id: 'shop_2',
        label: 'Walk to Destination',
        actionInstruction: 'Walk at a steady, comfortable pace with support nearby.',
        imageSrc: '/symbols/walk_,_to.svg',
        imageAlt: 'Walk to Destination',
      },
      {
        id: 'shop_3',
        label: CORE_CARDS.queue.label,
        actionInstruction: 'Wait calmly in line—take a breath if the queue moves slowly.',
        imageSrc: CORE_CARDS.queue.imageSrc,
        imageAlt: CORE_CARDS.queue.label,
        coreCardId: 'queue',
        waitSeconds: 45,
      },
      {
        id: 'shop_4',
        label: CORE_CARDS.home.label,
        actionInstruction: 'Pack items away and head back home or to the minibus.',
        imageSrc: CORE_CARDS.home.imageSrc,
        imageAlt: CORE_CARDS.home.label,
        coreCardId: 'home',
      },
    ],
  },
  park: {
    name: 'Park & Fresh Air',
    locationHint: 'Step outside, walk at own pace, warm drink pause, return',
    steps: [
      {
        id: 'park_1',
        label: 'Go outside',
        actionInstruction: 'Step outside for fresh air and walk along the path at your own pace.',
        imageSrc: '/symbols/outside.svg',
        imageAlt: 'Go outside',
      },
      {
        id: 'park_2',
        label: CORE_CARDS.hot_drink.label,
        actionInstruction: 'Sit on a bench, rest your legs, and enjoy a warm drink.',
        imageSrc: CORE_CARDS.hot_drink.imageSrc,
        imageAlt: CORE_CARDS.hot_drink.label,
        coreCardId: 'hot_drink',
        waitSeconds: 60,
      },
      {
        id: 'park_3',
        label: CORE_CARDS.home.label,
        actionInstruction: 'Finish your drink and head back when ready.',
        imageSrc: CORE_CARDS.home.imageSrc,
        imageAlt: CORE_CARDS.home.label,
        coreCardId: 'home',
      },
    ],
  },
  disco: {
    name: 'Bamber Bridge Disco / Group',
    locationHint: 'Ear defenders, music/group time, quiet reset, head home',
    steps: [
      {
        id: 'disco_1',
        label: CORE_CARDS.ear_defenders.label,
        actionInstruction: 'Put on ear defenders or ear muffs before entering noisy music.',
        imageSrc: CORE_CARDS.ear_defenders.imageSrc,
        imageAlt: CORE_CARDS.ear_defenders.label,
        coreCardId: 'ear_defenders',
      },
      {
        id: 'disco_2',
        label: 'Music & group time',
        actionInstruction: 'Join in with music or sit calmly with support staff.',
        imageSrc: '/symbols/drum.svg',
        imageAlt: 'Music and group',
      },
      {
        id: 'disco_3',
        label: CORE_CARDS.quiet.label,
        actionInstruction: 'Step into a quiet corner for a calm sensory break.',
        imageSrc: CORE_CARDS.quiet.imageSrc,
        imageAlt: CORE_CARDS.quiet.label,
        coreCardId: 'quiet',
        waitSeconds: 60,
      },
      {
        id: 'disco_4',
        label: CORE_CARDS.home.label,
        actionInstruction: 'Head back home calmly when the session finishes or earlier if needed.',
        imageSrc: CORE_CARDS.home.imageSrc,
        imageAlt: CORE_CARDS.home.label,
        coreCardId: 'home',
      },
    ],
  },
  swimming: {
    name: 'Swimming Session',
    locationHint: 'Swimwear ready, pool session, warm drink after',
    steps: [
      {
        id: 'swim_1',
        label: 'Swimwear ready',
        actionInstruction: 'Get changed into swimwear and check towel and bag.',
        imageSrc: '/symbols/swimming_costume.svg',
        imageAlt: 'Swimwear',
      },
      {
        id: 'swim_2',
        label: 'Swimming session',
        actionInstruction: 'Enter the water carefully and swim at your own pace.',
        imageSrc: '/symbols/swimming_class.svg',
        imageAlt: 'Swimming',
        waitSeconds: 60,
      },
      {
        id: 'swim_3',
        label: CORE_CARDS.hot_drink.label,
        actionInstruction: 'Dry off, get dressed into dry clothes, and have a warm drink.',
        imageSrc: CORE_CARDS.hot_drink.imageSrc,
        imageAlt: CORE_CARDS.hot_drink.label,
        coreCardId: 'hot_drink',
      },
    ],
  },
  sensory_reset: {
    name: 'Sensory Calm Reset',
    locationHint: 'Stop & pause, quiet space timer, ear protection check',
    steps: [
      {
        id: 'calm_step_1',
        label: CORE_CARDS.stop.label,
        actionInstruction: 'Pause what you are doing and lower demands right now.',
        imageSrc: CORE_CARDS.stop.imageSrc,
        imageAlt: CORE_CARDS.stop.label,
        coreCardId: 'stop',
      },
      {
        id: 'calm_step_2',
        label: CORE_CARDS.quiet.label,
        actionInstruction: 'Move to a quiet room or low-noise spot for a timed reset.',
        imageSrc: CORE_CARDS.quiet.imageSrc,
        imageAlt: CORE_CARDS.quiet.label,
        coreCardId: 'quiet',
        waitSeconds: 60,
      },
      {
        id: 'calm_step_3',
        label: 'Ear Muffs',
        actionInstruction: 'Use ear muffs if voices or background sounds still feel sharp.',
        imageSrc: '/symbols/ear_muffs.svg',
        imageAlt: 'Ear Muffs',
      },
      {
        id: 'calm_step_4',
        label: CORE_CARDS.hot_drink.label,
        actionInstruction: 'Once settled, have a drink or choose your next calm step.',
        imageSrc: CORE_CARDS.hot_drink.imageSrc,
        imageAlt: CORE_CARDS.hot_drink.label,
        coreCardId: 'hot_drink',
      },
    ],
  },
  local_pub_cafe: {
    name: 'Local Park & Pub / Café Outing',
    locationHint: 'Walk in the local park, choose a quiet pub/café table, order lunch & tea, head home',
    steps: [
      {
        id: 'pub_1',
        label: 'Walk in Local Park',
        actionInstruction: 'Enjoy fresh air in the local park and rest on a bench if needed.',
        imageSrc: '/symbols/spark-core/local_park.webp',
      },
      {
        id: 'pub_2',
        label: 'Pub / Café Lunch',
        actionInstruction: 'Choose a comfortable table and point to your meal or drink choice.',
        imageSrc: '/symbols/spark-core/pub_cafe.webp',
      },
      {
        id: 'pub_3',
        label: 'Cup of Tea Pause',
        actionInstruction: 'Enjoy your meal and warm drink at an unhurried pace.',
        imageSrc: '/symbols/spark-core/cup_of_tea.svg',
        waitSeconds: 60,
      },
      {
        id: 'pub_4',
        label: CORE_CARDS.home.label,
        actionInstruction: 'Head back home comfortably when finished.',
        imageSrc: CORE_CARDS.home.imageSrc,
        coreCardId: 'home',
      },
    ],
  },
  christmas_festive: {
    name: 'Christmas & Festive Celebration',
    locationHint: 'Tree & lights, festive dinner, ear defenders for crackers/fireworks, quiet break',
    steps: [
      {
        id: 'xmas_0',
        label: 'Christmas Tree & Lights',
        actionInstruction: 'Look at the Christmas tree and festive decorations calmly.',
        imageSrc: '/symbols/spark-core/christmas_tree.webp',
      },
      {
        id: 'xmas_1',
        label: 'Christmas Dinner',
        actionInstruction: 'Enjoy Christmas dinner or favourite familiar foods at your own pace.',
        imageSrc: '/symbols/spark-core/christmas_dinner.webp',
      },
      {
        id: 'xmas_2',
        label: 'Crackers & Fireworks',
        actionInstruction: 'Put on ear defenders before party crackers or New Year fireworks.',
        imageSrc: '/symbols/spark-core/fireworks.webp',
      },
      {
        id: 'xmas_3',
        label: CORE_CARDS.quiet.label,
        actionInstruction: 'Step into a quiet bedroom or lounge whenever you need a break.',
        imageSrc: CORE_CARDS.quiet.imageSrc,
        coreCardId: 'quiet',
        waitSeconds: 60,
      },
    ],
  },
};

export const WANTS_BOARD_ITEMS: QuickCard[] = [
  {
    id: 'want_tea',
    title: CORE_CARDS.tea.label,
    actionText: CORE_CARDS.tea.subtext,
    keywords: ['tea'],
    imageSrc: CORE_CARDS.tea.imageSrc,
    coreCardId: 'tea',
  },
  {
    id: 'want_hot_drink',
    title: CORE_CARDS.hot_drink.label,
    actionText: CORE_CARDS.hot_drink.subtext,
    keywords: ['drink'],
    imageSrc: CORE_CARDS.hot_drink.imageSrc,
    coreCardId: 'hot_drink',
  },
  {
    id: 'want_toilet',
    title: CORE_CARDS.toilet.label,
    actionText: CORE_CARDS.toilet.subtext,
    keywords: ['toilet'],
    imageSrc: CORE_CARDS.toilet.imageSrc,
    coreCardId: 'toilet',
  },
  {
    id: 'want_quiet',
    title: CORE_CARDS.quiet.label,
    actionText: CORE_CARDS.quiet.subtext,
    keywords: ['quiet'],
    imageSrc: CORE_CARDS.quiet.imageSrc,
    coreCardId: 'quiet',
  },
  {
    id: 'want_ear_defenders',
    title: CORE_CARDS.ear_defenders.label,
    actionText: CORE_CARDS.ear_defenders.subtext,
    keywords: ['listen'],
    imageSrc: CORE_CARDS.ear_defenders.imageSrc,
    coreCardId: 'ear_defenders',
  },
  {
    id: 'want_home',
    title: CORE_CARDS.home.label,
    actionText: CORE_CARDS.home.subtext,
    keywords: ['home'],
    imageSrc: CORE_CARDS.home.imageSrc,
    coreCardId: 'home',
  },
  {
    id: 'want_outside',
    title: 'Go Outside',
    actionText: 'Step outside for fresh air',
    keywords: ['outside'],
    imageSrc: '/symbols/outside.svg',
  },
  {
    id: 'want_shop',
    title: 'Go to Shop',
    actionText: 'Visit local shop',
    keywords: ['shop'],
    imageSrc: '/symbols/open_shop.svg',
  },
  {
    id: 'want_walk',
    title: 'Go for a Walk',
    actionText: 'Walk at your own pace',
    keywords: ['walk'],
    imageSrc: '/symbols/walk_,_to.svg',
  },
  {
    id: 'want_tablets',
    title: 'Tablets / Medication',
    actionText: 'Support with medication routine',
    keywords: ['tablets'],
    imageSrc: '/symbols/tablets.svg',
  },
  {
    id: 'want_wash_hands',
    title: 'Wash Hands',
    actionText: 'Go wash and dry hands',
    keywords: ['wash'],
    imageSrc: '/symbols/wash_hands_,_to.svg',
  },
  {
    id: 'want_ear_muffs',
    title: 'Ear Muffs',
    actionText: 'Lower loud background noise',
    keywords: ['ear'],
    imageSrc: '/symbols/ear_muffs.svg',
  },
  {
    id: 'want_food',
    title: 'Something to Eat',
    actionText: 'Choose a snack or meal',
    keywords: ['food', 'eat', 'hungry'],
    imageSrc: '/symbols/food.svg',
  },
  {
    id: 'want_water',
    title: 'Glass of Water',
    actionText: 'Have a cold drink of water',
    keywords: ['water', 'drink'],
    imageSrc: '/symbols/water.svg',
  },
  {
    id: 'want_sleep',
    title: 'Rest / Lie Down',
    actionText: 'Take a quiet rest in bedroom',
    keywords: ['sleep', 'rest', 'tired'],
    imageSrc: '/symbols/spark-core/quiet_break.svg',
  },
  {
    id: 'want_music',
    title: 'Listen to Music',
    actionText: 'Put on favourite music or headphones',
    keywords: ['music', 'listen'],
    imageSrc: '/symbols/music.svg',
  },
  {
    id: 'want_finished',
    title: 'Finished / All Done',
    actionText: 'Signal that an activity is complete',
    keywords: ['finished', 'done', 'stop'],
    imageSrc: '/symbols/finish.svg',
  },
  {
    id: 'want_pain',
    title: 'Unwell / In Pain',
    actionText: 'Let support staff know something hurts',
    keywords: ['pain', 'sick', 'doctor'],
    imageSrc: '/symbols/back_ache.svg',
  }
];
