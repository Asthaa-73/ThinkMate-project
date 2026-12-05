"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  History,
  Info,
  Lightbulb,
  Loader2,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  TOPICS,
  TOPIC_MAP,
  getProblemById,
  getProblemsByTopic,
} from "@/data/curriculum";
import {
  ChatMessage,
  MessageKind,
  RoundSession,
  TopicId,
  TutorActionType,
  TutorApiResponse,
  TutorMode,
} from "@/types/tutor";
import { MessageContent } from "./MessageContent";

interface TutorWorkspaceProps {
  mode: TutorMode;
  provider: string;
  initialTopic: TopicId;
  initialConceptId?: string;
  onGoHome: () => void;
  onOpenSamples: (topic: TopicId) => void;
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const MESSAGE_BADGES: Partial<
  Record<MessageKind, { label: string; className: string }>
> = {
  hint: {
    label: "Hint",
    className: "bg-amber-100 text-amber-900 border-amber-200",
  },
  "key-idea": {
    label: "Key Idea",
    className: "bg-teal-100 text-teal-900 border-teal-200",
  },
  solution: {
    label: "Step-by-Step Solution",
    className: "bg-violet-100 text-violet-900 border-violet-200",
  },
  summary: {
    label: "Round Complete",
    className: "bg-emerald-100 text-emerald-900 border-emerald-200",
  },
  "off-topic": {
    label: "Topic Focus",
    className: "bg-slate-200 text-slate-800 border-slate-300",
  },
};

export function TutorWorkspace({
  mode,
  provider,
  initialTopic,
  initialConceptId,
  onGoHome,
  onOpenSamples,
}: TutorWorkspaceProps) {
  const [rounds, setRounds] = useState<RoundSession[]>([]);
  const [activeRoundId, setActiveRoundId] = useState<string | null>(null);
  const [isSettingUpNewRound, setIsSettingUpNewRound] = useState<boolean>(true);
  const [showMobileRounds, setShowMobileRounds] = useState<boolean>(false);

  const [setupTopic, setSetupTopic] = useState<TopicId>(initialTopic);
  const [setupConceptId, setSetupConceptId] = useState<string>(() => {
    if (initialConceptId) return initialConceptId;
    const list = getProblemsByTopic(initialTopic);
    return list[0]?.id ?? "custom";
  });
  const [setupProblemText, setSetupProblemText] = useState<string>(() => {
    if (initialConceptId) {
      const found = getProblemById(initialConceptId);
      if (found) return found.prompt;
    }
    const list = getProblemsByTopic(initialTopic);
    return list[0]?.prompt ?? "";
  });
  const [setupTriedText, setSetupTriedText] = useState<string>("");
  const [setupError, setSetupError] = useState<string | null>(null);

  const [draftMessage, setDraftMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<{
    action: TutorActionType;
    studentMessage?: string;
    roundId: string;
  } | null>(null);
  const [isBriefExpanded, setIsBriefExpanded] = useState<boolean>(true);
  const [latestSimilarProblem, setLatestSimilarProblem] = useState<{
    title: string;
    prompt: string;
    concept: string;
  } | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const activeRound = rounds.find((r) => r.id === activeRoundId) ?? null;
  const completedCount = rounds.filter((r) => r.completed).length;
  const topicProblems = getProblemsByTopic(setupTopic);
  const selectedCuratedProblem =
    setupConceptId !== "custom" ? getProblemById(setupConceptId) : undefined;

  useEffect(() => {
    if (initialConceptId) {
      const p = getProblemById(initialConceptId);
      if (p) {
        setSetupTopic(p.topic);
        setSetupConceptId(p.id);
        setSetupProblemText(p.prompt);
        setSetupTriedText("");
        setIsSettingUpNewRound(true);
      }
    }
  }, [initialConceptId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeRound?.messages.length, isLoading]);

  function handleSelectSetupTopic(topic: TopicId) {
    setSetupTopic(topic);
    setSetupError(null);
    const list = getProblemsByTopic(topic);
    if (list.length > 0) {
      setSetupConceptId(list[0].id);
      setSetupProblemText(list[0].prompt);
    } else {
      setSetupConceptId("custom");
      setSetupProblemText("");
    }
  }

  function handleSelectConcept(conceptId: string) {
    setSetupConceptId(conceptId);
    setSetupError(null);
    if (conceptId === "custom") {
      setSetupProblemText("");
      return;
    }
    const found = getProblemById(conceptId);
    if (found) {
      setSetupProblemText(found.prompt);
    }
  }

  async function callTutorApi(params: {
    action: TutorActionType;
    round: RoundSession;
    studentMessage?: string;
  }): Promise<TutorApiResponse> {
    const response = await fetch("/api/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: params.action,
        topic: params.round.topic,
        conceptId: params.round.conceptId,
        problemText: params.round.problemText,
        triedText: params.round.triedText,
        studentMessage: params.studentMessage ?? "",
        messages: params.round.messages,
        hintsUsed: params.round.hintsUsed,
        hasAttempted: params.round.hasAttempted,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(
        data?.error || "Unable to reach the tutor right now. Please try again."
      );
    }
    return data as TutorApiResponse;
  }

  async function handleStartRound(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const trimmedProblem = setupProblemText.trim();
    if (!trimmedProblem) {
      setSetupError(
        "Please select a concept or write the question you want to practice."
      );
      return;
    }

    setSetupError(null);
    setChatError(null);
    setLatestSimilarProblem(null);

    const curated =
      setupConceptId !== "custom" ? getProblemById(setupConceptId) : undefined;
    const nextRoundNumber = rounds.length + 1;
    const trimmedTried = setupTriedText.trim();
    const now = new Date().toISOString();

    const initialMessages: ChatMessage[] = [];
    if (trimmedTried) {
      initialMessages.push({
        id: createId(),
        role: "student",
        content: `**What I tried:** ${trimmedTried}`,
        timestamp: now,
      });
    }

    const newRound: RoundSession = {
      id: createId(),
      roundNumber: nextRoundNumber,
      topic: setupTopic,
      conceptId: curated ? curated.id : "custom",
      conceptName: curated ? curated.concept : "Custom Question",
      problemTitle: curated ? curated.title : "Your Question",
      problemText: trimmedProblem,
      triedText: trimmedTried,
      messages: initialMessages,
      hintsUsed: 0,
      hasAttempted: trimmedTried.length > 0,
      solutionRevealed: false,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    setRounds((prev) => [newRound, ...prev]);
    setActiveRoundId(newRound.id);
    setIsSettingUpNewRound(false);
    setIsBriefExpanded(true);
    setIsLoading(true);

    try {
      const res = await callTutorApi({ action: "start", round: newRound });
      const tutorMsg: ChatMessage = {
        id: createId(),
        role: "tutor",
        content: res.reply,
        kind: res.kind,
        hintNumber: res.hintNumber,
        timestamp: new Date().toISOString(),
      };
      setRounds((prev) =>
        prev.map((r) =>
          r.id === newRound.id
            ? {
                ...r,
                messages: [...r.messages, tutorMsg],
                hintsUsed: res.hintsUsed,
                hasAttempted: res.hasAttempted,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to start tutoring round.";
      setChatError(msg);
      setLastFailedAction({ action: "start", roundId: newRound.id });
    } finally {
      setIsLoading(false);
      setTimeout(() => composerRef.current?.focus(), 80);
    }
  }

  async function handleRoundAction(
    action: TutorActionType,
    studentText?: string
  ) {
    if (!activeRound || isLoading) return;
    if (action === "hint" && activeRound.hintsUsed >= 2) {
      return;
    }

    setChatError(null);
    setLastFailedAction(null);

    const trimmedStudent = (studentText ?? "").trim();
    let updatedRound = activeRound;

    if (action === "reply" && trimmedStudent) {
      const studentMsg: ChatMessage = {
        id: createId(),
        role: "student",
        content: trimmedStudent,
        timestamp: new Date().toISOString(),
      };
      updatedRound = {
        ...activeRound,
        messages: [...activeRound.messages, studentMsg],
        updatedAt: new Date().toISOString(),
      };
      setRounds((prev) =>
        prev.map((r) => (r.id === activeRound.id ? updatedRound : r))
      );
      setDraftMessage("");
    }

    setIsLoading(true);
    try {
      const res = await callTutorApi({
        action,
        round: updatedRound,
        studentMessage: trimmedStudent,
      });

      const tutorMsg: ChatMessage = {
        id: createId(),
        role: "tutor",
        content: res.reply,
        kind: res.kind,
        hintNumber: res.hintNumber,
        timestamp: new Date().toISOString(),
      };

      if (res.similarProblem) {
        setLatestSimilarProblem(res.similarProblem);
      }

      setRounds((prev) =>
        prev.map((r) =>
          r.id === updatedRound.id
            ? {
                ...r,
                messages: [...r.messages, tutorMsg],
                hintsUsed: Math.min(2, res.hintsUsed),
                hasAttempted: res.hasAttempted,
                completed: r.completed || res.completed,
                solutionRevealed: r.solutionRevealed || res.solutionRevealed,
                learnedSummary: res.learnedSummary ?? r.learnedSummary,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong getting the tutor response.";
      setChatError(msg);
      setLastFailedAction({
        action,
        studentMessage: trimmedStudent,
        roundId: updatedRound.id,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRestartCurrentProblem() {
    if (!activeRound || isLoading) return;
    setChatError(null);
    setLatestSimilarProblem(null);

    const now = new Date().toISOString();
    const initialMessages: ChatMessage[] = [];
    if (activeRound.triedText.trim()) {
      initialMessages.push({
        id: createId(),
        role: "student",
        content: `**What I tried:** ${activeRound.triedText.trim()}`,
        timestamp: now,
      });
    }

    const resetRound: RoundSession = {
      ...activeRound,
      messages: initialMessages,
      hintsUsed: 0,
      hasAttempted: activeRound.triedText.trim().length > 0,
      solutionRevealed: false,
      completed: false,
      learnedSummary: undefined,
      updatedAt: now,
    };

    setRounds((prev) =>
      prev.map((r) => (r.id === activeRound.id ? resetRound : r))
    );
    setIsLoading(true);

    try {
      const res = await callTutorApi({ action: "start", round: resetRound });
      const tutorMsg: ChatMessage = {
        id: createId(),
        role: "tutor",
        content: res.reply,
        kind: res.kind,
        timestamp: new Date().toISOString(),
      };
      setRounds((prev) =>
        prev.map((r) =>
          r.id === resetRound.id
            ? {
                ...r,
                messages: [...r.messages, tutorMsg],
                hintsUsed: res.hintsUsed,
                hasAttempted: res.hasAttempted,
              }
            : r
        )
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to restart problem.";
      setChatError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleOpenNewRoundSetup(prefillSimilar?: {
    title: string;
    prompt: string;
    concept: string;
  }) {
    setChatError(null);
    setDraftMessage("");
    setLatestSimilarProblem(null);

    if (prefillSimilar && activeRound) {
      setSetupTopic(activeRound.topic);
      setSetupConceptId("custom");
      setSetupProblemText(prefillSimilar.prompt);
      setSetupTriedText("");
    } else if (activeRound) {
      setSetupTopic(activeRound.topic);
      const list = getProblemsByTopic(activeRound.topic);
      const nextConcept =
        list.find((p) => p.id !== activeRound.conceptId) ?? list[0];
      if (nextConcept) {
        setSetupConceptId(nextConcept.id);
        setSetupProblemText(nextConcept.prompt);
      } else {
        setSetupConceptId("custom");
        setSetupProblemText("");
      }
      setSetupTriedText("");
    }
    setIsSettingUpNewRound(true);
  }

  function handleSelectPastRound(roundId: string) {
    setActiveRoundId(roundId);
    setIsSettingUpNewRound(false);
    setChatError(null);
    setShowMobileRounds(false);
  }

  function handleComposerKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (draftMessage.trim() && !isLoading) {
        void handleRoundAction("reply", draftMessage);
      }
    }
  }

  const activeStarterCode =
    activeRound && activeRound.conceptId !== "custom"
      ? getProblemById(activeRound.conceptId)?.starterCode
      : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </button>

          {rounds.length > 0 && (
            <button
              type="button"
              onClick={() => setShowMobileRounds((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 lg:hidden"
            >
              <History className="h-4 w-4 text-indigo-600" />
              Rounds ({rounds.length})
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenSamples(setupTopic)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Sample chats
          </button>

          {!isSettingUpNewRound && (
            <button
              type="button"
              onClick={() => handleOpenNewRoundSetup()}
              className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Start a new round
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside
          className={`${
            showMobileRounds ? "block" : "hidden"
          } lg:block space-y-4`}
        >
          <div className="surface-3d rounded-2xl border border-slate-200/80 bg-white/90 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <History className="h-4 w-4 text-indigo-600" />
                Practice Rounds
              </h2>
              <div className="flex items-center gap-1.5">
                {completedCount > 0 && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    {completedCount} solved
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenNewRoundSetup()}
                  aria-label="Start a new round"
                  className="rounded-lg p-1 text-indigo-600 transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  title="Start a new round"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {rounds.length === 0 ? (
              <div className="mt-3 rounded-xl border border-dashed border-indigo-200/80 bg-indigo-50/40 p-4 text-center">
                <p className="text-xs font-semibold text-indigo-900">
                  Ready when you are
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                  Pick a concept and share what you tried to kick off Round 1.
                </p>
              </div>
            ) : (
              <ul className="mt-3 space-y-2" aria-label="Round history">
                {rounds.map((r) => {
                  const isSelected =
                    !isSettingUpNewRound && r.id === activeRoundId;
                  const topicMeta = TOPIC_MAP[r.topic];
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectPastRound(r.id)}
                        className={`w-full rounded-xl border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isSelected
                            ? "border-indigo-300 bg-indigo-50/70 shadow-2xs"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            Round {r.roundNumber}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              r.completed
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {r.completed ? "Done" : `${r.hintsUsed}/2 hints`}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-indigo-700">
                          {topicMeta.name} · {r.conceptName}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                          {r.problemTitle}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-100/80 bg-gradient-to-br from-white to-emerald-50/40 p-4 text-xs text-slate-600 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Info className="h-3.5 w-3.5 text-emerald-600" />
              {mode === "live" ? "Live AI Active" : "Demo Mode Active"}
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600">
              {mode === "live"
                ? `Connected to ${provider}. Take your time—you've got 2 hints per round.`
                : "No AI API key is configured, so ThinkMate is using its structured Demo Tutor for all 4 topics."}
            </p>
          </div>
        </aside>

        <main className="min-w-0">
          {isSettingUpNewRound || !activeRound ? (
            <form
              onSubmit={handleStartRound}
              className="surface-3d animate-fade-up rounded-3xl border border-slate-200/80 bg-white/95 p-5 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-gradient-to-r from-indigo-50 to-teal-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    <Sparkles className="h-3 w-3 text-indigo-600" />
                    Round {rounds.length + 1} · Hints reset to 0 of 2
                  </span>
                  <h1 className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                    Set up your practice problem
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Take a breath — every strong programmer started right here. Pick a topic, choose or write a question, and share what you&apos;ve tried so far.
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-slate-800">
                  1. Choose a topic
                </label>
                <div
                  className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                  role="radiogroup"
                  aria-label="Learning topic"
                >
                  {TOPICS.map((t) => {
                    const selected = t.id === setupTopic;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectSetupTopic(t.id)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          selected
                            ? "border-indigo-600 bg-indigo-50/90 text-indigo-950 shadow-[0_3px_0_#c7d2fe,0_6px_12px_-4px_rgba(79,70,229,0.2)] -translate-y-0.5"
                            : "border-slate-200 bg-white text-slate-700 shadow-[0_2px_0_#e2e8f0] hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 active:translate-y-0.5"
                        }`}
                      >
                        <div className="text-sm font-bold">{t.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {t.badgeText}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="concept-select"
                  className="block text-sm font-semibold text-slate-800"
                >
                  2. Select a concept or enter your own question
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {topicProblems.map((p) => {
                    const active = setupConceptId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectConcept(p.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {p.concept}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleSelectConcept("custom")}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      setupConceptId === "custom"
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-dashed border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
                    }`}
                  >
                    + Enter my own question
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="problem-textarea"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {selectedCuratedProblem
                    ? `Problem: ${selectedCuratedProblem.title}`
                    : "Your question or exercise"}
                </label>
                <textarea
                  id="problem-textarea"
                  rows={3}
                  value={setupProblemText}
                  onChange={(e) => {
                    setSetupProblemText(e.target.value);
                    setSetupError(null);
                  }}
                  placeholder={`Paste or describe your ${TOPIC_MAP[setupTopic].name} question here...`}
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />

                {selectedCuratedProblem?.starterCode &&
                  setupProblemText === selectedCuratedProblem.prompt && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                      <div className="border-b border-slate-800 bg-slate-950/60 px-3.5 py-1.5 text-[11px] font-medium text-slate-400">
                        Starter snippet
                      </div>
                      <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-5 text-slate-100">
                        <code>{selectedCuratedProblem.starterCode}</code>
                      </pre>
                    </div>
                  )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="tried-textarea"
                  className="block text-sm font-semibold text-slate-800"
                >
                  3. What have you tried?{" "}
                  <span className="font-normal text-slate-500">
                    (or where are you stuck?)
                  </span>
                </label>
                <textarea
                  id="tried-textarea"
                  rows={3}
                  value={setupTriedText}
                  onChange={(e) => setSetupTriedText(e.target.value)}
                  placeholder={
                    selectedCuratedProblem?.sampleTriedPlaceholder ??
                    "Share your current attempt, code snippet, or your first guess..."
                  }
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Even a rough hunch counts as progress! Or leave this blank and
                  ThinkMate will ask one gentle starting question.
                </p>
              </div>

              {setupError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{setupError}</span>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                {rounds.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setIsSettingUpNewRound(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Back to Round {activeRound?.roundNumber ?? rounds[0].roundNumber}
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">
                    You get up to <strong>2 hints</strong> for each problem.
                  </span>
                )}

                <button
                  type="submit"
                  className="btn-3d-primary inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  <Sparkles className="h-4 w-4" />
                  Start tutoring round
                </button>
              </div>
            </form>
          ) : (
            <div className="surface-3d animate-fade-up flex h-[calc(100vh-10.5rem)] min-h-[580px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95">
              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50/50 via-white to-teal-50/40 px-4 py-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                        Round {activeRound.roundNumber}
                      </span>
                      <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800">
                        {TOPIC_MAP[activeRound.topic].name}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {activeRound.conceptName}
                      </span>
                    </div>
                    <h2 className="mt-1 text-base font-bold text-slate-900">
                      {activeRound.problemTitle}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      aria-live="polite"
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                        activeRound.hintsUsed >= 2
                          ? "border-amber-300 bg-amber-50 text-amber-900"
                          : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      <Lightbulb
                        className={`h-3.5 w-3.5 ${
                          activeRound.hintsUsed >= 2
                            ? "text-amber-600"
                            : "text-amber-500"
                        }`}
                      />
                      <span>
                        {activeRound.hintsUsed === 0
                          ? "Hint 0 of 2"
                          : `Hint ${activeRound.hintsUsed} of 2`}
                      </span>
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span
                          className={`h-2.5 w-2.5 rounded-full shadow-inner ${
                            activeRound.hintsUsed >= 1
                              ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_1px_2px_rgba(217,119,6,0.5)]"
                              : "bg-slate-200"
                          }`}
                        />
                        <span
                          className={`h-2.5 w-2.5 rounded-full shadow-inner ${
                            activeRound.hintsUsed >= 2
                              ? "bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_1px_2px_rgba(217,119,6,0.5)]"
                              : "bg-slate-200"
                          }`}
                        />
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleRestartCurrentProblem}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      title="Restart current problem"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restart
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRoundAction("key-idea")}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                      Key idea
                    </button>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setIsBriefExpanded((v) => !v)}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
                  >
                    <span>Problem brief</span>
                    {isBriefExpanded ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                  {isBriefExpanded && (
                    <div className="border-t border-slate-100 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                      <p>{activeRound.problemText}</p>
                      {activeStarterCode && (
                        <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] leading-4 text-slate-100">
                          <code>{activeStarterCode}</code>
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
                {activeRound.messages.length === 0 && !isLoading ? (
                  <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
                    <Sparkles className="h-8 w-8 text-indigo-400" />
                    <p className="mt-2 text-sm font-medium text-slate-700">
                      Starting your tutoring conversation...
                    </p>
                  </div>
                ) : (
                  activeRound.messages.map((msg) => {
                    const isStudent = msg.role === "student";
                    const badge =
                      !isStudent && msg.kind ? MESSAGE_BADGES[msg.kind] : null;
                    const badgeText =
                      msg.kind === "hint" && msg.hintNumber
                        ? `Hint ${msg.hintNumber} of 2`
                        : badge?.label;

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${
                          isStudent ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`animate-fade-up max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3.5 ${
                            isStudent
                              ? "rounded-tr-xs bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm"
                              : msg.kind === "hint"
                                ? "rounded-tl-xs border border-amber-200/90 bg-amber-50/75 text-slate-800 shadow-2xs"
                                : msg.kind === "key-idea"
                                  ? "rounded-tl-xs border border-teal-200/90 bg-teal-50/65 text-slate-800 shadow-2xs"
                                  : msg.kind === "solution"
                                    ? "rounded-tl-xs border border-violet-200/90 bg-violet-50/60 text-slate-800 shadow-2xs"
                                    : msg.kind === "summary"
                                      ? "rounded-tl-xs border border-emerald-200/90 bg-emerald-50/75 text-slate-800 shadow-2xs"
                                      : "rounded-tl-xs border border-slate-200/80 bg-slate-50/75 text-slate-800 shadow-2xs"
                          }`}
                        >
                          <div
                            className={`mb-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold ${
                              isStudent ? "text-indigo-100" : "text-slate-600"
                            }`}
                          >
                            {!isStudent && (
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 text-[10px] font-bold text-white shadow-2xs">
                                T
                              </span>
                            )}
                            <span>{isStudent ? "You" : "ThinkMate"}</span>
                            {badge && badgeText && (
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                              >
                                {badgeText}
                              </span>
                            )}
                          </div>
                          <MessageContent
                            content={msg.content}
                            isStudent={isStudent}
                          />
                        </div>
                      </div>
                    );
                  })
                )}

                {isLoading && (
                  <div className="flex justify-start" aria-live="polite">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                      <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                      <span>ThinkMate is thinking...</span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{chatError}</span>
                    </div>
                    {lastFailedAction && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleRoundAction(
                            lastFailedAction.action,
                            lastFailedAction.studentMessage
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-700 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-800"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retry
                      </button>
                    )}
                  </div>
                )}

                {(activeRound.completed || activeRound.solutionRevealed) &&
                  latestSimilarProblem && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                            Next Optional Challenge
                          </div>
                          <p className="mt-0.5 text-sm font-semibold text-slate-900">
                            {latestSimilarProblem.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {latestSimilarProblem.prompt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenNewRoundSetup(latestSimilarProblem)
                          }
                          className="shrink-0 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-700"
                        >
                          Try in a new round
                        </button>
                      </div>
                    </div>
                  )}

                <div ref={chatEndRef} />
              </div>

              {activeRound.hintsUsed >= 2 && (
                <div
                  role="status"
                  className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900 sm:px-6"
                >
                  Both hints (2 of 2) have been used for this problem. Let&apos;s
                  keep reasoning together with questions, review the key idea,
                  or start a new round!
                </div>
              )}

              <div className="border-t border-slate-200 bg-slate-50/60 px-4 py-3 sm:px-6">
                <div className="mb-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleRoundAction("hint")}
                    disabled={isLoading || activeRound.hintsUsed >= 2}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-[0_2px_0_#fcd34d] transition hover:-translate-y-0.5 hover:bg-amber-100 active:translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {activeRound.hintsUsed >= 2
                      ? "All 2 hints used"
                      : `Get a hint (${2 - activeRound.hintsUsed} left)`}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleRoundAction("key-idea")}
                    disabled={isLoading}
                    className="btn-3d-neutral inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                    Review key idea
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleRoundAction("complete")}
                    disabled={isLoading || activeRound.completed}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-[0_2px_0_#a7f3d0] transition hover:-translate-y-0.5 hover:bg-emerald-100 active:translate-y-0.5 disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeRound.completed
                      ? "Round completed"
                      : "I got it — wrap up"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleRoundAction("solution")}
                    disabled={isLoading}
                    className="btn-3d-neutral inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    title="Available after sharing an attempt"
                  >
                    <Wrench className="h-3.5 w-3.5 text-violet-600" />
                    Step-by-step solution
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draftMessage.trim() && !isLoading) {
                      void handleRoundAction("reply", draftMessage);
                    }
                  }}
                  className="flex items-end gap-2.5"
                >
                  <label htmlFor="chat-composer" className="sr-only">
                    Share your code, answer, or reasoning
                  </label>
                  <textarea
                    ref={composerRef}
                    id="chat-composer"
                    rows={2}
                    value={draftMessage}
                    onChange={(e) => setDraftMessage(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder="Share your answer, paste your code, or explain what you're thinking... (Enter to send)"
                    className="flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !draftMessage.trim()}
                    aria-label="Send message"
                    className="btn-3d-primary inline-flex h-11 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none disabled:transform-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
