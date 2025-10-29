export type KnowledgeCard = {
  id: string;
  title: string;
  summary: string;
  scenario: string;
  keywords: string[];
  checkpoints: string[];
  source: string;
};

export const knowledgeDeck: KnowledgeCard[] = [
  {
    id: "kb-001",
    title: "Agent Loop Basics",
    summary:
      "Every agentic workflow cycles through sensing, deciding, and acting. In RAG we add retrieval right before the decision so the model reasons with grounded evidence.",
    scenario: "You are the student pilot building a study buddy that answers course FAQs with school policies included.",
    keywords: ["agent", "loop", "rag", "retrieval", "reasoning"],
    checkpoints: [
      "List the three core agentic phases",
      "Explain why retrieval happens before reasoning",
      "Describe one risk of skipping verification"
    ],
    source: "Campus AI Playbook"
  },
  {
    id: "kb-002",
    title: "Vector Stores as Memory",
    summary:
      "Vector stores let us compare meaning instead of exact words. We embed documents into vectors so the agent can pull out the closest concepts when given a mission query.",
    scenario: "Your teammate wants the agent to remember internship interview tips from alumni notes.",
    keywords: ["vector", "memory", "embedding", "similarity", "cosine"],
    checkpoints: [
      "Define what an embedding represents",
      "Give one example of a vector similarity metric",
      "State how often the store should be refreshed"
    ],
    source: "Student AI Guild"
  },
  {
    id: "kb-003",
    title: "Reflection and Scoring",
    summary:
      "After answering, agents run a quick self-check: do we cite the context, is the tone right, what should we improve? Reflection keeps the loop safe and student-friendly.",
    scenario: "Another newcomer agent produces answers with the wrong tone. How do you coach it?",
    keywords: ["reflection", "evaluation", "rubric", "feedback", "safety"],
    checkpoints: [
      "List two reflection questions for GenAI",
      "Decide when to escalate to a human TA",
      "Write a sentence that keeps the tone encouraging"
    ],
    source: "Peer Mentor Notes"
  },
  {
    id: "kb-004",
    title: "Gemini API Quick Start",
    summary:
      "Gemini 1.5 Flash is fast enough for live gameplay prompts, while Gemini 1.5 Pro can be the boss-level mentor. Calls are simple HTTP POSTs with JSON payloads.",
    scenario: "You need to wire a campus hackathon demo to Gemini before judges arrive in 30 minutes.",
    keywords: ["gemini", "api", "google", "key", "rate limits"],
    checkpoints: [
      "Name the REST endpoint to call",
      "List the headers required",
      "State one way to store the API key securely"
    ],
    source: "Google AI Starter Kit"
  }
];

export function retrieveKnowledge(query: string, topK = 3): KnowledgeCard[] {
  const normalized = query.toLowerCase();

  const scored = knowledgeDeck
    .map((card) => {
      const hitScore = card.keywords.reduce((score, keyword) => {
        return normalized.includes(keyword) ? score + 2 : score;
      }, 0);

      const titleBoost = normalized.includes(card.title.toLowerCase()) ? 3 : 0;
      const scenarioBoost = card.scenario
        .toLowerCase()
        .split(/[\s,]+/)
        .filter((word) => word.length > 4 && normalized.includes(word)).length;

      const totalScore = hitScore + titleBoost + scenarioBoost;

      return { card, totalScore };
    })
    .sort((a, b) => b.totalScore - a.totalScore);

  const filtered = scored.filter(({ totalScore }) => totalScore > 0);
  const ranked = (filtered.length ? filtered : scored).slice(0, topK);

  return ranked.map(({ card }) => card);
}
