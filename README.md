## Agentic RAG Arcade

Agentic RAG Arcade is a gamified walkthrough of the Retrieval-Augmented Generation loop designed for students and fresh graduates. Learners pick a mission, run each stage of an agent workflow, and watch an LLM mentor narrate how retrieval, reasoning, and reflection fit together. The experience now runs on OpenRouter with the DeepSeek model family so you can deploy without Google-specific credentials.

### ✨ Highlights
- **Mission-based gameplay** – Career fairs, campus research, and hackathon prep keep the loop grounded in student realities.
- **Stage timeline + XP** – The UI celebrates progression through Mission Brief → Evidence Hunt → Response Crafting → Reflection Loop, rewarding each stage with XP, streaks, and action logs.
- **Transparent retrieval** – A mock vector store (`src/lib/vectorStore.ts`) shows exactly which knowledge cards fuel the LLM before every reasoning pass.
- **Mentor narration** – The `/api/gemini` route (now powered by OpenRouter + DeepSeek) returns stage-by-stage coaching, reflections, and takeaways.
- **On-screen learning cues** – Each stage card explains the agentic skill you are practicing so newcomers never lose the plot.

### 🧱 Tech Stack
- Next.js 14 (App Router) with TypeScript
- Tailwind CSS 3
- OpenRouter chat completions (defaulting to `deepseek/deepseek-chat`)
- Vector-store mock data for retrieval experiments

### 🚀 Getting Started
1. **Prerequisites**
	- Node.js 18.18+
	- npm (bundled with Node)

2. **Install dependencies**
	```bash
	npm install
	```

3. **Configure environment variables**
	Create `.env.local` and add your OpenRouter credentials (keep them private):
	```bash
	OPENROUTER_API_KEY=sk-or-...
	# Optional overrides
	# OPENROUTER_MODEL=deepseek/deepseek-reasoner
	# OPENROUTER_REFERRER=https://your-site-or-repo
	# OPENROUTER_APP_TITLE=Agentic RAG Arcade
	```

4. **Run the dev server**
	```bash
	npm run dev
	```
	Visit `http://localhost:3000` (Next picks an open port if 3000 is busy) and start the mission loop.

### 📚 How This Project Teaches Agentic RAG

| Stage | What You Practice | Why It Matters |
| --- | --- | --- |
| Mission Brief | Mission scoping and outcome definition | Agents stay grounded when success criteria and data sources are explicit. |
| Evidence Hunt | Retrieval grounding and evidence mapping | Learners see how semantic search pulls the best cards for the mission. |
| Response Crafting | Grounded composition with cites | The LLM ties retrieved evidence to actionable student guidance. |
| Reflection Loop | Self-checks and guardrails | Every run ends with tone, coverage, and risk review before shipping answers. |

Each run adds XP, extends the streak, and logs a short synopsis in the Action Log—perfect for study notes or sharing on social posts.

### 🔧 Customize the Experience
- Swap the mock cards in `src/lib/vectorStore.ts` with your own embeddings or a production vector database.
- Adjust prompts in `src/lib/gameStages.ts` to match alternative missions or teaching approaches.
- Tweak the OpenRouter request in `src/app/api/gemini/route.ts` to experiment with different DeepSeek models or sampling parameters.

### ☁️ Deploying on Vercel
1. Push this repo to GitHub (or your favorite git host).
2. In Vercel, **Import Project** → select the repo.
3. During setup, add the environment variables listed above (`OPENROUTER_API_KEY`, optional overrides) to the Production, Preview, and Development environments.
4. Click **Deploy**. Vercel will build the Next.js app and expose the site on your chosen domain.

Need CLI?
```bash
vercel --prod
```
Make sure the environment variables are configured in Vercel or they will not be available at build/runtime.

### � Sharing & Teaching Tips
- Record short clips of each stage run, highlighting the “What you are practicing” callouts.
- Pair your deployment link with a thread or blog post explaining how retrieval, reasoning, and reflection play together.
- Encourage classmates to fork the project and author new missions tailored to their campus or industry.
