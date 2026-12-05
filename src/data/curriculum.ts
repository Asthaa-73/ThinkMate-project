import type { ConceptProblem, TopicId, TopicInfo } from "../types/tutor.ts";

export const TOPICS: TopicInfo[] = [
  {
    id: "binary-search",
    name: "Binary Search",
    shortLabel: "Binary Search",
    tagline: "Halve the search space step by step",
    description:
      "Understand sorted data, search ranges, finding the middle element, comparisons, and shrinking low/high bounds.",
    conceptsList: [
      "Sorted Data Prerequisite",
      "Search Range & Midpoint",
      "Comparisons & Updating Bounds",
      "Full Search Trace",
    ],
    accentColor: "indigo",
    badgeText: "Algorithms",
  },
  {
    id: "html",
    name: "HTML",
    shortLabel: "HTML",
    tagline: "Structure web pages with clear tags",
    description:
      "Learn page skeleton, semantic headings, links, images with alt attributes, and beginner-friendly forms.",
    conceptsList: [
      "Page Structure",
      "Headings, Links & Attributes",
      "Images & Alt Text",
      "Forms & Inputs",
    ],
    accentColor: "amber",
    badgeText: "Structure",
  },
  {
    id: "css",
    name: "CSS",
    shortLabel: "CSS",
    tagline: "Style elements, spacing, and layout",
    description:
      "Practice selectors, properties, the box model, flexbox layout, accessible colors, and responsive basics.",
    conceptsList: [
      "Selectors & Properties",
      "The Box Model",
      "Layout & Flexbox",
      "Colors & Responsive Basics",
    ],
    accentColor: "teal",
    badgeText: "Styling",
  },
  {
    id: "javascript",
    name: "JavaScript",
    shortLabel: "JavaScript",
    tagline: "Add logic, loops, arrays, and interactivity",
    description:
      "Work through variables, data types, conditionals, loops, functions, arrays, and basic DOM interaction.",
    conceptsList: [
      "Variables & Conditionals",
      "Loops & Off-by-One Bugs",
      "Functions & Arrays",
      "Basic DOM Interaction",
    ],
    accentColor: "violet",
    badgeText: "Logic & DOM",
  },
];

export const TOPIC_MAP: Record<TopicId, TopicInfo> = {
  "binary-search": TOPICS[0],
  html: TOPICS[1],
  css: TOPICS[2],
  javascript: TOPICS[3],
};

export const CONCEPT_PROBLEMS: ConceptProblem[] = [
  {
    id: "bs-sorted-data",
    topic: "binary-search",
    concept: "Sorted Data Prerequisite",
    title: "Why does binary search need sorted data?",
    prompt:
      "Suppose your friend gives you this unsorted list of roll numbers: [42, 10, 88, 15, 73] and asks you to find 15 using binary search. If you check the middle element (88), why can't you safely throw away one half of the list?",
    starterCode: "numbers = [42, 10, 88, 15, 73]\ntarget = 15\nmiddle = 88",
    sampleTriedPlaceholder:
      "e.g., I checked the middle (88) and saw 15 < 88, so I thought 15 would be on the left... wait, what if 15 was on the right?",
    clarifyingQuestion:
      "When you compare 15 with the middle number 88, what assumption do you usually make about the numbers to the right of 88?",
    hint1:
      "Think about what binary search tries to guarantee after one comparison: it wants to eliminate half the list with 100% certainty. In an unsorted list, where could a number smaller than 88 still be hiding?",
    hint2:
      "If the list is [42, 10, 88, 15, 73], 15 is smaller than 88, yet 15 is sitting to the RIGHT of 88! Because the numbers aren't in order, checking 88 tells you nothing about which side holds smaller or larger values.",
    keyIdea: {
      title: "Sorted order makes elimination trustworthy",
      explanation:
        "Binary search works by comparing the target to the middle element and discarding an entire half. That discard is only safe when the list is sorted (ascending or descending), because sorting guarantees every item on one side is smaller and every item on the other side is larger.",
      tinyExample:
        "Sorted: [10, 15, 42, 73, 88] -> middle is 42. Since 15 < 42, 15 CANNOT be on the right, so discarding [42, 73, 88] is safe.",
      takeaway:
        "Always check that the data is sorted before using binary search; otherwise, use linear search or sort it first.",
    },
    stepByStepSolution: {
      summary:
        "Let's trace what happens iteration by iteration on the unsorted list `[42, 10, 88, 15, 73]` vs. after sorting it to `[10, 15, 42, 73, 88]` for `target = 15`:",
      steps: [
        {
          title: "Iteration 1 (Unsorted list — why it fails)",
          detail:
            "`low = 0`, `high = 4`, `mid = 2` → `arr[2] = 88`. Since `15 < 88`, binary search updates `high = mid - 1 = 1` and discards `[88, 15, 73]`.",
          why: "Because `15` was sitting at index 3 (to the right of `88`), throwing away the right half skips the answer.",
        },
        {
          title: "Iteration 1 (Sorted `[10, 15, 42, 73, 88]`)",
          detail:
            "`low = 0`, `high = 4`, `mid = 2` → `arr[2] = 42`. Since `15 < 42`, we discard the right half and set `high = mid - 1 = 1`.",
          why: "Sorted order guarantees `15` can only be in indices `0..1`.",
        },
        {
          title: "Iteration 2 (Sorted)",
          detail:
            "`low = 0`, `high = 1`, `mid = Math.floor((0 + 1) / 2) = 0` → `arr[0] = 10`. Since `15 > 10`, we set `low = mid + 1 = 1`.",
          why: "Index 0 is too small, so the range narrows to `[1..1]`.",
        },
        {
          title: "Iteration 3 (Sorted — Output reached)",
          detail:
            "`low = 1`, `high = 1`, `mid = 1` → `arr[1] = 15`. Now `arr[mid] === target`, so the loop stops and outputs index `1`.",
          why: "Every iteration cut the range safely in half until reaching `15`.",
        },
      ],
      codeLabel: "Binary Search loop code (works once the array is sorted)",
      code: `function binarySearch(arr, target) {\n  let low = 0;\n  let high = arr.length - 1;\n\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
    },
    similarProblem: {
      title: "Sorted in reverse?",
      concept: "Sorted Data Prerequisite",
      prompt:
        "If a list is sorted in descending order, like [90, 75, 60, 40, 12], can binary search still work if we adjust the comparison direction? Why or why not?",
    },
    sampleConversation: [
      {
        role: "student",
        content:
          "I tried looking at 88 in [42, 10, 88, 15, 73]. Since 15 < 88, I searched the left side [42, 10] and didn't find 15.",
      },
      {
        role: "tutor",
        content:
          "Great observation! You followed the usual rule (15 < 88, so go left), yet you missed 15 even though it's in the list. Looking at [42, 10, 88, 15, 73], why did going left fail here?",
      },
      {
        role: "student",
        content: "Because 15 was actually on the right of 88! The list wasn't sorted.",
      },
      {
        role: "tutor",
        content:
          "Exactly! Because the list isn't sorted, numbers smaller than 88 can still sit to its right. Binary search only works when sorted order guarantees which half can safely be thrown away.",
        kind: "summary",
      },
    ],
  },
  {
    id: "bs-range-midpoint",
    topic: "binary-search",
    concept: "Search Range & Midpoint",
    title: "Finding the search range and middle index",
    prompt:
      "You have a sorted array of 7 numbers: [5, 11, 18, 24, 30, 41, 56]. At the start, what are the indices `low` and `high`, and which index (and value) is `mid`?",
    starterCode:
      "arr = [5, 11, 18, 24, 30, 41, 56]\n// indices: 0, 1, 2, 3, 4, 5, 6\n// mid = Math.floor((low + high) / 2)",
    sampleTriedPlaceholder:
      "e.g., I think low is 1 and high is 7, or maybe low is 0 and high is 6?",
    clarifyingQuestion:
      "In most programming languages (like C, Java, JS, Python), what index does the first item of an array start at?",
    hint1:
      "Remember that array indices start at 0, not 1. So for 7 elements, count from 0 up to the last position to find `low` and `high`.",
    hint2:
      "With `low = 0` and `high = 6`, plug them into `Math.floor((low + high) / 2)`. What index do you get, and which number sits at that index in `[5, 11, 18, 24, 30, 41, 56]`?",
    keyIdea: {
      title: "The search range uses 0-based indices [low, high]",
      explanation:
        "Binary search tracks the active portion of the array using two index pointers: `low` (starts at `0`) and `high` (starts at `array.length - 1`). The midpoint index is `Math.floor((low + high) / 2)` (integer division).",
      tinyExample:
        "For 7 items (indices 0..6): low = 0, high = 6, mid = floor((0 + 6) / 2) = 3 -> arr[3] = 24.",
      takeaway:
        "`low` and `high` hold positions (indices), not the element values themselves.",
    },
    stepByStepSolution: {
      summary:
        "Here is how the range and midpoint behave on `[5, 11, 18, 24, 30, 41, 56]` (for example, searching for `target = 18`):",
      steps: [
        {
          title: "Iteration 1 (Initial range 0..6)",
          detail:
            "`low = 0`, `high = 6`, `mid = Math.floor((0 + 6) / 2) = 3` → `arr[3] = 24`. If `target = 24`, we already output `3`; for `target = 18` (`18 < 24`), we set `high = mid - 1 = 2`.",
          why: "0-based indexing starts `low` at `0` and `high` at `arr.length - 1` (`6`).",
        },
        {
          title: "Iteration 2 (Range shrinks to 0..2)",
          detail:
            "`low = 0`, `high = 2`, `mid = Math.floor((0 + 2) / 2) = 1` → `arr[1] = 11`. Since `18 > 11`, we update `low = mid + 1 = 2`.",
          why: "Values at indices `0..1` are all smaller than `18`.",
        },
        {
          title: "Iteration 3 (Range shrinks to 2..2 — Output reached)",
          detail:
            "`low = 2`, `high = 2`, `mid = Math.floor((2 + 2) / 2) = 2` → `arr[2] = 18`. Matches `target`, outputting index `2`.",
          why: "Each iteration recalculates `mid` from the updated `low` and `high`.",
        },
      ],
      codeLabel: "Binary Search loop code (range & midpoint calculation)",
      code: `let low = 0;\nlet high = arr.length - 1;\n\nwhile (low <= high) {\n  const mid = Math.floor((low + high) / 2);\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) low = mid + 1;\n  else high = mid - 1;\n}`,
    },
    similarProblem: {
      title: "Even-length array midpoint",
      concept: "Search Range & Midpoint",
      prompt:
        "Now try an even-length array: [4, 9, 14, 20, 27, 35]. With `low = 0` and `high = 5`, what is `Math.floor((low + high) / 2)`, and which value is at `mid`?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I thought low = 1 and high = 7, so mid = 4.",
      },
      {
        role: "tutor",
        content:
          "You've got the right midpoint formula idea! One quick check: in arrays, does the very first element live at index 1 or index 0?",
      },
      {
        role: "student",
        content: "Oh, index 0! So low = 0 and high = 6, which makes mid = 3 and value 24.",
      },
      {
        role: "tutor",
        content:
          "Spot on! `low = 0`, `high = 6`, `mid = 3`, and `arr[3] = 24`. Mixing up 1-based counting and 0-based indices is one of the most common early bumps—glad you caught it!",
        kind: "summary",
      },
    ],
  },
  {
    id: "bs-update-range",
    topic: "binary-search",
    concept: "Comparisons & Updating Bounds",
    title: "Updating low or high without getting stuck",
    prompt:
      "In `[3, 8, 12, 19, 25, 31, 40]`, we are searching for `target = 31`. On step 1, `low = 0`, `high = 6`, `mid = 3` (`arr[3] = 19`). Why should we set `low = mid + 1` instead of `low = mid`?",
    starterCode:
      "if (arr[mid] < target) {\n  low = ??? // mid or mid + 1?\n}",
    sampleTriedPlaceholder:
      "e.g., Since 19 < 31, I know 31 is on the right. I wasn't sure if keeping mid causes any harm.",
    clarifyingQuestion:
      "We just checked `arr[3]` (19) and confirmed `19 !== 31`. Do we ever need to check index 3 again?",
    hint1:
      "Think about two things: first, we already tested `mid`, and second, what happens when only 2 elements remain (say `low = 5, high = 6`) if you write `low = mid`?",
    hint2:
      "Try tracing `low = 5, high = 6` with `mid = Math.floor((5 + 6) / 2) = 5`. If `arr[5] < target` and you do `low = mid`, then `low` stays `5` and `high` stays `6` forever—an infinite loop!",
    keyIdea: {
      title: "Exclude `mid` when updating bounds (`mid + 1` or `mid - 1`)",
      explanation:
        "Because we already compared `arr[mid]` with `target` and they weren't equal, `mid` cannot be the answer. Moving `low = mid + 1` (when target is larger) or `high = mid - 1` (when target is smaller) shrinks the range every single step and prevents infinite loops.",
      tinyExample:
        "If low=5, high=6, mid=5 and target > arr[5]: `low = mid + 1 = 6` narrows cleanly to index 6, whereas `low = mid` repeats low=5, high=6 forever.",
      takeaway:
        "Always step past `mid` (`mid + 1` or `mid - 1`) in standard binary search so the range strictly shrinks.",
    },
    stepByStepSolution: {
      summary:
        "Tracing `[3, 8, 12, 19, 25, 31, 40]` for `target = 31` shows every iteration and why `low = mid + 1` is needed:",
      steps: [
        {
          title: "Iteration 1 (Range 0..6)",
          detail:
            "`low = 0`, `high = 6`, `mid = Math.floor((0 + 6) / 2) = 3` → `arr[3] = 19`. Since `19 < 31`, we skip index 3 and set `low = mid + 1 = 4`.",
          why: "Index 3 is already checked and too small, so the remaining range is `4..6`.",
        },
        {
          title: "Iteration 2 (Range 4..6 — Output reached)",
          detail:
            "`low = 4`, `high = 6`, `mid = Math.floor((4 + 6) / 2) = 5` → `arr[5] = 31`. Since `arr[5] === 31`, it outputs index `5` and stops.",
          why: "If `low = mid` had been used on a 2-element slice like `low = 5, high = 6`, `mid` would round down to `5` and repeat forever.",
        },
      ],
      codeLabel: "Binary Search loop code (updating low and high safely)",
      code: `while (low <= high) {\n  const mid = Math.floor((low + high) / 2);\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) {\n    low = mid + 1; // skip mid so range shrinks\n  } else {\n    high = mid - 1;\n  }\n}`,
    },
    similarProblem: {
      title: "Searching the left half",
      concept: "Comparisons & Updating Bounds",
      prompt:
        "Using the same array `[3, 8, 12, 19, 25, 31, 40]`, suppose `target = 8`. After checking `mid = 3` (`19`), what should `high` become, and why?",
    },
    sampleConversation: [
      {
        role: "student",
        content:
          "Since 19 < 31, I know I need the right half. Couldn't I just write low = mid?",
      },
      {
        role: "tutor",
        content:
          "Good question! First, since we already checked index 3 (`19`), is there any chance `31` is at index 3? And what happens if `low = 5` and `high = 6` when `mid` rounds down to `5`?",
      },
      {
        role: "student",
        content:
          "Oh! If low=5 and high=6, mid is 5, so low=mid would keep low at 5 forever!",
      },
      {
        role: "tutor",
        content:
          "You nailed the exact bug! Because `Math.floor((5 + 6) / 2)` is `5`, `low = mid` creates an infinite loop. Using `low = mid + 1` skips the element we already checked and shrinks the range cleanly.",
        kind: "summary",
      },
    ],
  },
  {
    id: "bs-full-trace",
    topic: "binary-search",
    concept: "Full Search Trace",
    title: "Trace binary search step by step",
    prompt:
      "Trace binary search on `[2, 6, 10, 14, 18, 22, 26]` for `target = 6`. List `low`, `high`, `mid`, and `arr[mid]` for each step until you find it.",
    starterCode:
      "arr = [2, 6, 10, 14, 18, 22, 26]\n// indices: 0, 1, 2, 3, 4, 5, 6\ntarget = 6",
    sampleTriedPlaceholder:
      "e.g., Step 1: low=0, high=6, mid=3 (14). Not sure what low and high are in Step 2.",
    clarifyingQuestion:
      "In Step 1, `arr[3]` is `14` and our target is `6`. Should we update `low` or `high` next?",
    hint1:
      "Since `6 < 14`, the target must be to the left of index 3. Keep `low = 0` and move `high` to `mid - 1`.",
    hint2:
      "In Step 2, you have `low = 0` and `high = 2`. Compute `mid = Math.floor((0 + 2) / 2)` and check what number is at that index!",
    keyIdea: {
      title: "Each step halves the candidates until `arr[mid] === target`",
      explanation:
        "Tracing binary search means tracking `(low, high, mid, arr[mid])` at each turn. In 7 elements, at most 3 comparisons are needed because 7 -> 3 -> 1.",
      tinyExample:
        "Step 1: (0, 6, mid=3, val=14 -> go left). Step 2: (0, 2, mid=1, val=6 -> Found!).",
      takeaway:
        "Writing a small trace table `(low, high, mid, arr[mid])` makes binary search bugs easy to spot.",
    },
    stepByStepSolution: {
      summary:
        "Tracing `[2, 6, 10, 14, 18, 22, 26]` for `target = 6` takes 2 iterations to reach output `1`:",
      steps: [
        {
          title: "Iteration 1 (Range 0..6)",
          detail:
            "`low = 0`, `high = 6`, `mid = Math.floor((0 + 6) / 2) = 3` → `arr[3] = 14`. Since `6 < 14`, discard indices `3..6` and set `high = mid - 1 = 2`.",
          why: "Every element from index 3 onward is `>= 14`, so `6` cannot be there.",
        },
        {
          title: "Iteration 2 (Range 0..2 — Output reached)",
          detail:
            "`low = 0`, `high = 2`, `mid = Math.floor((0 + 2) / 2) = 1` → `arr[1] = 6`. Since `arr[1] === target`, the loop returns index `1` and stops.",
          why: "Only 2 checks were needed instead of scanning linearly.",
        },
      ],
      codeLabel: "Binary Search loop code being traced",
      code: `let low = 0;\nlet high = arr.length - 1;\n\nwhile (low <= high) {\n  const mid = Math.floor((low + high) / 2);\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) low = mid + 1;\n  else high = mid - 1;\n}\nreturn -1;`,
    },
    similarProblem: {
      title: "Trace a missing target",
      concept: "Full Search Trace",
      prompt:
        "Trace `[2, 6, 10, 14, 18, 22, 26]` for `target = 12` (which isn't in the list). How do `low` and `high` show that the search failed?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "Step 1: low=0, high=6, mid=3, arr[3]=14. Since 6 < 14, I go left.",
      },
      {
        role: "tutor",
        content:
          "Nice start! Going left is completely right. What do `low` and `high` become for Step 2, and what is the new `mid`?",
      },
      {
        role: "student",
        content: "low stays 0, high becomes 2. Mid is (0+2)/2 = 1, and arr[1] is 6! Found it!",
      },
      {
        role: "tutor",
        content:
          "Awesome! You traced it cleanly in just 2 checks instead of scanning through the whole array. That's the power of halving the range.",
        kind: "summary",
      },
    ],
  },

  {
    id: "html-structure",
    topic: "html",
    concept: "Page Structure",
    title: "Organizing a valid HTML page skeleton",
    prompt:
      "A classmate wrote an HTML snippet where `<title>My Portfolio</title>` and `<h1>Welcome</h1>` are both inside `<head>`. What belongs in `<head>` vs `<body>`, and why?",
    starterCode:
      "<html>\n  <head>\n    <title>My Portfolio</title>\n    <h1>Welcome</h1>\n  </head>\n</html>",
    sampleTriedPlaceholder:
      "e.g., I know <title> goes in <head>, but I'm not sure why <h1> shouldn't be there too.",
    clarifyingQuestion:
      "When you open a web page in Chrome or Safari, where does `<title>` show up compared to `<h1>`?",
    hint1:
      "Think of `<head>` as information *about* the page (for the browser tab and metadata), and `<body>` as the visible content drawn inside the main browser window.",
    hint2:
      "Move `<h1>Welcome</h1>` out of `<head>` and into a `<body>...</body>` section right after `</head>`. Also, don't forget `<!DOCTYPE html>` at the very top!",
    keyIdea: {
      title: "`<head>` holds page info; `<body>` holds visible content",
      explanation:
        "Every standard HTML page starts with `<!DOCTYPE html>`, wraps everything in `<html>`, and splits into `<head>` (browser tab title, stylesheets, charset metadata) and `<body>` (headings, paragraphs, images, links that users read on the page).",
      tinyExample:
        "<!DOCTYPE html>\n<html>\n  <head><title>Tab Name</title></head>\n  <body><h1>Visible Heading</h1></body>\n</html>",
      takeaway:
        "If a visitor should see it on the page canvas, put it inside `<body>`.",
    },
    stepByStepSolution: {
      summary:
        "Keep `<title>` in `<head>` for the browser tab, and place `<h1>` inside `<body>` so it is structured as visible page content.",
      steps: [
        {
          title: "Add `<!DOCTYPE html>` at the top",
          detail: "Start the document with `<!DOCTYPE html>` before `<html>`.",
          why: "It tells the browser to use modern HTML5 standards.",
        },
        {
          title: "Keep metadata in `<head>`",
          detail: "Leave `<title>My Portfolio</title>` inside `<head>`.",
          why: "`<title>` sets the browser tab text, not an on-page heading.",
        },
        {
          title: "Create `<body>` for visible content",
          detail: "Add `<body><h1>Welcome</h1></body>` below `</head>`.",
          why: "Visible headings, text, and buttons belong inside `<body>`.",
        },
      ],
    },
    similarProblem: {
      title: "Where does a stylesheet link go?",
      concept: "Page Structure",
      prompt:
        "If you want to connect `styles.css` with `<link rel=\"stylesheet\" href=\"styles.css\">` and show a paragraph `<p>Hello</p>`, which goes in `<head>` and which goes in `<body>`?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I know title goes in head, so I put h1 there too since it's a title.",
      },
      {
        role: "tutor",
        content:
          "That's a very understandable mix-up because both sound like titles! Think about where each one appears: `<title>` sets the browser tab name, while `<h1>` is a big heading inside the page itself. Which tag wraps things visible inside the page?",
      },
      {
        role: "student",
        content: "The <body> tag! So <h1> should move into <body> after </head>.",
      },
      {
        role: "tutor",
        content:
          "Exactly right! `<head>` is for behind-the-scenes page info like `<title>`, and `<body>` holds everything the user reads and interacts with on the page.",
        kind: "summary",
      },
    ],
  },
  {
    id: "html-links-headings",
    topic: "html",
    concept: "Headings, Links & Attributes",
    title: "Fixing a broken link and heading hierarchy",
    prompt:
      "Look at this HTML:\n`<h7>College Club</h7>`\n`<a link=\"https://example.com\">Visit Club Page</a>`\nThere are two small mistakes here. Can you spot what's wrong with the heading tag and the link attribute?",
    starterCode:
      "<h7>College Club</h7>\n<a link=\"https://example.com\">Visit Club Page</a>",
    sampleTriedPlaceholder:
      "e.g., The link looks okay to me, maybe <h7> is wrong?",
    clarifyingQuestion:
      "How many heading levels does HTML actually have, and what attribute name tells an `<a>` tag *where* to go?",
    hint1:
      "Check two things: HTML headings only go from `<h1>` down to `<h6>` (there is no `h7`). And for `<a>` tags, the attribute name stands for 'Hypertext Reference'.",
    hint2:
      "Replace `<h7>` with an `<h2>` or `<h3>` (depending on page hierarchy), and change `link=` on the `<a>` tag to `href=`.",
    keyIdea: {
      title: "Valid headings (`h1`–`h6`) and `<a href=\"...\">`",
      explanation:
        "HTML provides six heading levels (`<h1>` for main title down to `<h6>`). Anchor links use `<a>` with the `href` attribute (Hypertext REFerence) to hold the destination URL.",
      tinyExample:
        "<h2>College Club</h2>\n<a href=\"https://example.com\">Visit Club Page</a>",
      takeaway:
        "Attributes live inside the opening tag as `name=\"value\"` and must match HTML's exact attribute names like `href`.",
    },
    stepByStepSolution: {
      summary:
        "Use a valid heading tag (`<h1>`–`<h6>`) and replace `link=` with `href=`.",
      steps: [
        {
          title: "Fix the heading tag",
          detail: "Change `<h7>College Club</h7>` to `<h2>College Club</h2>` (or `<h1>` if it is the main page heading).",
          why: "HTML only defines `<h1>` through `<h6>`; browsers treat `<h7>` as plain text.",
        },
        {
          title: "Fix the anchor attribute",
          detail: "Change `link=\"https://example.com\"` to `href=\"https://example.com\"`.",
          why: "`href` tells the browser the target URL so the link becomes clickable.",
        },
      ],
    },
    similarProblem: {
      title: "Open link in a new tab",
      concept: "Headings, Links & Attributes",
      prompt:
        "How would you write an `<a>` tag to `https://developer.mozilla.org` with visible text 'MDN Docs' that opens in a new tab?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I think <h7> doesn't exist, it stops at <h6>. Not sure about the link though.",
      },
      {
        role: "tutor",
        content:
          "Great catch on `<h7>`—HTML only goes from `<h1>` to `<h6>`! Now look at `<a link=\"...\">`: in HTML, `<a>` doesn't recognize `link=`. Do you remember the 4-letter attribute name for a link's URL?",
      },
      {
        role: "student",
        content: "Oh, href! <a href=\"https://example.com\">Visit Club Page</a>",
      },
      {
        role: "tutor",
        content:
          "Yes! `href` (Hypertext Reference) is the exact attribute browsers look for on `<a>` tags.",
        kind: "summary",
      },
    ],
  },
  {
    id: "html-images-alt",
    topic: "html",
    concept: "Images & Alt Text",
    title: "Adding an image properly with `src` and `alt`",
    prompt:
      "You want to display `campus.jpg` on your hostel website, so you wrote `<img href=\"campus.jpg\"></img>`. Why won't the image load, and what important attribute is missing for accessibility?",
    starterCode: "<img href=\"campus.jpg\"></img>",
    sampleTriedPlaceholder:
      "e.g., I used href like on an <a> tag, and I closed it with </img>.",
    clarifyingQuestion:
      "What attribute does `<img>` use to point to the image file, and what happens if a blind student uses a screen reader or the image fails to load?",
    hint1:
      "An `<img>` tag is a *void* element (it doesn't have a closing `</img>` tag) and uses `src` ('source') instead of `href`.",
    hint2:
      "Use `src=\"campus.jpg\"` and add an `alt=\"...\"` attribute describing the picture in plain words, like `alt=\"Main college campus building\"`.",
    keyIdea: {
      title: "`<img>` uses `src`, `alt`, and no closing tag",
      explanation:
        "Unlike `<a>` (which uses `href`), `<img>` embeds a file using `src`. It also has no closing `</img>` tag, and should always include `alt` text so screen readers and slow networks can describe the image.",
      tinyExample:
        "<img src=\"campus.jpg\" alt=\"Students walking past the main college building\">",
      takeaway:
        "Use `src` to load the image and meaningful `alt` text so everyone knows what the image shows.",
    },
    stepByStepSolution: {
      summary:
        "Switch `href` to `src`, remove `</img>`, and add a descriptive `alt` attribute.",
      steps: [
        {
          title: "Use `src` instead of `href`",
          detail: "Change `href=\"campus.jpg\"` to `src=\"campus.jpg\"`.",
          why: "`<img>` expects `src` (source) to locate the image file.",
        },
        {
          title: "Add `alt` text",
          detail: "Include `alt=\"College campus entrance\"`.",
          why: "Screen readers read `alt` aloud, and browsers display it if the image breaks.",
        },
        {
          title: "Remove the closing `</img>`",
          detail: "Write `<img src=\"campus.jpg\" alt=\"College campus entrance\">`.",
          why: "`<img>` is a void element and cannot wrap inner content.",
        },
      ],
    },
    similarProblem: {
      title: "Clickable image link",
      concept: "Images & Alt Text",
      prompt:
        "How would you wrap `<img src=\"logo.png\" alt=\"Club logo\">` inside an `<a>` tag so clicking the logo goes to `index.html`?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I know <img> shouldn't use href, maybe src? And does it need alt?",
      },
      {
        role: "tutor",
        content:
          "Spot on with both! `<img>` uses `src` for the file path and `alt` for a text description. One tiny detail left: does `<img>` need a closing `</img>` tag?",
      },
      {
        role: "student",
        content: "No, it's self-closing/void, so just <img src=\"campus.jpg\" alt=\"College campus\">.",
      },
      {
        role: "tutor",
        content:
          "Clean and accessible! That gives browsers the exact file to load and screen readers a clear description.",
        kind: "summary",
      },
    ],
  },
  {
    id: "html-forms",
    topic: "html",
    concept: "Forms & Inputs",
    title: "Building an accessible signup form",
    prompt:
      "You are building a quick workshop registration form with an email input and a Submit button. How do you connect a `<label>` to an `<input>` so clicking the label focuses the box?",
    starterCode:
      "<form>\n  <label>Email:</label>\n  <input type=\"text\">\n  <button>Register</button>\n</form>",
    sampleTriedPlaceholder:
      "e.g., I put <label> next to <input>, but clicking 'Email:' doesn't focus the box.",
    clarifyingQuestion:
      "Which attribute on `<label>` matches the `id` attribute on `<input>`, and what better `type` could an email input use?",
    hint1:
      "Give the `<input>` an `id` (like `id=\"email\"`), then tell the `<label>` which element it belongs to using the `for` attribute.",
    hint2:
      "Write `<label for=\"email\">Email:</label>` and `<input id=\"email\" type=\"email\" required>`. Also give the button `type=\"submit\"` so its role is explicit.",
    keyIdea: {
      title: "Connect `<label for=\"...\">` to `<input id=\"...\">`",
      explanation:
        "Matching `for` on `<label>` with `id` on `<input>` links them together for both mouse users (clicking the label focuses the input) and screen readers. Specific input types like `type=\"email\"` also give free browser validation.",
      tinyExample:
        "<label for=\"student-email\">Email:</label>\n<input id=\"student-email\" type=\"email\" placeholder=\"you@college.edu\">",
      takeaway:
        "Every form input should have a connected `<label>` and the most accurate `type`.",
    },
    stepByStepSolution: {
      summary:
        "Link `<label for=\"email\">` to `<input id=\"email\" type=\"email\">` inside `<form>`.",
      steps: [
        {
          title: "Add matching `id` and `for`",
          detail: "Set `id=\"email\"` on `<input>` and `for=\"email\"` on `<label>`.",
          why: "This binds the label and input together for accessibility and easier clicking.",
        },
        {
          title: "Use `type=\"email\"`",
          detail: "Change `type=\"text\"` to `type=\"email\"`.",
          why: "Mobile keyboards show `@` and browsers check for a valid email format.",
        },
        {
          title: "Make button explicit",
          detail: "Use `<button type=\"submit\">Register</button>`.",
          why: "It clearly indicates submitting the form.",
        },
      ],
    },
    similarProblem: {
      title: "Password field form",
      concept: "Forms & Inputs",
      prompt:
        "How would you add a 'Password' label and hidden password input field to that same form?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I wrote <label>Email:</label> above <input type=\"text\">.",
      },
      {
        role: "tutor",
        content:
          "Nice start! Right now the browser sees them as neighbors, not partners. What pair of attributes (`for` and `id`) can link that `<label>` directly to that `<input>`?",
      },
      {
        role: "student",
        content: "If I put id=\"email\" on the input and for=\"email\" on the label? And maybe type=\"email\"?",
      },
      {
        role: "tutor",
        content:
          "Yes! `for=\"email\"` + `id=\"email\"` links them for screen readers and click-to-focus, and `type=\"email\"` gives built-in email checking.",
        kind: "summary",
      },
    ],
  },

  {
    id: "css-selectors",
    topic: "css",
    concept: "Selectors & Properties",
    title: "Targeting classes vs. elements in CSS",
    prompt:
      "You want ONLY the warning button `<button class=\"danger\">Delete</button>` to have a red background, while keeping `<button>Save</button>` blue. Why did `button { background: red; }` turn both buttons red?",
    starterCode:
      "<!-- HTML -->\n<button>Save</button>\n<button class=\"danger\">Delete</button>\n\n/* CSS */\nbutton { background: red; }",
    sampleTriedPlaceholder:
      "e.g., I selected `button` and set background red, thinking it would only affect Delete.",
    clarifyingQuestion:
      "What does the element selector `button` match on the page, and what symbol do we put in front of `danger` in CSS to target a class?",
    hint1:
      "`button` selects *every* `<button>` tag on the page. To style only elements with `class=\"danger\"`, you need a class selector.",
    hint2:
      "In CSS, class selectors start with a dot (`.`). Keep `button { background: #2563eb; }` as the default, and add `.danger { background: #dc2626; }` underneath!",
    keyIdea: {
      title: "Element selectors style all tags; `.class` styles specific groups",
      explanation:
        "An element selector like `button` applies to every `<button>`. A class selector like `.danger` applies only to elements with `class=\"danger\"`, and because it is more specific, it overrides the plain `button` rule.",
      tinyExample:
        "button { background: blue; color: white; }\n.danger { background: red; }",
      takeaway:
        "Use element selectors for shared defaults and `.class` selectors for special variants.",
    },
    stepByStepSolution: {
      summary:
        "Style `button` with the default blue, then override only the warning button using `.danger`.",
      steps: [
        {
          title: "Set the base button style",
          detail: "Use `button { background: #2563eb; color: white; }`.",
          why: "This gives all buttons a consistent default look.",
        },
        {
          title: "Target the class with a dot",
          detail: "Add `.danger { background: #dc2626; }`.",
          why: "The `.` prefix targets `class=\"danger\"` and has higher specificity than `button`.",
        },
      ],
    },
    similarProblem: {
      title: "Styling a unique banner with an ID",
      concept: "Selectors & Properties",
      prompt:
        "If an element has `<div id=\"announcement\">`, which CSS symbol (`#` or `.`) targets it, and when should you prefer a class over an ID?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I wrote button { background: red; } and both Save and Delete turned red.",
      },
      {
        role: "tutor",
        content:
          "That makes sense—`button` matches every `<button>` tag on the page! How can we target *only* the button that has `class=\"danger\"`?",
      },
      {
        role: "student",
        content: "With .danger { background: red; }! And keep button { background: blue; } for Save.",
      },
      {
        role: "tutor",
        content:
          "Exactly! Because `.danger` is more specific than `button`, Delete turns red while Save stays blue.",
        kind: "summary",
      },
    ],
  },
  {
    id: "css-box-model",
    topic: "css",
    concept: "The Box Model",
    title: "Padding vs. margin on a card",
    prompt:
      "Your profile card has text touching its border (`border: 1px solid #cbd5e1`), AND two cards stacked together are touching each other. Which spacing property (`padding` or `margin`) fixes each issue?",
    starterCode:
      ".card {\n  border: 1px solid #cbd5e1;\n  /* Need space INSIDE the border */\n  /* Need space OUTSIDE between cards */\n}",
    sampleTriedPlaceholder:
      "e.g., I added margin: 16px, which separated the cards, but the text still touches the border!",
    clarifyingQuestion:
      "In the CSS box model, which layer sits *inside* the border (around the text), and which layer sits *outside* the border?",
    hint1:
      "Think of a framed picture: `padding` is the cushion *inside* the frame around the photo, while `margin` is the empty wall space *outside* the frame.",
    hint2:
      "Add `padding: 16px;` to push the text away from the card's border, and `margin-bottom: 16px;` (or `margin: 16px 0;`) to add breathing room between cards.",
    keyIdea: {
      title: "Padding is inside space; margin is outside space",
      explanation:
        "Every CSS element is a box with four layers from inside out: Content -> Padding -> Border -> Margin. Padding increases space between content and border; margin pushes neighboring elements away.",
      tinyExample:
        ".card {\n  padding: 16px; /* inside border */\n  border: 1px solid #ccc;\n  margin-bottom: 16px; /* outside border */\n}",
      takeaway:
        "Use `padding` for internal breathing room and `margin` for spacing between separate elements.",
    },
    stepByStepSolution: {
      summary: "Use `padding` inside the border and `margin` outside between cards.",
      steps: [
        {
          title: "Add internal breathing room",
          detail: "Add `padding: 16px;` inside `.card`.",
          why: "Padding sits between the text content and the border.",
        },
        {
          title: "Add external separation",
          detail: "Add `margin-bottom: 16px;` inside `.card`.",
          why: "Margin creates space outside the border so adjacent cards don't touch.",
        },
      ],
    },
    similarProblem: {
      title: "Why did `width: 300px` grow wider?",
      concept: "The Box Model",
      prompt:
        "If a `.card` has `width: 300px`, `padding: 20px`, and `border: 2px solid black`, why is it 344px wide by default, and what does `box-sizing: border-box` change?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I added margin: 16px; and the cards separated, but text still touches the border.",
      },
      {
        role: "tutor",
        content:
          "You solved half of it! `margin` pushes other cards away outside the border. Which CSS property adds cushion *inside* the border around the text?",
      },
      {
        role: "student",
        content: "Padding! So padding: 16px; for inside, and margin-bottom: 16px; for outside.",
      },
      {
        role: "tutor",
        content:
          "Perfect mental model: `padding` = inside cushion, `margin` = outside space between boxes.",
        kind: "summary",
      },
    ],
  },
  {
    id: "css-flexbox",
    topic: "css",
    concept: "Layout & Flexbox",
    title: "Putting navigation links in a horizontal row",
    prompt:
      "You have a `<nav>` with three links (`Home`, `Projects`, `Contact`), and right now they stack vertically or sit right next to each other with no gap. How can Flexbox place them in a neat row with space between them?",
    starterCode:
      "<nav class=\"navbar\">\n  <a href=\"#\">Home</a>\n  <a href=\"#\">Projects</a>\n  <a href=\"#\">Contact</a>\n</nav>",
    sampleTriedPlaceholder:
      "e.g., I tried putting display: flex on the <a> tags instead of <nav>.",
    clarifyingQuestion:
      "When using Flexbox, do we put `display: flex` on the *parent container* (`.navbar`) or on the individual child `<a>` links?",
    hint1:
      "Flexbox works from parent to children: put `display: flex;` on `.navbar` so its direct children line up in a row.",
    hint2:
      "On `.navbar`, add `display: flex;`, `gap: 16px;`, and optionally `justify-content: space-between;` (or `center`) to space out the links cleanly.",
    keyIdea: {
      title: "Flexbox turns a parent container into a row or column controller",
      explanation:
        "Setting `display: flex` on a parent aligns its direct children horizontally by default (`flex-direction: row`). You can control spacing with `gap`, horizontal alignment with `justify-content`, and vertical alignment with `align-items`.",
      tinyExample:
        ".navbar {\n  display: flex;\n  gap: 16px;\n  align-items: center;\n}",
      takeaway:
        "Always apply `display: flex` to the container wrapping the items you want to arrange.",
    },
    stepByStepSolution: {
      summary:
        "Apply `display: flex` and `gap` on `.navbar` to arrange its child links in a row.",
      steps: [
        {
          title: "Make `.navbar` a flex container",
          detail: "Add `display: flex;` to `.navbar`.",
          why: "Flexbox lays out the direct child `<a>` tags along the horizontal main axis.",
        },
        {
          title: "Add spacing with `gap`",
          detail: "Add `gap: 16px;` (and `align-items: center;`).",
          why: "`gap` puts even space between links without needing awkward margin hacks.",
        },
      ],
    },
    similarProblem: {
      title: "Stacking on small screens",
      concept: "Layout & Flexbox",
      prompt:
        "What Flexbox property lets items wrap onto a new line when the phone screen is too narrow?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "I put display: flex on the <a> tags, not the nav.",
      },
      {
        role: "tutor",
        content:
          "Ah, super common! `display: flex` controls the *children* of whichever element has it. If you want the three `<a>` links to line up, which element should get `display: flex`?",
      },
      {
        role: "student",
        content: "The parent <nav class=\"navbar\">! And I can use gap: 16px to space them.",
      },
      {
        role: "tutor",
        content:
          "Exactly! `.navbar { display: flex; gap: 16px; }` handles both the row alignment and clean spacing.",
        kind: "summary",
      },
    ],
  },
  {
    id: "css-responsive-colors",
    topic: "css",
    concept: "Colors & Responsive Basics",
    title: "Making text readable and mobile-friendly",
    prompt:
      "A student wrote `.hero { width: 900px; background: #f8fafc; color: #cbd5e1; }`. Name two problems a phone user would face on this page.",
    starterCode:
      ".hero {\n  width: 900px;\n  background: #f8fafc; /* very light gray */\n  color: #cbd5e1;      /* light gray */\n}",
    sampleTriedPlaceholder:
      "e.g., 900px looks too big for a phone screen, not sure about the colors.",
    clarifyingQuestion:
      "Look at the two hex colors (`#f8fafc` and `#cbd5e1`)—they are both very light grays! What happens to readability, and what happens to `width: 900px` on a 375px-wide phone?",
    hint1:
      "Check two things: 1) Contrast between light gray text and a near-white background, and 2) fixed pixel width (`900px`) vs. flexible width (`max-width: 900px; width: 100%;`).",
    hint2:
      "Fix contrast by changing text `color` to dark slate like `#0f172a`, and replace `width: 900px;` with `width: 100%; max-width: 900px;` so it shrinks nicely on phones.",
    keyIdea: {
      title: "High color contrast + flexible widths (`max-width`)",
      explanation:
        "Readable design needs strong contrast between text and background (dark text on light background, or vice versa). Responsive design avoids rigid widths like `width: 900px` and instead uses `max-width: 900px; width: 100%;` (plus `@media` queries when layouts need to change).",
      tinyExample:
        ".hero {\n  width: 100%;\n  max-width: 900px;\n  background: #f8fafc;\n  color: #0f172a;\n}",
      takeaway:
        "Use `max-width` instead of fixed `width` for containers, and always verify text contrast.",
    },
    stepByStepSolution: {
      summary: "Switch fixed `width` to `max-width` and darken the text color for contrast.",
      steps: [
        {
          title: "Fix horizontal overflow on phones",
          detail: "Replace `width: 900px;` with `width: 100%; max-width: 900px;`.",
          why: "On a 375px phone, `900px` overflows off-screen; `max-width` caps desktop width while shrinking on phones.",
        },
        {
          title: "Fix unreadable low-contrast text",
          detail: "Change `color: #cbd5e1;` to a dark color like `color: #0f172a;`.",
          why: "Light gray on near-white strains eyes and fails accessibility contrast.",
        },
      ],
    },
    similarProblem: {
      title: "Media query breakpoint",
      concept: "Colors & Responsive Basics",
      prompt:
        "How would you write a CSS `@media` rule so a 2-column `.grid` switches to 1 column when the screen is `640px` wide or smaller?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "900px is wider than a phone screen, so it'll scroll sideways. And the colors look too pale together.",
      },
      {
        role: "tutor",
        content:
          "You spotted both issues right away! How can we keep the 900px limit on big laptops while letting it fit smaller phones, and what should we change `#cbd5e1` to?",
      },
      {
        role: "student",
        content: "Use max-width: 900px with width: 100%, and make the text dark like #0f172a.",
      },
      {
        role: "tutor",
        content:
          "Great fix! Now it stays crisp and readable on every screen size.",
        kind: "summary",
      },
    ],
  },

  {
    id: "js-variables-conditionals",
    topic: "javascript",
    concept: "Variables & Conditionals",
    title: "Fixing `=` vs `===` and `const` vs `let`",
    prompt:
      "Why does this attendance checker always print `'Passed'`, even when `attendance` is `60`?\n```js\nconst attendance = 60;\nif (attendance = 75) {\n  console.log('Passed');\n} else {\n  console.log('Shortage');\n}\n```",
    starterCode:
      "const attendance = 60;\nif (attendance = 75) {\n  console.log('Passed');\n} else {\n  console.log('Shortage');\n}",
    sampleTriedPlaceholder:
      "e.g., I checked if attendance equals 75, or maybe it should be >= 75?",
    clarifyingQuestion:
      "Look closely at `(attendance = 75)`: in JavaScript, is a single `=` a comparison, or is it assigning a new value?",
    hint1:
      "Single `=` assigns a value (`attendance = 75`), which also fails because `attendance` was declared with `const`, and for comparisons you usually want `>=` or `===`.",
    hint2:
      "Change `if (attendance = 75)` to `if (attendance >= 75)` (assuming 75% is the minimum attendance required!). Let's check what happens when `attendance` is `60`.",
    keyIdea: {
      title: "`=` assigns a value; `===` or `>=` compares values",
      explanation:
        "In JavaScript, `=` stores a value into a variable (`let score = 10`). To compare two values inside an `if` condition, use `===` (strict equality) or `>=` / `<` (greater/less than). Also use `const` when a variable won't be reassigned, and `let` when it will change.",
      tinyExample:
        "const attendance = 60;\nif (attendance >= 75) {\n  console.log('Passed');\n} else {\n  console.log('Shortage');\n}",
      takeaway:
        "Inside `if (...)`, always double-check that you used `===` or `>=`, never single `=`.",
    },
    stepByStepSolution: {
      summary:
        "Replace assignment `=` with a comparison operator (`>=` or `===`) inside the `if` condition.",
      steps: [
        {
          title: "Spot the accidental assignment",
          detail: "`attendance = 75` tries to overwrite `attendance` instead of testing it (and throws a TypeError on a `const` variable).",
          why: "Single `=` always means assignment in JavaScript.",
        },
        {
          title: "Use a comparison operator",
          detail: "Write `if (attendance >= 75)`.",
          why: "Now `60 >= 75` evaluates to `false`, so the `else` block runs and prints `'Shortage'`.",
        },
      ],
    },
    similarProblem: {
      title: "`===` vs `==` with user input",
      concept: "Variables & Conditionals",
      prompt:
        "If `const roll = \"10\";` (a string) and `const target = 10;` (a number), what is the difference between `roll == target` and `roll === target`?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "Wait, attendance is const, and inside if() it says attendance = 75.",
      },
      {
        role: "tutor",
        content:
          "Sharp eyes! In JavaScript, single `=` means 'store 75 into attendance' rather than 'check attendance'. What operator should we use if we want to check whether attendance is at least 75?",
      },
      {
        role: "student",
        content: ">= 75! So if (attendance >= 75), then 60 will go to the else branch.",
      },
      {
        role: "tutor",
        content:
          "Exactly right! `60 >= 75` is `false`, so it cleanly prints `'Shortage'`.",
        kind: "summary",
      },
    ],
  },
  {
    id: "js-loops-bugs",
    topic: "javascript",
    concept: "Loops & Off-by-One Bugs",
    title: "Summing an array without `undefined` (`NaN`)",
    prompt:
      "This loop is supposed to add up `[10, 20, 30]`, but `total` ends up as `NaN` (Not a Number)! Look at the `for` condition—why is it reading past the end of the array?",
    starterCode:
      "const marks = [10, 20, 30];\nlet total = 0;\nfor (let i = 0; i <= marks.length; i++) {\n  total += marks[i];\n}\nconsole.log(total); // NaN!",
    sampleTriedPlaceholder:
      "e.g., I think marks.length is 3, and the loop runs for i = 0, 1, 2, 3...",
    clarifyingQuestion:
      "What are the valid indices of `[10, 20, 30]`, and what value do you get when JavaScript reads `marks[3]`?",
    hint1:
      "`marks.length` is `3`, so `i <= marks.length` lets `i` reach `3`. Check what `marks[3]` is!",
    hint2:
      "Since `marks[3]` is `undefined`, adding `60 + undefined` produces `NaN`. Change `<=` to `<` in the loop condition.",
    keyIdea: {
      title: "Use `i < array.length` (not `<=`) for 0-based arrays",
      explanation:
        "An array of length `n` has valid indices `0` through `n - 1`. Writing `i <= array.length` runs one extra time at index `n`, which returns `undefined` and breaks arithmetic (`number + undefined === NaN`).",
      tinyExample:
        "for (let i = 0; i < marks.length; i++) {\n  total += marks[i];\n} // i goes 0, 1, 2 -> total = 60",
      takeaway:
        "Standard array loops almost always pair `let i = 0` with `i < arr.length`.",
    },
    stepByStepSolution: {
      summary: "Change `i <= marks.length` to `i < marks.length` to avoid reading `marks[3]`.",
      steps: [
        {
          title: "Trace the loop indices",
          detail: "With `i <= 3`, `i` takes values `0, 1, 2, 3`.",
          why: "`marks` only has indices `0, 1, 2`.",
        },
        {
          title: "See why `NaN` happens",
          detail: "`marks[3]` is `undefined`, and `60 + undefined` evaluates to `NaN`.",
          why: "JavaScript cannot add a number and `undefined`.",
        },
        {
          title: "Fix the loop boundary",
          detail: "Change `i <= marks.length` to `i < marks.length`.",
          why: "The loop stops at `i = 2` and outputs `60`.",
        },
      ],
    },
    similarProblem: {
      title: "Counting passing scores",
      concept: "Loops & Off-by-One Bugs",
      prompt:
        "Using a `for` loop over `[45, 82, 31, 67, 90]`, how would you count how many scores are `>= 50`?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "marks.length is 3, so i <= 3 means i hits 3, and there's no item at index 3.",
      },
      {
        role: "tutor",
        content:
          "Bullseye! When `i` hits `3`, `marks[3]` is `undefined`, and `60 + undefined` becomes `NaN`. How should we change the condition `i <= marks.length`?",
      },
      {
        role: "student",
        content: "Change <= to < so it stops after index 2!",
      },
      {
        role: "tutor",
        content:
          "Exactly! `i < marks.length` visits indices `0, 1, 2` and gives `total = 60`.",
        kind: "summary",
      },
    ],
  },
  {
    id: "js-functions-arrays",
    topic: "javascript",
    concept: "Functions & Arrays",
    title: "Returning a value vs. `console.log`",
    prompt:
      "You wrote a function `doubleScore(score)` and tried `const result = doubleScore(15);`, but `result` is `undefined`! Why didn't `result` receive `30`?",
    starterCode:
      "function doubleScore(score) {\n  console.log(score * 2);\n}\n\nconst result = doubleScore(15);\nconsole.log('Result is:', result); // undefined!",
    sampleTriedPlaceholder:
      "e.g., It printed 30 inside the function, so I assumed `result` would equal 30 too.",
    clarifyingQuestion:
      "What is the difference between printing a value to the screen (`console.log`) and handing a value back to the caller (`return`)?",
    hint1:
      "`console.log` only displays text in the console—it does not send any value back out of the function.",
    hint2:
      "Replace `console.log(score * 2);` inside `doubleScore` with `return score * 2;` so `result` actually stores `30`.",
    keyIdea: {
      title: "`return` sends data back; `console.log` only prints it",
      explanation:
        "If a function doesn't execute a `return` statement, JavaScript automatically returns `undefined`. Use `return` whenever the rest of your program needs to store or reuse the computed result.",
      tinyExample:
        "function doubleScore(score) {\n  return score * 2;\n}\nconst result = doubleScore(15); // 30",
      takeaway:
        "Print for humans (`console.log`); `return` for your code.",
    },
    stepByStepSolution: {
      summary: "Use `return score * 2;` inside the function so `result` receives `30`.",
      steps: [
        {
          title: "Understand why `result` is `undefined`",
          detail: "`doubleScore` only calls `console.log`, and never runs `return`.",
          why: "Functions without `return` always evaluate to `undefined`.",
        },
        {
          title: "Return the calculated value",
          detail: "Write `return score * 2;` inside `doubleScore`.",
          why: "Now `doubleScore(15)` evaluates to `30` and stores it in `result`.",
        },
      ],
    },
    similarProblem: {
      title: "First element of an array",
      concept: "Functions & Arrays",
      prompt:
        "Write a small function `getLast(items)` that takes an array like `['a', 'b', 'c']` and returns its last element.",
    },
    sampleConversation: [
      {
        role: "student",
        content: "It prints 30 on line 2, so why is result undefined?",
      },
      {
        role: "tutor",
        content:
          "Great question! `console.log` is like writing 30 on a whiteboard for us to read, but the variable `result` needs the function to hand the number back. Which keyword hands a value back from a function?",
      },
      {
        role: "student",
        content: "return! So `return score * 2;` instead of console.log.",
      },
      {
        role: "tutor",
        content:
          "Yes! With `return score * 2;`, `doubleScore(15)` hands back `30` so `result` becomes `30`.",
        kind: "summary",
      },
    ],
  },
  {
    id: "js-dom-interaction",
    topic: "javascript",
    concept: "Basic DOM Interaction",
    title: "Updating page text when a button is clicked",
    prompt:
      "You want clicking `<button id=\"greetBtn\">Say Hi</button>` to change `<p id=\"msg\">Waiting...</p>` to `'Hello, Engineer!'`. Look at the script below—why does nothing happen on click?",
    starterCode:
      "<p id=\"msg\">Waiting...</p>\n<button id=\"greetBtn\">Say Hi</button>\n\n<script>\n  const btn = document.querySelector('greetBtn');\n  const msg = document.querySelector('#msg');\n  btn.addEventListener('click', () => {\n    msg.textContent = 'Hello, Engineer!';\n  });\n</script>",
    sampleTriedPlaceholder:
      "e.g., I got a TypeError about reading addEventListener of null, and I'm not sure why btn is null.",
    clarifyingQuestion:
      "Compare `document.querySelector('greetBtn')` with `document.querySelector('#msg')`. What symbol is missing in front of `greetBtn`?",
    hint1:
      "`querySelector` uses CSS selector syntax! Without `#` or `.`, `'greetBtn'` looks for a `<greetBtn>` HTML tag instead of `id=\"greetBtn\"`.",
    hint2:
      "Change `document.querySelector('greetBtn')` to `document.querySelector('#greetBtn')` so it matches the button's `id`.",
    keyIdea: {
      title: "`querySelector` uses CSS selectors (`#id`, `.class`, `tag`)",
      explanation:
        "To grab an HTML element by ID with `document.querySelector`, include `#` just like in CSS (`'#greetBtn'`). Then attach an event listener with `addEventListener('click', ...)` and update its text via `.textContent`.",
      tinyExample:
        "const btn = document.querySelector('#greetBtn');\nbtn.addEventListener('click', () => {\n  msg.textContent = 'Hello!';\n});",
      takeaway:
        "If `querySelector` returns `null`, first check that you included `#` for an ID or `.` for a class.",
    },
    stepByStepSolution: {
      summary: "Add `#` in `document.querySelector('#greetBtn')` so it finds the button.",
      steps: [
        {
          title: "Spot why `btn` is `null`",
          detail: "`querySelector('greetBtn')` searches for a tag named `<greetBtn>`, which doesn't exist.",
          why: "No matching element causes `querySelector` to return `null`.",
        },
        {
          title: "Add the `#` ID prefix",
          detail: "Use `document.querySelector('#greetBtn')`.",
          why: "`#greetBtn` matches `id=\"greetBtn\"` so `addEventListener` attaches cleanly.",
        },
      ],
    },
    similarProblem: {
      title: "Toggle a CSS class on click",
      concept: "Basic DOM Interaction",
      prompt:
        "Using `msg.classList.toggle('highlight')`, how would you highlight the `<p id=\"msg\">` element every time the button is clicked?",
    },
    sampleConversation: [
      {
        role: "student",
        content: "My console says Cannot read properties of null (reading 'addEventListener').",
      },
      {
        role: "tutor",
        content:
          "That `null` error is a super helpful clue—it means `btn` didn't find anything on the page. Compare `querySelector('greetBtn')` with `querySelector('#msg')` on the next line. What's missing?",
      },
      {
        role: "student",
        content: "The # sign! It needs '#greetBtn' because greetBtn is an id.",
      },
      {
        role: "tutor",
        content:
          "Nailed it! `querySelector` uses CSS selectors, so `'#greetBtn'` finds the button and updates the paragraph on click.",
        kind: "summary",
      },
    ],
  },
];

export function getProblemsByTopic(topic: TopicId): ConceptProblem[] {
  return CONCEPT_PROBLEMS.filter((p) => p.topic === topic);
}

export function getProblemById(id: string): ConceptProblem | undefined {
  return CONCEPT_PROBLEMS.find((p) => p.id === id);
}
