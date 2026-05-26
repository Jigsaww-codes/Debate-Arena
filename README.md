# Debate-Arena
⚔️ Think you can out-argue an AI? Debate any topic, get your logic scored, and find out where your reasoning breaks down.
# ⚔️ AI Debate Arena

> **Argue. Score. Win.** — A real-time debate platform where you go head-to-head against Claude AI. Every argument you make gets countered, scored, and analyzed for logical fallacies.
---

## 📸 Preview

| Landing | Debate | Summary |
|--------|--------|---------|
| Choose a topic and pick your side | Argue 5 rounds, get scored & rebutted | Final verdict with stats |

---

## 📖 Project Description

**AI Debate Arena** is an interactive, browser-based debate training platform that pits you against one of the most capable AI systems in the world — Claude by Anthropic. The goal is simple: make your best argument, and survive the rebuttal.

Most people never get feedback on *how well* they argue. They don't know if their logic holds up, whether they're relying on emotional appeals instead of evidence, or if they're accidentally using a Straw Man fallacy. AI Debate Arena fixes that. It's a real-time sparring partner that doesn't go easy on you.

### 💡 The Idea

The project was born from a simple observation — critical thinking is a skill, and like any skill, it needs deliberate practice. Traditional debate requires a human opponent, a moderator, and scheduling. This platform removes all of that friction. Open the app, pick a topic, and start arguing within seconds.

Whether you're a student preparing for a debate competition, a professional sharpening your persuasion skills, or just someone who enjoys intellectual combat — AI Debate Arena gives you a structured, scored, and honest environment to improve.

### 🔍 What Makes It Different

Unlike a simple chatbot conversation, AI Debate Arena introduces **structure and accountability**:

- Every argument is **scored objectively** — you can't just feel like you won, you have to earn it
- The AI **actively opposes you** rather than finding middle ground — it's designed to challenge, not validate
- **Fallacy detection** means you're held to logical standards, not just rhetorical ones
- The **5-round format** mirrors real debate structure, forcing you to build and sustain a case over time
- A **final summary** gives you a post-match breakdown so you can identify patterns in your reasoning

### 🎯 Use Cases

| Who | Why |
|-----|-----|
| Students | Practice argumentation and critical thinking before exams or competitions |
| Writers & Journalists | Stress-test ideas before publishing |
| Professionals | Sharpen persuasion and negotiation skills |
| Curious minds | Explore both sides of complex topics in a structured way |
| Educators | Use as a classroom tool to demonstrate logical fallacies |

### ⚙️ How the AI Works

The AI doesn't just respond — it reasons. Each turn, it receives the full conversation history plus a structured system prompt that instructs it to act as a master debater and logic analyst. It returns a precise JSON payload containing the rebuttal, score, fallacy detection, and confidence level. This structured approach ensures consistent, analyzable output rather than freeform chat responses.

---

## ✨ Features

- **🧠 Real-time AI Rebuttals** — Claude takes the opposing position and counters every argument you make
- **📊 Logic Scoring** — Each of your arguments is scored 1–10 based on coherence, evidence quality, and logical soundness
- **⚠️ Fallacy Detection** — Detects 8 logical fallacies with explanations:
  - Ad Hominem, Straw Man, False Dichotomy, Appeal to Authority
  - Slippery Slope, Circular Reasoning, Hasty Generalization, Appeal to Emotion
- **💪 AI Confidence Meter** — After each round, see how strongly the AI rates its own counter-position (Weak / Moderate / Strong / Overwhelming)
- **📈 Score Tracker** — Live bar chart of your round-by-round performance across all 5 rounds
- **🏆 Final Verdict** — Post-debate summary with average score, fallacy log, and a performance verdict

---

## 🗂️ Project Structure

```
ai-debate-arena/
├── src/
│   └── AIDebateArena.jsx   # Main app component (all-in-one)
├── public/
│   └── index.html
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/ai-debate-arena.git
cd ai-debate-arena

# Install dependencies
npm install
```

### Environment Setup

Create a `.env` file in the root directory:

```env
VITE_ANTHROPIC_API_KEY=your_api_key_here
```

> ⚠️ **Important:** Never commit your API key. The `.env` file is already in `.gitignore`.

### Running Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)in your browser.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 18 | UI framework |
| Claude Sonnet 4 (`claude-sonnet-4-20250514`) | AI debate engine via Anthropic API |
| Anthropic `/v1/messages` | Backend API calls |
| CSS-in-JS (inline styles) | Styling — zero dependencies |
| Google Fonts (Bebas Neue + DM Sans) | Typography |

No UI library. No build-time CSS framework. Just React + the Anthropic API.

---

## 🎮 How It Works

1. **Pick a Topic** — Choose from 8 curated debate motions or enter your own
2. **Choose Your Side** — Argue FOR or AGAINST the motion
3. **Debate** — You get 5 rounds. Type your argument and hit Enter
4. **Get Scored** — After each argument, Claude responds with:
   - A sharp rebuttal
   - A logic score (1–10) with reasoning
   - A fallacy flag (if detected)
5. **View Summary** — See your final verdict, average score, and a list of fallacies to work on

---

## 🧩 API Integration

The app calls the Anthropic API directly from the client with a structured system prompt that instructs Claude to return a strict JSON response:

```json
{
  "rebuttal": "AI's counter-argument",
  "score": 7,
  "scoreReason": "Reason for the score",
  "fallacy": "Straw Man",
  "fallacyExplanation": "You misrepresented the opposing view...",
  "strengthOfYourPosition": "Strong"
}
```

The full conversation history is passed on every request so Claude maintains debate context across all 5 rounds.

---

## 📁 Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

Set `VITE_ANTHROPIC_API_KEY` in your Vercel project environment variables.

### Netlify

```bash
npm run build
# Drag and drop the /dist folder to netlify.com
```

> 🔐 **Production Note:** For a public-facing app, move API calls to a server-side function (Next.js API route, Express, etc.) to keep your API key secret.

---

## 🗺️ Roadmap

- [ ] Voice input support
- [ ] Difficulty levels (Casual / Competitive / Ruthless)
- [ ] Shareable debate transcripts
- [ ] Leaderboard with best average scores
- [ ] More fallacy types
- [ ] Debate history saved to local storage

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

```bash
# Fork the repo, then:
git checkout -b feature/your-feature
git commit -m "Add your feature"
git push origin feature/your-feature
# Open a Pull Request

## 📄 License

MIT © 2025 — Free to use, modify, and distribute.
