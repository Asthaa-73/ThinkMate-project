"use client";

import React, { useState } from "react";
import { Cpu, GraduationCap, Sparkles } from "lucide-react";
import { TopicId, TutorMode } from "@/types/tutor";
import { HomeScreen } from "./HomeScreen";
import { SampleConversationModal } from "./SampleConversationModal";
import { TutorWorkspace } from "./TutorWorkspace";

interface ThinkMateAppProps {
  initialMode: TutorMode;
  initialProvider: string;
}

export function ThinkMateApp({
  initialMode,
  initialProvider,
}: ThinkMateAppProps) {
  const [view, setView] = useState<"home" | "workspace">("home");
  const [selectedTopic, setSelectedTopic] = useState<TopicId>("binary-search");
  const [selectedConceptId, setSelectedConceptId] = useState<
    string | undefined
  >(undefined);
  const [sampleModalOpen, setSampleModalOpen] = useState<boolean>(false);
  const [sampleModalTopic, setSampleModalTopic] =
    useState<TopicId>("binary-search");

  function handleStartLearning(topic: TopicId = "binary-search") {
    setSelectedTopic(topic);
    setSelectedConceptId(undefined);
    setView("workspace");
  }

  function handleTrySampleProblem(topic: TopicId, conceptId: string) {
    setSelectedTopic(topic);
    setSelectedConceptId(conceptId);
    setView("workspace");
  }

  function handleOpenSamples(topic: TopicId) {
    setSampleModalTopic(topic);
    setSampleModalOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setView("home")}
            className="group flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-xl p-1 -ml-1"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 text-white shadow-[0_4px_0_#3730a3,0_8px_16px_-4px_rgba(79,70,229,0.4)] transition duration-200 group-hover:-translate-y-0.5 group-hover:rotate-3">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-slate-900">
                ThinkMate
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                You&apos;ve got this · Semester 1 Study Partner
              </span>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-2xs ${
                initialMode === "live"
                  ? "border-emerald-200 bg-emerald-50/90 text-emerald-800"
                  : "border-amber-200 bg-amber-50/90 text-amber-900"
              }`}
              title={
                initialMode === "live"
                  ? `Connected to ${initialProvider}`
                  : "Demo Mode: using ThinkMate's built-in sample & interactive rule-based tutor because no AI API key is configured."
              }
            >
              {initialMode === "live" ? (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              ) : (
                <Cpu className="h-3.5 w-3.5 text-amber-600" />
              )}
              <span>
                {initialMode === "live"
                  ? `Live AI · ${initialProvider}`
                  : "Demo Mode (Offline Tutor)"}
              </span>
            </div>

            {view === "home" && (
              <button
                type="button"
                onClick={() => handleStartLearning("binary-search")}
                className="btn-3d-primary hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Start learning
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1">
        {view === "home" ? (
          <HomeScreen
            mode={initialMode}
            provider={initialProvider}
            onStartLearning={handleStartLearning}
            onOpenSamples={handleOpenSamples}
          />
        ) : (
          <TutorWorkspace
            mode={initialMode}
            provider={initialProvider}
            initialTopic={selectedTopic}
            initialConceptId={selectedConceptId}
            onGoHome={() => setView("home")}
            onOpenSamples={handleOpenSamples}
          />
        )}
      </div>

      <SampleConversationModal
        isOpen={sampleModalOpen}
        activeTopic={sampleModalTopic}
        onSelectTopic={setSampleModalTopic}
        onTryProblem={handleTrySampleProblem}
        onClose={() => setSampleModalOpen(false)}
      />
    </div>
  );
}
