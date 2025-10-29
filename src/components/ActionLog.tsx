export type ActionLogEntry = {
  id: string;
  stageTitle: string;
  summary: string;
  xpAwarded: number;
  timestamp: string;
};

type ActionLogProps = {
  entries: ActionLogEntry[];
};

export function ActionLog({ entries }: ActionLogProps) {
  if (!entries.length) {
    return (
      <div className="gradient-border">
        <div className="gradient-border-inner bg-white/85 text-slate-600 dark:bg-slate-950/80 dark:text-slate-200">
          <p className="text-sm">
          Stage insights and feedback will appear here after each Gemini run. Share the best ones in
          your LinkedIn recap!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry, index) => (
        <article
          key={entry.id}
          className="overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-r from-slate-900/85 via-slate-900/75 to-slate-900/85 p-4 shadow-[0_30px_80px_-45px_rgba(14,165,233,0.8)] backdrop-blur dark:border-white/10"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300/80">
                Stage {index + 1}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-white">{entry.stageTitle}</h3>
            </div>
            <span className="pill">+{entry.xpAwarded} XP</span>
          </div>
          <p className="mt-3 text-sm text-slate-100/85">{entry.summary}</p>
          <p className="mt-3 text-xs text-slate-300/80">{entry.timestamp}</p>
        </article>
      ))}
    </div>
  );
}
