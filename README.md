## Agentic RAG Arcade

A gamified learning experience that walks students and fresh graduates through the core stages of an Agentic Retrieval-Augmented Generation loop. Learners pick a mission, run each agent stage, and watch Google Gemini mentor them through planning, retrieval, composition, and reflection.

### ✨ Highlights
- **Mission-based gameplay**: Three ready-to-run scenarios (career fair, campus research, hackathon) keep the content relatable for early-career explorers.
- **Stage timeline**: Visualize the Agentic loop (Mission Brief → Evidence Hunt → Response Crafting → Reflection Loop) with XP, streaks, and logbook history.
- **Mock knowledge deck**: A lightweight vector-store simulation supplies contextual cards, showing how retrieval powers grounded answers.
- **Gemini-backed coaching**: API route wraps Google Gemini so you can swap models or plug in real data when you have an API key.

### 🧱 Tech Stack
- Next.js 14 (App Router, TypeScript)
- Tailwind CSS 3
- Google Gemini API (via `/api/gemini` route)
- Mock retrieval in `src/lib/vectorStore.ts`

### 🚀 Getting Started
1. **Prerequisites**
	- Node.js 18.18 or newer
	- npm (shipped with Node)

2. **Install dependencies**
	```bash
	npm install
	```

3. **Configure environment variables**
	Create a `.env.local` file and add your Gemini key:
	```bash
	GEMINI_API_KEY=your-google-gemini-key
	# Optional: override the default model
	# GEMINI_MODEL=gemini-1.5-pro
	```

4. **Run the dev server**
	```bash
	npm run dev
	```
	Visit `http://localhost:3000` and start the mission.

### 🎮 Gameplay Flow
| Stage | Goal | What to Watch |
| --- | --- | --- |
| Mission Brief | Frame the ask, define success | Gemini restates objectives in student-friendly language |
| Evidence Hunt | Retrieve knowledge cards | Understand how the mock vector store surfaces evidence |
| Response Crafting | Draft the answer | Gemini weaves context into an actionable response |
| Reflection Loop | Self-check & guardrails | Spot improvement ideas before sharing |

XP, streaks, and action logs refresh after each run—perfect snippets to share in LinkedIn or X updates about your build.

### 🧠 Swapping in Real Data
- Replace the mock cards in `src/lib/vectorStore.ts` with your own embeddings or connect to a hosted vector database.
- Pass additional metadata into the `/api/gemini` route to give Gemini richer context.
- Tune prompts in `src/lib/gameStages.ts` to match your teaching style.

### ☁️ Deployment
Deploy instantly on Vercel:
```bash
vercel --prod
```
Make sure the `GEMINI_API_KEY` environment variable is configured in the Vercel dashboard before promoting to production.

### 📣 Social Launch Tips
- Post quick stage clips or screenshots and highlight what the Agentic loop taught you.
- Link to the repo or Vercel deployment and invite peers to remix the missions with their own data.
- Pair with a short explanation thread on X that breaks down each stage in beginner-friendly language.
