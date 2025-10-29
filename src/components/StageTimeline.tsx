import { type Stage } from "@/lib/gameStages";
import clsx from "clsx";

type StageTimelineProps = {
  stages: Stage[];
  activeStageId: string;
  completedStageIds: string[];
  onStageSelect?: (stageId: string) => void;
};

export function StageTimeline({
  stages,
  activeStageId,
  completedStageIds,
  onStageSelect
}: StageTimelineProps) {
  const gradientPalette = [
    "from-indigo-500/90 via-sky-500/90 to-cyan-400/90",
    "from-fuchsia-500/90 via-rose-500/90 to-orange-400/85",
    "from-emerald-500/90 via-teal-400/90 to-cyan-400/85",
    "from-amber-500/90 via-orange-500/90 to-pink-500/85"
  ];

  const accentPalette = [
    "text-sky-500",
    "text-rose-500",
    "text-emerald-500",
    "text-amber-500"
  ];

  return (
    <ol className="space-y-3">
      {stages.map((stage, index) => {
        const isActive = stage.id === activeStageId;
        const isCompleted = completedStageIds.includes(stage.id);
        const badge = index + 1;
        const gradient = gradientPalette[index % gradientPalette.length];
        const accent = accentPalette[index % accentPalette.length];

        return (
          <li key={stage.id}>
            <button
              type="button"
              onClick={() => onStageSelect?.(stage.id)}
              className={clsx(
                "group relative flex w-full items-start gap-3 rounded-2xl border border-white/30 bg-white/75 p-4 text-left shadow-lg transition duration-200 hover:-translate-y-1 hover:border-transparent hover:shadow-2xl dark:border-white/10 dark:bg-slate-900/60",
                isActive && `border-transparent bg-gradient-to-r ${gradient} text-white shadow-[0_30px_60px_-35px_rgba(79,70,229,0.6)]`,
                isCompleted &&
                  "border-transparent bg-gradient-to-r from-emerald-500/95 via-teal-400/90 to-lime-400/85 text-white shadow-[0_32px_65px_-38px_rgba(16,185,129,0.65)]"
              )}
            >
              <span
                className={clsx(
                  "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition",
                  isCompleted
                    ? "bg-white/20 text-white ring-2 ring-white/60"
                    : isActive
                      ? "bg-white/25 text-white"
                      : "bg-slate-900 text-white shadow-inner shadow-slate-900/50 dark:bg-slate-800"
                )}
              >
                {badge}
              </span>
              <span className="space-y-1">
                <span
                  className={clsx(
                    "block text-sm font-semibold uppercase tracking-wide",
                    isActive || isCompleted ? "text-white" : "text-slate-700 dark:text-slate-200"
                  )}
                >
                  {stage.title}
                </span>
                <span
                  className={clsx(
                    "block text-sm leading-snug",
                    isActive || isCompleted ? "text-white/85" : "text-slate-600 dark:text-slate-400"
                  )}
                >
                  {stage.objective}
                </span>
                <span
                  className={clsx(
                    "block text-xs font-semibold",
                    isActive || isCompleted ? "text-white/90" : accent
                  )}
                >
                  +{stage.xp} XP
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
