export type TopicId = "binary-search" | "html" | "css" | "javascript";

export type TutorMode = "live" | "demo";

export type MessageRole = "tutor" | "student";

export type MessageKind =
  | "normal"
  | "hint"
  | "solution"
  | "key-idea"
  | "summary"
  | "off-topic";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  kind?: MessageKind;
  hintNumber?: 1 | 2;
  timestamp: string;
}

export interface KeyIdea {
  title: string;
  explanation: string;
  tinyExample: string;
  takeaway: string;
}

export interface SolutionStep {
  title: string;
  detail: string;
  why: string;
}

export interface StepByStepSolution {
  summary: string;
  steps: SolutionStep[];
  codeLabel?: string;
  code?: string;
}

export interface ConceptProblem {
  id: string;
  topic: TopicId;
  concept: string;
  title: string;
  prompt: string;
  starterCode?: string;
  sampleTriedPlaceholder: string;
  clarifyingQuestion: string;
  hint1: string;
  hint2: string;
  keyIdea: KeyIdea;
  stepByStepSolution: StepByStepSolution;
  similarProblem: {
    title: string;
    prompt: string;
    concept: string;
  };
  sampleConversation: Array<{
    role: MessageRole;
    content: string;
    kind?: MessageKind;
    hintNumber?: 1 | 2;
  }>;
}

export interface TopicInfo {
  id: TopicId;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  conceptsList: string[];
  accentColor: string;
  badgeText: string;
}

export interface RoundSession {
  id: string;
  roundNumber: number;
  topic: TopicId;
  conceptId: string;
  conceptName: string;
  problemTitle: string;
  problemText: string;
  triedText: string;
  messages: ChatMessage[];
  hintsUsed: number;
  hasAttempted: boolean;
  solutionRevealed: boolean;
  completed: boolean;
  learnedSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export type TutorActionType =
  | "start"
  | "reply"
  | "hint"
  | "key-idea"
  | "solution"
  | "complete";

export interface TutorApiRequest {
  action: TutorActionType;
  topic: TopicId;
  conceptId: string;
  problemText: string;
  triedText: string;
  studentMessage?: string;
  messages: ChatMessage[];
  hintsUsed: number;
  hasAttempted: boolean;
}

export interface TutorApiResponse {
  mode: TutorMode;
  provider?: string;
  reply: string;
  kind: MessageKind;
  hintsUsed: number;
  hintNumber?: 1 | 2;
  hasAttempted: boolean;
  completed: boolean;
  solutionRevealed: boolean;
  learnedSummary?: string;
  keyIdea?: KeyIdea;
  similarProblem?: {
    title: string;
    prompt: string;
    concept: string;
  };
}
