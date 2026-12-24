export interface RecentSearchEntry {
  id: string;
  query: string;
  groupId?: string;
  groupLabel?: string;
  itemLabel?: string;
  sectionId?: string;
  sectionTitle?: string;
  timestamp: number;
}

export interface SuggestionSearchEntry {
  id: string;
  label: string;
  query: string;
  hint: string;
  groupId: string;
  itemLabel: string;
  sectionId?: string;
}

const RECENT_SEARCH_STORAGE_KEY = 'uikit_recent_searches_v1';
const MAX_RECENT_SEARCHES = 5;

export const UI_SUGGESTION_SEARCHES: SuggestionSearchEntry[] = [
  {
    id: 'sug-loading-animations',
    label: '20 Loading Animations',
    query: 'Loading Animations',
    hint: 'Feedback · loader/spinner-arc',
    groupId: 'feedback',
    itemLabel: 'Loading Animations',
    sectionId: 'ldr-stage',
  },
  {
    id: 'sug-skeleton',
    label: 'Skeleton',
    query: 'Skeleton',
    hint: 'Feedback · UiSkeleton',
    groupId: 'feedback',
    itemLabel: 'Skeleton',
    sectionId: 'skl-search',
  },
  {
    id: 'sug-page-search',
    label: 'Page Search',
    query: 'Page Search',
    hint: 'Data Entry · Recent & Suggestion',
    groupId: 'dataentry',
    itemLabel: 'Page Search',
    sectionId: 'ps-recent-suggestion',
  },
  {
    id: 'sug-concentric-radius',
    label: 'Concentric Border Radius (Card & Tombol)',
    query: 'Concentric Radius',
    hint: 'Utilities · R_dalam = max(R_luar − border − pad, R_luar / 2)',
    groupId: 'utilities',
    itemLabel: 'Border',
    sectionId: 'border-concentric',
  },
  {
    id: 'sug-six-popups',
    label: '6 Types of Pop-ups (When to Use Each)',
    query: 'Pop-up',
    hint: 'Data Display · Modal, Bottom Sheet, Toast, Popover, Drawer & Takeover',
    groupId: 'datadisplay',
    itemLabel: 'Modal',
    sectionId: 'mdl-six-popups',
  },
  {
    id: 'sug-speed-checklist',
    label: 'App Speed Checklist (FAST & Fix Prompts)',
    query: 'Speed Checklist',
    hint: 'Behavioral · 10 Aturan LCP/INP/CLS, Vendor Chunks, Gzip & Slow 4G',
    groupId: 'behavioral',
    itemLabel: 'App Optimization',
    sectionId: 'opt-speed-checklist',
  },
  {
    id: 'sug-motion',
    label: '19 UI Animation Rules (Live Without vs With)',
    query: 'Motion',
    hint: 'Behavioral · Doherty <400ms, 100–500ms, 100×/Day=0ms & Disney 9',
    groupId: 'behavioral',
    itemLabel: 'Motion & Animations',
    sectionId: 'mot-19-rules',
  },
  {
    id: 'sug-icon-hit-targets',
    label: 'Icon Hit Targets (24px Web · 44pt/48dp)',
    query: 'Hit Target',
    hint: 'Utilities · Small 16px Icon + Expanded Invisible Hitbox',
    groupId: 'utilities',
    itemLabel: 'Icon Fonts',
    sectionId: 'icon-hit-targets',
  },
  {
    id: 'sug-spacing-rules',
    label: '5 Aturan Spacing (8 · 16 · 24 & Jempol 48/8)',
    query: 'Spacing',
    hint: 'Utilities · Kelompokin 8/24, Satu Margin & Padding Rata 4 Sisi',
    groupId: 'utilities',
    itemLabel: 'Spacing',
    sectionId: 'space-five-rules',
  },
  {
    id: 'sug-shadow-three-layer',
    label: '3-Layer Stacked Shadow (~6% Black)',
    query: 'Shadow',
    hint: 'Utilities · Tight + Medium + Wide Soft Layers',
    groupId: 'utilities',
    itemLabel: 'Shadow',
    sectionId: 'shadow-three-layer',
  },
  {
    id: 'sug-rolling-numbers',
    label: 'Rolling Numbers (Odometer Digits)',
    query: 'Rolling Numbers',
    hint: 'Behavioral · Spring Digit Reels & Tabular Nums',
    groupId: 'behavioral',
    itemLabel: 'Motion & Animations',
    sectionId: 'mot-rolling-numbers',
  },
  {
    id: 'sug-visual-ux',
    label: 'Visual UX Polish (18 Fixes)',
    query: 'Visual UX',
    hint: 'Behavioral · Optical & Typography',
    groupId: 'behavioral',
    itemLabel: 'Visual UX Polish',
    sectionId: 'vux-optical',
  },
  {
    id: 'sug-five-ui-rules',
    label: '5 UI/UX Rules (8pt, Contrast, 44px)',
    query: 'UI/UX Rules',
    hint: 'Behavioral · 8pt Grid, 4.5:1, 44pt/48dp, 1.5lh, 1 CTA',
    groupId: 'behavioral',
    itemLabel: 'UI/UX Rules (5 Core)',
    sectionId: 'uir-eights',
  },
  {
    id: 'sug-structured-form',
    label: 'Structured Modal Form (3-Group & 8pt)',
    query: 'Form Layout',
    hint: 'Data Entry · Sentence Case, 75:25 Grid, Color Dot & Mini Toolbar',
    groupId: 'dataentry',
    itemLabel: 'Form Layout',
    sectionId: 'fl-structured-modal',
  },
  {
    id: 'sug-draggable',
    label: 'Drag & Drop (Make Room & Tilt)',
    query: 'Draggable',
    hint: 'Behavioral · #4 Make Room & #5 Tilt Lift',
    groupId: 'behavioral',
    itemLabel: 'Draggable',
    sectionId: 'drg-make-room',
  },
  {
    id: 'sug-buttons',
    label: 'Action Pill Buttons',
    query: 'Action Pill',
    hint: 'Data Entry · Primary Rose',
    groupId: 'dataentry',
    itemLabel: 'Buttons',
    sectionId: 'btn-action-pills',
  },
  {
    id: 'sug-kanban',
    label: 'Kanban Board',
    query: 'Kanban',
    hint: 'Data Display · Drag & Drop',
    groupId: 'datadisplay',
    itemLabel: 'Kanban Board',
    sectionId: 'knb-interactive',
  },
  {
    id: 'sug-quick-access',
    label: 'Quick Access',
    query: 'Quick Access',
    hint: 'Navigation · Shortcut & Pinned',
    groupId: 'navigation',
    itemLabel: 'Quick Access',
    sectionId: 'qa-tiles',
  },
  {
    id: 'sug-kpi-card',
    label: 'KPI Card',
    query: 'KPI Card',
    hint: 'Data Display · Metric & Sparkline',
    groupId: 'datadisplay',
    itemLabel: 'KPI Card',
    sectionId: 'kpi-standard',
  },
  {
    id: 'sug-card-article',
    label: 'Card Article',
    query: 'Card Article',
    hint: 'Data Display · Editorial Feed',
    groupId: 'datadisplay',
    itemLabel: 'Card Article',
    sectionId: 'art-vertical',
  },
  {
    id: 'sug-mobile-375',
    label: 'Mobile 375px Fixes',
    query: '375px',
    hint: 'Mobile UI Kit · Responsive',
    groupId: 'mobilekit',
    itemLabel: 'Mobile 375px Fixes',
    sectionId: 'm375-tables',
  },
];

export function loadRecentSearches(): RecentSearchEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentSearchEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.query === 'string' &&
          item.query.trim().length > 0
      )
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

function persistRecentSearches(entries: RecentSearchEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RECENT_SEARCH_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function saveRecentSearch(
  entry: Omit<RecentSearchEntry, 'id' | 'timestamp'>
): RecentSearchEntry[] {
  const trimmed = entry.query.trim();
  if (!trimmed) return loadRecentSearches();

  const current = loadRecentSearches();
  const normalized = trimmed.toLowerCase();
  const filtered = current.filter((item) => {
    if (entry.itemLabel && item.itemLabel) {
      return !(
        item.query.toLowerCase() === normalized &&
        item.groupId === entry.groupId &&
        item.itemLabel === entry.itemLabel &&
        item.sectionId === entry.sectionId
      );
    }
    return item.query.toLowerCase() !== normalized;
  });

  const nextEntry: RecentSearchEntry = {
    ...entry,
    query: trimmed,
    id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
  };

  const next = [nextEntry, ...filtered].slice(0, MAX_RECENT_SEARCHES);
  persistRecentSearches(next);
  return next;
}

export function removeRecentSearch(id: string): RecentSearchEntry[] {
  const next = loadRecentSearches().filter((item) => item.id !== id);
  persistRecentSearches(next);
  return next;
}

export function clearRecentSearches(): RecentSearchEntry[] {
  persistRecentSearches([]);
  return [];
}
