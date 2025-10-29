import type { KnowledgeCard } from "@/lib/vectorStore";

type KnowledgeCardsProps = {
  cards: KnowledgeCard[];
};

export function KnowledgeCards({ cards }: KnowledgeCardsProps) {
  if (!cards.length) {
    return (
      <div>
        <p className="text-sm text-slate-500">
          Run a stage to populate your clue deck. The agent will surface the most relevant knowledge cards here.
        </p>
      </div>
    );
  }

  const gradients = [
    "from-rose-200/50 via-rose-100/60 to-orange-100/60 dark:from-rose-500/30 dark:via-orange-500/20 dark:to-amber-400/20",
    "from-indigo-200/60 via-sky-100/60 to-cyan-100/60 dark:from-indigo-500/30 dark:via-sky-500/25 dark:to-cyan-400/20",
    "from-emerald-200/60 via-teal-100/60 to-lime-100/70 dark:from-emerald-500/30 dark:via-teal-500/25 dark:to-lime-400/20",
    "from-purple-200/60 via-fuchsia-100/60 to-sky-100/65 dark:from-purple-500/30 dark:via-fuchsia-500/25 dark:to-sky-400/20"
  ];

  const accentText = ["text-rose-500", "text-sky-500", "text-emerald-500", "text-purple-500"];

  return (
    <div className="grid gap-4">
      {cards.map((card, index) => {
        const gradient = gradients[index % gradients.length];
        const accent = accentText[index % accentText.length];

        return (
          <article key={card.id} className="gradient-border">
            <div
              className={`gradient-border-inner bg-gradient-to-br ${gradient} dark:bg-gradient-to-br`}
            >
              <header className="mb-3 flex items-center justify-between">
                <div>
                  <p className={`text-[0.65rem] font-semibold uppercase tracking-[0.2em] ${accent}`}>
                    Knowledge card
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-800 dark:text-white">
                    {card.title}
                  </h3>
                </div>
                <span className="pill">Clue</span>
              </header>
              <p className="text-sm text-slate-600 dark:text-slate-200">{card.summary}</p>
              <div className="mt-4 space-y-1">
                <p className={`text-xs font-semibold uppercase tracking-wide ${accent}`}>
                  Mission checkpoints
                </p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-200">
                  {card.checkpoints.map((checkpoint) => (
                    <li key={checkpoint}>{checkpoint}</li>
                  ))}
                </ul>
              </div>
              <footer className="mt-4 text-xs text-slate-500 dark:text-slate-300">
                Source: {card.source}
              </footer>
            </div>
          </article>
        );
      })}
    </div>
  );
}
