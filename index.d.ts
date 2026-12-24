export type Plug = string | { [name: string]: unknown };

export interface Colors {
  text: string;
  page: string;
  card: string;
  border: string;
  button: string;
  buttonText: string;
}

export interface CharacterColors extends Colors {
  scheme: 'light' | 'dark';
}

export interface Part {
  id: string;
  value: number;
  required: number;
  met: boolean;
}

export interface AttentionState {
  engagedSeconds: number;
  depthPct: number;
  readPct: number;
  slices: boolean[];
  present: boolean;
  paused: boolean;
  /** true while the reader scrolls faster than reading pace, and for a moment after */
  skimming: boolean;
}

export interface ReadingOptions {
  seconds?: number;
  depth?: number;
}

export interface LeavingOptions {
  seconds?: number;
}

export interface ReachedOptions {
  selector: string;
  visible?: number;
  seconds?: number;
}

export type When =
  | 'reading'
  | 'leaving'
  | { reading: ReadingOptions }
  | { leaving: LeavingOptions }
  | { reached: string | ReachedOptions }
  | { event: string }
  | { all: When[] }
  | { any: When[] }
  | When[]
  | Plug;

export interface RevealOptions {
  selector: string;
  how?: 'auto' | 'dialog' | 'popover' | 'hidden';
  modal?: boolean;
}

export type Show = 'notice' | { element: string | RevealOptions } | { event: string } | Plug;

export type Outcome = 'shown' | 'dismissed' | 'opened' | 'signedUp';
export type CallbackResult = 'signedUp' | 'opened' | 'dismissed' | 'done' | void;
export type Callback = (input: { slot: HTMLElement | null; askId: string; onHide(fn: () => void): void }) => CallbackResult | Promise<CallbackResult>;

export type Open =
  | 'signup'
  | { link: string | { url: string; newTab?: boolean } }
  | { move: string }
  | { reveal: string | RevealOptions }
  | { click: string }
  | { event: string }
  | Callback
  | false
  | null
  | Plug;

export interface NoticeOptions {
  label?: string;
  side?: 'left' | 'right';
  peek?: boolean;
  peekText?: string;
  phonePeek?: boolean;
  restAfter?: number;
  leaveAfter?: number;
  characterHeight?: number;
  style?: 'card' | 'storybook';
}

export interface Ask {
  text?: string;
  html?: string;
  yes?: string;
  no?: string | false;
  notice?: NoticeOptions;
  when?: When;
  show?: Show;
  open?: Open;
}

export interface SignupOptions {
  form?: string;
  provider?: string;
  button?: string;
  success?: string;
  error?: string;
  note?: string;
  consent?: string;
  askName?: boolean;
  in?: 'auto' | 'notice' | 'dialog';
  closeAfter?: number;
  timeout?: number;
  fallback?: string;
  [providerSetting: string]: unknown;
}

export interface WaitDays {
  shown?: number | 'never';
  dismissed?: number | 'never';
  opened?: number | 'never';
  signedUp?: number | 'never';
}

export interface Config extends Ask {
  asks?: { [id: string]: Ask | false };
  signup?: string | SignupOptions | null;
  credit?: boolean;
  character?: string | CharacterModule | false;
  colors?: 'auto' | Partial<Colors>;
  content?: 'auto' | 'page' | string | Element;
  quietWhile?: string;
  pages?: { include?: string[]; exclude?: string[] };
  phones?: boolean;
  phoneWidth?: number;
  waitDays?: WaitDays | false;
  storageKey?: string;
  subscriberMarks?: string[];
  debug?: boolean;
}

export interface PolitePopEvents {
  progress: { askId: string; parts: Part[]; earned: boolean; polite: boolean; attention: AttentionState };
  polite: { askId: string };
  shown: { askId: string; show: string };
  yes: { askId: string; open: string };
  dismissed: { askId: string; how: 'no' | 'close' | 'escape' | 'ignored' | 'cancelled' };
  hidden: { askId: string; how: string };
  revealed: { askId: string; element: Element };
  signup: { ok: boolean; email?: string; name?: string; provider: string; confirmed: 'pending' | 'done' | 'unknown'; message?: string };
  error: { where: string; message: string };
}

export interface PolitePopState {
  asks: { [id: string]: { status: 'waiting' | 'shown' | 'failed'; parts: Part[]; earned: boolean; polite: boolean } };
  attention: AttentionState | null;
}

export interface Trigger {
  evaluate(state: AttentionState): { parts: Part[]; earned: boolean; polite: boolean };
  stop?(): void;
}

export interface Target {
  show(): Promise<void>;
  hide(how?: string): Promise<void>;
  onYes(fn: (event?: Event) => void): void;
  onNo(fn: (how: string) => void): void;
  onRest?(fn: () => void): void;
  react?(moment: Moment): Promise<void>;
  slot?(): HTMLElement | null;
}

export interface Action {
  href?: string;
  newTab?: boolean;
  run(input: { slot: HTMLElement | null; askId: string }): Promise<CallbackResult>;
}

export interface PlugContext {
  win: Window;
  doc: Document;
  config: Record<string, any>;
  now(): number;
  busy(): boolean;
  isPhone(): boolean;
  reducedMotion: boolean;
  colors: CharacterColors;
  emit<K extends keyof PolitePopEvents>(name: K, detail: PolitePopEvents[K]): void;
}

export type TriggerFactory = (options: any, ctx: PlugContext & { makeTrigger(spec: When): Trigger }) => Trigger;
export type TargetFactory = (options: any, ctx: PlugContext & { askId: string; character: CharacterModule | null; hasAction: boolean; yesHref?: string; newTab?: boolean }) => Target;
export type ActionFactory = (options: any, ctx: PlugContext & { askId: string; onHide(fn: () => void): void; react(moment: Moment): Promise<void> | undefined; record(outcome: Outcome): void }) => Action;

export type Moment = 'peek' | 'enter' | 'greet' | 'rest' | 'wake' | 'yes' | 'success' | 'error' | 'exit';

export interface MountContext {
  height: number;
  width: number;
  side: 'left' | 'right';
  phone: boolean;
  reducedMotion: boolean;
  colors: CharacterColors;
  peek: boolean;
  stage?: Stage;
}

export interface Stage {
  layer: SVGGElement;
  edge: string;
  cut: string;
  floor: number;
  back: number;
  width: number;
  enter: number;
  screen: number;
}

export type SpriteFrame = [sx: number, sy: number, w: number, h: number, dx: number, dy: number] | 0;

export interface SpriteSheet {
  id: string;
  fps: number;
  height: number;
  density?: number;
  atlas: [number, number];
  frames: SpriteFrame[];
}

export interface SpriteVideo {
  codec: string;
  description: string;
  integrity: string;
  size: [number, number];
  half: number;
  inset: number;
  matte: string;
  sizes: number[];
  check?: { solid: [x: number, y: number]; clear: [x: number, y: number]; frame?: number };
}

export interface SpriteStop {
  at: number;
  inset?: number;
  side?: number;
}

export interface SpriteStep {
  part: string;
  frames?: [number, number];
  list?: number[];
  go?: 1 | -1;
  speed?: number;
  easeIn?: number[];
  easeOut?: number[];
  travel?: number[];
  before?: boolean;
  until?: string;
  reach?: string;
}

export interface SpriteMotion {
  id: string;
  name: string;
  ref: number;
  ground: number;
  speed: number;
  enter: 'edge' | 'screen' | 'below';
  at?: string;
  tallest?: number;
  leave?: boolean;
  start?: number;
  stops: Record<string, SpriteStop>;
  steps: SpriteStep[];
  nudge?: [first: number, last: number, dx: number, dy?: number][];
  idle?: number;
  rest?: number;
}

export interface MountedCharacter {
  play(moment: Moment): Promise<void>;
  spot?: { x: number; y: number };
  destroy(): void;
}

export interface CharacterModule {
  id: string;
  name: string;
  api: 1;
  seat: 'on-top' | 'beside' | 'corner' | 'walk';
  still(pose?: 'idle' | 'rest', options?: { colors?: CharacterColors; height?: number }): string;
  mount(host: HTMLElement, ctx: MountContext): MountedCharacter;
  prepare?(context: { win: Window; reducedMotion: boolean; phone: boolean }): void;
}

export interface ProviderAdapter {
  id: string;
  name: string;
  transport: 'json' | 'jsonp' | 'frame' | 'opaque' | 'demo';
  confirms?: boolean;
  match?(address: string, text?: string): RegExpExecArray | null;
  config?(match: RegExpExecArray, text?: string): Record<string, unknown>;
  prepare?(config: Record<string, any>, context: { win: Window; timeout: number; get(url: string): Promise<Response> }): Promise<Record<string, unknown>>;
  build(config: Record<string, any>, person: { email: string; name?: string; consent?: boolean; pageUrl?: string; pageTitle?: string }): Record<string, unknown>;
  read?(answer: { ok: boolean; status?: number; data: any; text?: string }): { ok: boolean; message?: string; next?: string; already?: boolean; confirmed?: 'pending' | 'done' };
  hosted?(config: Record<string, any>, person?: Record<string, unknown>): string | null | undefined;
  handOff?(config: Record<string, any>, win: Window): boolean;
  frameMessage?(data: Record<string, any>): { reply?: unknown; height?: number; done?: boolean } | null;
}

export interface Plugin {
  triggers?: { [name: string]: TriggerFactory };
  targets?: { [name: string]: TargetFactory };
  actions?: { [name: string]: ActionFactory };
  characters?: CharacterModule[];
  providers?: ProviderAdapter[];
}

export interface PolitePop {
  (config?: Config): PolitePop;
  version: string;
  use(plugin: Plugin): PolitePop;
  on<K extends keyof PolitePopEvents>(event: K, fn: (detail: PolitePopEvents[K]) => void): () => void;
  show(askId?: string): Promise<boolean>;
  hide(): Promise<void>;
  state(): PolitePopState | null;
  record(outcome: Outcome): void;
  reset(): void;
  destroy(): void;
}

export declare const VERSION: string;

export declare function createPolitePop(win: Window, options?: { base?: string | null }): PolitePop;

declare global {
  interface Window {
    PolitePop?: PolitePop;
    politePopConfig?: Config;
  }
  interface DocumentEventMap {
    'politepop:progress': CustomEvent<PolitePopEvents['progress']>;
    'politepop:polite': CustomEvent<PolitePopEvents['polite']>;
    'politepop:shown': CustomEvent<PolitePopEvents['shown']>;
    'politepop:yes': CustomEvent<PolitePopEvents['yes']>;
    'politepop:dismissed': CustomEvent<PolitePopEvents['dismissed']>;
    'politepop:hidden': CustomEvent<PolitePopEvents['hidden']>;
    'politepop:revealed': CustomEvent<PolitePopEvents['revealed']>;
    'politepop:signup': CustomEvent<PolitePopEvents['signup']>;
    'politepop:error': CustomEvent<PolitePopEvents['error']>;
  }
}
