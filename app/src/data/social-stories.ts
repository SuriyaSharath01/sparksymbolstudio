import { CORE_CARDS, type CoreCardId } from './core-cards';

export interface SocialStoryPage {
  id: string;
  pageNumber: number;
  heading: string;
  sentence: string;
  guidanceNote?: string;
  symbol?: string;
  coreCardId?: CoreCardId;
}

export interface SocialStory {
  id: string;
  title: string;
  category: 'Routines & Transitions' | 'Sensory & Calm Support' | 'Everyday Living & Care';
  audience: string;
  pages: SocialStoryPage[];
}

export const DEFAULT_SOCIAL_STORIES: SocialStory[] = [
  {
    id: 'story_routine_change',
    title: 'When Routines or Plans Change',
    category: 'Routines & Transitions',
    audience: 'Adult Residential & Supported Living',
    pages: [
      {
        id: 'rc_1',
        pageNumber: 1,
        heading: 'Starting the Day',
        sentence: 'Sometimes plans during the day change after we wake up or have a morning drink.',
        guidanceNote: 'Keep language calm and concrete before a shift change or outing adjustment.',
        symbol: '/symbols/wake_up_,_to.svg',
      },
      {
        id: 'rc_2',
        pageNumber: 2,
        heading: 'Pausing When Unsure',
        sentence: 'If a change feels sudden, I can pause and let support staff explain what is happening next.',
        guidanceNote: 'Offer clear visual choices rather than rapid verbal questions.',
        coreCardId: 'stop',
        symbol: CORE_CARDS.stop.imageSrc,
      },
      {
        id: 'rc_3',
        pageNumber: 3,
        heading: 'Taking a Calm Break',
        sentence: 'I can ask for quiet time or step away for a moment while things get sorted.',
        guidanceNote: 'Support access to a low-stimulus space if agitation builds.',
        coreCardId: 'quiet',
        symbol: CORE_CARDS.quiet.imageSrc,
      },
      {
        id: 'rc_4',
        pageNumber: 4,
        heading: 'Moving Forward Together',
        sentence: 'Changes can feel easier when we take one step at a time.',
        guidanceNote: 'Pair with a Now / Next / Then strip in the main grid.',
        coreCardId: 'home',
        symbol: CORE_CARDS.home.imageSrc,
      },
    ],
  },
  {
    id: 'story_loud_places',
    title: 'Loud Places & Ear Muffs',
    category: 'Sensory & Calm Support',
    audience: 'Community Outings & Shared Spaces',
    pages: [
      {
        id: 'lp_1',
        pageNumber: 1,
        heading: 'Noisy Spaces',
        sentence: 'Shops, busy streets, and group sessions can sometimes sound loud or crowded.',
        guidanceNote: 'Check sensory triggers before arriving at community venues.',
        symbol: '/symbols/walk_,_to.svg',
      },
      {
        id: 'lp_2',
        pageNumber: 2,
        heading: 'Using Ear Muffs',
        sentence: 'I can put on ear muffs to help lower loud sounds so I feel more comfortable.',
        guidanceNote: 'Check fit and comfort without forcing prolonged wear.',
        symbol: '/symbols/ear_muffs.svg',
      },
      {
        id: 'lp_3',
        pageNumber: 3,
        heading: 'Quiet Reset',
        sentence: 'If I still feel overwhelmed, I can choose quiet time or head back when ready.',
        guidanceNote: 'Respect early exit or quiet break requests.',
        coreCardId: 'quiet',
        symbol: CORE_CARDS.quiet.imageSrc,
      },
    ],
  },
  {
    id: 'story_personal_care',
    title: 'Daily Washing & Fresh Start',
    category: 'Everyday Living & Care',
    audience: 'Personal Care & Daily Living',
    pages: [
      {
        id: 'pc_1',
        pageNumber: 1,
        heading: 'Washing Hands & Face',
        sentence: 'Washing my face and hands helps me feel fresh before meals and after activities.',
        guidanceNote: 'Break steps down into single actions where helpful.',
        symbol: '/symbols/wash_hands_,_to.svg',
      },
      {
        id: 'pc_2',
        pageNumber: 2,
        heading: 'Drying & Teeth Care',
        sentence: 'Drying my hands and brushing my teeth are simple steps I can do at my own pace.',
        guidanceNote: 'Allow extra processing time rather than rushing.',
        symbol: '/symbols/toothbrush.svg',
      },
      {
        id: 'pc_3',
        pageNumber: 3,
        heading: 'Warm Drink & Comfort',
        sentence: 'Afterwards, I can have a warm drink or settle into my next activity.',
        guidanceNote: 'Reinforce autonomy and dignified adult pacing.',
        coreCardId: 'hot_drink',
        symbol: CORE_CARDS.hot_drink.imageSrc,
      },
    ],
  },
  {
    id: 'story_christmas_new_year',
    title: 'Christmas, Party Crackers & New Year Fireworks',
    category: 'Sensory & Calm Support',
    audience: 'Care Homes, Schools & Families',
    pages: [
      {
        id: 'xmas_s1',
        pageNumber: 1,
        heading: 'Christmas Tree & Festive Lights',
        sentence: 'At Christmas and New Year, homes and shops have decorated trees, lights, and festive meals.',
        guidanceNote: 'Prepare residents or pupils a few days before decorations go up.',
        symbol: '/symbols/spark-core/christmas_tree.webp',
      },
      {
        id: 'xmas_s2',
        pageNumber: 2,
        heading: 'Party Crackers & Fireworks',
        sentence: 'Party crackers and New Year fireworks make sudden loud bangs. I can wear ear defenders.',
        guidanceNote: 'Offer ear defenders before dinner crackers or evening fireworks.',
        symbol: '/symbols/spark-core/fireworks.webp',
      },
      {
        id: 'xmas_s3',
        pageNumber: 3,
        heading: 'Choosing My Quiet Space',
        sentence: 'I do not have to stay in a noisy room. I can ask for a quiet break at any time.',
        guidanceNote: 'Keep a low-arousal room available during parties.',
        coreCardId: 'quiet',
        symbol: CORE_CARDS.quiet.imageSrc,
      },
    ],
  },
  {
    id: 'story_multifaith_worship',
    title: 'Prayer Time & Visiting a Place of Worship',
    category: 'Everyday Living & Care',
    audience: 'Cultural & Religious Inclusion (CQC Reg 9)',
    pages: [
      {
        id: 'mf_1',
        pageNumber: 1,
        heading: 'Washing & Preparing Respectfully',
        sentence: 'Before prayer or visiting a Mandir, Gurdwara, Mosque, Church, or Synagogue, we wash and prepare calmly.',
        guidanceNote: 'Follow individual religious customs such as Wudu, removing shoes, or covering the head.',
        symbol: '/symbols/spark-core/wudu.webp',
      },
      {
        id: 'mf_2',
        pageNumber: 2,
        heading: 'Visiting the Mandir, Gurdwara or Mosque',
        sentence: 'Inside a sacred space, people pray, light a diya or candle, or sit quietly in reflection.',
        guidanceNote: 'Swap the symbol on this page for Mandir, Gurdwara, Mosque, Church, or Synagogue to match the resident.',
        symbol: '/symbols/spark-core/mandir.webp',
      },
      {
        id: 'mf_3',
        pageNumber: 3,
        heading: 'Sharing Blessed & Dietary-Safe Food',
        sentence: 'After worship, we may share vegetarian, Langar, Halal, or Kosher food together.',
        guidanceNote: 'Confirm religious dietary rules and allergies before serving.',
        symbol: '/symbols/spark-core/langar.webp',
      },
    ],
  },
  {
    id: 'story_sensory_room',
    title: 'Using the Sensory Room to Feel Calm',
    category: 'Sensory & Calm Support',
    audience: 'Autism, Learning Disabilities & SEND',
    pages: [
      {
        id: 'sr_1',
        pageNumber: 1,
        heading: 'Watching the Bubble Tube',
        sentence: 'In the sensory room, I can watch the glowing bubble tube and soft fibre optic lights.',
        guidanceNote: 'Dim main overhead lights before entering.',
        symbol: '/symbols/spark-core/bubble_tube.webp',
      },
      {
        id: 'sr_2',
        pageNumber: 2,
        heading: 'Weighted Blanket Comfort',
        sentence: 'I can rest under a weighted blanket or wear ear defenders until my body feels settled.',
        guidanceNote: 'Check individual sensory care plan for weighted blanket duration.',
        symbol: '/symbols/spark-core/weighted_blanket.webp',
      },
      {
        id: 'sr_3',
        pageNumber: 3,
        heading: 'Ready When I Choose',
        sentence: 'There is no rush. I can let staff know when I feel calm and ready to leave.',
        guidanceNote: 'Respect non-verbal exit cues.',
        symbol: '/symbols/spark-core/yes.svg',
      },
    ],
  },
  {
    id: 'story_local_park_pub',
    title: 'Going to the Local Park & Café / Pub',
    category: 'Routines & Transitions',
    audience: 'UK Community Outings',
    pages: [
      {
        id: 'pp_1',
        pageNumber: 1,
        heading: 'Walking in the Local Park',
        sentence: 'First we can walk in the local park, look at the trees, and sit on a bench.',
        guidanceNote: 'Allow unhurried pacing outdoors.',
        symbol: '/symbols/spark-core/local_park.webp',
      },
      {
        id: 'pp_2',
        pageNumber: 2,
        heading: 'Ordering at the Café or Pub',
        sentence: 'Next we can visit a local café or pub, choose a quiet table, and order lunch or a drink.',
        guidanceNote: 'Use the choice board so the person can order independently.',
        symbol: '/symbols/spark-core/pub_cafe.webp',
      },
      {
        id: 'pp_3',
        pageNumber: 3,
        heading: 'Heading Back Home',
        sentence: 'When we have finished eating and resting, we head back home.',
        guidanceNote: 'Give a 5-minute visual cue before leaving.',
        coreCardId: 'home',
        symbol: CORE_CARDS.home.imageSrc,
      },
    ],
  },
];

const STORIES_STORAGE_KEY = 'spark_social_stories_v1';

export function loadSavedSocialStories(): SocialStory[] {
  try {
    const raw = localStorage.getItem(STORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_SOCIAL_STORIES;
    const parsed = JSON.parse(raw) as SocialStory[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SOCIAL_STORIES;
  } catch {
    return DEFAULT_SOCIAL_STORIES;
  }
}

export function saveSocialStoriesToStorage(stories: SocialStory[]): void {
  try {
    localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(stories));
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }
}
