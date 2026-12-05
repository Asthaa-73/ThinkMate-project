import { NextRequest, NextResponse } from "next/server";
import { generateTutorResponse } from "@/lib/tutorEngine";
import { TopicId, TutorActionType, TutorApiRequest } from "@/types/tutor";

const VALID_TOPICS: TopicId[] = ["binary-search", "html", "css", "javascript"];
const VALID_ACTIONS: TutorActionType[] = [
  "start",
  "reply",
  "hint",
  "key-idea",
  "solution",
  "complete",
];

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<TutorApiRequest>;

    if (!body.topic || !VALID_TOPICS.includes(body.topic)) {
      return NextResponse.json(
        {
          error:
            "Please select one of the four supported topics: Binary Search, HTML, CSS, or JavaScript.",
        },
        { status: 400 }
      );
    }

    if (!body.action || !VALID_ACTIONS.includes(body.action)) {
      return NextResponse.json(
        { error: "Invalid tutoring action requested." },
        { status: 400 }
      );
    }

    if (!body.problemText || !body.problemText.trim()) {
      return NextResponse.json(
        { error: "Please select a concept or enter a problem first." },
        { status: 400 }
      );
    }

    const sanitizedRequest: TutorApiRequest = {
      action: body.action,
      topic: body.topic,
      conceptId: body.conceptId || "custom",
      problemText: body.problemText.trim(),
      triedText: typeof body.triedText === "string" ? body.triedText : "",
      studentMessage:
        typeof body.studentMessage === "string" ? body.studentMessage : "",
      messages: Array.isArray(body.messages) ? body.messages : [],
      hintsUsed:
        typeof body.hintsUsed === "number"
          ? Math.min(2, Math.max(0, body.hintsUsed))
          : 0,
      hasAttempted: Boolean(body.hasAttempted),
    };

    const result = await generateTutorResponse(sanitizedRequest);
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Something went wrong reaching the tutor.";
    return NextResponse.json(
      {
        error: `Couldn't get a tutor response right now (${message}). Please try again.`,
      },
      { status: 500 }
    );
  }
}
