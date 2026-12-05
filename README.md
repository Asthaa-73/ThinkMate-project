# ThinkMate

A patient, beginner-friendly learning app for first-semester B.Tech students (~3 months into college) practicing **Binary Search**, **HTML**, **CSS**, and **JavaScript**.

## Features

- **Welcoming Home Screen & 4 Topic Cards:** Clear entry into Binary Search, HTML, CSS, and JavaScript with sample tutoring conversations.
- **Problem Setup + "What have you tried?":** Pick from curated beginner concepts or enter your own exercise, along with what you've tried so far.
- **Patient Tutoring Chat:** Guides students one step at a time with plain-language explanations and constructive feedback on reasoning and code.
- **Strict 2-Hint Limit:** Tracks hints visibly (`Hint 0 of 2`, `Hint 1 of 2`, `Hint 2 of 2`), disables the hint action after 2 hints, and continues guiding via questions and examples.
- **Separate Practice Rounds:** Start a new round anytime with hints reset to `0 of 2`, while keeping previous rounds cleanly separated in the Round History sidebar.
- **Transparent Live AI / Demo Mode:** Clearly displays **Demo Mode (Offline Tutor)** when no AI key is configured, or **Live AI** when a provider key is set.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional: Enable Live AI

Create a `.env.local` file in the project root with one of:

```bash
GEMINI_API_KEY=your_key_here
# or
OPENAI_API_KEY=your_key_here
# or
ANTHROPIC_API_KEY=your_key_here
```

Restart `npm run dev` and the header badge will switch from **Demo Mode** to **Live AI**.

## Verification

```bash
npx tsc --noEmit
npm test
npm run build
```
