type ScoreBoardProps = {
  xp: number;
  streak: number;
  completedStages: number;
  totalStages: number;
};

const tiers = [
  { label: "Cadet", threshold: 0 },
  { label: "Strategist", threshold: 80 },
  { label: "Mission Lead", threshold: 160 },
  { label: "Agent Architect", threshold: 240 }
];

export function ScoreBoard({ xp, streak, completedStages, totalStages }: ScoreBoardProps) {
  const currentTier = tiers
    .slice()
    .reverse()
    .find((tier) => xp >= tier.threshold) ?? tiers[0];
  const nextTier = tiers.find((tier) => xp < tier.threshold);

  const progressPercent = Math.min(100, Math.round((xp / (totalStages * 60)) * 100));

  return (
    <section className="gradient-border shadow-[0_40px_90px_-50px_rgba(59,130,246,0.8)]">
      <div className="gradient-border-inner bg-gradient-to-br from-indigo-950/90 via-slate-900/80 to-sky-900/80 text-white">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
              Squad Scoreboard
            </p>
            <h2 className="mt-2 text-2xl font-semibold">Agent progress tracker</h2>
            <p className="mt-1 text-sm text-slate-200/80">
              Every cleared stage boosts your XP and unlocks new mission tiers.
            </p>
          </div>
          <span className="pill">Live</span>
        </header>
        <div className="mt-6 grid grid-cols-2 gap-6 text-slate-100">
          <div className="space-y-2">
            <p className="text-4xl font-black leading-none text-sky-200 drop-shadow-sm">{xp}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">XP earned</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold text-emerald-200">{currentTier.label}</p>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Current tier</p>
            <p className="mt-1 text-xs text-slate-300/80">
              {nextTier
                ? `Next rank in ${Math.max(nextTier.threshold - xp, 0)} XP`
                : "Max tier achieved"}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 shadow-[0_10px_25px_-10px_rgba(56,189,248,0.8)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-200/80">
            {completedStages}/{totalStages} stages cleared · Streak {streak}x
          </p>
        </div>
      </div>
    </section>
  );
}
