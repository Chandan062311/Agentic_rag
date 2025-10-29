"use client";

import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { StageTimeline } from "@/components/StageTimeline";
import { KnowledgeCards } from "@/components/KnowledgeCards";
import { ScoreBoard } from "@/components/ScoreBoard";
import { ActionLog, type ActionLogEntry } from "@/components/ActionLog";
import { TutorialGuide } from "@/components/TutorialGuide";
import { agentStages } from "@/lib/gameStages";
import { retrieveKnowledge, type KnowledgeCard } from "@/lib/vectorStore";

type Mission = {
  id: string;
  title: string;
  pitch: string;
  sampleQuestion: string;
  victoryCondition: string;
};

const restrictedQuestionPatterns = [
  /weapon/i,
  /explosive/i,
  /harm(?:ful|\s+someone)/i,
  /malware/i,
  /phishing/i
];

const missions: Mission[] = [
  {
    id: "career-alchemist",
    title: "Career Fair Wingmate",
    pitch: "Coach classmates on how to highlight projects and internships using RAG-powered guidance.",
    sampleQuestion: "How can our agent suggest portfolio talking points for a UX student with zero internships?",
    victoryCondition: "Learners craft confident career-fair scripts that cite school resources."
  },
  {
    id: "campus-researcher",
    title: "Campus Research Radar",
    pitch: "Guide students to discover campus research labs aligned with their interests.",
    sampleQuestion: "What should a first-year CS major ask when reaching out to an AI research lab on campus?",
    victoryCondition: "Students send informed outreach emails referencing real lab projects."
  },
  {
    id: "hackathon-mentor",
    title: "Hackathon Mentor Bot",
    pitch: "Mentor hackathon teams on structuring agent loops and pitch narratives.",
    sampleQuestion: "How do we explain agentic RAG in our hackathon demo without overwhelming new attendees?",
    victoryCondition: "Teams demo a clear agent loop with retrieval receipts and reflection."
  }
];

const timestampFormatter = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true
});

const stageLearningMap: Record<string, string> = {
  brief: "You are practicing mission scoping: clarifying outcomes and naming the data sources that fuel the agent loop.",
  retrieve: "You are rehearsing context building: linking each retrieved card to the mission so the model reasons with evidence.",
  compose: "You are shaping grounded responses: weaving citations into a student-friendly answer with an actionable next step.",
  reflect: "You are exercising the self-check: reviewing tone, coverage, and risks before the agent hands off the result."
};

export default function Home() {
  const [missionId, setMissionId] = useState<Mission["id"]>(missions[0]?.id ?? "");
  const [question, setQuestion] = useState(missions[0]?.sampleQuestion ?? "");
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [retrievedCards, setRetrievedCards] = useState<KnowledgeCard[]>([]);
  const [completedStages, setCompletedStages] = useState<string[]>([]);
  const [stageOutputs, setStageOutputs] = useState<Record<string, string>>({});
  const [logEntries, setLogEntries] = useState<ActionLogEntry[]>([]);
  const [expandedStageIds, setExpandedStageIds] = useState<Set<string>>(new Set());

  const mission = useMemo(
    () => missions.find((option) => option.id === missionId) ?? missions[0],
    [missionId]
  );

  useEffect(() => {
    setQuestion(mission?.sampleQuestion ?? "");
  }, [mission]);

  const trimmedQuestion = question.trim();
  const blockedPattern = restrictedQuestionPatterns.find((pattern) => pattern.test(trimmedQuestion));
  const guardMessage = blockedPattern
    ? "Let's keep the simulator focused on positive, campus-friendly use cases. Rephrase the learner question before you run this stage."
    : null;

  const activeStage = agentStages[currentStageIndex];
  const canRunStage = Boolean(trimmedQuestion) && !isRunning && !guardMessage;

  const handleMissionChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setMissionId(event.target.value as Mission["id"]);
    setCompletedStages([]);
    setStageOutputs({});
    setLogEntries([]);
    setRetrievedCards([]);
    setXp(0);
    setStreak(0);
    setCurrentStageIndex(0);
    setExpandedStageIds(new Set<string>());
    setLastError(null);
  };

  const handleStageSelect = (stageId: string) => {
    const index = agentStages.findIndex((stage) => stage.id === stageId);
    if (index >= 0) {
      setCurrentStageIndex(index);
    }
  };

  const toggleStageExpansion = (stageId: string) => {
    setExpandedStageIds((prev) => {
      const next = new Set(prev);
      if (next.has(stageId)) {
        next.delete(stageId);
      } else {
        next.add(stageId);
      }
      return next;
    });
  };

  const handleRunStage = async () => {
    if (!canRunStage) return;

    setIsRunning(true);
    setLastError(null);

    const knowledge = retrieveKnowledge(`${question} ${activeStage.title}`);
    setRetrievedCards(knowledge);

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mission: mission.title,
          stageId: activeStage.id,
          stagePrompt: activeStage.promptTemplate,
          knowledge: knowledge.map(({ id, title, summary }) => ({ id, title, summary })),
          question
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error ?? "Failed to run stage");
      }

      const text: string = payload?.text ?? "Gemini returned an empty response.";
      const cleanedText = text.replace(/\*\*/g, "");

      setStageOutputs((prev) => ({ ...prev, [activeStage.id]: cleanedText }));
      setCompletedStages((prev) =>
        prev.includes(activeStage.id) ? prev : [...prev, activeStage.id]
      );
      setXp((prev) => prev + activeStage.xp);
      setStreak((prev) => prev + 1);

      const entry: ActionLogEntry = {
        id: `${activeStage.id}-${Date.now()}`,
        stageTitle: activeStage.title,
  summary: cleanedText.split("\n").slice(0, 3).join(" "),
        xpAwarded: activeStage.xp,
        timestamp: timestampFormatter.format(new Date())
      };

      setLogEntries((prev) => [entry, ...prev].slice(0, 6));

      if (currentStageIndex < agentStages.length - 1) {
        setCurrentStageIndex((prev) => prev + 1);
      }
    } catch (error) {
      setLastError(error instanceof Error ? error.message : "Unexpected error");
      setStreak(0);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="relative min-h-screen pb-24">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-[-140px] h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.65),transparent_65%)] blur-3xl" />
        <div className="absolute right-[-220px] top-[-120px] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.5),transparent_60%)] blur-3xl" />
        <div className="absolute bottom-[-280px] left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(244,114,182,0.45),transparent_60%)] blur-3xl" />
      </div>
      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-6 pb-16 pt-20">
        <header className="aurora-panel">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <span className="pill">Agentic RAG Arcade</span>
              <h1 className="text-4xl font-bold text-slate-900 drop-shadow-sm dark:text-white">
                Level up your Agentic RAG instincts
              </h1>
              <p className="max-w-2xl text-sm text-slate-700 dark:text-slate-200">
                Choose a mission, run each agent stage, and let Gemini narrate your strategy. Earn XP,
                keep streaks alive, and capture colorful insights perfect for LinkedIn or X recaps.
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-medium uppercase tracking-[0.25em] text-slate-500 dark:text-slate-300">
                <span>Plan</span>
                <span>Retrieve</span>
                <span>Create</span>
                <span>Reflect</span>
              </div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-slate-400 dark:text-slate-500">
                Crafted by <span className="text-slate-900 dark:text-white">Chandan_AI_labs</span>
              </p>
            </div>
            <div className="w-full max-w-sm space-y-3 rounded-3xl border border-white/30 bg-white/70 p-5 shadow-xl backdrop-blur dark:border-white/10 dark:bg-slate-900/60">
              <label htmlFor="mission" className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                Select mission
              </label>
              <select
                id="mission"
                value={missionId}
                onChange={handleMissionChange}
                className="w-full rounded-2xl border border-white/20 bg-gradient-to-r from-white/90 to-white/70 px-4 py-3 text-sm font-semibold text-slate-800 shadow-[0_20px_45px_-30px_rgba(59,130,246,0.6)] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-sky-400/40 dark:bg-slate-900/70 dark:text-white"
              >
                {missions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.title}
                  </option>
                ))}
              </select>
              <div className="rounded-2xl bg-gradient-to-r from-indigo-500/15 via-sky-500/10 to-cyan-400/10 p-4 text-xs text-slate-600 shadow-inner dark:text-slate-300">
                <p className="font-semibold tracking-wide text-indigo-500 dark:text-indigo-300">
                  Victory condition
                </p>
                <p className="mt-1 leading-relaxed">{mission.victoryCondition}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <section className="space-y-8">
            <div className="gradient-border">
              <div className="gradient-border-inner bg-gradient-to-br from-white/95 via-white/85 to-sky-50/80 dark:from-slate-950/80 dark:via-slate-900/70 dark:to-slate-900/60">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500 dark:text-indigo-300">
                      Current stage
                    </p>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                      {activeStage.title}
                    </h2>
                    <p className="max-w-xl text-sm text-slate-600 dark:text-slate-300">
                      {activeStage.objective}
                    </p>
                  </div>
                  <span className="pill">{activeStage.callToAction}</span>
                </div>
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-200">
                  {activeStage.mentorHint}
                </p>
                <div className="mt-6 space-y-3">
                  <label className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                    Learner question
                  </label>
                  <textarea
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    rows={3}
                    className="w-full rounded-3xl border border-transparent bg-white/80 p-4 text-sm text-slate-800 shadow-[0_30px_80px_-60px_rgba(59,130,246,0.7)] transition focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-400/30 dark:bg-slate-900/70 dark:text-slate-100"
                    placeholder="What should the agent solve for this mission?"
                  />
                </div>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <button
                    type="button"
                    onClick={handleRunStage}
                    disabled={!canRunStage}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-cyan-400 px-6 py-3 text-sm font-semibold text-white shadow-[0_22px_45px_-20px_rgba(56,189,248,0.7)] transition hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isRunning ? "Simulating stage..." : `Run ${activeStage.title}`}
                  </button>
                </div>
                <div className="mt-2 space-y-1 text-xs text-slate-500 dark:text-slate-300">
                  <p className="flex items-center gap-2 font-semibold text-indigo-500 dark:text-indigo-300">
                    <span className="animate-bounce">🚀</span>
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-[0.7rem] uppercase tracking-[0.3em] text-indigo-600 shadow-sm dark:bg-indigo-950/40 dark:text-indigo-200">
                      Tap run {activeStage.title}
                    </span>
                    <span className="animate-pulse text-indigo-500/70 dark:text-indigo-300/70">Advance the loop & log your reps</span>
                  </p>
                  {guardMessage ? (
                    <p className="font-semibold text-rose-500">{guardMessage}</p>
                  ) : (
                    <p>Retrieval preview refreshes automatically before each run.</p>
                  )}
                  {lastError && !guardMessage && (
                    <p className="text-sm text-rose-500">{lastError}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="gradient-border">
              <div className="gradient-border-inner bg-gradient-to-br from-white/95 via-rose-50/85 to-sky-50/80 dark:from-slate-950/80 dark:via-slate-900/75 dark:to-slate-900/60">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Stage intelligence
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Gemini narrates each phase. Perfect pull-quotes for social posts.
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <span className="pill">Story mode</span>
                    <TutorialGuide />
                  </div>
                </div>
                <div className="mt-5 grid gap-4">
                  {agentStages.map((stage, index) => {
                    const isDone = completedStages.includes(stage.id);
                    const isExpanded = expandedStageIds.has(stage.id);
                    const narrative = stageOutputs[stage.id] ?? "Awaiting output";
                    const hasLongContent = narrative.length > 260;
                    const stageLearning = stageLearningMap[stage.id];

                    return (
                      <div
                        key={stage.id}
                        className={clsx(
                          "relative overflow-hidden rounded-3xl border border-white/25 bg-white/80 p-4 shadow-sm transition-transform duration-300 ease-out dark:border-white/10 dark:bg-slate-900/65",
                          isDone && "shadow-[0_25px_70px_-45px_rgba(34,197,94,0.55)]",
                          "hover:-translate-y-0.5 hover:shadow-[0_28px_80px_-50px_rgba(14,165,233,0.55)]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
                              Stage {index + 1}
                            </p>
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {stage.title}
                            </h3>
                          </div>
                          {isDone && <span className="pill">Completed</span>}
                        </div>
                        <p
                          className={clsx(
                            "stage-output mt-3 whitespace-pre-wrap text-slate-700 dark:text-slate-100/90",
                            !isExpanded && hasLongContent && "clamp-3"
                          )}
                        >
                          {narrative}
                        </p>
                        {hasLongContent && (
                          <button
                            type="button"
                            onClick={() => toggleStageExpansion(stage.id)}
                            className="mt-3 text-xs font-semibold uppercase tracking-[0.28em] text-sky-500 transition hover:text-sky-600 dark:text-sky-300"
                          >
                            {isExpanded ? "Show less" : "Read full insight"}
                          </button>
                        )}
                        {stageLearning && (
                          <div className="mt-4 rounded-2xl border border-indigo-200/60 bg-indigo-50/80 px-4 py-3 text-xs font-medium text-indigo-700 shadow-inner dark:border-indigo-400/30 dark:bg-indigo-950/40 dark:text-indigo-200">
                            <p className="uppercase tracking-[0.25em] text-indigo-500 dark:text-indigo-300">What you are practicing</p>
                            <p className="mt-1 text-[0.8rem] leading-relaxed text-slate-600 dark:text-slate-200">{stageLearning}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <ScoreBoard
              xp={xp}
              streak={streak}
              completedStages={completedStages.length}
              totalStages={agentStages.length}
            />

            <div className="gradient-border">
              <div className="gradient-border-inner bg-gradient-to-br from-white/95 via-indigo-50/75 to-cyan-50/75 dark:from-slate-950/80 dark:via-slate-900/75 dark:to-slate-900/60">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Mission timeline</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  Jump ahead to experiment with any stage in the loop.
                </p>
                <div className="mt-4">
                  <StageTimeline
                    stages={agentStages}
                    activeStageId={activeStage.id}
                    completedStageIds={completedStages}
                    onStageSelect={handleStageSelect}
                  />
                </div>
              </div>
            </div>

            <div className="gradient-border">
              <div className="gradient-border-inner bg-gradient-to-br from-white/95 via-fuchsia-50/80 to-slate-50/80 dark:from-slate-950/80 dark:via-slate-900/70 dark:to-slate-900/60">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Knowledge cards</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  Snapshot of the clues retrieved before the model reasons.
                </p>
                <div className="mt-4">
                  <KnowledgeCards cards={retrievedCards} />
                </div>
              </div>
            </div>

            <div className="gradient-border">
              <div className="gradient-border-inner bg-gradient-to-br from-white/95 via-sky-50/75 to-emerald-50/75 dark:from-slate-950/80 dark:via-slate-900/70 dark:to-slate-900/60">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Action log</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  Capture reflections for your social posts or study notes.
                </p>
                <div className="mt-4">
                  <ActionLog entries={logEntries} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
