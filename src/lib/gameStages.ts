export type Stage = {
  id: string;
  title: string;
  objective: string;
  xp: number;
  promptTemplate: string;
  mentorHint: string;
  callToAction: string;
};

export const agentStages: Stage[] = [
  {
    id: "brief",
    title: "Mission Brief",
    objective: "Frame the learner's request and highlight what success looks like.",
    xp: 25,
    promptTemplate:
      "You are kicking off an Agentic RAG quest. Summarize the mission in one punchy paragraph, confirm the desired outcome, and list the data assets the agent should inspect.",
    mentorHint:
      "Keep it energetic—you're welcoming new squad members. Translate jargon into everyday student language.",
    callToAction: "Clarify the quest"
  },
  {
    id: "retrieve",
    title: "Evidence Hunt",
    objective: "Retrieve the top knowledge cards and explain why they matter.",
    xp: 40,
    promptTemplate:
      "Given the mission and retrieved knowledge cards, narrate how each card will support the answer. Suggest any missing sources the student should gather.",
    mentorHint:
      "Pretend you're the team strategist tying each clue back to the challenge.",
    callToAction: "Pick your clues"
  },
  {
    id: "compose",
    title: "Response Crafting",
    objective: "Draft a helpful, cited answer using the retrieved context.",
    xp: 55,
    promptTemplate:
      "Compose a friendly answer that weaves in the knowledge card insights. Cite the cards inline like [Card: title], and finish with a quick actionable next step.",
    mentorHint:
      "Let the agent speak like a peer mentor—encouraging, clear, and practical.",
    callToAction: "Draft the answer"
  },
  {
    id: "reflect",
    title: "Reflection Loop",
    objective: "Assess the answer and recommend improvements or guardrails.",
    xp: 35,
    promptTemplate:
      "Evaluate the answer against the mission objective. Highlight strengths, call out risks, and provide one improvement for tone or factual grounding.",
    mentorHint:
      "Act like a TA grading a team project—celebrate wins but point out gaps kindly.",
    callToAction: "Run a self-check"
  }
];
