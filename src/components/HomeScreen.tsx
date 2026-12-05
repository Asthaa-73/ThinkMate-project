"use client";

import React from "react";
import {
  ArrowRight,
  Binary,
  Code2,
  Compass,
  FileCode2,
  HeartHandshake,
  Lightbulb,
  MessageCircleQuestion,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import { TOPICS } from "@/data/curriculum";
import { TopicId, TutorMode } from "@/types/tutor";
import { TiltCard3D } from "./TiltCard3D";

interface HomeScreenProps {
  mode: TutorMode;
  provider: string;
  onStartLearning: (topic?: TopicId) => void;
  onOpenSamples: (topic: TopicId) => void;
}

const TOPIC_ICONS: Record<TopicId, React.ReactNode> = {
  "binary-search": <Binary className="h-6 w-6 text-indigo-600" />,
  html: <FileCode2 className="h-6 w-6 text-amber-600" />,
  css: <Palette className="h-6 w-6 text-teal-600" />,
  javascript: <Code2 className="h-6 w-6 text-violet-600" />,
};

const TOPIC_CARD_STYLES: Record<
  TopicId,
  {
    topBar: string;
    iconBg: string;
    badge: string;
    borderHover: string;
    buttonHover: string;
  }
> = {
  "binary-search": {
    topBar: "from-indigo-500 to-blue-500",
    iconBg: "bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-100",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    borderHover: "hover:border-indigo-300",
    buttonHover: "group-hover:bg-indigo-600",
  },
  html: {
    topBar: "from-amber-400 to-orange-500",
    iconBg: "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100",
    badge: "bg-amber-50 text-amber-800 border-amber-200/80",
    borderHover: "hover:border-amber-300",
    buttonHover: "group-hover:bg-amber-600",
  },
  css: {
    topBar: "from-teal-400 to-emerald-500",
    iconBg: "bg-gradient-to-br from-teal-50 to-emerald-50 border-teal-100",
    badge: "bg-teal-50 text-teal-800 border-teal-200/80",
    borderHover: "hover:border-teal-300",
    buttonHover: "group-hover:bg-teal-600",
  },
  javascript: {
    topBar: "from-violet-500 to-fuchsia-500",
    iconBg: "bg-gradient-to-br from-violet-50 to-fuchsia-50 border-violet-100",
    badge: "bg-violet-50 text-violet-700 border-violet-200/80",
    borderHover: "hover:border-violet-300",
    buttonHover: "group-hover:bg-violet-600",
  },
};

export function HomeScreen({
  mode,
  provider,
  onStartLearning,
  onOpenSamples,
}: HomeScreenProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="surface-3d relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-6 sm:p-10 lg:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-indigo-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-emerald-100/50 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 top-1/2 h-56 w-56 rounded-full bg-amber-100/50 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_0.85fr]">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-indigo-100 bg-gradient-to-r from-indigo-50 via-violet-50 to-teal-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              Welcome, Semester 1 Explorer
              <span className="text-indigo-300">•</span>
              <span className="text-slate-600">
                {mode === "live"
                  ? `Live AI (${provider})`
                  : "Demo Mode (Offline Tutor)"}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
              Learn by thinking through problems,{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 bg-clip-text text-transparent">
                one calm step at a time.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Three months into B.Tech and figuring things out?{" "}
              <strong className="font-semibold text-slate-800">
                ThinkMate
              </strong>{" "}
              is a patient study partner cheering you on. Instead of rushing to
              give away answers, it asks clear guiding questions, explains new
              terms warmly, and gives up to{" "}
              <strong className="font-semibold text-slate-800">
                two thoughtful hints per problem
              </strong>
              .
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onStartLearning("binary-search")}
                className="btn-3d-primary inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-base font-semibold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Start learning
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenSamples("binary-search")}
                className="btn-3d-neutral inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/40 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <MessageCircleQuestion className="h-4 w-4 text-indigo-600" />
                See sample conversations
              </button>
            </div>
          </div>

          <div className="py-2">
            <div className="animate-float-3d surface-3d rounded-2xl border border-slate-200/90 bg-white/95 p-5">
              <div
                style={{ transform: "translateZ(20px)" }}
                className="flex items-center justify-between border-b border-slate-100 pb-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <HeartHandshake className="h-4 w-4 text-teal-600" />
                  Calm Tutoring Preview
                </div>
                <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shadow-2xs">
                  Hint 1 of 2
                </span>
              </div>

              <div
                style={{ transform: "translateZ(28px)" }}
                className="mt-3.5 space-y-3 text-xs"
              >
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-xs bg-gradient-to-br from-indigo-600 to-violet-600 px-3.5 py-2.5 text-white shadow-md">
                  I checked 88 in the middle and looked left, so why did I miss 15?
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-tl-xs border border-teal-100 bg-teal-50/70 px-3.5 py-2.5 text-slate-700 shadow-xs">
                  <span className="block font-bold text-teal-800 mb-1">
                    ThinkMate
                  </span>
                  Great observation! You followed the usual rule—now peek at index 3 of{" "}
                  <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] text-indigo-700">
                    [42, 10, 88, 15, 73]
                  </code>
                  . What made going left miss it?
                </div>
                <div className="flex items-center justify-between rounded-xl bg-emerald-50/90 border border-emerald-100 px-3 py-2 text-[11px] font-medium text-emerald-800 shadow-2xs">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                    No rush, no spoilers — you discover the &ldquo;aha!&rdquo;
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-10 grid gap-4 border-t border-slate-100 pt-8 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-2xl border border-indigo-100/70 bg-indigo-50/40 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-2xs">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Share what you tried
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Pick a concept or enter your own question. Even a rough hunch is a great start!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-amber-100/80 bg-amber-50/45 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-2xs">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2. Up to 2 gentle hints
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Hint 1 gives a nudge; Hint 2 points closer—never more than 2 per problem.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-emerald-100/80 bg-emerald-50/45 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-2xs">
              <RotateCcw className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                3. Celebrate & start fresh
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Review the key idea, trace every step, and open a clean new round anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-11" aria-labelledby="topics-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="topics-heading"
              className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
            >
              Pick a topic to explore today
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              ThinkMate focuses on four core first-semester topics so every explanation feels clear, warm, and approachable.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {TOPICS.map((topic) => {
            const style = TOPIC_CARD_STYLES[topic.id];
            return (
              <TiltCard3D
                key={topic.id}
                maxTilt={5}
                className={`surface-3d group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-6 ${style.borderHover}`}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${style.topBar}`}
                />

                <div style={{ transform: "translateZ(18px)" }}>
                  <div className="flex items-start justify-between gap-3 pt-1">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border shadow-[0_4px_0_rgba(15,23,42,0.06),0_8px_16px_-4px_rgba(15,23,42,0.08)] transition-transform duration-200 group-hover:scale-105 ${style.iconBg}`}
                    >
                      {TOPIC_ICONS[topic.id]}
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold shadow-2xs ${style.badge}`}
                    >
                      {topic.badgeText}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    {topic.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {topic.tagline}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {topic.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {topic.conceptsList.map((concept) => (
                      <span
                        key={concept}
                        className="rounded-lg border border-slate-200/70 bg-slate-50/90 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{ transform: "translateZ(14px)" }}
                  className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenSamples(topic.id)}
                    className="text-xs font-semibold text-slate-500 transition hover:text-indigo-600 focus:outline-none focus:underline"
                  >
                    Preview sample chat
                  </button>

                  <button
                    type="button"
                    onClick={() => onStartLearning(topic.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-[0_3px_0_#020617,0_8px_16px_-4px_rgba(15,23,42,0.28)] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_1px_0_#020617] ${style.buttonHover} focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2`}
                  >
                    Practice {topic.shortLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      </section>
    </div>
  );
}
