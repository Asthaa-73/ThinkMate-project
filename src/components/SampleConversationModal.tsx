"use client";

import React, { useEffect } from "react";
import { X, Sparkles, ArrowRight, MessageSquare } from "lucide-react";
import { CONCEPT_PROBLEMS, TOPIC_MAP } from "@/data/curriculum";
import { TopicId } from "@/types/tutor";
import { MessageContent } from "./MessageContent";

interface SampleConversationModalProps {
  isOpen: boolean;
  activeTopic: TopicId;
  onSelectTopic: (topic: TopicId) => void;
  onTryProblem: (topic: TopicId, conceptId: string) => void;
  onClose: () => void;
}

export function SampleConversationModal({
  isOpen,
  activeTopic,
  onSelectTopic,
  onTryProblem,
  onClose,
}: SampleConversationModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sampleProblem =
    CONCEPT_PROBLEMS.find((p) => p.topic === activeTopic) ?? CONCEPT_PROBLEMS[0];
  const topicInfo = TOPIC_MAP[activeTopic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-dialog-title"
    >
      <div className="surface-3d animate-fade-up flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/60 px-6 py-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <MessageSquare className="h-3.5 w-3.5" />
              Sample Tutoring Conversation
            </div>
            <h2
              id="sample-dialog-title"
              className="mt-1 text-lg font-bold text-slate-900"
            >
              See how ThinkMate guides without giving away answers
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sample conversation"
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-white px-6 py-3">
          {(["binary-search", "html", "css", "javascript"] as TopicId[]).map(
            (tId) => {
              const t = TOPIC_MAP[tId];
              const selected = tId === activeTopic;
              return (
                <button
                  key={tId}
                  type="button"
                  onClick={() => onSelectTopic(tId)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    selected
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.name}
                </button>
              );
            }
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                {topicInfo.name} · {sampleProblem.concept}
              </span>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Sample Demo
              </span>
            </div>
            <h3 className="mt-1 font-bold text-slate-900">
              {sampleProblem.title}
            </h3>
            <p className="mt-1 text-sm text-slate-600">{sampleProblem.prompt}</p>
          </div>

          <div className="space-y-3">
            {sampleProblem.sampleConversation.map((msg, i) => {
              const isStudent = msg.role === "student";
              return (
                <div
                  key={i}
                  className={`flex ${
                    isStudent ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      isStudent
                        ? "rounded-tr-xs bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs"
                        : "rounded-tl-xs border border-slate-200/80 bg-slate-50/70 text-slate-800 shadow-2xs"
                    }`}
                  >
                    <div
                      className={`mb-1 flex items-center gap-1.5 text-xs font-semibold ${
                        isStudent ? "text-indigo-100" : "text-indigo-600"
                      }`}
                    >
                      {!isStudent && <Sparkles className="h-3.5 w-3.5" />}
                      <span>{isStudent ? "Student" : "ThinkMate"}</span>
                      {msg.kind === "summary" && (
                        <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Solved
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
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
          <p className="text-xs text-slate-600">
            Notice how the tutor nudges gently instead of spoiling the answer.
          </p>
          <button
            type="button"
            onClick={() => {
              onTryProblem(activeTopic, sampleProblem.id);
              onClose();
            }}
            className="btn-3d-primary inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Try this problem yourself
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
