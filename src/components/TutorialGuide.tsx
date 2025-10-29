const tutorialSteps = [
  {
    id: "choose-mission",
    title: "Choose a mission",
    description: "Pick a campus scenario to explore. Each mission keeps the Agentic loop grounded in a real student story.",
    accent: "bg-gradient-to-br from-indigo-500/80 via-sky-500/70 to-cyan-400/70",
    emoji: "🎯"
  },
  {
    id: "set-question",
    title: "Set your question",
    description: "Describe what you want the agent to solve. Short, specific prompts help retrieval focus on the right clues.",
    accent: "bg-gradient-to-br from-fuchsia-500/80 via-rose-500/70 to-orange-400/70",
    emoji: "💬"
  },
  {
    id: "run-stages",
    title: "Run the loop",
    description: "Advance through Mission Brief → Evidence Hunt → Response Crafting → Reflection. Each run logs XP and insights.",
    accent: "bg-gradient-to-br from-emerald-500/80 via-teal-500/70 to-cyan-400/70",
    emoji: "🔁"
  },
  {
    id: "share-outcome",
    title: "Share your learnings",
    description: "Screenshot the stage insights or copy the action log to recap the build on LinkedIn or X.",
    accent: "bg-gradient-to-br from-amber-500/80 via-yellow-400/70 to-lime-400/70",
    emoji: "📣"
  }
];

export function TutorialGuide() {
  return (
    <section className="gradient-border">
      <div className="gradient-border-inner bg-gradient-to-br from-white/95 via-slate-50/85 to-indigo-50/80 dark:from-slate-950/80 dark:via-slate-900/70 dark:to-slate-900/55">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-300">
              Quick tutorial
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
              How to play the Agentic RAG arcade
            </h2>
          </div>
          <span className="pill">2 minute guide</span>
        </header>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {tutorialSteps.map((step) => (
            <article
              key={step.id}
              className="relative overflow-hidden rounded-3xl border border-white/25 bg-white/85 p-5 shadow-[0_20px_60px_-45px_rgba(79,70,229,0.5)] transition hover:-translate-y-1 hover:shadow-[0_35px_95px_-55px_rgba(56,189,248,0.55)] dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className={`absolute -right-12 -top-16 h-36 w-36 rounded-full ${step.accent} blur-3xl`} />
              <div className="relative z-10 space-y-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/40 bg-white/80 text-xl shadow-inner dark:border-white/20 dark:bg-slate-900/80">
                  {step.emoji}
                </span>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-200">{step.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
