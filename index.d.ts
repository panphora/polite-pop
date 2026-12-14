export type Plug = string | { [name: string]: unknown };

export interface Colors {
  ink: string;
  paper: string;
  card: string;
  line: string;
  accent: string;
  onAccent: string;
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
}

export interface AttentionOptions {
  idleAfter?: number;
  initialGrace?: number;
  slices?: number;
  secondsPerScreen?: number;
  settle?: number;
  presentWithin?: number;
  maxStep?: number;
}

export interface ReadingOptions {
  seconds?: number;
  read?: number;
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
  | { reached: ReachedOptions | string }
  | { event: { name: string } | string }
  | { all: When[] }
  | { any: When[] }
  | When[]
  | Plug;

export interface NoticeOptions {
  text?: string;
  html?: string;
  yes?: string;
  no?: string;
  label?: string;
  side?: 'left' | 'right';
  peek?: boolean;
  restAfter?: number;
  leaveAfter?: number;
  figureHeight?: number;
}

export interface ElementTargetOptions {
  selector: string;
  how?: 'auto' | 'dialog' | 'popover' | 'hidden';
  modal?: boolean;
}

export type Show =
  | 'notice'
  | 'event'
  | { notice: NoticeOptions }
  | { element: ElementTargetOptions | string }
  | { event: Record<string, never> }
  | Plug;

export interface CallbackInput {
  slot?: HTMLElement;
  askId: string;
  onHide(fn: () => void): void;
}

export type Outcome = 'signedUp' | 'opened' | 'cancelled' | 'done';

export type Callback = (input: CallbackInput) => Outcome | void | Promise<Outcome | void>;

export interface LinkOptions {
  url: string;
  newTab?: boolean;
}

export interface ElementActionOptions {
  selector: string;
  how?: 'auto' | 'dialog' | 'popover' | 'hidden';
  modal?: boolean;
  move?: boolean;
  click?: boolean;
}

export type Open =
  | 'signup'
  | null
  | Callback
  | { signup: { in?: SignupOptions['in'] } }
  | { link: LinkOptions | string }
  | { element: ElementActionOptions | string }
  | { callback: Callback | { run: Callback } }
  | { event: { name: string } | string }
  | Plug;

export interface Ask {
  id?: string;
  when?: When;
  show?: Show;
  open?: Open;
}

export interface SignupOptions {
  action?: string;
  provider?: string;
  in?: 'auto' | 'notice' | 'dialog';
  fields?: Array<'email' | 'name'>;
  button?: string;
  success?: string;
  error?: string;
  note?: string;
  consent?: string;
  closeAfter?: number;
  timeout?: number;
  link?: string;
  [id: string]: unknown;
}

export interface Frequency {
  afterShown?: number | 'never';
  afterDismissed?: number | 'never';
  afterOpened?: number | 'never';
  afterSignup?: number | 'never';
  perPage?: number;
  key?: string;
  subscriberParams?: string[];
}

export interface Config {
  content?: 'auto' | 'page' | string | Element;
  character?: string | false;
  colors?: 'auto' | Partial<Colors>;
  quietWhile?: string;
  pages?: { include?: string[]; exclude?: string[] };
  phone?: { below?: number; enabled?: boolean };
  frequency?: Frequency | false;
  attention?: AttentionOptions;
  signup?: string | SignupOptions | null;
  credit?: boolean;
  debug?: boolean;
  asks?: Ask[];
  text?: string;
  html?: string;
  yes?: string;
  no?: string;
  when?: When;
  open?: Open;
}

export interface PolitePopEvents {
  progress: { askId: string; parts: Part[]; earned: boolean; polite: boolean; attention: AttentionState };
  polite: { askId: string };
  show: { askId: string; target: string };
  hide: { askId: string; how: string };
  open: { askId: string; action: string };
  dismiss: { askId: string; how: 'no' | 'close' | 'escape' | 'rest' | 'cancelled' };
  signup: { ok: boolean; email?: string; name?: string; provider: string; confirmed: 'unknown' | 'pending' | 'done'; message?: string };
  error: { where: string; message: string };
}

export interface AskState {
  state: 'waiting' | 'shown' | 'failed';
  parts: Part[];
  earned: boolean;
  polite: boolean;
}

export interface PolitePopState {
  asks: { [askId: string]: AskState };
  attention: AttentionState | null;
}

export interface TriggerResult {
  parts: Part[];
  earned: boolean;
  polite: boolean;
}

export interface PlugContext {
  win: Window;
  doc: Document;
  config: Config;
  character: CharacterModule | null;
  now(): number;
  busy(): boolean;
  isPhone(): boolean;
  reducedMotion: boolean;
  readonly colors: Colors;
  emit<K extends keyof PolitePopEvents>(name: K, detail: PolitePopEvents[K]): void;
  askId?: string;
  makeTrigger?(spec: When): Trigger;
}

export interface Trigger {
  evaluate(attention: AttentionState): TriggerResult;
  stop?(): void;
}

export interface Target {
  show(): Promise<void>;
  hide(how: string): Promise<void>;
  onYes(fn: (event?: Event) => void): void;
  onNo(fn: (how: string) => void): void;
  onRest?(fn: () => void): void;
  slot?(): HTMLElement;
  react?(kind: 'yes' | 'no' | 'success' | 'error'): Promise<void>;
}

export interface Action {
  href?: string;
  newTab?: boolean;
  run(input: { slot?: HTMLElement; askId: string }): Promise<Outcome>;
}

export type TriggerFactory = (options: any, ctx: PlugContext) => Trigger;
export type TargetFactory = (options: any, ctx: PlugContext & { hasAction: boolean; yesHref?: string; newTab?: boolean }) => Target;
export type ActionFactory = (options: any, ctx: PlugContext & { askId: string; onHide(fn: () => void): void; react(kind: 'yes' | 'no' | 'success' | 'error'): Promise<void> | undefined; record(what: Remember): void }) => Action;

export interface Character {
  enter(): Promise<void>;
  idle(): void;
  wave(): Promise<void>;
  attention(on: boolean): void;
  lookAt?(x: number): void;
  rest(): Promise<void>;
  react(kind: 'yes' | 'no' | 'success' | 'error'): Promise<void>;
  exit(): Promise<void>;
  setColors(colors: CharacterColors): void;
  destroy(): void;
}

export interface CharacterModule {
  id: string;
  name: string;
  api: 1;
  box: { width: number; height: number; ground: number };
  seat: 'on-top' | 'beside' | 'corner';
  still(state: 'idle' | 'rest'): string;
  scrub?(t: number): string;
  mount(host: HTMLElement, ctx: { height: number; side: 'left' | 'right'; reducedMotion: boolean; colors: CharacterColors }): Character;
}

export interface ProviderAdapter {
  id: string;
  name: string;
  transport: 'json' | 'jsonp' | 'frame' | 'opaque' | 'demo';
  confirms?: boolean;
  match?(address: string): RegExpExecArray | null;
  config?(match: RegExpExecArray): Record<string, unknown>;
  build(config: Record<string, any>, person: { email: string; name?: string; consent?: boolean; pageUrl?: string; pageTitle?: string }): Record<string, unknown>;
  read?(answer: { ok: boolean; status?: number; data: any; text?: string }): { ok: boolean; message?: string; next?: string; already?: boolean; confirmed?: 'pending' | 'done' };
  hosted?(config: Record<string, any>, person?: Record<string, unknown>): string | undefined;
  handOff?(config: Record<string, any>, win: Window): boolean;
  frameMessage?(data: Record<string, any>): { reply?: unknown; height?: number; done?: boolean } | null;
}

export type Remember = 'shown' | 'dismissed' | 'opened' | 'signedUp';

export interface PolitePop {
  (config?: Config): PolitePop;
  version: string;
  on<K extends keyof PolitePopEvents>(event: K, fn: (detail: PolitePopEvents[K]) => void): () => void;
  show(askId?: string): Promise<boolean>;
  hide(): Promise<void>;
  state(): PolitePopState | null;
  record(what: Remember): void;
  reset(): void;
  destroy(): void;
  trigger(name: string, factory: TriggerFactory): void;
  target(name: string, factory: TargetFactory): void;
  action(name: string, factory: ActionFactory): void;
  character(name: string, module: CharacterModule): void;
  provider(adapter: ProviderAdapter): void;
}

export declare const VERSION: string;

export declare function createPolitePop(win: Window): PolitePop;

declare global {
  interface Window {
    PolitePop?: PolitePop;
    politePopConfig?: Config;
  }
  interface DocumentEventMap {
    'politepop:progress': CustomEvent<PolitePopEvents['progress']>;
    'politepop:polite': CustomEvent<PolitePopEvents['polite']>;
    'politepop:show': CustomEvent<PolitePopEvents['show']>;
    'politepop:hide': CustomEvent<PolitePopEvents['hide']>;
    'politepop:open': CustomEvent<PolitePopEvents['open']>;
    'politepop:dismiss': CustomEvent<PolitePopEvents['dismiss']>;
    'politepop:signup': CustomEvent<PolitePopEvents['signup']>;
    'politepop:error': CustomEvent<PolitePopEvents['error']>;
  }
}
