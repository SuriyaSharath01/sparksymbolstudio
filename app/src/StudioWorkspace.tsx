import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { CommunicationPassport, ReviewLog } from './types/passport';
import { AISReviewBanner } from './components/passport/AISReviewBanner';
import { exportCQCEvidence } from './utils/cqcExport';
import { SanctuaryDrawer } from './components/studio/SanctuaryDrawer';
import { PatternInsights } from './components/studio/PatternInsights';
import { useCalmState } from './context/CalmStateContext';
import React,
  { useEffect,
  useMemo,
  useState } from 'react';
import {
  Search,
  Camera,
  Printer,
  LayoutTemplate,
  ListOrdered,
  Compass,
  HeartHandshake,
  X,
  FolderOpen,
  Save,
  Check,
  Pin,
  Trash2,
  Share2,
  BookOpen,
  Download,
  Upload,
  Wind,
  FileText,
} from 'lucide-react';
import { type FocusStep } from './components/FocusCard';
import SparkLogo from './components/SparkLogo';
import { CardVisual } from './components/AnchorCard';
import { TemplateLayoutEngine, type LayoutCardItem } from './components/studio/TemplateLayoutEngine';
import { type TemplatePillAction } from './components/TemplateGrid';
import { type StripSymbolItem } from './components/WidgitSentenceStrip';
import { CORE_CARDS, type CoreCardId } from './data/core-cards';
import { RESOURCE_REGISTRY } from './data/resource-registry';
import {
  DEFAULT_SOCIAL_STORIES,
  loadSavedSocialStories,
  saveSocialStoriesToStorage,
  type SocialStory,
} from './data/social-stories';
import {
  loadMulberrySymbols,
  searchMulberrySymbols,
  findBestSymbol,
  saveResidentPhoto,
  getAllResidentPhotos,
  deleteResidentPhoto,
  type MulberrySymbol,
  type ResidentPhotoItem,
} from './data/symbols';
import { downloadOpenBoardFile, parseOpenBoardFile, type ObfExportTileInput } from './utils/obf-export';
import {
  deleteCurrentDraft,
  deleteSavedBoard,
  decodeBoardShare,
  draftMatchesSavedBoard,
  encodeBoardShare,
  loadCurrentDraft,
  listSavedBoards,
  loadSavedBoard,
  saveBoard,
  saveCurrentDraft,
  toggleSavedBoardPin,
  type SavedBoard,
} from './utils/boardStorage';
import { searchSymbolsCommercialSafe } from './utils/remoteSymbolSearch';
import type { SymbolAsset } from './types/symbols';
import './index.css';
import {
  type ResourceTemplateId,
  type QuickCard,
  type SupportPackItem,
  type CommunityPreset,
  SUPPORT_PACKS,
  COMMUNITY_PRESETS,
  WANTS_BOARD_ITEMS,
} from './data/studio-presets';
import { CustomBoardWorkspace } from './components/studio/CustomBoardWorkspace';
import {
  ClinicalPrintModal,
  type ClinicalPrintFormat,
} from './components/studio/ClinicalPrintModal';
import {
  HospitalGrabSheet,
  DEFAULT_HOSPITAL_PASSPORT,
  type HospitalPassportData,
} from './components/studio/HospitalGrabSheet';
import { HospitalPassportWorkspace } from './components/studio/HospitalPassportWorkspace';
import { StudioCanvasWorkspace } from './components/studio/StudioCanvasWorkspace';
import { EasyReadWriterPanel } from './components/studio/EasyReadWriterPanel';
import { RoutinePresetsPanel } from './components/studio/RoutinePresetsPanel';
import { SupportPacksPanel } from './components/studio/SupportPacksPanel';
import { MediaLibraryPanel } from './components/studio/MediaLibraryPanel';
import { ChoiceBoardTab } from './components/studio/ChoiceBoardTab';
import { CoreCardsTab } from './components/studio/CoreCardsTab';
import { FocusModeTab } from './components/studio/FocusModeTab';
import { SocialStoriesTab } from './components/studio/SocialStoriesTab';
export type { QuickCard } from './data/studio-presets';
export type AppTab = 'templates' | 'studio' | 'easyread' | 'hospital-passport' | 'packs' | 'wants' | 'community' | 'anchors' | 'focus' | 'stories' | 'media';
const DEFAULT_BOARD_TITLE = 'Now / Next / Then Strip';

function getStaffPrintIdentity(): string {
  try {
    const raw = window.localStorage.getItem('spark_staff_session');
    if (!raw) return 'Care Team';
    const session: unknown = JSON.parse(raw);
    if (typeof session !== 'object' || session === null || Array.isArray(session)) {
      return 'Care Team';
    }
    const fields = session as { name?: unknown; role?: unknown };
    const name = typeof fields.name === 'string' ? fields.name.trim() : '';
    const role = typeof fields.role === 'string' ? fields.role.trim() : '';
    return name && role ? `${name} · ${role}` : 'Care Team';
  } catch {
    return 'Care Team';
  }
}

function addCalendarMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

function formatClinicalDate(date: Date): string {
  return date.toLocaleDateString('en-GB');
}

interface ResourceTemplate {
  id: ResourceTemplateId;
  name: string;
  description: string;
  defaultTitle: string;
  slots: { slotLabel: string; cardId: CoreCardId }[];
}
const RESOURCE_TEMPLATES: ResourceTemplate[] = [
  {
    id: 'now_next_then',
    name: 'Now / Next / Then Strip',
    description: 'A simple three-step visual sequence.',
    defaultTitle: 'Now / Next / Then Strip',
    slots: [
      { slotLabel: 'NOW', cardId: 'tea' },
      { slotLabel: 'NEXT', cardId: 'toilet' },
      { slotLabel: 'THEN', cardId: 'home' },
    ],
  },
  {
    id: 'choice_grid',
    name: 'Choice Grid',
    description: 'Six everyday choices for requesting support.',
    defaultTitle: 'Everyday Choice Grid',
    slots: [
      { slotLabel: 'OPTION 1', cardId: 'tea' },
      { slotLabel: 'OPTION 2', cardId: 'hot_drink' },
      { slotLabel: 'OPTION 3', cardId: 'toilet' },
      { slotLabel: 'OPTION 4', cardId: 'quiet' },
      { slotLabel: 'OPTION 5', cardId: 'ear_defenders' },
      { slotLabel: 'OPTION 6', cardId: 'home' },
    ],
  },
  {
    id: 'routine_strip',
    name: 'Routine Strip',
    description: 'A predictable sequence for an outing.',
    defaultTitle: 'Routine Strip',
    slots: [
      { slotLabel: 'STEP 1', cardId: 'shopping_bag' },
      { slotLabel: 'STEP 2', cardId: 'queue' },
      { slotLabel: 'STEP 3', cardId: 'home' },
    ],
  },
  {
    id: 'flashcards',
    name: 'Core Flashcards',
    description: 'High-contrast cards for immediate communication.',
    defaultTitle: 'Core Flashcards',
    slots: [
      { slotLabel: 'CARD 1', cardId: 'stop' },
      { slotLabel: 'CARD 2', cardId: 'wait' },
      { slotLabel: 'CARD 3', cardId: 'listen' },
      { slotLabel: 'CARD 4', cardId: 'quiet' },
      { slotLabel: 'CARD 5', cardId: 'toilet' },
      { slotLabel: 'CARD 6', cardId: 'home' },
    ],
  },
];
const SPARK_CORE_CORE_CARD_PATHS: Partial<Record<CoreCardId, string>> = {
  stop: '/symbols/spark-core/stop.webp',
  wait: '/symbols/spark-core/wait.svg',
  listen: '/symbols/spark-core/listen.svg',
  quiet: '/symbols/spark-core/quiet.webp',
  toilet: '/symbols/spark-core/toilet.webp',
  hot_drink: '/symbols/spark-core/cup_of_tea.svg',
  tea: '/symbols/spark-core/cup_of_tea.svg',
  ear_defenders: '/symbols/spark-core/ear_defenders.webp',
  shopping_bag: '/symbols/spark-core/bag.webp',
  queue: '/symbols/spark-core/wait.svg',
  home: '/symbols/spark-core/home.svg',
};

function getCoreCardImagePath(id: CoreCardId, fallback: string): string {
  return SPARK_CORE_CORE_CARD_PATHS[id] || fallback;
}

function makeStarterCard(
  title: string,
  imageSrc: string
): Omit<QuickCard, 'id'> {
  return {
    title,
    actionText: title,
    keywords: [title.toLowerCase()],
    imageSrc,
  };
}

const STARTER_BOARD_PRESETS: {
  id: string;
  title: string;
  sequenceMode: 'full' | 'now_next';
  cards: Omit<QuickCard, 'id'>[];
}[] = [
  {
    id: 'now-next',
    title: 'Now & Next',
    sequenceMode: 'now_next',
    cards: [
      makeStarterCard('Wait', '/symbols/spark-core/wait.svg'),
      makeStarterCard('Tea', '/symbols/spark-core/cup_of_tea.svg'),
    ],
  },
  {
    id: 'morning-routine',
    title: 'Morning Routine',
    sequenceMode: 'full',
    cards: [
      makeStarterCard('Wash Hands', '/symbols/spark-core/handwashing.webp'),
      makeStarterCard('Brush Teeth', '/symbols/spark-core/toothbrushing.webp'),
      makeStarterCard('Get Dressed', '/symbols/spark-core/clothes.webp'),
      makeStarterCard('Breakfast', '/symbols/spark-core/breakfast.webp'),
    ],
  },
  {
    id: 'mealtime-choices',
    title: 'Mealtime Choices',
    sequenceMode: 'full',
    cards: [
      makeStarterCard('Drink', '/symbols/spark-core/drink.webp'),
      makeStarterCard('Tea', '/symbols/spark-core/cup_of_tea.svg'),
      makeStarterCard('Eat', '/symbols/spark-core/eat.webp'),
      makeStarterCard('Water', '/symbols/spark-core/water.webp'),
    ],
  },
  {
    id: 'hospital-visit',
    title: 'Hospital Visit',
    sequenceMode: 'full',
    cards: [
      makeStarterCard('Hospital', '/symbols/spark-core/hospital.webp'),
      makeStarterCard('Doctor', '/symbols/spark-core/doctor.svg'),
      makeStarterCard('Nurse', '/symbols/spark-core/nurse.svg'),
      makeStarterCard('Safe', '/symbols/spark-core/safe.svg'),
    ],
  },
];
const ANCHOR_CARD_IDS: CoreCardId[] = [
  'stop',
  'wait',
  'listen',
  'quiet',
  'toilet',
  'hot_drink',
];
import { getCachedSymbolBlobUrlBySrc } from './utils/symbolCacheDb';
import { persistRemoteSymbolOffline } from './utils/remoteSymbolSearch';

function SymbolTileVisual({
  src,
  alt,
  label,
  coreCardId,
  sizeClass = 'h-16 w-16',
}: {
  src?: string;
  alt: string;
  label: string;
  coreCardId?: CoreCardId;
  sizeClass?: string;
}) {
  const [broken, setBroken] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(src);
  useEffect(() => {
    setBroken(false);
    setResolvedSrc(src);
    if (!src || !/^https?:\/\//i.test(src)) return;
    let active = true;
    let createdObjectUrl: string | null = null;
    getCachedSymbolBlobUrlBySrc(src).then((blobUrl) => {
      if (!active || !blobUrl) return;
      createdObjectUrl = blobUrl;
      setResolvedSrc(blobUrl);
    });
    return () => {
      active = false;
      if (createdObjectUrl && typeof URL !== 'undefined') {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [src]);
  if (coreCardId && CORE_CARDS[coreCardId]) {
    return (
      <div className={`flex items-center justify-center ${sizeClass}`}>
        <CardVisual card={CORE_CARDS[coreCardId]} />
      </div>
    );
  }
  if (!src || broken) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-slate-200 bg-slate-100 px-1.5 text-center text-[11px] font-extrabold uppercase text-slate-700 ${sizeClass}`}
      >
        {label}
      </div>
    );
  }
  return (
    <img
      src={resolvedSrc}
      alt={alt}
      onError={() => setBroken(true)}
      className={`object-contain ${sizeClass}`}
    />
  );
}
function getSlotBadgeLabel(
  index: number,
  totalItems: number,
  templateId: ResourceTemplateId,
  configuredLabel?: string
): string {
  if (templateId === 'now_next_then' && totalItems <= 3) {
    return ['NOW', 'NEXT', 'THEN'][index] || `STEP ${index + 1}`;
  }
  if (templateId === 'choice_grid') {
    return `OPTION ${index + 1}`;
  }
  if (templateId === 'flashcards') {
    return `CARD ${index + 1}`;
  }
  if (configuredLabel && totalItems === 3) {
    return configuredLabel;
  }
  return `STEP ${index + 1}`;
}
type AgeBand = '5-11' | '12-17' | '18-59' | '60-70+';
type SupportLevel = 'high_nonverbal' | 'moderate_step' | 'low_choice';

interface SupportProfileDNA {
  id: string;
  label: string;
  initials: string;
  ageBand?: AgeBand;
  supportLevel?: SupportLevel;
  defaultLowArousal: boolean;
  defaultPackId: string;
  reviewNote: string;
  isCustom?: boolean;
}

const DEFAULT_SUPPORT_PROFILES: SupportProfileDNA[] = [
  {
    id: 'default',
    label: 'General Shift Board',
    initials: '',
    defaultLowArousal: false,
    defaultPackId: '',
    reviewNote: 'Person-Centred Visual Support',
  },
  {
    id: 'nonverbal_nownext',
    label: 'Non-Verbal 2-Card Now/Next (Low-Arousal)',
    initials: 'C.',
    defaultLowArousal: true,
    defaultPackId: 'pack_everyday_living',
    reviewNote: 'Non-Verbal 2-Card Now/Next • Low-Arousal',
  },
  {
    id: 'kitchen_autonomy',
    label: 'Pantry to Pot • Kitchen Independence',
    initials: 'M.',
    defaultLowArousal: false,
    defaultPackId: 'pack_pantry_to_pot',
    reviewNote: 'Pantry to Pot Visual Meal Prep',
  },
  {
    id: 'morning_autonomy',
    label: 'Morning Autonomy & Open-Door Profile',
    initials: 'D.',
    defaultLowArousal: false,
    defaultPackId: 'pack_morning_autonomy',
    reviewNote: 'Autonomy & Unhurried Morning Routine',
  },
  {
    id: 'seizure_recovery',
    label: 'Post-Seizure Rest & Recovery Profile',
    initials: 'N.',
    defaultLowArousal: true,
    defaultPackId: 'pack_post_seizure_rest',
    reviewNote: 'Post-Seizure Recovery & Safety Plan',
  },
];

import { getMulberryCatalog, loadOpenMojiCatalog, searchLocalSymbols } from './utils/symbolSearch';

import { PersonaSwitcher } from './components/PersonaSwitcher';
import { SymbolSearchSidebar } from './components/SymbolSearchSidebar';

function getStaffSessionBadge(): string {
  if (typeof window === 'undefined') return 'Staff session unavailable';
  try {
    const raw = window.localStorage.getItem('spark_staff_session');
    if (!raw) return 'No staff session';
    const session = JSON.parse(raw) as { name?: string; role?: string };
    return session.name && session.role
      ? `${session.name} · ${session.role}`
      : 'No staff session';
  } catch {
    return 'No staff session';
  }
}

function StudioWorkspace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const seededFromUrlRef = useRef<string | null>(null);
  const [heroSearchQuery, setHeroSearchQuery] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [liveSearchResults, setLiveSearchResults] = useState<SymbolAsset[]>([]);
  const [isSearchingSymbols, setIsSearchingSymbols] = useState<boolean>(false);
  const [showLaunchpad, setShowLaunchpad] = useState<boolean>(false);
  const [showEngineSidebar, setShowEngineSidebar] = useState<boolean>(false);
  const [showPersonaBar, setShowPersonaBar] = useState<boolean>(false);
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [showMoreToolsMenu, setShowMoreToolsMenu] = useState<boolean>(false);
  const [sequenceMode, setSequenceMode] = useState<'full' | 'now_next' | 'now_next_then'>('full');
  const [boardBuilderViewMode, setBoardBuilderViewMode] = useState<'two_card' | 'grid'>('two_card');
  const [customProfiles, setCustomProfiles] = useState<SupportProfileDNA[]>(() => {
    try {
      const raw = localStorage.getItem('spark_custom_resident_profiles');
      return raw ? (JSON.parse(raw) as SupportProfileDNA[]) : [];
    } catch {
      return [];
    }
  });
  const [showProfileCreator, setShowProfileCreator] = useState<boolean>(false);
  const [newProfileLabel, setNewProfileLabel] = useState<string>('');
  const [newProfileInitials, setNewProfileInitials] = useState<string>('');
  const [newProfileAge, setNewProfileAge] = useState<AgeBand>('18-59');
  const [newProfileLevel, setNewProfileLevel] = useState<SupportLevel>('high_nonverbal');
  const [newProfileLowArousal, setNewProfileLowArousal] = useState<boolean>(true);
  const [newProfileNote, setNewProfileNote] = useState<string>('');
  useEffect(() => {
    const trimmed = heroSearchQuery.trim();
    if (!trimmed) {
      setLiveSearchResults([]);
      setIsSearchingSymbols(false);
      return;
    }
    let cancelled = false;
    setIsSearchingSymbols(true);
    const timer = window.setTimeout(() => {
      const localHits: SymbolAsset[] = searchMulberrySymbols(symbols, trimmed, 'All', 36).map((s) => ({
        id: s.id,
        label: s.label,
        imagePath: s.svgPath,
        source: s.svgPath.startsWith('/symbols/spark-core/')
          ? ('ai-generated' as const)
          : s.id.startsWith('om_')
            ? ('openmoji' as any)
            : 'mulberry',
        license: 'CC BY-SA 4.0' as SymbolAsset['license'],
        commercialSafe: true,
      }));
      searchSymbolsCommercialSafe(trimmed, { includeRemote: false, timeoutMs: 500 })
        .then((hits) => {
          if (cancelled) return;
          const combined = [...hits, ...localHits];
          const sparkCore: SymbolAsset[] = [];
          const others: SymbolAsset[] = [];
          const seenPaths = new Set<string>();
          const seenCoreLabels = new Set<string>();

          for (const item of combined) {
            if (seenPaths.has(item.imagePath)) continue;
            if (item.imagePath.startsWith('/symbols/spark-core/')) {
              seenPaths.add(item.imagePath);
              seenCoreLabels.add(item.label.toLowerCase());
              sparkCore.push({ ...item, source: 'ai-generated' });
            }
          }
          for (const item of combined) {
            if (seenPaths.has(item.imagePath)) continue;
            if (seenCoreLabels.has(item.label.toLowerCase())) continue;
            seenPaths.add(item.imagePath);
            others.push(item);
          }
          setLiveSearchResults([...sparkCore, ...others]);
        })
        .finally(() => {
          if (!cancelled) setIsSearchingSymbols(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [heroSearchQuery]);
  const [activeTab, setActiveTab] = useState<AppTab>('templates');
  const [isRailCollapsed, setIsRailCollapsed] = useState<boolean>(false);
  const [topSearch, setTopSearch] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] =
    useState<ResourceTemplateId>('now_next_then');
  const [printFormat, setPrintFormat] = useState<ClinicalPrintFormat>('a4');
  const [isClinicalPrintModalOpen, setIsClinicalPrintModalOpen] = useState(false);
  const [pendingPrintFormat, setPendingPrintFormat] =
    useState<ClinicalPrintFormat>('a4');
  const [printHeaderTitle, setPrintHeaderTitle] = useState<string | null>(null);
  const [hospitalPassportData, setHospitalPassportData] = useState<HospitalPassportData | null>(null);
  const [livePassportTitle, setLivePassportTitle] = useState<string>('Hospital Communication Passport');
  const [livePassportData, setLivePassportData] = useState<HospitalPassportData>(() => ({
    ...DEFAULT_HOSPITAL_PASSPORT,
  }));
  const [includeClinicalReviewFooter, setIncludeClinicalReviewFooter] = useState(true);
  const [isClinicalPrintActive, setIsClinicalPrintActive] = useState(false);
  const [clinicalPrintCreatedDate, setClinicalPrintCreatedDate] = useState('');
  const [clinicalFooterDetails, setClinicalFooterDetails] = useState<{
    preparedBy: string;
    created: string;
    reviewDue: string;
  } | null>(null);
  const [isSanctuaryOpen, setIsSanctuaryOpen] = useState<boolean>(false);
  const [lowArousalMode, setLowArousalMode] = useState<boolean>(false);
  const { lowArousal: globalLowArousal } = useCalmState();
  useEffect(() => {
    if (globalLowArousal) {
      setLowArousalMode(true);
    }
  }, [globalLowArousal]);
  useEffect(() => {
    document.body.classList.toggle('low-arousal', lowArousalMode);
  }, [lowArousalMode]);
  const [careInitials, setCareInitials] = useState<string>('');
  const [careReviewNote, setCareReviewNote] = useState<string>('Person-Centred Visual Support');
  const [selectedProfileId, setSelectedProfileId] = useState<string>('default');
  const { setActiveProfileId } = useCalmState();
  useEffect(() => {
    setActiveProfileId(selectedProfileId);
  }, [selectedProfileId, setActiveProfileId]);
  useEffect(() => {
    if (!isClinicalPrintActive) return;
    const handleAfterPrint = () => setIsClinicalPrintActive(false);
    window.addEventListener('afterprint', handleAfterPrint, { once: true });
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, [isClinicalPrintActive]);
  const [showGovernanceDrawer, setShowGovernanceDrawer] = useState<boolean>(false);
  const [aisReviewRecords, setAisReviewRecords] = useState<
    Record<string, { createdAt: string; lastReviewedAt: string | null; nextReviewDue: string; reviewLog: ReviewLog[] }>
  >(() => {
    try {
      const raw = localStorage.getItem('spark_ais_review_records');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const allProfiles = [...DEFAULT_SUPPORT_PROFILES, ...customProfiles];

  const toCommunicationPassport = (p: SupportProfileDNA): CommunicationPassport => {
    const rec = aisReviewRecords[p.id];
    const defaultDue = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return {
      id: p.id,
      residentInitials: (p.id === selectedProfileId && careInitials.trim()) ? careInitials.trim() : p.initials || p.label,
      profile: {
        fontFamily: 'system',
        pageBackground: p.defaultLowArousal ? '#FAFAF5' : '#FFFFFF',
        symbolSet: 'mixed',
        requiresLowArousal: p.defaultLowArousal,
        requiresHighContrast: false,
        customPhotoBindings: {},
      },
      createdAt: rec?.createdAt || new Date().toISOString().split('T')[0],
      lastReviewedAt: rec?.lastReviewedAt || null,
      nextReviewDue: rec?.nextReviewDue || defaultDue,
      reviewLog: rec?.reviewLog || [],
    };
  };

  const activePassport: CommunicationPassport | null = (() => {
    if (selectedProfileId === 'default' && customProfiles.length === 0) return null;
    const found = allProfiles.find((p) => p.id === selectedProfileId);
    return found ? toCommunicationPassport(found) : null;
  })();

  const handleLogPassportReview = (staffInitials: string, notes?: string) => {
    if (!activePassport) return;
    const today = new Date().toISOString().split('T')[0];
    const nextDue = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const entry: ReviewLog = { reviewedAt: today, reviewedBy: staffInitials, notes };
    setAisReviewRecords((prev) => {
      const existing = prev[activePassport.id];
      const updated = {
        ...prev,
        [activePassport.id]: {
          createdAt: existing?.createdAt || today,
          lastReviewedAt: today,
          nextReviewDue: nextDue,
          reviewLog: [entry, ...(existing?.reviewLog || [])],
        },
      };
      try {
        localStorage.setItem('spark_ais_review_records', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    setCareReviewNote(`AIS Reviewed ${today} by ${staffInitials}`);
  };

  const handleExportAllCqcEvidence = () => {
    const tracked = allProfiles.filter((p) => p.id !== 'default').map(toCommunicationPassport);
    exportCQCEvidence(tracked.length > 0 ? tracked : allProfiles.map(toCommunicationPassport));
  };

  const handleSelectSupportProfile = (profileId: string) => {
    setSelectedProfileId(profileId);
    const profile = [...DEFAULT_SUPPORT_PROFILES, ...customProfiles].find((p) => p.id === profileId);
    if (!profile) return;
    setLowArousalMode(profile.defaultLowArousal);
    setCareInitials(profile.initials);
    setCareReviewNote(profile.reviewNote);
    if (profile.defaultPackId) {
      const pack = SUPPORT_PACKS.find((p) => p.id === profile.defaultPackId);
      if (pack) {
        loadSupportPack(pack);
      }
    }
  };
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('shops');
  const [sentenceStripItems, setSentenceStripItems] = useState<StripSymbolItem[]>([]);
  const appendSymbolToStrip = (label: string, imageSrc: string) => {
    setSentenceStripItems((prev) => [
      ...prev,
      { id: `${label}-${Date.now()}-${prev.length}`, label, imageSrc },
    ]);
  };
  const [boardTitle, setBoardTitle] = useState<string>(() => {
    try {
      return localStorage.getItem('carecomm_board_title') || DEFAULT_BOARD_TITLE;
    } catch {
      return DEFAULT_BOARD_TITLE;
    }
  });
  const [socialStories, setSocialStories] = useState<SocialStory[]>(() =>
    loadSavedSocialStories()
  );
  const [selectedStoryId, setSelectedStoryId] = useState<string>(() =>
    loadSavedSocialStories()[0]?.id || ''
  );
  const [customBoard, setCustomBoard] = useState<QuickCard[]>(() => {
    try {
      const saved = localStorage.getItem('carecomm_widgit_board');
      return saved ? (JSON.parse(saved) as QuickCard[]) : [];
    } catch {
      return [];
    }
  });
  const [savedBoards, setSavedBoards] = useState<SavedBoard[]>([]);
  const [showSavedBoards, setShowSavedBoards] = useState<boolean>(false);
  const [savedBoardError, setSavedBoardError] = useState<string>('');
  const [savedConfirmationAt, setSavedConfirmationAt] = useState<number | null>(null);
  const [shareLinkCopiedAt, setShareLinkCopiedAt] = useState<number | null>(null);
  const [shareLinkError, setShareLinkError] = useState<string>('');
  const [isDraftReady, setIsDraftReady] = useState<boolean>(false);
  const [hasRestoredDraft, setHasRestoredDraft] = useState<boolean>(false);
  const pinnedBoards = useMemo(
    () => savedBoards.filter((board) => board.pinned),
    [savedBoards]
  );
  const [symbols, setSymbols] = useState<MulberrySymbol[]>([]);
  const [symbolSearch, setSymbolSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [symbolError, setSymbolError] = useState<string>('');
  const [loadingSymbols, setLoadingSymbols] = useState<boolean>(true);
  const [photos, setPhotos] = useState<ResidentPhotoItem[]>([]);
  const [photoLabel, setPhotoLabel] = useState<string>('');
  const [photoContext, setPhotoContext] = useState<string>('home');
  const [savingPhoto, setSavingPhoto] = useState<boolean>(false);
  useEffect(() => {
    localStorage.setItem('carecomm_widgit_board', JSON.stringify(customBoard));
  }, [customBoard]);
  useEffect(() => {
    let storageError = '';
    let boards: SavedBoard[] = [];
    try {
      boards = listSavedBoards();
      setSavedBoards(boards);
    } catch (error) {
      storageError = error instanceof Error ? error.message : 'Could not load saved boards.';
    }

    let sharedBoardLoaded = false;
    const sharedBoardHash = window.location.hash.startsWith('#board=')
      ? window.location.hash.slice('#board='.length)
      : null;
    if (sharedBoardHash !== null) {
      try {
        const sharedBoard = decodeBoardShare(sharedBoardHash);
        setBoardTitle(sharedBoard.title);
        setCustomBoard(sharedBoard.cards);
        setActiveTab('templates');
        setHasRestoredDraft(false);
        sharedBoardLoaded = true;
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      } catch (error) {
        storageError = error instanceof Error
          ? error.message
          : 'Could not load the shared board link.';
      }
    }

    if (!sharedBoardLoaded) {
      try {
        const draft = loadCurrentDraft();
        const hasDraftContent = draft !== null && (
          draft.cards.length > 0 || draft.title.trim() !== DEFAULT_BOARD_TITLE
        );
        if (draft && hasDraftContent) {
          const lastSavedBoard = boards[0];
          setBoardTitle(draft.title);
          setCustomBoard(draft.cards);
          setHasRestoredDraft(
            !lastSavedBoard || !draftMatchesSavedBoard(draft, lastSavedBoard)
          );
        }
      } catch (error) {
        storageError = error instanceof Error ? error.message : 'Could not restore the current draft.';
      }
    }

    if (storageError) setSavedBoardError(storageError);
    setIsDraftReady(true);
  }, []);
  useEffect(() => {
    if (!isDraftReady) return;
    const timer = window.setTimeout(() => {
      try {
        if (
          customBoard.length === 0 &&
          boardTitle.trim() === DEFAULT_BOARD_TITLE
        ) {
          deleteCurrentDraft();
        } else {
          saveCurrentDraft(boardTitle, customBoard);
        }
      } catch (error) {
        setSavedBoardError(
          error instanceof Error ? error.message : 'Could not save the current draft.'
        );
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isDraftReady, customBoard, boardTitle]);
  useEffect(() => {
    if (savedConfirmationAt === null) return;
    const timer = window.setTimeout(() => setSavedConfirmationAt(null), 1600);
    return () => window.clearTimeout(timer);
  }, [savedConfirmationAt]);
  useEffect(() => {
    if (shareLinkCopiedAt === null) return;
    const timer = window.setTimeout(() => setShareLinkCopiedAt(null), 2000);
    return () => window.clearTimeout(timer);
  }, [shareLinkCopiedAt]);
  useEffect(() => {
    try {
      localStorage.setItem('carecomm_board_title', boardTitle);
    } catch {
      // Ignore storage quota issues
    }
  }, [boardTitle]);
  useEffect(() => {
    saveSocialStoriesToStorage(socialStories);
  }, [socialStories]);
  useEffect(() => {
    let mounted = true;
    loadMulberrySymbols()
      .then((list) => {
        if (!mounted) return;
        setSymbols(list);
        setSymbolError('');
      })
      .catch((err: Error) => {
        if (!mounted) return;
        setSymbolError(err.message);
      })
      .finally(() => {
        if (mounted) setLoadingSymbols(false);
      });
    getAllResidentPhotos()
      .then((items) => {
        if (mounted) setPhotos(items);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);
  const categories = useMemo(() => {
    const unique = Array.from(new Set(symbols.map((s) => s.category))).sort();
    return ['All', ...unique];
  }, [symbols]);
  const effectiveSearch = symbolSearch || topSearch;
  const filteredSymbols = useMemo(
    () => searchMulberrySymbols(symbols, effectiveSearch, selectedCategory, 90),
    [symbols, effectiveSearch, selectedCategory]
  );
  const activeTemplate =
    RESOURCE_TEMPLATES.find((t) => t.id === selectedTemplateId) || RESOURCE_TEMPLATES[0];
  const activePreset: CommunityPreset =
    COMMUNITY_PRESETS[selectedPresetKey] || COMMUNITY_PRESETS.shops;
  const activeStory =
    socialStories.find((s) => s.id === selectedStoryId) || socialStories[0];
  const focusSteps: FocusStep[] = useMemo(() => {
    const presetSteps: FocusStep[] = activePreset.steps.map((s) => ({
      id: s.id,
      label: s.label,
      actionInstruction: s.actionInstruction,
      imageSrc: s.imageSrc,
      imageAlt: s.imageAlt || s.label,
      waitSeconds: s.waitSeconds,
    }));
    const boardSteps: FocusStep[] = customBoard.map((c) => ({
      id: c.id,
      label: c.title,
      actionInstruction: c.actionText,
      imageSrc: c.imageSrc || findBestSymbol(symbols, c.keywords)?.svgPath || '',
      imageAlt: c.title,
      waitSeconds: c.waitSeconds,
    }));
    return [...presetSteps, ...boardSteps];
  }, [activePreset, customBoard, symbols]);
  const applyTemplate = (tpl: ResourceTemplate) => {
    setSelectedTemplateId(tpl.id);
    setBoardTitle(tpl.defaultTitle);
    setCustomBoard(
      tpl.slots.map((slot, idx) => {
        const card = CORE_CARDS[slot.cardId];
        return {
          id: `${tpl.id}_${slot.cardId}_${idx}_${Date.now()}`,
          title: card.label,
          actionText: card.subtext,
          keywords: [card.label.toLowerCase()],
          imageSrc: getCoreCardImagePath(card.id, card.imageSrc),
          coreCardId: card.id,
        };
      })
    );
  };
  const loadRegistryPack = (key: keyof typeof RESOURCE_REGISTRY) => {
    const pack = RESOURCE_REGISTRY[key];
    if (!pack) return;
    setBoardTitle(pack.title);
    setCustomBoard(
      pack.steps.map((step, idx) => ({
        id: `${pack.id}_${step.id}_${idx}_${Date.now()}`,
        title: step.label,
        actionText: step.instruction,
        keywords: [step.label.toLowerCase()],
        imageSrc:
          step.symbol ||
          (step.coreCardId
            ? getCoreCardImagePath(
                step.coreCardId,
                CORE_CARDS[step.coreCardId].imageSrc
              )
            : ''),
        coreCardId: step.coreCardId,
        waitSeconds: step.waitSeconds,
      }))
    );
  };
  const handlePrescribeCalmBoard = (triggerWindow: string) => {
    const stamp = Date.now();
    setSequenceMode('now_next_then');
    setBoardTitle(`Pre-emptive Calm: ${triggerWindow}`);
    setCareReviewNote(`Pre-emptive support generated for ${triggerWindow} distress risk.`);
    setCustomBoard([
      {
        id: `pre_1_${stamp}`,
        title: 'Quiet Break',
        actionText: 'Step into a calmer, lower-noise space',
        keywords: ['quiet', 'break', 'calm'],
        imageSrc: '/symbols/spark-core/quiet_break.webp',
      },
      {
        id: `pre_2_${stamp}`,
        title: 'Steady Breath',
        actionText: 'Slow breathing together at an unhurried pace',
        keywords: ['breath', 'steady', 'calm'],
        imageSrc: '/symbols/spark-core/feeling_much_better.webp',
      },
      {
        id: `pre_3_${stamp}`,
        title: 'Ask for Help',
        actionText: 'Let a trusted support person know what helps next',
        keywords: ['help', 'support', 'ask'],
        imageSrc: '/symbols/spark-core/need_help_now.webp',
      },
    ]);
    setActiveTab('templates');
    setShowGovernanceDrawer(false);
  };

  const loadSupportPack = (pack: SupportPackItem) => {
    setBoardTitle(pack.title);
    setCustomBoard(
      pack.cards.map((item, idx) => ({
        id: `${pack.id}_${idx}_${Date.now()}`,
        title: item.label,
        actionText: item.subtext,
        keywords: [item.label.toLowerCase()],
        imageSrc: item.imageSrc,
        coreCardId: item.cardId,
      }))
    );
    setActiveTab('templates');
  };
  const handleAddStoryToGrid = (story: SocialStory) => {
    setBoardTitle(story.title);
    setCustomBoard(
      story.pages.map((page, idx) => ({
        id: `${story.id}_${page.id}_${idx}_${Date.now()}`,
        title: page.heading,
        actionText: page.sentence,
        keywords: [page.heading.toLowerCase()],
        imageSrc: page.symbol || (page.coreCardId ? CORE_CARDS[page.coreCardId].imageSrc : ''),
        coreCardId: page.coreCardId,
      }))
    );
    setActiveTab('templates');
  };
  const handleCreateCustomStory = (
    title: string,
    category: SocialStory['category'],
    sentence: string,
    symbol: string
  ) => {
    const newStory: SocialStory = {
      id: `custom_story_${Date.now()}`,
      title,
      category,
      audience: 'Adult Care & Support',
      pages: [
        {
          id: `page_1_${Date.now()}`,
          pageNumber: 1,
          heading: title,
          sentence,
          symbol,
        },
      ],
    };
    setSocialStories((prev) => [newStory, ...prev]);
    setSelectedStoryId(newStory.id);
  };
  const handleUpdateStory = (updatedStory: SocialStory) => {
    setSocialStories((prev) =>
      prev.map((s) => (s.id === updatedStory.id ? updatedStory : s))
    );
  };
  const handleResetStories = () => {
    setSocialStories(DEFAULT_SOCIAL_STORIES);
    setSelectedStoryId(DEFAULT_SOCIAL_STORIES[0]?.id || '');
    saveSocialStoriesToStorage(DEFAULT_SOCIAL_STORIES);
  };
  const handleTemplatePillAction = (action: TemplatePillAction) => {
    if (action.type === 'registry') {
      loadRegistryPack(action.registryKey);
      return;
    }
    if (action.type === 'template') {
      const found = RESOURCE_TEMPLATES.find((t) => t.id === action.templateId);
      if (found) applyTemplate(found);
      return;
    }
    if (action.type === 'schedule') {
      setSelectedPresetKey(action.presetKey);
      setActiveTab('community');
      return;
    }
    if (action.type === 'pack') {
      const foundPack = SUPPORT_PACKS.find((p) => p.id === action.packId);
      if (foundPack) loadSupportPack(foundPack);
      return;
    }
    setActiveTab(action.tab);
  };
  const handleLoadStarterPreset = (
    preset: (typeof STARTER_BOARD_PRESETS)[number]
  ) => {
    const stamp = Date.now();
    setBoardTitle(preset.title);
    setSequenceMode(preset.sequenceMode);
    setBoardBuilderViewMode(preset.sequenceMode === 'now_next' ? 'two_card' : 'grid');
    setCustomBoard(
      preset.cards.map((card, index) => ({
        ...card,
        id: `${preset.id}_${stamp}_${index}`,
      }))
    );
    setActiveTab('templates');
  };
  const handleClearBoard = () => {
    setCustomBoard([]);
    setBoardTitle(DEFAULT_BOARD_TITLE);
    setSequenceMode('full');
    setBoardBuilderViewMode('two_card');
  };
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSavingPhoto(true);
    try {
      const saved = await saveResidentPhoto(file, photoLabel, photoContext);
      setPhotos((prev) => [saved, ...prev]);
      setPhotoLabel('');
      e.target.value = '';
    } finally {
      setSavingPhoto(false);
    }
  };
  const handleDeletePhoto = async (id: string) => {
    await deleteResidentPhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };
  const addTileToBoard = (card: QuickCard) => {
    setCustomBoard((prev) => [
      ...prev,
      { ...card, id: `${card.id}_${Date.now()}` },
    ]);
    if (card.imageSrc) {
      appendSymbolToStrip(card.title, card.imageSrc);
    }
  };
  const removeBoardTile = (id: string) => {
    setCustomBoard((prev) => prev.filter((item) => item.id !== id));
  };
  const handleImportObf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseOpenBoardFile(file);
      setBoardTitle(parsed.title);
      setCustomBoard(
        parsed.tiles.map((t, idx) => ({
          id: `${t.id}_imp_${idx}_${Date.now()}`,
          title: t.label,
          actionText: t.vocalization || t.label,
          keywords: [t.label.toLowerCase()],
          imageSrc: t.imageSrc || '',
        }))
      );
      setActiveTab('templates');
    } finally {
      e.target.value = '';
    }
  };
  const handleSaveBoard = () => {
    try {
      const savedBoard = saveBoard(boardTitle, customBoard);
      setSavedBoards((previous) => [savedBoard, ...previous]);
      setSavedBoardError('');
      setHasRestoredDraft(false);
      setSavedConfirmationAt(Date.now());
    } catch (error) {
      setSavedBoardError(
        error instanceof Error ? error.message : 'Could not save this board.'
      );
      setShowSavedBoards(true);
    }
  };
  const handleShareBoard = async () => {
    try {
      const encoded = encodeBoardShare(boardTitle, customBoard);
      const shareUrl = `${window.location.origin}/studio#board=${encoded}`;
      if (!window.navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser.');
      }
      await window.navigator.clipboard.writeText(shareUrl);
      setShareLinkError('');
      setShareLinkCopiedAt(Date.now());
    } catch (error) {
      setShareLinkCopiedAt(null);
      setShareLinkError(
        error instanceof Error ? error.message : 'Could not copy the share link.'
      );
    }
  };
  const handleLoadSavedBoard = (id: string) => {
    try {
      const board = loadSavedBoard(id);
      setBoardTitle(board.title);
      setCustomBoard(board.cards);
      setActiveTab('templates');
      setSavedBoardError('');
      setHasRestoredDraft(false);
      setShowSavedBoards(false);
    } catch (error) {
      setSavedBoardError(
        error instanceof Error ? error.message : 'Could not load this board.'
      );
    }
  };
  const handleDeleteSavedBoard = (id: string) => {
    try {
      setSavedBoards(deleteSavedBoard(id));
      setSavedBoardError('');
    } catch (error) {
      setSavedBoardError(
        error instanceof Error ? error.message : 'Could not delete this board.'
      );
    }
  };
  const handleToggleSavedBoardPin = (id: string) => {
    try {
      setSavedBoards(toggleSavedBoardPin(id));
      setSavedBoardError('');
    } catch (error) {
      setSavedBoardError(
        error instanceof Error ? error.message : 'Could not update the board pin.'
      );
    }
  };
  const handleDiscardDraft = () => {
    try {
      deleteCurrentDraft();
      setBoardTitle(DEFAULT_BOARD_TITLE);
      setCustomBoard([]);
      setActiveTab('templates');
      setHasRestoredDraft(false);
      setSavedBoardError('');
    } catch (error) {
      setSavedBoardError(
        error instanceof Error ? error.message : 'Could not discard the current draft.'
      );
    }
  };
  const handleToggleSavedBoards = () => {
    if (!showSavedBoards) {
      try {
        setSavedBoards(listSavedBoards());
        setSavedBoardError('');
      } catch (error) {
        setSavedBoardError(
          error instanceof Error ? error.message : 'Could not load saved boards.'
        );
      }
    }
    setShowSavedBoards((visible) => !visible);
  };
  const triggerPrint = (format: ClinicalPrintFormat) => {
    if (activeTab === 'hospital-passport') {
      handlePrintSheetNow('hospital-passport', true, livePassportTitle, livePassportData);
      return;
    }
    setPendingPrintFormat(format);
    setPrintHeaderTitle(null);
    setIsClinicalPrintModalOpen(true);
  };
  const handlePrintSheetNow = (
    format: ClinicalPrintFormat,
    includeFooter: boolean,
    title: string,
    passportData?: HospitalPassportData
  ) => {
    setPrintFormat(format);
    setPrintHeaderTitle(title);
    setHospitalPassportData(passportData ?? null);
    setIncludeClinicalReviewFooter(includeFooter);
    const created = new Date();
    const createdDate = formatClinicalDate(created);
    setClinicalPrintCreatedDate(createdDate);
    if (includeFooter) {
      setClinicalFooterDetails({
        preparedBy: getStaffPrintIdentity(),
        created: createdDate,
        reviewDue: formatClinicalDate(addCalendarMonths(created, 3)),
      });
    } else {
      setClinicalFooterDetails(null);
    }
    setIsClinicalPrintModalOpen(false);
    setIsClinicalPrintActive(true);
    window.setTimeout(() => window.print(), 100);
  };
  const handleExportObf = () => {
    const gridTiles: ObfExportTileInput[] =
      customBoard.length > 0
        ? customBoard.map((c) => ({
            id: c.id,
            label: c.title,
            vocalization: c.actionText,
            imageSrc: c.imageSrc,
            coreCardId: c.coreCardId,
          }))
        : activePreset.steps.map((s) => ({
            id: s.id,
            label: s.label,
            vocalization: s.actionInstruction,
            imageSrc: s.imageSrc,
            coreCardId: s.coreCardId,
          }));
    const exportTitle = customBoard.length > 0 ? boardTitle : activePreset.name;
    downloadOpenBoardFile(
      exportTitle,
      'Exported from Spark Symbol Support Studio',
      gridTiles
    );
  };
  const cardsForPrint: {
    id: string;
    title: string;
    subtitle: string;
    imageSrc?: string;
    coreCardId?: CoreCardId;
  }[] = useMemo(() => {
    if ((activeTab === 'templates' || activeTab === 'packs') && customBoard.length > 0) {
      return customBoard.map((c, i) => ({
        id: c.id,
        title: c.title,
        subtitle: getSlotBadgeLabel(
          i,
          customBoard.length,
          selectedTemplateId,
          activeTemplate.slots[i]?.slotLabel
        ),
        imageSrc: c.imageSrc,
        coreCardId: c.coreCardId,
      }));
    }
    if (activeTab === 'stories') {
      return (activeStory?.pages || []).map((p) => ({
        id: p.id,
        title: p.heading,
        subtitle: p.sentence,
        imageSrc: p.symbol,
        coreCardId: p.coreCardId,
      }));
    }
    if (activeTab === "templates" && sentenceStripItems.length > 0) {
      return sentenceStripItems.map((item, i) => ({
        id: item.id,
        title: item.label,
        subtitle: `Symbol ${i + 1}`,
        imageSrc: item.imageSrc,
      }));
    }
    return activePreset.steps.map((s, idx) => ({
      id: s.id,
      title: s.label,
      subtitle: `Step ${idx + 1}`,
      imageSrc: s.imageSrc,
      coreCardId: s.coreCardId,
    }));
  }, [activeTab, customBoard, activeTemplate, activePreset, activeStory, sentenceStripItems]);
  const defaultPrintTitle =
    (activeTab === 'templates' || activeTab === 'packs') && customBoard.length > 0
      ? boardTitle
      : activeTab === 'stories'
        ? activeStory?.title || 'Social Stories'
        : activeTab === 'anchors'
          ? 'Core Anchor Cards'
          : activeTab === 'wants'
            ? 'Choice Board'
            : activeTab === 'templates' && sentenceStripItems.length > 0
              ? 'Communication Sentence Strip'
              : activePreset.name;
  const printCards =
    sequenceMode === 'now_next'
      ? cardsForPrint.slice(0, 2)
      : sequenceMode === 'now_next_then'
        ? cardsForPrint.slice(0, 3)
        : cardsForPrint;
  const lanyardCardPages: (typeof cardsForPrint)[] = [];
  for (let index = 0; index < printCards.length; index += 6) {
    lanyardCardPages.push(printCards.slice(index, index + 6));
  }
  const renderPrintCards = (
    cards: typeof cardsForPrint,
    indexOffset = 0
  ) =>
    cards.map((card, index) => {
      const cardIndex = index + indexOffset;
      const seqBadge =
        sequenceMode === 'now_next'
          ? cardIndex === 0
            ? 'NOW'
            : 'NEXT'
          : sequenceMode === 'now_next_then'
            ? cardIndex === 0
              ? 'NOW'
              : cardIndex === 1
                ? 'NEXT'
                : 'THEN'
            : null;
      const cardFormatClass =
        printFormat === 'lanyard'
          ? 'lanyard-card'
          : printFormat === 'pecs-5cm'
            ? 'pecs-card'
            : '';
      return (
        <div key={`print_${card.id}`} className={`print-card ${cardFormatClass}`}>
          {printFormat === 'lanyard' && (
            <span className="punch-hole-guide" aria-hidden="true" />
          )}
          {seqBadge && (
            <div className="mb-1.5 text-[11px] font-black tracking-wider text-slate-900 uppercase">
              {seqBadge}
            </div>
          )}
          <div className="print-card-visual mb-3 flex h-32 w-32 items-center justify-center">
            <SymbolTileVisual
              src={card.imageSrc}
              alt={card.title}
              label={card.title}
              coreCardId={card.coreCardId}
              sizeClass="h-32 w-32"
            />
          </div>
          <h3>{card.title}</h3>
          {!seqBadge &&
            card.subtitle &&
            !/^STEP\s+\d+$/i.test(card.subtitle.trim()) &&
            sequenceMode !== 'now_next' &&
            sequenceMode !== 'now_next_then' && <p>{card.subtitle}</p>}
        </div>
      );
    });
  const renderClinicalReviewFooter = () =>
    includeClinicalReviewFooter && clinicalFooterDetails ? (
      <footer className="clinical-review-footer" aria-label="Clinical review schedule">
        <span>Prepared by: {clinicalFooterDetails.preparedBy}</span>
        <span aria-hidden="true">·</span>
        <span>Created: {clinicalFooterDetails.created}</span>
        <span aria-hidden="true">·</span>
        <span>Review Due: {clinicalFooterDetails.reviewDue} (+3 months)</span>
        <span aria-hidden="true">·</span>
        <span>
          Trigger review earlier if support needs, health, or environment change.
        </span>
      </footer>
    ) : null;
  const quickSearchInputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const requestedTab = searchParams.get("tab") as AppTab | null;
    if (requestedTab && ['studio', 'templates', 'hospital-passport', 'packs', 'wants', 'community', 'media', 'easyread', 'stories', 'focus'].includes(requestedTab)) {
      setActiveTab(requestedTab);
    }
    const rawSentence = searchParams.get("sentence")?.trim();
    if (!rawSentence || seededFromUrlRef.current === rawSentence) return;
    seededFromUrlRef.current = rawSentence;
    let cancelled = false;

    const applySeed = (catalog: ReturnType<typeof getMulberryCatalog>) => {
      if (cancelled) return;
      const words = rawSentence.split(/\s+/).filter(Boolean).slice(0, 12);
      const seeded: StripSymbolItem[] = words.map((w, idx) => {
        const clean = w.replace(/[^\w]+/g, "") || w;
        const match = searchLocalSymbols(clean, catalog)[0];
        return {
          id: `url_seed_${idx}_${clean.toLowerCase()}`,
          label: match?.label || clean,
          imageSrc: match?.imagePath || "",
          imageAlt: match?.label || clean,
        };
      });
      if (seeded.length > 0) {
        setSentenceStripItems(seeded);
        const boardCards = seeded
          .filter((item) => Boolean(item.imageSrc))
          .map((item, idx) => ({
            id: `url_board_${idx}_${Date.now()}`,
            title: item.label,
            actionText: item.label,
            keywords: [item.label.toLowerCase()],
            imageSrc: item.imageSrc,
          }));
        if (boardCards.length > 0) {
          setCustomBoard(boardCards);
          setBoardTitle(rawSentence.slice(0, 48));
        }
        if (!requestedTab) {
          setActiveTab("templates");
        }
      }
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("sentence");
      setSearchParams(nextParams, { replace: true });
    };

    const baseCatalog = getMulberryCatalog();
    applySeed(baseCatalog);
    loadOpenMojiCatalog()
      .then((extra) => {
        if (!cancelled && extra.length > 0) {
          applySeed([...baseCatalog, ...extra]);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [searchParams, setSearchParams]);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('spark_low_arousal_mode');
      if (saved === 'true') setLowArousalMode(true);
      if (saved === 'false') setLowArousalMode(false);
    } catch {
      // ignore storage restrictions
    }
  }, [setLowArousalMode]);
  useEffect(() => {
    try {
      window.localStorage.setItem('spark_low_arousal_mode', String(lowArousalMode));
    } catch {
      // ignore storage restrictions
    }
  }, [lowArousalMode]);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowEngineSidebar(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  return (
    <div
      data-active-tab={activeTab}
      data-low-arousal={lowArousalMode ? "true" : "false"}
      className={`flex h-screen flex-col overflow-hidden text-slate-900 transition-colors print:block print:h-auto print:overflow-visible ${lowArousalMode ? "bg-[#eef2ef]" : "bg-[#f4f5f7]"} ${isClinicalPrintActive ? 'clinical-print-active' : ''}`}
    >
      {/* Slim Single-Row Studio Top Bar */}
      <header className="no-print relative z-30 shrink-0">
        <div className="hidden">
        {activeTab === 'focus' ? (
          <div className="border-b border-slate-300 bg-[#eef2ef]/95 px-6 py-2.5 text-slate-900 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <SparkLogo className="h-7 w-7" lowArousal />
                <span className="text-xs font-extrabold tracking-wide text-slate-800 uppercase">
                  Resident Focus Mode • Calm Single-Step View
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('templates')}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-100"
              >
                Exit Focus Mode
              </button>
            </div>
          </div>
        ) : (
          <div
            className={
              lowArousalMode
                ? 'border-b border-emerald-900/50 bg-[#14201c] text-slate-100 transition-colors'
                : 'border-b border-slate-800 bg-[#0F172A] text-white transition-colors'
            }
          >
            <div className="flex h-14 items-center justify-between gap-3 px-4">
              <button
                type="button"
                onClick={() => setActiveTab('templates')}
                className="group flex shrink-0 items-center gap-2.5 text-left"
              >
                <span className="transition-transform duration-200 group-hover:scale-[1.03]">
                  <SparkLogo className="h-8 w-8" lowArousal={lowArousalMode} />
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-lg font-black tracking-tight text-white">Spark</span>
                  <span
                    className={
                      lowArousalMode
                        ? 'hidden sm:inline rounded-full border border-emerald-400/30 bg-emerald-950/80 px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-200 uppercase'
                        : 'hidden sm:inline rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase'
                    }
                  >
                    {symbols.length > 0 ? `${symbols.length.toLocaleString('en-GB')} Symbols` : 'Symbol Studio'}
                  </span>
                </span>
              </button>

              <nav aria-label="Site pages" className="hidden md:flex items-center gap-1 rounded-lg bg-slate-800/70 p-1 text-xs font-bold">
                <Link to="/" className="rounded-md px-2.5 py-1 text-slate-300 hover:bg-slate-700 hover:text-white transition">
                  Home
                </Link>
                <Link to="/resources" className="rounded-md px-2.5 py-1 text-slate-300 hover:bg-slate-700 hover:text-white transition">
                  Resources
                </Link>
                <span className="rounded-md bg-slate-950 px-2.5 py-1 text-amber-300">
                  Studio
                </span>
                <Link to="/kiosk" className="rounded-md px-2.5 py-1 text-slate-300 hover:bg-slate-700 hover:text-white transition">
                  Kiosk
                </Link>
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="relative hidden sm:block">
                  <input
                    ref={quickSearchInputRef}
                    type="text"
                    placeholder="Search symbols (⌘K)..."
                    value={heroSearchQuery}
                    onChange={(e) => {
                      const v = e.target.value;
                      setHeroSearchQuery(v);
                      setSearchQuery(v);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const nextQ = heroSearchQuery.trim() || 'drink';
                        setHeroSearchQuery(nextQ);
                        setSearchQuery(nextQ);
                      }
                    }}
                    aria-label="Search symbols"
                    className="h-8 w-44 rounded-lg border border-slate-700 bg-slate-900/90 px-3 pr-8 text-xs font-medium text-white placeholder:text-slate-400 transition focus:border-amber-400 focus:ring-1 focus:ring-amber-400 focus:outline-none lg:w-56"
                  />
                  <button
                    type="button"
                    aria-label="Run symbol search"
                    onClick={() => {
                      const query = (heroSearchQuery || 'drink').trim();
                      setHeroSearchQuery(query);
                      setSearchQuery(query);
                    }}
                    className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded text-slate-300 transition hover:bg-slate-800 hover:text-amber-300"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowEngineSidebar((v) => !v)}
                  className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition ${
                    showEngineSidebar
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                      : 'border-slate-700 bg-slate-800/90 text-slate-200 hover:border-amber-400/50 hover:text-white'
                  }`}
                >
                  <span>23k Search</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLowArousalMode((m) => !m)}
                  aria-pressed={lowArousalMode}
                  title="Switch to calm low-arousal colours when co-creating beside a resident"
                  className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition ${
                    lowArousalMode
                      ? 'border-emerald-400/50 bg-emerald-900/70 text-emerald-100 hover:bg-emerald-900'
                      : 'border-slate-700 bg-slate-800/90 text-slate-200 hover:border-amber-400/50 hover:text-white'
                  }`}
                >
                  <span>{lowArousalMode ? 'Low-Arousal: ON' : 'Low-Arousal'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsSanctuaryOpen(true)}
                  className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 text-xs font-extrabold text-teal-800 hover:bg-teal-100 transition-colors"
                >
                  <Wind className="h-3.5 w-3.5" />
                  <span>Sanctuary</span>
                </button>

                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowExportMenu((v) => !v)}
                    aria-expanded={showExportMenu}
                    className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-extrabold shadow-sm transition ${
                      lowArousalMode
                        ? 'bg-emerald-300 text-slate-950 hover:bg-emerald-200'
                        : 'bg-gradient-to-r from-amber-500 to-[#E36C2B] text-white hover:from-amber-400 hover:to-[#d45f20]'
                    }`}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print &amp; Export</span>
                    <span className="text-[10px] opacity-80">▾</span>
                  </button>

                  {showExportMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowExportMenu(false)} />
                      <div className="absolute right-0 mt-1.5 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl">
                        <button
                          type="button"
                          onClick={() => { if (activeTab === 'hospital-passport') { handlePrintSheetNow('hospital-passport', true, livePassportTitle, livePassportData); return; }  setShowExportMenu(false); triggerPrint('a4'); }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-slate-100"
                        >
                          <Printer className="h-3.5 w-3.5 text-[#E36C2B]" />
                          <span>{activeTab === 'hospital-passport' ? 'Print Passport' : 'Print A4'} Sheet</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setShowExportMenu(false); triggerPrint('lanyard'); }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-slate-100"
                        >
                          <Printer className="h-3.5 w-3.5 text-slate-600" />
                          <span>Print Pocket / Lanyard Cards</span>
                        </button>
                        <div className="my-1 border-t border-slate-100" />
                        <button
                          type="button"
                          onClick={() => { setShowExportMenu(false); handleExportObf(); }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold hover:bg-slate-100"
                        >
                          <Download className="h-3.5 w-3.5 text-slate-500" />
                          <span>Save Board (.obf)</span>
                        </button>
                        <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold hover:bg-slate-100">
                          <Upload className="h-3.5 w-3.5 text-slate-500" />
                          <span>Load Saved Board</span>
                          <input
                            type="file"
                            accept=".obf,.json,application/json"
                            onChange={(e) => { setShowExportMenu(false); handleImportObf(e); }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
        <div className="flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 shadow-sm">
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              to="/"
              className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              ← Back
            </Link>
            <input
              type="text"
              value={boardTitle}
              onChange={(e) => setBoardTitle(e.target.value)}
              aria-label="Board title"
              className="hidden lg:block w-48 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm font-extrabold text-slate-900 hover:border-slate-200 focus:border-slate-300 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowEngineSidebar(true)}
            className="flex h-10 min-w-0 flex-1 max-w-xl items-center justify-between gap-3 rounded-full border border-slate-300 bg-slate-50 px-4 text-left text-sm font-semibold text-slate-600 shadow-inner transition hover:border-[#E36C2B] hover:bg-orange-50/50 hover:text-slate-900"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-[#E36C2B]" />
              <span className="truncate">Search Symbols &amp; Actions</span>
            </span>
            <span className="hidden shrink-0 rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:inline">
              ⌘ K
            </span>
          </button>
            <div className="flex shrink-0 items-center gap-2">
              <span
                title={getStaffSessionBadge()}
                className="hidden md:inline-block max-w-44 truncate rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900"
              >
                {getStaffSessionBadge()}
              </span>

              {(savedConfirmationAt !== null || shareLinkCopiedAt !== null || shareLinkError) && (
                <span
                  aria-live="polite"
                  className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
                    shareLinkError
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    {savedConfirmationAt !== null
                      ? 'Saved'
                      : shareLinkCopiedAt !== null
                        ? 'Link copied!'
                        : 'Copy failed'}
                  </span>
                </span>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowExportMenu((v) => !v)}
                  aria-expanded={showExportMenu}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-slate-600" />
                  <span>File</span>
                  <span className="text-[10px] text-slate-500">▾</span>
                </button>
                {showExportMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowExportMenu(false)}
                    />
                    <div className="absolute right-0 top-full z-50 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setShowExportMenu(false);
                          handleSaveBoard();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-slate-100"
                      >
                        <Save className="h-3.5 w-3.5 text-slate-600" />
                        Save Board
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowExportMenu(false);
                          handleToggleSavedBoards();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-slate-100"
                      >
                        <FolderOpen className="h-3.5 w-3.5 text-slate-600" />
                        My Saved Boards ({savedBoards.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowExportMenu(false);
                          handleShareBoard();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-slate-100"
                      >
                        <Share2 className="h-3.5 w-3.5 text-slate-600" />
                        Copy Share Link
                      </button>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setShowExportMenu(false);
                          handleExportObf();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold hover:bg-slate-100"
                      >
                        <Download className="h-3.5 w-3.5 text-slate-500" />
                        Export .obf File
                      </button>
                      <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold hover:bg-slate-100">
                        <Upload className="h-3.5 w-3.5 text-slate-500" />
                        Import .obf File
                        <input
                          type="file"
                          accept=".obf,.json,application/json"
                          onChange={(e) => {
                            setShowExportMenu(false);
                            handleImportObf(e);
                          }}
                          className="hidden"
                        />
                      </label>
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setShowExportMenu(false);
                          triggerPrint('lanyard');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold hover:bg-slate-100"
                      >
                        <Printer className="h-3.5 w-3.5 text-slate-600" />
                        Print Lanyard / PECS
                      </button>
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => { if (activeTab === 'hospital-passport') { handlePrintSheetNow('hospital-passport', true, livePassportTitle, livePassportData); return; } triggerPrint('a4'); }}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#E36C2B] px-3.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#c85a1e]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{activeTab === 'hospital-passport' ? 'Print Passport' : 'Print A4'}</span>
              </button>

              {showSavedBoards && (
                <div
                  className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 p-4 pt-20 backdrop-blur-xs"
                  onClick={() => setShowSavedBoards(false)}
                >
                  <div
                    className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 text-slate-800 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                        My Saved Boards
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowSavedBoards(false)}
                        aria-label="Close saved boards"
                        className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {savedBoardError && (
                      <p role="alert" className="mb-2 rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-700">
                        {savedBoardError}
                      </p>
                    )}
                    {savedBoards.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        No saved boards yet. Use File → Save Board to store your current sheet.
                      </p>
                    ) : (
                      <ul className="max-h-80 space-y-1.5 overflow-y-auto">
                        {savedBoards.map((board) => (
                          <li
                            key={board.id}
                            className="flex items-center gap-1 rounded-lg border border-slate-200 p-1"
                          >
                            <button
                              type="button"
                              onClick={() => handleLoadSavedBoard(board.id)}
                              className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-left transition hover:bg-slate-50"
                            >
                              <span className="flex shrink-0 gap-1">
                                {board.cards.slice(0, 4).filter((card) => card.imageSrc).map((card) => (
                                  <img
                                    key={card.id}
                                    src={card.imageSrc}
                                    alt=""
                                    loading="lazy"
                                    className="h-6 w-6 rounded object-contain"
                                  />
                                ))}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-bold text-slate-800">
                                  {board.title}
                                </span>
                                <time
                                  dateTime={board.updatedAt}
                                  className="mt-0.5 block text-[10px] text-slate-500"
                                >
                                  {new Date(board.updatedAt).toLocaleString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </time>
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleSavedBoardPin(board.id)}
                              aria-label={board.pinned ? `Unpin ${board.title}` : `Pin ${board.title}`}
                              aria-pressed={Boolean(board.pinned)}
                              title={board.pinned ? 'Unpin board' : 'Pin board'}
                              className={`rounded-md p-2 transition ${
                                board.pinned
                                  ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                              }`}
                            >
                              <Pin className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedBoard(board.id)}
                              aria-label={`Delete ${board.title}`}
                              title={`Delete ${board.title}`}
                              className="rounded-md p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

      {showGovernanceDrawer && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs"
            onClick={() => setShowGovernanceDrawer(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl border-l border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#D45A1A]">
                  CQC Reg. 9 • NHS AIS • Zero-PII Local
                </p>
                <h2 className="text-base font-extrabold text-slate-900">
                  Resident DNA, Print Stamp &amp; AIS Audit
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGovernanceDrawer(false)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
              >
                Done
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900">Active Support Profile</span>
                  <button
                    type="button"
                    onClick={() => setShowProfileCreator((v) => !v)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-slate-800 hover:bg-slate-100"
                  >
                    {showProfileCreator ? "Close Creator" : "+ New Resident DNA"}
                  </button>
                </div>
                <select
                  value={selectedProfileId}
                  onChange={(e) => handleSelectSupportProfile(e.target.value)}
                  aria-label="Select resident support profile"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800"
                >
                  {[...DEFAULT_SUPPORT_PROFILES, ...customProfiles].map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}{p.ageBand ? ` (${p.ageBand})` : ""}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Print Initials</label>
                    <input
                      type="text"
                      maxLength={12}
                      value={careInitials}
                      onChange={(e) => setCareInitials(e.target.value)}
                      placeholder="e.g. A.B."
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Care Plan Print Note</label>
                    <input
                      type="text"
                      maxLength={48}
                      value={careReviewNote}
                      onChange={(e) => setCareReviewNote(e.target.value)}
                      placeholder="Support profile / review note"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <PatternInsights
                activeProfileId={selectedProfileId}
                onPrescribeCalmBoard={handlePrescribeCalmBoard}
              />

              {showProfileCreator && (
                <div className="rounded-xl border border-slate-300 bg-white p-4 space-y-3 shadow-xs">
                  <div className="text-xs font-extrabold text-slate-900">
                    Save Local Resident DNA Profile (Stored 100% on Device)
                  </div>
                  <input
                    type="text"
                    value={newProfileLabel}
                    onChange={(e) => setNewProfileLabel(e.target.value)}
                    placeholder="Profile Name (e.g. Curtis • Quiet Routine)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={newProfileInitials}
                      onChange={(e) => setNewProfileInitials(e.target.value)}
                      placeholder="Initials (e.g. C.M.)"
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800"
                    />
                    <select
                      value={newProfileAge}
                      onChange={(e) => setNewProfileAge(e.target.value as AgeBand)}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-800"
                    >
                      <option value="5-11">Age 5–11 (Child)</option>
                      <option value="12-17">Age 12–17 (Youth)</option>
                      <option value="18-59">Age 18–59 (Adult)</option>
                      <option value="60-70+">Age 60–70+ (Older Adult)</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={newProfileLevel}
                      onChange={(e) => setNewProfileLevel(e.target.value as SupportLevel)}
                      className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-800"
                    >
                      <option value="high_nonverbal">High • Non-Verbal 2-Card</option>
                      <option value="moderate_step">Moderate • Step-by-Step</option>
                      <option value="low_choice">Low • Independent Choice</option>
                    </select>
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-slate-700">
                      <input
                        type="checkbox"
                        checked={newProfileLowArousal}
                        onChange={(e) => setNewProfileLowArousal(e.target.checked)}
                      />
                      Low-Arousal
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newProfileLabel.trim()) return;
                      const created: SupportProfileDNA = {
                        id: `resident_${Date.now()}`,
                        label: newProfileLabel.trim(),
                        initials: newProfileInitials.trim(),
                        ageBand: newProfileAge,
                        supportLevel: newProfileLevel,
                        defaultLowArousal: newProfileLowArousal,
                        defaultPackId:
                          newProfileLevel === "high_nonverbal"
                            ? "pack_everyday_living"
                            : newProfileLevel === "moderate_step"
                              ? "pack_pantry_to_pot"
                              : "pack_morning_autonomy",
                        reviewNote:
                          newProfileNote.trim() ||
                          `Age ${newProfileAge} • ${newProfileLevel === "high_nonverbal" ? "2-Card Now/Next" : newProfileLevel === "moderate_step" ? "Step Routine" : "Autonomy Choice"}`,
                        isCustom: true,
                      };
                      const next = [...customProfiles, created];
                      setCustomProfiles(next);
                      localStorage.setItem("spark_custom_resident_profiles", JSON.stringify(next));
                      handleSelectSupportProfile(created.id);
                      setNewProfileLabel("");
                      setNewProfileInitials("");
                      setNewProfileNote("");
                      setShowProfileCreator(false);
                    }}
                    className="w-full rounded-lg bg-[#E36C2B] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#c85a1e]"
                  >
                    Save Resident Profile
                  </button>
                </div>
              )}

              {activePassport && (
                <AISReviewBanner
                  passport={activePassport}
                  onLogReview={handleLogPassportReview}
                  onExportCqc={handleExportAllCqcEvidence}
                />
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 leading-relaxed">
                <strong className="font-bold text-slate-800">Zero-PII Local Guarantee:</strong> All boards, Resident DNA settings, and symbol packs run 100% locally in your browser. No personal care records are ever transmitted to external servers.
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Resource Studio */}
      <div className={`${activeTab === 'studio' || activeTab === 'easyread' || activeTab === 'hospital-passport' ? 'print:block print:h-auto print:overflow-visible' : 'no-print'} flex flex-1 min-h-0 overflow-hidden`}>
        {activeTab !== 'focus' && (
          <aside
            aria-label="Studio navigation"
            className={`hidden md:flex ${isRailCollapsed ? 'w-16' : 'w-56'} shrink-0 flex-col justify-between border-r overflow-y-auto transition-[width] ${
              lowArousalMode
                ? 'border-slate-300 bg-[#e6ece8] text-slate-800'
                : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            <div className={`${isRailCollapsed ? 'p-2' : 'p-3'} space-y-4`}>
              {[
                {
                  group: 'Studio Modes',
                  items: [
                    { id: 'templates' as AppTab, label: 'Visual Board', icon: LayoutTemplate },
                    { id: 'easyread' as AppTab, label: 'Symbol Writer', icon: BookOpen },
                    { id: 'hospital-passport' as AppTab, label: 'Hospital Passport', icon: FileText },
                  ],
                },
                {
                  group: 'Packs & Library',
                  items: [
                    { id: 'packs' as AppTab, label: 'Support Packs', icon: FolderOpen },
                    { id: 'community' as AppTab, label: 'Visual Schedules', icon: Compass },
                    { id: 'wants' as AppTab, label: 'Choice Boards', icon: HeartHandshake },
                    { id: 'stories' as AppTab, label: 'Social Stories', icon: BookOpen },
                    { id: 'media' as AppTab, label: 'My Photos', icon: Camera },
                  ],
                },
              ].map((section) => (
                <div key={section.group}>
                  {!isRailCollapsed && (
                    <p className="mb-1 px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {section.group}
                    </p>
                  )}
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          title={isRailCollapsed ? item.label : undefined}
                          aria-label={item.label}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                            isActive
                              ? lowArousalMode
                                ? 'bg-emerald-800 text-white shadow-2xs'
                                : 'bg-slate-900 text-white shadow-2xs'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!isRailCollapsed && <span className="truncate">{item.label}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 p-2">
              <button
                type="button"
                onClick={() => setIsRailCollapsed((collapsed) => !collapsed)}
                aria-label={isRailCollapsed ? 'Expand navigation' : 'Collapse navigation'}
                className="w-full rounded-lg px-2.5 py-2 text-left text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                {isRailCollapsed ? '›' : 'Collapse navigation'}
              </button>
            </div>
          </aside>
        )}

        <div className="flex flex-1 flex-col min-w-0 overflow-hidden print:block print:h-auto print:overflow-visible">
          {/* Compact Mobile Tab Strip */}
          {activeTab !== 'focus' && (
            <div className="no-print md:hidden relative shrink-0 border-b border-slate-200 bg-white px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'templates' as AppTab, label: 'Visual Board' },
                  { id: 'easyread' as AppTab, label: 'Symbol Writer' },
                  { id: 'hospital-passport' as AppTab, label: 'Passport' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setShowMoreToolsMenu(false); setActiveTab(t.id); }}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      activeTab === t.id
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowMoreToolsMenu((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    ['studio', 'packs', 'wants', 'community', 'stories', 'media'].includes(activeTab)
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  More Tools ▾
                </button>
                {showMoreToolsMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowMoreToolsMenu(false)} />
                    <div className="absolute right-0 mt-1.5 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                      {[
                        { id: 'packs' as AppTab, label: 'Support Packs' },
                        { id: 'studio' as AppTab, label: 'Studio Canvas' },
                        { id: 'wants' as AppTab, label: 'Choice & Request Boards' },
                        { id: 'community' as AppTab, label: 'Visual Schedules' },
                        { id: 'stories' as AppTab, label: 'Social Stories' },
                        { id: 'media' as AppTab, label: 'My Photos' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => { setShowMoreToolsMenu(false); setActiveTab(t.id); }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-bold transition ${
                            activeTab === t.id
                              ? 'bg-amber-50 text-[#B84710]'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Expandable Quick Launch Overlay */}
          {showLaunchpad && activeTab !== 'focus' && (
            <div className="no-print shrink-0 border-b border-slate-200 bg-white px-4 sm:px-6 py-3 shadow-xs">
              <div className="mx-auto max-w-6xl grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    title: 'Immediate Calm & De-escalation',
                    desc: 'Low-demand pause, ear defenders, quiet space & core anchor prompts.',
                    badge: 'PBS & Sensory',
                    onClick: () => {
                      const tpl = RESOURCE_TEMPLATES.find((t) => t.id === 'flashcards');
                      if (tpl) applyTemplate(tpl);
                      setActiveTab('anchors');
                      setShowLaunchpad(false);
                    },
                  },
                  {
                    title: 'Now / Next / Then Strip',
                    desc: 'Three-step transition strip to reduce anxiety during daily changes.',
                    badge: 'Transitions',
                    onClick: () => {
                      const tpl = RESOURCE_TEMPLATES.find((t) => t.id === 'now_next_then');
                      if (tpl) applyTemplate(tpl);
                      setActiveTab('templates');
                      setShowLaunchpad(false);
                    },
                  },
                  {
                    title: 'Studio Canvas',
                    desc: 'Per-cell display modes, independent captions, Fitzgerald borders & offline OpenDyslexic.',
                    badge: 'Widgit Studio',
                    onClick: () => {
                      setActiveTab('studio');
                      setShowLaunchpad(false);
                    },
                  },
                ].map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={card.onClick}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-slate-400 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-900 group-hover:text-[#D45A1A]">{card.title}</span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 border border-slate-200">{card.badge}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-600">{card.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <main className="flex-1 min-w-0 overflow-y-auto bg-[#E9EDF2] px-4 sm:px-8 py-6 pb-16">
            <div className="w-full">
              {hasRestoredDraft && (
                <div
                  role="status"
                  className="no-print mb-3 flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950"
                >
                  <span className="font-semibold">Unsaved draft restored.</span>
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setHasRestoredDraft(false)}
                      className="font-semibold text-amber-800 underline-offset-2 hover:underline"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={handleDiscardDraft}
                      className="font-bold text-amber-900 underline-offset-2 hover:underline"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              )}
              <div className="no-print mb-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowPersonaBar((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition"
                >
                  <span>{showPersonaBar ? 'Hide Persona' : 'Persona'}</span>
                </button>
              </div>
              {showPersonaBar && (
                <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs">
                  <span className="text-[11px] font-extrabold tracking-wide text-slate-600 uppercase">
                    Active Persona
                  </span>
                  <div className="overflow-x-auto max-w-full">
                    <PersonaSwitcher />
                  </div>
                </div>
              )}
        {searchQuery.trim() && (
          <section className="mx-auto my-4 max-w-6xl rounded-xl border-2 border-[#E36C2B] bg-white p-4 px-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Quick Symbol Search Results for “{searchQuery.trim()}”
                </h2>
                <p className="text-xs text-slate-600">
                  {isSearchingSymbols
                    ? 'Searching local Mulberry library & commercial-safe symbols...'
                    : `Showing ${liveSearchResults.length} commercial-safe symbol(s) — click any tile to add straight to your active grid.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setHeroSearchQuery('');
                }}
                className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                Clear Search
              </button>
            </div>
            {liveSearchResults.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {liveSearchResults.slice(0, 18).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCustomBoard((prev) => [
                        ...prev,
                        {
                          id: `${item.id}_${Date.now()}`,
                          title: item.label,
                          actionText: item.label,
                          keywords: [item.label.toLowerCase()],
                          imageSrc: item.imagePath,
                        },
                      ]);
                      if (item.source !== 'mulberry' && !item.imagePath.startsWith('/symbols/spark-core/')) {
                        void persistRemoteSymbolOffline(item);
                      }
                      appendSymbolToStrip(item.label, item.imagePath);
                      setActiveTab('templates');
                    }}
                    className={
                      item.imagePath.startsWith('/symbols/spark-core/')
                        ? 'flex flex-col items-center rounded-xl border-2 border-[#E36C2B]/70 bg-orange-50/30 p-3 text-center transition hover:border-[#E36C2B] hover:bg-orange-50/70'
                        : 'flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3 text-center transition hover:border-[#E36C2B] hover:bg-orange-50/40'
                    }
                  >
                    <img
                      src={item.imagePath}
                      alt={item.label}
                      className="h-12 w-12 object-contain"
                    />
                    <span className="mt-2 line-clamp-2 text-xs font-extrabold text-slate-900">
                      {item.label}
                    </span>
                    <span
                      className={
                        item.imagePath.startsWith('/symbols/spark-core/')
                          ? 'mt-1 rounded bg-[#E36C2B] px-2 py-0.5 text-[10px] font-bold text-white'
                          : 'mt-1 rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#D45A1A] ring-1 ring-slate-200'
                      }
                    >
                      + Add ({item.imagePath.startsWith('/symbols/spark-core/') ? 'Spark Core' : item.source === 'mulberry' ? 'Mulberry' : (item.source as string) === 'openmoji' ? 'OpenMoji' : 'Safe Web'})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
        {activeTab === 'stories' && (
          <SocialStoriesTab
            stories={socialStories}
            selectedStoryId={selectedStoryId}
            onSelectStory={setSelectedStoryId}
            onResetStories={handleResetStories}
            onAddStoryToGrid={handleAddStoryToGrid}
            onCreateCustomStory={handleCreateCustomStory}
            onUpdateStory={handleUpdateStory}
          />
        )}
        {activeTab === 'packs' && (
          <SupportPacksPanel
            packs={SUPPORT_PACKS}
            symbols={symbols}
            onLoadSupportPack={loadSupportPack}
            renderTileVisual={(params) => <SymbolTileVisual {...params} />}
          />
        )}
        {(activeTab === 'wants' || activeTab === 'community') && (() => {
          const layoutSourceCards: LayoutCardItem[] =
            customBoard.length > 0
              ? customBoard.map((c) => ({
                  id: c.id,
                  title: c.title,
                  subtitle: undefined,
                  imageSrc: c.imageSrc,
                  coreCardId: c.coreCardId,
                }))
              : sentenceStripItems.length > 0
                ? sentenceStripItems.map((s) => ({
                    id: s.id,
                    title: s.label,
                    imageSrc: s.imageSrc,
                  }))
                : Object.values(CORE_CARDS).map((cc) => ({
                    id: cc.id,
                    title: cc.label,
                    imageSrc: getCoreCardImagePath(cc.id, cc.imageSrc),
                    coreCardId: cc.id,
                  }));

          return (
            <>

            <TemplateLayoutEngine
              cards={layoutSourceCards}
              lowArousalMode={lowArousalMode}
              onSpeakCard={(phrase) => {
                if (typeof window !== "undefined" && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                  const utter = new SpeechSynthesisUtterance(phrase);
                  utter.lang = "en-GB";
                  utter.rate = 0.92;
                  window.speechSynthesis.speak(utter);
                }
              }}
              onAddToStrip={(card) => {
                setSentenceStripItems((prev) => [
                  ...prev,
                  {
                    id: `layout_${card.id}_${Date.now()}`,
                    label: card.title,
                    imageSrc: card.imageSrc || "",
                    imageAlt: card.title,
                  },
                ]);
              }}
            />
            </>
          );
        })()}
        {activeTab === 'templates' && (
          <div className="mx-auto max-w-[1160px]">
            <div
              aria-label="One-tap starter boards"
              className="mb-4 flex items-center justify-between gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs"
            >
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="mr-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
                  Templates
                </span>
                {STARTER_BOARD_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleLoadStarterPreset(preset)}
                    aria-label={`Load ${preset.title} board with ${preset.cards.length} cards`}
                    className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                  >
                    <span>{preset.title}</span>
                    <span className="text-[10px] text-slate-400">{preset.cards.length}</span>
                  </button>
                ))}
                {pinnedBoards.map((board) => (
                  <button
                    key={board.id}
                    type="button"
                    onClick={() => handleLoadSavedBoard(board.id)}
                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                  >
                    <Pin className="h-3 w-3" />
                    <span>{board.title}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleClearBoard}
                aria-label="Clear board cards"
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
            <div>
              <CustomBoardWorkspace
                customBoard={customBoard}
                setCustomBoard={setCustomBoard}
                setActiveTab={setActiveTab}
                sequenceMode={sequenceMode}
                setSequenceMode={setSequenceMode}
                viewMode={boardBuilderViewMode}
                setViewMode={setBoardBuilderViewMode}
                boardTitle={boardTitle}
                setBoardTitle={setBoardTitle}
                removeBoardTile={removeBoardTile}
                addTileToBoard={addTileToBoard}
                symbolSearch={symbolSearch}
                setSymbolSearch={setSymbolSearch}
                setTopSearch={setTopSearch}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                symbolError={symbolError}
                loadingSymbols={loadingSymbols}
                symbols={symbols}
                filteredSymbols={filteredSymbols}
                categories={categories}
                selectedTemplateId={selectedTemplateId}
                activeTemplate={activeTemplate}
                getSlotBadgeLabel={getSlotBadgeLabel}
                handleTemplatePillAction={handleTemplatePillAction}
                sentenceStripItems={sentenceStripItems}
                setSentenceStripItems={setSentenceStripItems}
                renderTileVisual={(params) => <SymbolTileVisual {...params} />}
                renderCloseIcon={() => <X />}
                renderHeaderIcon={() => <ListOrdered className="text-[#E36C2B]" />}
                renderSearchIcon={() => <Search className="pointer-events-none absolute top-2.5 left-3 text-slate-400" />}
              />
            </div>
          </div>
        )}
        {activeTab === 'wants' && (
          <ChoiceBoardTab
            items={WANTS_BOARD_ITEMS}
            onAddToGrid={(item) => {
              addTileToBoard(item);
              setActiveTab('templates');
            }}
            renderTileVisual={(params) => <SymbolTileVisual {...params} />}
          />
        )}
        {activeTab === 'community' && (
          <RoutinePresetsPanel
            presets={Object.entries(COMMUNITY_PRESETS).map(([key, preset]) => ({ ...preset, key }))}
            selectedPresetKey={selectedPresetKey}
            onSelectPreset={setSelectedPresetKey}
            activePreset={activePreset}
            onLoadPresetToStrip={setSentenceStripItems}
            onAppendSymbolToStrip={appendSymbolToStrip}
            renderTileVisual={(params) => <SymbolTileVisual {...params} />}
          />
        )}
        {activeTab === 'anchors' && (
          <CoreCardsTab
            anchorCardIds={ANCHOR_CARD_IDS}
            onAddToGrid={(card) => {
              addTileToBoard(card);
              setActiveTab('templates');
            }}
            renderTileVisual={(params) => <SymbolTileVisual {...params} />}
          />
        )}
        {activeTab === 'focus' && (
          <FocusModeTab
            presets={Object.entries(COMMUNITY_PRESETS).map(([key, preset]) => ({ key, preset }))}
            selectedPresetKey={selectedPresetKey}
            onSelectPreset={setSelectedPresetKey}
            activePreset={activePreset}
            steps={focusSteps}
          />
        )}
        {activeTab === 'studio' && (
          <StudioCanvasWorkspace
            symbols={symbols}
            activePassport={activePassport}
            careInitials={careInitials}
            careReviewNote={careReviewNote}
          />
        )}

        {activeTab === 'easyread' && (
          <div className="mx-auto max-w-[1180px]">
            <EasyReadWriterPanel
              symbols={symbols}
              careInitials={careInitials}
              careReviewNote={careReviewNote}
            />
          </div>
        )}

        {activeTab === 'hospital-passport' && (
          <HospitalPassportWorkspace
            showPrintButton={false}
            initialTitle={livePassportTitle}
            initialData={livePassportData}
            onPassportChange={(nextTitle, nextData) => {
              setLivePassportTitle(nextTitle);
              setLivePassportData(nextData);
            }}
            onRequestPrint={(nextTitle, nextData) => {
              handlePrintSheetNow('hospital-passport', true, nextTitle, nextData);
            }}
          />
        )}

        {activeTab === 'media' && (
          <MediaLibraryPanel
            photos={photos}
            photoLabel={photoLabel}
            setPhotoLabel={setPhotoLabel}
            photoContext={photoContext}
            setPhotoContext={setPhotoContext}
            savingPhoto={savingPhoto}
            handlePhotoUpload={handlePhotoUpload}
            handleDeletePhoto={handleDeletePhoto}
            addTileToBoard={addTileToBoard}
            setActiveTab={setActiveTab}
          />
        )}
                  </div>
          </main>
        </div>

        {showEngineSidebar && (
          <SymbolSearchSidebar
            onClose={() => setShowEngineSidebar(false)}
            onSelectSymbol={(item) => {
              addTileToBoard({
                id: item.id,
                title: item.label,
                actionText: item.label,
                keywords: [item.label.toLowerCase()],
                imageSrc: item.image_url,
              });
              setActiveTab('templates');
              setShowEngineSidebar(false);
            }}
          />
        )}
      </div>

      {isClinicalPrintModalOpen && (
        <ClinicalPrintModal
          initialFormat={pendingPrintFormat}
          initialTitle={defaultPrintTitle}
          onClose={() => setIsClinicalPrintModalOpen(false)}
          onPrint={handlePrintSheetNow}
        />
      )}
      <section
        aria-label="Printable symbol cards"
        className={`print-container clinical-print-container ${printFormat}`}
      >
        {printFormat === 'hospital-passport' ? (
          <div className="clinical-print-page">
            <HospitalGrabSheet
              title={printHeaderTitle ?? defaultPrintTitle}
              createdDate={clinicalPrintCreatedDate}
              data={hospitalPassportData ?? DEFAULT_HOSPITAL_PASSPORT}
            />
            {renderClinicalReviewFooter()}
          </div>
        ) : printFormat === 'lanyard' ? (
          lanyardCardPages.map((pageCards, pageIndex) => (
            <div
              key={`lanyard-page-${pageIndex}`}
              className={`clinical-lanyard-page ${
                pageIndex === lanyardCardPages.length - 1 ? 'last-page' : ''
              }`}
            >
              <div className="print-header">
                <h1>{printHeaderTitle ?? defaultPrintTitle}</h1>
                <p>
                  Pocket Lanyard Cards · {clinicalPrintCreatedDate}
                </p>
              </div>
              <div className="print-grid pocket lanyard">
                {renderPrintCards(pageCards, pageIndex * 6)}
              </div>
              {renderClinicalReviewFooter()}
            </div>
          ))
        ) : (
          <div className="clinical-print-page">
            <div className="print-header">
              <h1>{printHeaderTitle ?? defaultPrintTitle}</h1>
              <p>
                {printFormat === 'pecs-5cm'
                  ? '5cm × 5cm PECS / Velcro Squares'
                  : 'A4 Wall Sheet'}{' '}
                · {clinicalPrintCreatedDate}
              </p>
            </div>
            <div
              className={
                printFormat === 'pecs-5cm'
                  ? 'print-grid pecs-5cm'
                  : 'print-grid a4'
              }
            >
              {renderPrintCards(printCards)}
            </div>
            {renderClinicalReviewFooter()}
          </div>
        )}
      </section>
      <SanctuaryDrawer
        isOpen={isSanctuaryOpen}
        onClose={() => setIsSanctuaryOpen(false)}
      />
    </div>
  );
}
export default StudioWorkspace;