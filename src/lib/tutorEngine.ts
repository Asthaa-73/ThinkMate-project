import {
  CONCEPT_PROBLEMS,
  TOPIC_MAP,
  getProblemById,
} from "../data/curriculum.ts";
import type {
  ChatMessage,
  ConceptProblem,
  KeyIdea,
  MessageKind,
  TopicId,
  TutorApiRequest,
  TutorApiResponse,
  TutorMode,
} from "../types/tutor.ts";

export const MAX_HINTS = 2;

export function getTutorAvailability(): {
  mode: TutorMode;
  provider: string;
} {
  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) {
    return { mode: "live", provider: "Google Gemini" };
  }
  if (process.env.OPENAI_API_KEY) {
    return { mode: "live", provider: "OpenAI" };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return { mode: "live", provider: "Anthropic" };
  }
  return { mode: "demo", provider: "ThinkMate Demo Tutor" };
}

const OFF_TOPIC_KEYWORDS = [
  "python",
  "java ",
  "c++",
  "cpp",
  "react",
  "angular",
  "vue",
  "django",
  "flask",
  "spring boot",
  "sql",
  "database",
  "mongodb",
  "linked list",
  "binary tree",
  "graph",
  "dynamic programming",
  "calculus",
  "physics",
  "chemistry",
  "recursion",
  "sorting algorithm",
  "merge sort",
  "quick sort",
  "bubble sort",
  "typescript",
  "node.js",
  "express",
  "docker",
  "git ",
  "linux",
];

const SUPPORTED_KEYWORDS = [
  "binary search",
  "sorted",
  "mid",
  "midpoint",
  "low",
  "high",
  "html",
  "tag",
  "head",
  "body",
  "href",
  "img",
  "src",
  "alt",
  "form",
  "label",
  "input",
  "css",
  "selector",
  "box model",
  "padding",
  "margin",
  "border",
  "flex",
  "flexbox",
  "responsive",
  "media",
  "color",
  "contrast",
  "javascript",
  "js",
  "const",
  "let",
  "var",
  "loop",
  "for",
  "while",
  "if",
  "else",
  "function",
  "return",
  "array",
  "dom",
  "queryselector",
  "addeventlistener",
  "click",
];

export function isOffTopicMessage(text: string): boolean {
  const lower = text.toLowerCase();
  const hasSupported = SUPPORTED_KEYWORDS.some((kw) => lower.includes(kw));
  if (hasSupported) return false;
  return OFF_TOPIC_KEYWORDS.some((kw) => lower.includes(kw));
}

function isAskingForHint(text: string): boolean {
  const lower = text.toLowerCase().trim();
  return (
    /\b(hint|clue|nudge)\b/.test(lower) &&
    !/\b(no hint|don't want a hint|without hint)\b/.test(lower)
  );
}

function isAskingForFullSolution(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    /\b(full answer|full solution|give me the answer|tell me the answer|show solution|show the answer|just solve it|give up|answer please|solution please)\b/.test(
      lower
    ) ||
    /what is the (exact |final )?(answer|solution)\??$/.test(lower.trim())
  );
}

function isStuckOrUnsure(text: string): boolean {
  const lower = text.toLowerCase();
  return /\b(don't know|dont know|no idea|stuck|confused|not sure|clueless|help me)\b/.test(
    lower
  );
}

function formatStepByStepSolution(problem: ConceptProblem): string {
  const stepLabel = problem.topic === "binary-search" ? "Walkthrough" : "Step";
  const lines = [
    `**Step-by-Step Solution**`,
    "",
    problem.stepByStepSolution.summary,
    "",
    ...problem.stepByStepSolution.steps.map((step, index) => {
      const heading =
        problem.topic === "binary-search"
          ? `**${step.title}**`
          : `**${stepLabel} ${index + 1}: ${step.title}**`;
      return `${heading}\n${step.detail}\n*Why this works:* ${step.why}`;
    }),
  ];

  if (problem.stepByStepSolution.code) {
    lines.push(
      "",
      `**${problem.stepByStepSolution.codeLabel ?? "Code being traced"}:**`,
      "```js",
      problem.stepByStepSolution.code,
      "```"
    );
  }

  lines.push(
    "",
    `---`,
    `**Try a similar problem on your own:** *${problem.similarProblem.title}*`,
    problem.similarProblem.prompt
  );
  return lines.join("\n");
}

function buildCustomBinarySearchSolution(problemText: string): string {
  const arrayMatch = problemText.match(/\[\s*(-?\d+(?:\s*,\s*-?\d+)+)\s*\]/);
  const targetMatch = problemText.match(
    /(?:target\s*(?:=|is|:)?|find|search(?:ing)?(?:\s+for)?)\s*(-?\d+)/i
  );

  let arr = [3, 8, 12, 19, 25, 31, 40];
  let target = 31;
  let usingExample = true;

  if (arrayMatch) {
    const parsed = arrayMatch[1]
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n));
    if (parsed.length >= 2) {
      const isSorted = parsed.every((v, i) => i === 0 || parsed[i - 1] <= v);
      if (isSorted && targetMatch) {
        arr = parsed;
        target = Number(targetMatch[1]);
        usingExample = false;
      }
    }
  }

  const iterations: string[] = [];
  let low = 0;
  let high = arr.length - 1;
  let iter = 1;
  let foundIndex = -1;

  while (low <= high && iter <= 15) {
    const mid = Math.floor((low + high) / 2);
    const val = arr[mid];
    if (val === target) {
      foundIndex = mid;
      iterations.push(
        `**Iteration ${iter}:** \`low = ${low}\`, \`high = ${high}\`, \`mid = Math.floor((${low} + ${high}) / 2) = ${mid}\` → \`arr[${mid}] = ${val}\`. Since \`${val} === ${target}\`, we found the target at index \`${mid}\` and stop!`
      );
      break;
    } else if (val < target) {
      const nextLow = mid + 1;
      iterations.push(
        `**Iteration ${iter}:** \`low = ${low}\`, \`high = ${high}\`, \`mid = Math.floor((${low} + ${high}) / 2) = ${mid}\` → \`arr[${mid}] = ${val}\`. Since \`${val} < ${target}\`, discard the left half (\`${low}..${mid}\`) and set \`low = ${nextLow}\`.`
      );
      low = nextLow;
    } else {
      const nextHigh = mid - 1;
      iterations.push(
        `**Iteration ${iter}:** \`low = ${low}\`, \`high = ${high}\`, \`mid = Math.floor((${low} + ${high}) / 2) = ${mid}\` → \`arr[${mid}] = ${val}\`. Since \`${val} > ${target}\`, discard the right half (\`${mid}..${high}\`) and set \`high = ${nextHigh}\`.`
      );
      high = nextHigh;
    }
    iter += 1;
  }

  if (foundIndex === -1) {
    iterations.push(
      `**Stop condition:** Now \`low = ${low}\` is greater than \`high = ${high}\` (\`low > high\`), so the search range is empty and the output is \`-1\` (not found).`
    );
  }

  const headerNote = usingExample
    ? `Here is every iteration Binary Search performs on a small sorted example (\`arr = [${arr.join(", ")}]\`, \`target = ${target}\`) to reach the output:`
    : `Here is every iteration Binary Search performs on \`arr = [${arr.join(", ")}]\` for \`target = ${target}\` to reach the output:`;

  return [
    `**Step-by-Step Solution (Binary Search Iterations)**`,
    "",
    headerNote,
    "",
    ...iterations,
    "",
    `**Binary Search loop code being traced:**`,
    "```js",
    `function binarySearch(arr, target) {`,
    `  let low = 0;`,
    `  let high = arr.length - 1;`,
    ``,
    `  while (low <= high) {`,
    `    const mid = Math.floor((low + high) / 2);`,
    `    if (arr[mid] === target) return mid;`,
    `    if (arr[mid] < target) low = mid + 1;`,
    `    else high = mid - 1;`,
    `  }`,
    `  return -1;`,
    `}`,
    "```",
  ].join("\n");
}

function formatKeyIdea(keyIdea: KeyIdea): string {
  return [
    `**Key Idea: ${keyIdea.title}**`,
    "",
    keyIdea.explanation,
    "",
    "**Tiny example:**",
    "```",
    keyIdea.tinyExample,
    "```",
    `**Takeaway:** ${keyIdea.takeaway}`,
  ].join("\n");
}

function evaluateAttemptForProblem(
  problem: ConceptProblem,
  text: string
): {
  status: "correct" | "partial" | "misconception" | "needs-nudge";
  feedback: string;
} {
  const lower = text.toLowerCase();

  switch (problem.id) {
    case "bs-sorted-data": {
      if (
        (lower.includes("unsorted") ||
          lower.includes("not sorted") ||
          lower.includes("not in order") ||
          lower.includes("order")) &&
        (lower.includes("right") ||
          lower.includes("discard") ||
          lower.includes("throw") ||
          lower.includes("miss") ||
          lower.includes("15"))
      ) {
        return {
          status: "correct",
          feedback:
            "Exactly! Because the list isn't sorted, 15 is sitting to the right of 88 even though 15 < 88. If binary search discards the right half, it throws away the answer!",
        };
      }
      if (lower.includes("sort") || lower.includes("order")) {
        return {
          status: "partial",
          feedback:
            "You're on the right track mentioning order! Look specifically at index 3 in `[42, 10, 88, 15, 73]`: where is 15 compared to 88, and what happens if we throw away the right half?",
        };
      }
      return {
        status: "needs-nudge",
        feedback:
          "Let's check `[42, 10, 88, 15, 73]` together. When `middle = 88` and `target = 15`, standard binary search sees `15 < 88` and looks only to the left (`[42, 10]`). Look at the original list—where was `15` actually sitting?",
      };
    }

    case "bs-range-midpoint": {
      const hasZero = /\b0\b/.test(lower);
      const hasSix = /\b6\b/.test(lower);
      const hasThree = /\b3\b/.test(lower);
      const has24 = /\b24\b/.test(lower);
      if (hasZero && hasSix && (hasThree || has24)) {
        return {
          status: "correct",
          feedback:
            "Spot on! With 0-based indexing, `low = 0` and `high = 6`. Then `mid = Math.floor((0 + 6) / 2) = 3`, and `arr[3]` is `24`.",
        };
      }
      if (/\b1\b/.test(lower) && /\b7\b/.test(lower)) {
        return {
          status: "misconception",
          feedback:
            "Good intuition on the count of 7 items, though watch out for 1-based vs 0-based counting! In arrays, the first item is at index `0`, not `1`. If the first index is `0` and there are 7 items, what is the last index `high`?",
        };
      }
      if (hasZero && hasSix) {
        return {
          status: "partial",
          feedback:
            "Nice! `low = 0` and `high = 6` are completely right. Now plug `0` and `6` into `Math.floor((low + high) / 2)`—what is `mid` and which number in `[5, 11, 18, 24, 30, 41, 56]` sits there?",
        };
      }
      return {
        status: "needs-nudge",
        feedback:
          "Count the positions starting from `0`: index 0 is `5`, index 1 is `11`, and so on. What are `low` and `high` for the full array?",
      };
    }

    case "bs-update-range": {
      if (
        lower.includes("infinite") ||
        lower.includes("loop") ||
        lower.includes("stuck") ||
        lower.includes("forever") ||
        lower.includes("already checked") ||
        lower.includes("mid + 1") ||
        lower.includes("5")
      ) {
        return {
          status: "correct",
          feedback:
            "Exactly right! We already checked `arr[mid]` so we don't need it anymore, and more importantly, when two elements remain (`low=5, high=6`), `mid` rounds down to `5`. Writing `low = mid` would leave `low` at `5` forever in an infinite loop!",
        };
      }
      return {
        status: "partial",
        feedback:
          "Think about two clues: first, we already know `arr[mid]` is `19` (not `31`). Second, what happens when `low = 5` and `high = 6` if `mid = Math.floor((5 + 6) / 2) = 5` and you set `low = mid`?",
      };
    }

    case "bs-full-trace": {
      const hasStep2Bounds =
        (lower.includes("high = 2") ||
          lower.includes("high=2") ||
          lower.includes("0..2") ||
          lower.includes("2")) &&
        (lower.includes("mid = 1") ||
          lower.includes("mid=1") ||
          lower.includes("index 1") ||
          lower.includes("arr[1]"));
      if (hasStep2Bounds) {
        return {
          status: "correct",
          feedback:
            "Clean trace! Step 1: `low=0, high=6, mid=3` (`arr[3]=14 > 6`). Step 2: `low=0, high=2, mid=1` (`arr[1]=6 === 6`) — found at index 1!",
        };
      }
      if (lower.includes("14") || lower.includes("mid=3") || lower.includes("mid = 3")) {
        return {
          status: "partial",
          feedback:
            "Great Step 1 (`mid = 3`, `arr[3] = 14`)! Since `6 < 14`, which bound changes (`low` or `high`), and what does it become for Step 2?",
        };
      }
      return {
        status: "needs-nudge",
        feedback:
          "Start at Step 1 with `low = 0` and `high = 6`. What is `mid = Math.floor((0 + 6) / 2)`, and how does `arr[mid]` compare to `6`?",
      };
    }

    case "html-structure": {
      if (
        lower.includes("body") &&
        (lower.includes("head") || lower.includes("visible") || lower.includes("tab"))
      ) {
        return {
          status: "correct",
          feedback:
            "Yes! `<head>` holds page info like `<title>` (for the browser tab), while `<body>` holds everything visible inside the page—so `<h1>Welcome</h1>` belongs inside `<body>`.",
        };
      }
      return {
        status: "partial",
        feedback:
          "Good start! Think of `<head>` as behind-the-scenes info (like the browser tab `<title>`). Which HTML tag wraps the content that actually appears inside the page?",
      };
    }

    case "html-links-headings": {
      const caughtH7 =
        lower.includes("h6") ||
        lower.includes("h1") ||
        lower.includes("h2") ||
        lower.includes("no h7") ||
        lower.includes("doesn't exist") ||
        lower.includes("heading");
      const caughtHref = lower.includes("href");
      if (caughtH7 && caughtHref) {
        return {
          status: "correct",
          feedback:
            "Both bugs caught! HTML headings only run from `<h1>` to `<h6>` (never `<h7>`), and `<a>` uses `href=\"...\"` instead of `link=\"...\"`.",
        };
      }
      if (caughtH7) {
        return {
          status: "partial",
          feedback:
            "Nice catch on `<h7>`—HTML headings stop at `<h6>`! Now take a look at `<a link=\"https://example.com\">`: what attribute name does `<a>` actually use for a URL?",
        };
      }
      if (caughtHref) {
        return {
          status: "partial",
          feedback:
            "Spot on with `href=` for the `<a>` tag! Now check `<h7>College Club</h7>`—is `<h7>` a valid HTML heading level?",
        };
      }
      return {
        status: "needs-nudge",
        feedback:
          "Inspect each line one by one: first, how many heading tags (`h1` through `h?`) does HTML have? Second, what attribute tells an `<a>` tag where to link?",
      };
    }

    case "html-images-alt": {
      const hasSrc = lower.includes("src");
      const hasAlt = lower.includes("alt");
      if (hasSrc && hasAlt) {
        return {
          status: "correct",
          feedback:
            "Awesome! Switching `href` to `src`, removing `</img>` (since `<img>` is a void element), and adding `alt=\"...\"` makes the image both load properly and stay accessible.",
        };
      }
      if (hasSrc || hasAlt) {
        return {
          status: "partial",
          feedback: `Great catch mentioning \`${hasSrc ? "src" : "alt"}\`! Can you spot the other missing piece (hint: \`<img>\` needs both the file \`src\` and a text description \`alt\`, and no \`</img>\`)?`,
        };
      }
      return {
        status: "needs-nudge",
        feedback:
          "Look at `<img href=\"campus.jpg\"></img>`: `<a>` uses `href`, but what attribute does `<img>` use to find the image file, and what attribute describes it if it fails to load?",
      };
    }

    case "html-forms": {
      if (lower.includes("for") && lower.includes("id")) {
        return {
          status: "correct",
          feedback:
            "Exactly! Giving `<input>` an `id=\"email\"` and matching it with `<label for=\"email\">` binds them together so clicking the label focuses the input (and helps screen readers). Using `type=\"email\"` is a great bonus too!",
        };
      }
      return {
        status: "partial",
        feedback:
          "You're close! Right now `<label>` and `<input>` are just sitting next to each other without knowing they are paired. Which attribute on `<label>` links to an `id` on `<input>`?",
      };
    }

    case "css-selectors": {
      if (lower.includes(".danger") || (lower.includes("dot") && lower.includes("class"))) {
        return {
          status: "correct",
          feedback:
            "Spot on! Plain `button` targets every `<button>` element on the page, whereas `.danger` (with a leading dot) targets only elements with `class=\"danger\"`.",
        };
      }
      return {
        status: "partial",
        feedback:
          "Right—`button` matches all `<button>` tags. In CSS, what symbol do we put before `danger` to select `class=\"danger\"` specifically?",
      };
    }

    case "css-box-model": {
      if (lower.includes("padding") && lower.includes("margin")) {
        return {
          status: "correct",
          feedback:
            "Nailed it! `padding` adds breathing room *inside* the border around the text, and `margin` adds space *outside* the border between neighboring cards.",
        };
      }
      if (lower.includes("padding") || lower.includes("margin")) {
        return {
          status: "partial",
          feedback:
            "Good! Remember the box model from inside out: Content -> `padding` (inside border) -> `border` -> `margin` (outside border). Which property handles the other spacing gap?",
        };
      }
      return {
        status: "needs-nudge",
        feedback:
          "Think of a photo inside a picture frame: one property puts space between the photo and the frame (`padding`), and the other puts space between two frames on the wall (`margin`). Which goes where?",
      };
    }

    case "css-flexbox": {
      if (
        (lower.includes("navbar") || lower.includes("parent") || lower.includes("nav")) &&
        lower.includes("flex")
      ) {
        return {
          status: "correct",
          feedback:
            "Exactly right! Putting `display: flex` on the parent `.navbar` (plus `gap: 16px`) lines up its direct child `<a>` links neatly in a row.",
        };
      }
      return {
        status: "partial",
        feedback:
          "Keep in mind how Flexbox works: the container controls its direct children. Should `display: flex` go on `.navbar` (the parent `<nav>`) or on each individual `<a>` tag?",
      };
    }

    case "css-responsive-colors": {
      const fixedWidth =
        lower.includes("max-width") ||
        lower.includes("100%") ||
        lower.includes("overflow") ||
        lower.includes("wide") ||
        lower.includes("900");
      const fixedColor =
        lower.includes("contrast") ||
        lower.includes("dark") ||
        lower.includes("light") ||
        lower.includes("readable") ||
        lower.includes("color");
      if (fixedWidth && fixedColor) {
        return {
          status: "correct",
          feedback:
            "Spot on! `width: 900px` overflows narrow phone screens (use `width: 100%; max-width: 900px;` instead), and light gray `#cbd5e1` on near-white `#f8fafc` is too low-contrast to read comfortably.",
        };
      }
      return {
        status: "partial",
        feedback:
          "Good eye on one of the two issues! Double-check both: 1) what happens to a fixed `width: 900px` on a 375px phone screen, and 2) how readable is `#cbd5e1` text on a `#f8fafc` background?",
      };
    }

    case "js-variables-conditionals": {
      if (
        lower.includes(">=") ||
        lower.includes("===") ||
        lower.includes("assign") ||
        lower.includes("comparison")
      ) {
        return {
          status: "correct",
          feedback:
            "Yes! Single `=` is assignment (trying to overwrite `const attendance`), not a comparison. Changing it to `if (attendance >= 75)` checks the condition properly and prints `'Shortage'` when attendance is `60`.",
        };
      }
      return {
        status: "partial",
        feedback:
          "Look closely at line 2: `if (attendance = 75)`. In JavaScript, there is a big difference between `=` and `===` (or `>=`). What does a single `=` do?",
      };
    }

    case "js-loops-bugs": {
      if (
        lower.includes("i < marks.length") ||
        lower.includes("< marks.length") ||
        lower.includes("undefined") ||
        lower.includes("off by one") ||
        lower.includes("off-by-one") ||
        (lower.includes("<") && lower.includes("<="))
      ) {
        return {
          status: "correct",
          feedback:
            "Bullseye! With `i <= marks.length`, `i` reaches `3`, and `marks[3]` is `undefined`. Adding `60 + undefined` gives `NaN`. Switching `<=` to `<` keeps `i` within `0, 1, 2` and outputs `60`.",
        };
      }
      return {
        status: "partial",
        feedback:
          "You're close—check what `marks.length` equals (`3`) and what happens on the very last iteration when `i` equals `3`. Does `marks[3]` exist?",
      };
    }

    case "js-functions-arrays": {
      if (lower.includes("return")) {
        return {
          status: "correct",
          feedback:
            "Exactly! `console.log` only prints to the screen, so the function implicitly returns `undefined`. Adding `return score * 2;` hands `30` back to `result`.",
        };
      }
      return {
        status: "partial",
        feedback:
          "`console.log(score * 2)` shows `30` in the console, but `result` stays `undefined` because the function didn't send any value back. Which JavaScript keyword sends a value out of a function?",
      };
    }

    case "js-dom-interaction": {
      if (lower.includes("#greetbtn") || lower.includes("#")) {
        return {
          status: "correct",
          feedback:
            "Nailed it! `document.querySelector` expects CSS selector syntax, so it needs `'#greetBtn'` with the `#` prefix to match `id=\"greetBtn\"` (otherwise `btn` is `null`).",
        };
      }
      return {
        status: "partial",
        feedback:
          "Look at the two `querySelector` lines side by side: `document.querySelector('greetBtn')` vs `document.querySelector('#msg')`. What symbol tells `querySelector` to look for an `id`?",
      };
    }

    default:
      return {
        status: "needs-nudge",
        feedback:
          "Thanks for sharing your thinking! Let's break down the next small step together.",
      };
  }
}

function buildCustomKeyIdea(topic: TopicId, problemText: string): KeyIdea {
  const topicInfo = TOPIC_MAP[topic];
  switch (topic) {
    case "binary-search":
      return {
        title: "Halving a sorted range with `low`, `high`, and `mid`",
        explanation:
          "Binary search requires sorted data. At each step, inspect `mid = Math.floor((low + high) / 2)`: if `arr[mid] === target`, stop; if `target < arr[mid]`, move `high = mid - 1`; otherwise move `low = mid + 1`.",
        tinyExample:
          "while (low <= high) {\n  const mid = Math.floor((low + high) / 2);\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) low = mid + 1;\n  else high = mid - 1;\n}",
        takeaway: `Check sorted order first, then make sure every step moves past \`mid\` for: "${problemText.slice(0, 60)}..."`,
      };
    case "html":
      return {
        title: "Meaningful HTML tags + exact attributes",
        explanation:
          "HTML organizes content by meaning: `<head>` for metadata, `<body>` for visible content, `<h1>`–`<h6>` for headings, `<a href=\"...\">` for links, `<img src=\"...\" alt=\"...\">` for images, and `<label for=\"...\">` paired with `<input id=\"...\">` for forms.",
        tinyExample:
          "<section>\n  <h2>Notice</h2>\n  <a href=\"notes.html\">Read notes</a>\n</section>",
        takeaway: `Pick the tag that matches the content's role (${topicInfo.name}).`,
      };
    case "css":
      return {
        title: "Target carefully, respect the box model, and check layout",
        explanation:
          "CSS rules combine a selector (`tag`, `.class`, `#id`) with properties. Use `padding` inside borders, `margin` outside borders, `display: flex` on parent containers for rows/columns, and `max-width` + readable contrast for responsive pages.",
        tinyExample:
          ".box {\n  padding: 12px;\n  margin-bottom: 16px;\n  max-width: 600px;\n}",
        takeaway: "Inspect which element a selector matches and whether spacing belongs inside or outside the border.",
      };
    case "javascript":
      return {
        title: "Trace state step by step (`let`/`const`, loops, `return`, DOM)",
        explanation:
          "JavaScript bugs often come from `=` vs `===`, loop boundaries (`i < arr.length`), missing `return` statements, or `querySelector` missing `#` or `.`. Tracing variable values one line at a time reveals where behavior diverges.",
        tinyExample:
          "const items = [2, 4, 6];\nfor (let i = 0; i < items.length; i++) {\n  console.log(i, items[i]);\n}",
        takeaway: "Check variable values line by line and verify what each expression evaluates to.",
      };
  }
}

function buildCustomHints(topic: TopicId): { hint1: string; hint2: string } {
  switch (topic) {
    case "binary-search":
      return {
        hint1:
          "First verify two basics: is the array sorted, and what are your starting `low` (0) and `high` (`length - 1`) indices?",
        hint2:
          "Compute `mid = Math.floor((low + high) / 2)`, compare `arr[mid]` with your target, and then shrink the range using `low = mid + 1` or `high = mid - 1` (never leaving `mid` inside).",
      };
    case "html":
      return {
        hint1:
          "Check the structure first: is visible content inside `<body>`, and do your opening and closing tags match properly?",
        hint2:
          "Inspect the tag attributes carefully (`href` for `<a>`, `src` and `alt` for `<img>`, `for` matching `id` on `<label>`/`<input>`).",
      };
    case "css":
      return {
        hint1:
          "Start by checking your selector: does it match the exact element you intended (element vs `.class` vs `#id`), and is it on the parent or child?",
        hint2:
          "Next, separate inside spacing (`padding`) from outside spacing (`margin`), or use `display: flex` with `gap` on the parent container.",
      };
    case "javascript":
      return {
        hint1:
          "Trace the code with a small example input: what is each variable's value right before the line that surprises you?",
        hint2:
          "Check four common first-semester traps: `=` vs `===`, `i < arr.length` vs `<=`, missing `return` in a function, or missing `#`/`.` in `document.querySelector`.",
      };
  }
}

function runDemoTutor(req: TutorApiRequest): TutorApiResponse {
  const curated = getProblemById(req.conceptId);
  const topicInfo = TOPIC_MAP[req.topic];
  const hintsUsed = Math.min(Math.max(0, req.hintsUsed), MAX_HINTS);
  const trimmedMsg = (req.studentMessage ?? "").trim();
  const trimmedTried = (req.triedText ?? "").trim();
  const hasAttempted =
    req.hasAttempted ||
    trimmedTried.length > 0 ||
    (req.action === "reply" &&
      trimmedMsg.length > 0 &&
      !isAskingForFullSolution(trimmedMsg) &&
      !isAskingForHint(trimmedMsg));

  const textToCheck =
    req.action === "start" ? req.problemText : trimmedMsg || req.problemText;
  if (
    textToCheck &&
    isOffTopicMessage(textToCheck) &&
    req.action !== "hint" &&
    req.action !== "key-idea"
  ) {
    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `That sounds like an interesting question! Right now, **ThinkMate** is focused on helping first-semester students build strong foundations in four core areas: **Binary Search**, **HTML**, **CSS**, and **JavaScript**.\n\nIf you'd like, pick one of those four topics (or share how this connects to Binary Search, HTML, CSS, or JavaScript), and we can work through it step by step together!`,
      kind: "off-topic",
      hintsUsed,
      hasAttempted,
      completed: false,
      solutionRevealed: false,
    };
  }

  if (req.action === "start") {
    if (curated) {
      if (trimmedTried.length > 0) {
        const evalResult = evaluateAttemptForProblem(curated, trimmedTried);
        if (evalResult.status === "correct") {
          return {
            mode: "demo",
            provider: "ThinkMate Demo Tutor",
            reply: `${evalResult.feedback}\n\nYou've already spotted the core idea! To lock it in, how would you explain this key takeaway in one short sentence to a classmate?`,
            kind: "normal",
            hintsUsed,
            hasAttempted: true,
            completed: false,
            solutionRevealed: false,
          };
        }
        return {
          mode: "demo",
          provider: "ThinkMate Demo Tutor",
          reply: `Thanks for sharing what you've tried—that gives us a great starting point!\n\n${evalResult.feedback}\n\nTake a moment to think through that step and tell me what you notice.`,
          kind: "normal",
          hintsUsed,
          hasAttempted: true,
          completed: false,
          solutionRevealed: false,
        };
      }

      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: `Welcome! Let's work through **${curated.title}** together, one small step at a time.\n\nBefore we jump into any hints, what have you tried so far—or what is your first hunch about this question?\n\n*Guiding question:* ${curated.clarifyingQuestion}`,
        kind: "normal",
        hintsUsed,
        hasAttempted: false,
        completed: false,
        solutionRevealed: false,
      };
    }

    if (trimmedTried.length > 0) {
      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: `Thanks for bringing your own **${topicInfo.name}** question and sharing what you tried!\n\nI can see you wrote: *"${trimmedTried.slice(0, 140)}${trimmedTried.length > 140 ? "..." : ""}"*.\n\nLet's look at one small piece first: what output or behavior were you expecting, and what actually happened (or where did you get stuck)?`,
        kind: "normal",
        hintsUsed,
        hasAttempted: true,
        completed: false,
        solutionRevealed: false,
      };
    }

    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `Great **${topicInfo.name}** question! Let's tackle it together without rushing.\n\nFirst, what have you tried so far, and what part feels unclear right now? Even a rough guess or a snippet of code helps!`,
      kind: "normal",
      hintsUsed,
      hasAttempted: false,
      completed: false,
      solutionRevealed: false,
    };
  }

  if (req.action === "hint" || (req.action === "reply" && isAskingForHint(trimmedMsg))) {
    if (hintsUsed >= MAX_HINTS) {
      const guidingFollowUp = curated
        ? curated.clarifyingQuestion
        : "What does the first line of your attempt do right now, and what did you expect instead?";
      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: `You've already used both hints (**2 of 2**) for this problem, so I won't give a third hint—but I'm still right here with you!\n\nLet's try a different angle instead: ${guidingFollowUp}\n\nYou can also click **Review key idea**, share your best guess, or ask for the step-by-step solution once you've given it a try.`,
        kind: "normal",
        hintsUsed: MAX_HINTS,
        hasAttempted,
        completed: false,
        solutionRevealed: false,
      };
    }

    const nextHintNum = (hintsUsed + 1) as 1 | 2;
    const customHints = buildCustomHints(req.topic);
    const hintText = curated
      ? nextHintNum === 1
        ? curated.hint1
        : curated.hint2
      : nextHintNum === 1
        ? customHints.hint1
        : customHints.hint2;

    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply:
        nextHintNum === 1
          ? `**Hint 1 of 2 (Small nudge):**\n\n${hintText}\n\nGive that a try—what do you think the next step is?`
          : `**Hint 2 of 2 (Closer clue):**\n\n${hintText}\n\nThat's the final hint for this round. Walk me through what you'd write or answer next!`,
      kind: "hint",
      hintsUsed: nextHintNum,
      hintNumber: nextHintNum,
      hasAttempted,
      completed: false,
      solutionRevealed: false,
    };
  }

  if (req.action === "key-idea") {
    const keyIdea = curated
      ? curated.keyIdea
      : buildCustomKeyIdea(req.topic, req.problemText);
    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: formatKeyIdea(keyIdea),
      kind: "key-idea",
      hintsUsed,
      hasAttempted,
      completed: false,
      solutionRevealed: false,
      keyIdea,
    };
  }

  if (
    req.action === "solution" ||
    (req.action === "reply" && isAskingForFullSolution(trimmedMsg))
  ) {
    if (!hasAttempted) {
      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: `I'd be happy to walk through the full solution with you—after you give it a quick first try! Even a 1-sentence guess or telling me which line feels confusing helps your brain notice the pattern.\n\nWhat is your best guess so far? (Or click **Get a hint** if you'd like a gentle nudge first!)`,
        kind: "normal",
        hintsUsed,
        hasAttempted: false,
        completed: false,
        solutionRevealed: false,
      };
    }

    if (curated) {
      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: formatStepByStepSolution(curated),
        kind: "solution",
        hintsUsed,
        hasAttempted: true,
        completed: false,
        solutionRevealed: true,
        similarProblem: curated.similarProblem,
      };
    }

    if (req.topic === "binary-search") {
      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: buildCustomBinarySearchSolution(req.problemText),
        kind: "solution",
        hintsUsed,
        hasAttempted: true,
        completed: false,
        solutionRevealed: true,
      };
    }

    const customKey = buildCustomKeyIdea(req.topic, req.problemText);
    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `**Step-by-Step Solution Guide (${topicInfo.name})**\n\nBecause this is a custom question running in **Demo Mode** (no live AI key configured), here is a structured approach based on your attempt:\n\n**Step 1: Check the core rule**\n${customKey.explanation}\n*Why this works:* Matching the core rule against your snippet usually highlights the exact line causing trouble.\n\n**Step 2: Apply a minimal test**\n\`\`\`\n${customKey.tinyExample}\n\`\`\`\n*Why this works:* Testing with the smallest possible input lets you verify each line without guesswork.\n\n*Tip:* Connect a live AI API key in \`.env.local\` anytime if you'd like line-by-line live feedback on arbitrary custom exercises!`,
      kind: "solution",
      hintsUsed,
      hasAttempted: true,
      completed: false,
      solutionRevealed: true,
    };
  }

  if (req.action === "complete") {
    const summaryText = curated
      ? `You worked through **${curated.title}** and mastered the key idea: *${curated.keyIdea.title}*. ${curated.keyIdea.takeaway}`
      : `Great persistence working through your **${topicInfo.name}** problem! Breaking it down step by step and testing your reasoning is exactly how strong problem-solving habits form.`;

    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `**Round Complete!**\n\n${summaryText}\n\n${
        curated
          ? `**Optional similar practice problem:** *${curated.similarProblem.title}*\n${curated.similarProblem.prompt}\n\nYou can try it below or click **Start a new round** whenever you're ready for a fresh challenge.`
          : `Click **Start a new round** whenever you're ready to practice a fresh problem!`
      }`,
      kind: "summary",
      hintsUsed,
      hasAttempted: true,
      completed: true,
      solutionRevealed: false,
      learnedSummary: summaryText,
      similarProblem: curated?.similarProblem,
    };
  }

  if (!trimmedMsg) {
    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply:
        "Take your time! Whenever you're ready, share what you tried, paste a short snippet of code, or tell me your current guess.",
      kind: "normal",
      hintsUsed,
      hasAttempted,
      completed: false,
      solutionRevealed: false,
    };
  }

  if (isStuckOrUnsure(trimmedMsg)) {
    const tip = curated
      ? curated.clarifyingQuestion
      : "Let's zoom in on just the very first step—what is the input or starting state you're working with?";
    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `That's totally okay—feeling stuck is a normal part of learning college CS in your first semester! Let's make it smaller.\n\n${tip}\n\n${
        hintsUsed < MAX_HINTS
          ? `(And remember, you can use **Get a hint** anytime—you have ${MAX_HINTS - hintsUsed} of 2 left.)`
          : "(We've used both hints, so let's reason through this piece together!)"
      }`,
      kind: "normal",
      hintsUsed,
      hasAttempted,
      completed: false,
      solutionRevealed: false,
    };
  }

  if (curated) {
    const evalResult = evaluateAttemptForProblem(curated, trimmedMsg);
    if (evalResult.status === "correct") {
      const summaryText = `You solved **${curated.title}**! Key takeaway: ${curated.keyIdea.takeaway}`;
      return {
        mode: "demo",
        provider: "ThinkMate Demo Tutor",
        reply: `${evalResult.feedback}\n\n**What you learned:** ${curated.keyIdea.title} — ${curated.keyIdea.takeaway}\n\n**Optional practice problem:** *${curated.similarProblem.title}*\n${curated.similarProblem.prompt}\n\nFeel free to try that follow-up here, or click **Start a new round** for a fresh problem!`,
        kind: "summary",
        hintsUsed,
        hasAttempted: true,
        completed: true,
        solutionRevealed: false,
        learnedSummary: summaryText,
        similarProblem: curated.similarProblem,
      };
    }

    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `${evalResult.feedback}\n\nWhat do you think happens next?`,
      kind: "normal",
      hintsUsed,
      hasAttempted: true,
      completed: false,
      solutionRevealed: false,
    };
  }

  const hasCodeSnippet =
    trimmedMsg.includes("{") ||
    trimmedMsg.includes("<") ||
    trimmedMsg.includes("=") ||
    trimmedMsg.includes("arr");

  if (hasCodeSnippet) {
    return {
      mode: "demo",
      provider: "ThinkMate Demo Tutor",
      reply: `Thanks for sharing your **${topicInfo.name}** snippet! Let's read what you wrote step by step rather than rewriting it all at once.\n\n1. Check the exact line where values or tags change—does each variable, attribute, or selector match what you expected?\n2. Trace it on one tiny input or example.\n\nTell me what happens on that line when you trace it, and we'll narrow down the next small step together!`,
      kind: "normal",
      hintsUsed,
      hasAttempted: true,
      completed: false,
      solutionRevealed: false,
    };
  }

  return {
    mode: "demo",
    provider: "ThinkMate Demo Tutor",
    reply: `Good reasoning! Let's test your idea on one tiny concrete example to be sure.\n\nIf you walk through your explanation on the smallest possible case, does every step hold up? Share what you find—and if you feel ready, tell me the key idea in your own words to wrap up the round!`,
    kind: "normal",
    hintsUsed,
    hasAttempted: true,
    completed: false,
    solutionRevealed: false,
  };
}

function buildLiveSystemPrompt(req: TutorApiRequest): string {
  const topicInfo = TOPIC_MAP[req.topic];
  const hintsRemaining = Math.max(0, MAX_HINTS - req.hintsUsed);
  return `You are ThinkMate, a patient, encouraging human-like CS tutor for first-semester B.Tech students (~3 months into college).
Use plain, beginner-friendly language. Explain unfamiliar terms briefly and use tiny examples. Never assume prior knowledge.

Allowed topics ONLY:
1. Binary Search (sorted data, search range, middle element, comparisons, updating bounds)
2. HTML (page structure, common elements, attributes, headings, links, images, forms)
3. CSS (selectors, properties, box model, layout, colors, responsive basics)
4. JavaScript (variables, data types, conditionals, loops, functions, arrays, basic DOM interaction)

If the student asks about any other topic, politely explain that ThinkMate currently focuses on these four areas and invite them to pick one.

Current session state:
- Topic: ${topicInfo.name}
- Problem: ${req.problemText}
- What student tried initially: ${req.triedText || "(not provided yet)"}
- Hints used so far: ${req.hintsUsed} of ${MAX_HINTS} (remaining: ${hintsRemaining})
- Has student attempted: ${req.hasAttempted}
- Requested action: ${req.action}

Strict pedagogical rules:
- Never immediately give away the answer.
- Understand what the student is trying to do; ask at most one short clarifying question if needed.
- Ask what they have tried unless they already said.
- Give hints one at a time. NEVER give more than 2 hints per problem. If hintsUsed >= 2, do NOT give another hint—use guiding questions, a simpler explanation, or a different tiny example instead.
- For code, explain what their code currently does, point to a specific place to inspect, and suggest one small next step without rewriting the full solution.
- Give specific, kind feedback on correct, partially correct, or incorrect reasoning. Never pretend a wrong answer is right.
- Only provide a clearly labeled step-by-step solution (explaining why each step works, followed by a similar practice problem) if the student explicitly asks for the full answer AFTER trying (hasAttempted = true). For Binary Search solutions, explain briefly what happened in EVERY iteration (Iteration 1, Iteration 2, ... showing low, high, mid, arr[mid], comparison, and bound updates to reach the output) and also show the clean Binary Search loop code being traced rather than a hardcoded answer script.
- If the student solves the problem or explains the key idea clearly in their own words, summarize what they learned and offer an optional related practice problem.`;
}

async function runLiveTutor(req: TutorApiRequest): Promise<TutorApiResponse> {
  const hintsUsed = Math.min(Math.max(0, req.hintsUsed), MAX_HINTS);
  const trimmedMsg = (req.studentMessage ?? "").trim();
  const hasAttempted =
    req.hasAttempted ||
    req.triedText.trim().length > 0 ||
    (req.action === "reply" &&
      trimmedMsg.length > 0 &&
      !isAskingForFullSolution(trimmedMsg) &&
      !isAskingForHint(trimmedMsg));

  let nextHintsUsed = hintsUsed;
  let hintNumber: 1 | 2 | undefined;
  let kind: MessageKind = "normal";

  if (req.action === "hint" || (req.action === "reply" && isAskingForHint(trimmedMsg))) {
    if (hintsUsed < MAX_HINTS) {
      nextHintsUsed = hintsUsed + 1;
      hintNumber = nextHintsUsed as 1 | 2;
      kind = "hint";
    }
  } else if (req.action === "key-idea") {
    kind = "key-idea";
  } else if (
    req.action === "solution" ||
    (req.action === "reply" && isAskingForFullSolution(trimmedMsg))
  ) {
    if (!hasAttempted) {
      return runDemoTutor(req);
    }
    kind = "solution";
  } else if (req.action === "complete") {
    kind = "summary";
  }

  const systemPrompt = buildLiveSystemPrompt({
    ...req,
    hintsUsed: nextHintsUsed,
    hasAttempted,
  });

  const actionInstruction =
    req.action === "start"
      ? "Greet the student warmly, acknowledge what they tried if provided, and ask one focused guiding question."
      : req.action === "hint"
        ? hintsUsed >= MAX_HINTS
          ? "Both hints (2 of 2) have already been used. Do NOT give a third hint. Instead ask a gentle guiding question or give a simpler explanation."
          : `Provide Hint ${nextHintsUsed} of 2 (${nextHintsUsed === 1 ? "a small nudge" : "a more specific clue without revealing the full answer"}).`
        : req.action === "key-idea"
          ? "Summarize the key idea in plain beginner-friendly language with a tiny example."
          : req.action === "solution"
            ? req.topic === "binary-search"
              ? "Provide a clearly labeled Step-by-Step Solution: walk through EVERY iteration (Iteration 1, Iteration 2, ...) showing low, high, mid, arr[mid], comparison, and bound updates to reach the output, and also include the clean Binary Search loop code being traced, followed by one similar practice problem."
              : "Provide a clearly labeled Step-by-Step Solution explaining why each step works, followed by one similar practice problem."
            : req.action === "complete"
              ? "Summarize what the student learned in this round and offer one optional related practice problem."
              : trimmedMsg;

  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  let replyText = "";
  let provider = "Live AI";

  if (geminiKey) {
    provider = "Google Gemini";
    const geminiModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const historyParts = req.messages.slice(-10).map((m) => ({
      role: m.role === "student" ? "user" : "model",
      parts: [{ text: m.content }],
    }));
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...historyParts,
            { role: "user", parts: [{ text: actionInstruction }] },
          ],
          generationConfig: { temperature: 0.5, maxOutputTokens: 1200 },
        }),
      }
    );
    if (!res.ok) {
      throw new Error(`Gemini API returned ${res.status}`);
    }
    const data = await res.json();
    const parts: Array<{ text?: string; thought?: boolean }> =
      data?.candidates?.[0]?.content?.parts ?? [];
    replyText = parts
      .filter((p) => typeof p.text === "string" && !p.thought)
      .map((p) => p.text)
      .join("\n")
      .trim();
  } else if (openAiKey) {
    provider = "OpenAI";
    const messages = [
      { role: "system", content: systemPrompt },
      ...req.messages.slice(-10).map((m) => ({
        role: m.role === "student" ? "user" : "assistant",
        content: m.content,
      })),
      { role: "user", content: actionInstruction },
    ];
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.5,
        max_tokens: 700,
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI API returned ${res.status}`);
    }
    const data = await res.json();
    replyText = data?.choices?.[0]?.message?.content?.trim() ?? "";
  } else if (anthropicKey) {
    provider = "Anthropic";
    const messages = [
      ...req.messages.slice(-10).map((m) => ({
        role: m.role === "student" ? "user" : "assistant",
        content: m.content,
      })),
      { role: "user", content: actionInstruction },
    ];
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": anthropicKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-latest",
        system: systemPrompt,
        messages,
        max_tokens: 700,
      }),
    });
    if (!res.ok) {
      throw new Error(`Anthropic API returned ${res.status}`);
    }
    const data = await res.json();
    replyText = data?.content?.[0]?.text?.trim() ?? "";
  }

  if (!replyText) {
    throw new Error("Empty response from live AI provider");
  }

  const curated = getProblemById(req.conceptId);

  return {
    mode: "live",
    provider,
    reply: replyText,
    kind,
    hintsUsed: nextHintsUsed,
    hintNumber,
    hasAttempted,
    completed: req.action === "complete",
    solutionRevealed: kind === "solution",
    similarProblem: curated?.similarProblem,
  };
}

export async function generateTutorResponse(
  req: TutorApiRequest
): Promise<TutorApiResponse> {
  const availability = getTutorAvailability();
  if (availability.mode === "live") {
    return runLiveTutor(req);
  }
  return runDemoTutor(req);
}

export function getSampleConversationForTopic(topic: TopicId): ConceptProblem {
  const match = CONCEPT_PROBLEMS.find((p) => p.topic === topic);
  return match ?? CONCEPT_PROBLEMS[0];
}
