import { NextResponse } from "next/server";

const DEFAULT_MODEL = "deepseek/deepseek-chat";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

type StageRequest = {
  mission: string;
  stageId: string;
  stagePrompt: string;
  knowledge: Array<{ id: string; title: string; summary: string }>;
  question: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing OPENROUTER_API_KEY env variable. Add it to your .env.local." },
      { status: 500 }
    );
  }

  let payload: StageRequest;

  try {
    payload = (await request.json()) as StageRequest;
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { mission, stageId, stagePrompt, knowledge, question } = payload;

  const narrativeContext = knowledge
    .map((item, index) => `${index + 1}. ${item.title} → ${item.summary}`)
    .join("\n");

  const systemPrompt = `You are an upbeat mentor guiding early-career technologists through an Agentic RAG training game. Keep explanations grounded, cite the provided knowledge cards, and end with one actionable takeaway. If a request drifts toward unsafe, harmful, or off-mission topics (weapons, malware, violence, etc.), gently refuse and remind the learner to refocus on positive campus success.`;

  const model = process.env.OPENROUTER_MODEL ?? DEFAULT_MODEL;

  const userPrompt = [
    `Stage: ${stageId}`,
    `Mission: ${mission}`,
    `Stage objective: ${stagePrompt}`,
    `Learner question: ${question}`,
    `Retrieved knowledge:\n${narrativeContext}`,
    `Respond with energy suitable for students and fresh graduates. Keep the answer concise and actionable.`
  ].join("\n\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    };

    if (process.env.OPENROUTER_REFERRER) {
      headers["HTTP-Referer"] = process.env.OPENROUTER_REFERRER;
    }

    if (process.env.OPENROUTER_APP_TITLE) {
      headers["X-Title"] = process.env.OPENROUTER_APP_TITLE;
    }

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_tokens: 480,
        temperature: 0.6,
        top_p: 0.9
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage =
        data?.error?.message ?? data?.error ?? data?.message ?? "OpenRouter returned an unexpected response.";

      const status = response.status === 0 ? 502 : response.status;

      return NextResponse.json(
        {
          error:
            status === 401
              ? "OpenRouter rejected the request. Double-check your API key and allowed models."
              : status === 429
                ? "OpenRouter rate limit reached. Pause for a moment and try again."
                : errorMessage
        },
        { status }
      );
    }

    const text = data?.choices?.[0]?.message?.content?.trim();

    if (!text) {
      return NextResponse.json(
        {
          error: "DeepSeek returned no content. Rephrase the learner question and retry."
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        {
          error: "OpenRouter timed out. Try again in a few seconds."
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to contact OpenRouter" },
      { status: 500 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
