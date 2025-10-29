import { NextResponse } from "next/server";

const DEFAULT_MODEL = "gemini-2.5-flash";

type GeminiRequest = {
  mission: string;
  stageId: string;
  stagePrompt: string;
  knowledge: Array<{ id: string; title: string; summary: string }>;
  question: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing GEMINI_API_KEY env variable. Add it to your .env.local." },
      { status: 500 }
    );
  }

  let payload: GeminiRequest;

  try {
    payload = (await request.json()) as GeminiRequest;
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { mission, stageId, stagePrompt, knowledge, question } = payload;

  const narrativeContext = knowledge
    .map((item, index) => `${index + 1}. ${item.title} → ${item.summary}`)
    .join("\n");

  const systemPrompt = `You are an upbeat mentor guiding early-career technologists through an Agentic RAG training game. Keep explanations grounded, cite the provided knowledge cards, and end with one actionable takeaway. If a request drifts toward unsafe, harmful, or off-mission topics (weapons, malware, violence, etc.), gently refuse and remind the learner to refocus on positive campus success.`;

  const model = process.env.GEMINI_MODEL ?? DEFAULT_MODEL;

  const requestBody = {
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    contents: [
      {
        parts: [
          {
            text: [
              `Stage: ${stageId}`,
              `Mission: ${mission}`,
              `Stage objective: ${stagePrompt}`,
              `Learner question: ${question}`,
              `Retrieved knowledge:\n${narrativeContext}`,
              `Respond with energy suitable for students and fresh graduates.`
            ].join("\n\n")
          }
        ]
      }
    ]
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      }
    );

    clearTimeout(timeout);

    if (!response.ok) {
      const fallbackError = { message: "Gemini API returned an unexpected response." };
      const errorPayload = await response.json().catch(() => fallbackError);

      if (response.status === 404) {
        return NextResponse.json(
          {
            error:
              "Gemini could not find the requested model. Double-check that your API key has access to the Generative Language API and that the model name is correct (e.g. gemini-1.5-flash-latest)."
          },
          { status: 404 }
        );
      }

      if (response.status === 503) {
        return NextResponse.json(
          {
            error:
              "Gemini is temporarily unavailable. Please retry in a minute, or confirm your API key has access to the Generative Language API."
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error: errorPayload?.error ?? errorPayload?.message ?? fallbackError.message
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "Gemini did not return any text.";

    return NextResponse.json({ text });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        {
          error:
            "Gemini took too long to respond. Try again, or refresh your API key if the issue persists."
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to contact Gemini" },
      { status: 500 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
