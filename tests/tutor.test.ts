import assert from "node:assert/strict";
import test from "node:test";
import { CONCEPT_PROBLEMS, TOPICS } from "../src/data/curriculum.ts";
import {
  MAX_HINTS,
  generateTutorResponse,
  getTutorAvailability,
} from "../src/lib/tutorEngine.ts";

test("all four core topics have curated problems and sample conversations", () => {
  assert.equal(TOPICS.length, 4);
  for (const topic of TOPICS) {
    const problems = CONCEPT_PROBLEMS.filter((p) => p.topic === topic.id);
    assert.ok(problems.length >= 4, `Expected >= 4 problems for ${topic.id}`);
    for (const p of problems) {
      assert.ok(p.sampleConversation.length >= 2);
      assert.ok(p.hint1.length > 0 && p.hint2.length > 0);
    }
  }
});

test("reports demo mode when no AI key is configured", () => {
  const savedGemini = process.env.GEMINI_API_KEY;
  const savedGoogle = process.env.GOOGLE_API_KEY;
  const savedOpenAI = process.env.OPENAI_API_KEY;
  const savedAnthropic = process.env.ANTHROPIC_API_KEY;

  delete process.env.GEMINI_API_KEY;
  delete process.env.GOOGLE_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;

  const status = getTutorAvailability();
  assert.equal(status.mode, "demo");

  if (savedGemini) process.env.GEMINI_API_KEY = savedGemini;
  if (savedGoogle) process.env.GOOGLE_API_KEY = savedGoogle;
  if (savedOpenAI) process.env.OPENAI_API_KEY = savedOpenAI;
  if (savedAnthropic) process.env.ANTHROPIC_API_KEY = savedAnthropic;
});

test("enforces a maximum of two hints per problem", async () => {
  const problem = CONCEPT_PROBLEMS[0];
  const baseReq = {
    topic: problem.topic,
    conceptId: problem.id,
    problemText: problem.prompt,
    triedText: "",
    messages: [],
    hasAttempted: false,
  };

  const hint1 = await generateTutorResponse({
    ...baseReq,
    action: "hint",
    hintsUsed: 0,
  });
  assert.equal(hint1.hintsUsed, 1);
  assert.equal(hint1.hintNumber, 1);
  assert.equal(hint1.kind, "hint");

  const hint2 = await generateTutorResponse({
    ...baseReq,
    action: "hint",
    hintsUsed: 1,
  });
  assert.equal(hint2.hintsUsed, 2);
  assert.equal(hint2.hintNumber, 2);
  assert.equal(hint2.kind, "hint");

  const hint3 = await generateTutorResponse({
    ...baseReq,
    action: "hint",
    hintsUsed: MAX_HINTS,
  });
  assert.equal(hint3.hintsUsed, 2);
  assert.equal(hint3.hintNumber, undefined);
  assert.notEqual(hint3.kind, "hint");
  assert.match(hint3.reply, /already used both hints/i);
});

test("redirects off-topic questions kindly to the four supported areas", async () => {
  const res = await generateTutorResponse({
    action: "reply",
    topic: "javascript",
    conceptId: "custom",
    problemText: "Help me with SQL joins in PostgreSQL",
    triedText: "",
    studentMessage: "Can you teach me SQL INNER JOIN?",
    messages: [],
    hintsUsed: 0,
    hasAttempted: true,
  });
  assert.equal(res.kind, "off-topic");
  assert.match(res.reply, /Binary Search/i);
  assert.match(res.reply, /JavaScript/i);
});

test("asks for an attempt before giving full solution, then provides step-by-step after trying", async () => {
  const problem = CONCEPT_PROBLEMS[0];
  const beforeAttempt = await generateTutorResponse({
    action: "solution",
    topic: problem.topic,
    conceptId: problem.id,
    problemText: problem.prompt,
    triedText: "",
    messages: [],
    hintsUsed: 0,
    hasAttempted: false,
  });
  assert.equal(beforeAttempt.solutionRevealed, false);
  assert.match(beforeAttempt.reply, /first try/i);

  const afterAttempt = await generateTutorResponse({
    action: "solution",
    topic: problem.topic,
    conceptId: problem.id,
    problemText: problem.prompt,
    triedText: "I checked 88 and went left",
    messages: [],
    hintsUsed: 1,
    hasAttempted: true,
  });
  assert.equal(afterAttempt.solutionRevealed, true);
  assert.equal(afterAttempt.kind, "solution");
  assert.match(afterAttempt.reply, /Step-by-Step Solution/i);
  assert.ok(afterAttempt.similarProblem);
});

test("completes round when student explains the correct reasoning", async () => {
  const problem = CONCEPT_PROBLEMS[0];
  const res = await generateTutorResponse({
    action: "reply",
    topic: problem.topic,
    conceptId: problem.id,
    problemText: problem.prompt,
    triedText: "I checked 88 first",
    studentMessage:
      "Because the list is not sorted, 15 is actually on the right of 88 so discarding the right half misses it.",
    messages: [],
    hintsUsed: 0,
    hasAttempted: true,
  });
  assert.equal(res.completed, true);
  assert.equal(res.kind, "summary");
  assert.ok(res.learnedSummary);
  assert.ok(res.similarProblem);
});

test("supports key-idea, custom questions, and feedback across HTML, CSS, and JavaScript", async () => {
  const htmlRes = await generateTutorResponse({
    action: "reply",
    topic: "html",
    conceptId: "html-images-alt",
    problemText: "Why won't <img href=\"campus.jpg\"></img> load?",
    triedText: "I used href like an anchor tag",
    studentMessage: "It needs src=\"campus.jpg\" and alt text, and no closing </img> tag.",
    messages: [],
    hintsUsed: 0,
    hasAttempted: true,
  });
  assert.equal(htmlRes.completed, true);
  assert.equal(htmlRes.kind, "summary");

  const cssKeyIdea = await generateTutorResponse({
    action: "key-idea",
    topic: "css",
    conceptId: "css-box-model",
    problemText: "Padding vs margin",
    triedText: "",
    messages: [],
    hintsUsed: 1,
    hasAttempted: false,
  });
  assert.equal(cssKeyIdea.kind, "key-idea");
  assert.ok(cssKeyIdea.keyIdea);
  assert.match(cssKeyIdea.reply, /padding/i);

  const customJsStart = await generateTutorResponse({
    action: "start",
    topic: "javascript",
    conceptId: "custom",
    problemText: "Why does my array loop print undefined at the end?",
    triedText: "",
    messages: [],
    hintsUsed: 0,
    hasAttempted: false,
  });
  assert.equal(customJsStart.kind, "normal");
  assert.equal(customJsStart.hintsUsed, 0);
  assert.match(customJsStart.reply, /what have you tried/i);
});

test("Binary Search solutions explain every iteration and show the loop code", async () => {
  const fullTraceProblem = CONCEPT_PROBLEMS.find((p) => p.id === "bs-full-trace")!;
  const curatedSol = await generateTutorResponse({
    action: "solution",
    topic: "binary-search",
    conceptId: fullTraceProblem.id,
    problemText: fullTraceProblem.prompt,
    triedText: "I checked mid = 3",
    messages: [],
    hintsUsed: 1,
    hasAttempted: true,
  });
  assert.equal(curatedSol.kind, "solution");
  assert.match(curatedSol.reply, /Iteration 1/i);
  assert.match(curatedSol.reply, /Iteration 2/i);
  assert.match(curatedSol.reply, /while\s*\(low\s*<=\s*high\)/);

  const customSol = await generateTutorResponse({
    action: "solution",
    topic: "binary-search",
    conceptId: "custom",
    problemText: "Trace [2, 5, 8, 12, 16, 23, 38] searching for 23",
    triedText: "I started at mid = 3 which is 12",
    messages: [],
    hintsUsed: 0,
    hasAttempted: true,
  });
  assert.equal(customSol.kind, "solution");
  assert.match(customSol.reply, /Iteration 1/);
  assert.match(customSol.reply, /Iteration 2/);
  assert.match(customSol.reply, /index `5`/);
  assert.match(customSol.reply, /while\s*\(low\s*<=\s*high\)/);
});
