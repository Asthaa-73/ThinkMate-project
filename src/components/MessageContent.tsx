"use client";

import React from "react";

interface MessageContentProps {
  content: string;
  isStudent?: boolean;
}

function renderInline(text: string, isStudent: boolean): React.ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className={
            isStudent
              ? "rounded bg-indigo-700/60 px-1.5 py-0.5 font-mono text-[0.86em] text-indigo-50"
              : "rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.86em] text-indigo-700 border border-slate-200/80"
          }
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MessageContent({
  content,
  isStudent = false,
}: MessageContentProps) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed break-words">
      {segments.map((segment, segIdx) => {
        if (segment.startsWith("```") && segment.endsWith("```")) {
          const inner = segment.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const firstLine =
            firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : "";
          const codeBody =
            firstNewline !== -1 && /^[a-zA-Z0-9_-]+$/.test(firstLine)
              ? inner.slice(firstNewline + 1)
              : inner.replace(/^\n/, "");

          return (
            <pre
              key={segIdx}
              className={
                isStudent
                  ? "overflow-x-auto rounded-lg bg-indigo-950/70 p-3 font-mono text-xs leading-5 text-indigo-50 border border-indigo-400/30"
                  : "overflow-x-auto rounded-lg bg-slate-900 p-3.5 font-mono text-xs leading-5 text-slate-100 border border-slate-800"
              }
            >
              <code>{codeBody.trimEnd()}</code>
            </pre>
          );
        }

        const blocks = segment.split(/\n{2,}/);
        return blocks.map((block, blockIdx) => {
          const trimmed = block.trim();
          if (!trimmed) return null;

          if (trimmed === "---") {
            return (
              <hr
                key={`${segIdx}-${blockIdx}`}
                className={
                  isStudent ? "border-indigo-400/40" : "border-slate-200"
                }
              />
            );
          }

          const lines = trimmed.split("\n");
          return (
            <div key={`${segIdx}-${blockIdx}`} className="space-y-1">
              {lines.map((line, lineIdx) => (
                <p key={lineIdx}>{renderInline(line, isStudent)}</p>
              ))}
            </div>
          );
        });
      })}
    </div>
  );
}
