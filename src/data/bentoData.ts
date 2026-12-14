export interface Accent {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  /** Secondary hue used at the far edge of the spotlight falloff. */
  second: string;
}

export const ACCENTS: Accent[] = [
  { id: 'rose', name: 'Rose Coral', hex: '#FF6B8B', rgb: '255, 107, 139', second: '251, 191, 36' },
  { id: 'amber', name: 'Warm Amber', hex: '#FBBF24', rgb: '251, 191, 36', second: '255, 107, 139' },
  { id: 'violet', name: 'Iris Violet', hex: '#8B7CFF', rgb: '139, 124, 255', second: '99, 230, 226' },
  { id: 'cyan', name: 'Glacier Cyan', hex: '#4FD1FF', rgb: '79, 209, 255', second: '139, 124, 255' },
  { id: 'mint', name: 'Signal Mint', hex: '#34D399', rgb: '52, 211, 153', second: '251, 191, 36' },
];

export const NAV_ITEMS = [
  { label: 'The Grid', href: 'grid' },
  { label: 'Under the Hood', href: 'specs' },
];

/* ------------------------------------------------------------------ */
/* Self-typing prompt scenarios                                        */
/* ------------------------------------------------------------------ */

export type ResponseBlock =
  | { type: 'title'; text: string }
  | { type: 'bullet'; text: string; tone: 'ok' | 'warn' | 'info' }
  | { type: 'chips'; items: string[] }
  | { type: 'code'; text: string }
  | { type: 'meta'; text: string };

export interface PromptScenario {
  prompt: string;
  blocks: ResponseBlock[];
}

export const PROMPT_SCENARIOS: PromptScenario[] = [
  {
    prompt: "Summarize this week's deploys",
    blocks: [
      { type: 'title', text: '3 deploys · 1 flagged' },
      { type: 'bullet', text: 'Schema migration — review recommended', tone: 'warn' },
      { type: 'bullet', text: 'Two routine releases merged cleanly', tone: 'ok' },
      { type: 'meta', text: 'Checked 12 minutes of logs' },
    ],
  },
  {
    prompt: 'Draft a changelog for keyboard nav',
    blocks: [
      { type: 'title', text: 'Changelog · v2.4' },
      { type: 'bullet', text: '⌘K opens the command menu', tone: 'info' },
      { type: 'bullet', text: 'Arrow keys move between results', tone: 'info' },
      { type: 'bullet', text: 'Esc returns focus to the editor', tone: 'info' },
    ],
  },
  {
    prompt: 'Who owns the billing redesign?',
    blocks: [
      { type: 'title', text: '3 owners' },
      { type: 'chips', items: ['Maya · Design', 'Theo · Eng', 'Sam · PM'] },
      { type: 'meta', text: 'Last updated 2 hours ago' },
    ],
  },
  {
    prompt: 'Query weekly active teams',
    blocks: [
      {
        type: 'code',
        text: "SELECT team_id, count(*)\nFROM events\nWHERE ts > now() - interval '7 days'\nGROUP BY 1;",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Command palette                                                     */
/* ------------------------------------------------------------------ */

export interface PaletteCommand {
  id: string;
  label: string;
  hint: string;
  icon: 'plus' | 'rocket' | 'file' | 'user' | 'sun' | 'branch' | 'timer';
}

export const PALETTE_COMMANDS: PaletteCommand[] = [
  { id: 'issue', label: 'Create issue', hint: 'C', icon: 'plus' },
  { id: 'deploy', label: 'Open deploys', hint: '⌘D', icon: 'rocket' },
  { id: 'preview', label: 'Preview deployment', hint: '⌘P', icon: 'rocket' },
  { id: 'docs', label: 'Search docs', hint: '⌘/', icon: 'file' },
  { id: 'invite', label: 'Invite teammate', hint: '⌘I', icon: 'user' },
  { id: 'theme', label: 'Toggle theme', hint: '⌘J', icon: 'sun' },
  { id: 'branch', label: 'Copy branch name', hint: '⌘⇧C', icon: 'branch' },
  { id: 'timer', label: 'Start focus timer', hint: 'T', icon: 'timer' },
];

export const PALETTE_DEMO_QUERIES = ['dep', 'doc', 'iss'];

/* ------------------------------------------------------------------ */
/* Globe                                                               */
/* ------------------------------------------------------------------ */

export interface City {
  code: string;
  name: string;
  lat: number;
  lon: number;
  ms: number;
}

export const CITIES: City[] = [
  { code: 'SFO', name: 'San Francisco', lat: 37.77, lon: -122.42, ms: 14 },
  { code: 'IAD', name: 'New York', lat: 40.71, lon: -74.01, ms: 9 },
  { code: 'LHR', name: 'London', lat: 51.51, lon: -0.13, ms: 11 },
  { code: 'FRA', name: 'Frankfurt', lat: 50.11, lon: 8.68, ms: 16 },
  { code: 'SIN', name: 'Singapore', lat: 1.35, lon: 103.82, ms: 22 },
  { code: 'NRT', name: 'Tokyo', lat: 35.68, lon: 139.69, ms: 27 },
  { code: 'SYD', name: 'Sydney', lat: -33.87, lon: 151.21, ms: 31 },
  { code: 'GRU', name: 'São Paulo', lat: -23.55, lon: -46.63, ms: 24 },
  { code: 'BLR', name: 'Bengaluru', lat: 12.97, lon: 77.59, ms: 19 },
];

export const ARCS: [string, string][] = [
  ['SFO', 'NRT'],
  ['IAD', 'LHR'],
  ['LHR', 'FRA'],
  ['FRA', 'SIN'],
  ['SIN', 'SYD'],
  ['SFO', 'GRU'],
  ['SIN', 'BLR'],
];

/* ------------------------------------------------------------------ */
/* Under-the-hood specs                                                */
/* ------------------------------------------------------------------ */

export interface SpecItem {
  code: string;
  title: string;
  body: string;
  visual: 'mini-grid' | 'proximity' | 'vars' | 'motion';
}

export const SPEC_ITEMS: SpecItem[] = [
  {
    code: 'SYS // 01',
    title: 'One gradient, every card',
    body: 'A single radial gradient is anchored to the grid, not to each card — so borders light up continuously across the gaps between them.',
    visual: 'mini-grid',
  },
  {
    code: 'SYS // 02',
    title: 'Proximity aware',
    body: 'Cards wake up before the cursor arrives. Distance to the nearest edge drives a per-card intensity that content can read.',
    visual: 'proximity',
  },
  {
    code: 'SYS // 03',
    title: 'Zero re-renders',
    body: 'Pointer state lives in CSS variables and refs. React never re-renders while the spotlight travels across the grid.',
    visual: 'vars',
  },
  {
    code: 'SYS // 04',
    title: 'Touch & reduced-motion ready',
    body: 'Taps light the grid on touch screens, an idle auto-tour demos the effect, and everything settles when motion is reduced.',
    visual: 'motion',
  },
];
