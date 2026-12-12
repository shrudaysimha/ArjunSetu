import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { z } from "npm:zod";
import { handleCors, jsonResponse } from "../_shared/cors.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";

const TurnSchema = z.object({
  role: z.enum(["user", "assistant", "model"]),
  content: z.string().min(1),
});

const AskMentorSchema = z.object({
  message: z.string().trim().min(1, "Message is required"),
  history: z.array(TurnSchema).optional().default([]),
  searchContext: z
    .object({
      searchQuery: z.string().optional(),
      systemicGaps: z.array(z.string()).optional(),
      problemStatements: z
        .array(
          z.object({
            title: z.string(),
            what_repos_miss: z.string().optional(),
            proposed_direction: z.string().optional(),
          }),
        )
        .optional(),
      projects: z
        .array(
          z.object({
            title: z.string(),
            source_type: z.string().optional(),
            tech_stack: z.array(z.string()).optional(),
            html_url: z.string().nullable().optional(),
            problem_highlights: z
              .array(
                z.object({
                  area: z.string(),
                  issue: z.string(),
                  severity: z.string().optional(),
                }),
              )
              .optional(),
          }),
        )
        .optional(),
    })
    .optional()
    .default({}),
});

function buildSystemPrompt(
  ctx: z.infer<typeof AskMentorSchema>["searchContext"],
): string {
  const hasContext = Boolean(
    ctx?.searchQuery ||
      (ctx?.projects && ctx.projects.length > 0) ||
      (ctx?.systemicGaps && ctx.systemicGaps.length > 0),
  );

  if (!hasContext) {
    return "You are Arjun Setu's Hackathon Mentor. Help students scope practical hackathon MVPs, pick reliable tech stacks, and avoid common engineering pitfalls. Be concise, concrete, and actionable. Do not invent external project details.";
  }

  const compactRepos = (ctx.projects ?? []).slice(0, 8).map((p) => ({
    title: p.title,
    source_type: p.source_type ?? "github",
    url: p.html_url ?? null,
    tech_stack: (p.tech_stack ?? []).slice(0, 5),
    problem_highlights: (p.problem_highlights ?? []).slice(0, 2),
  }));

  const compactStatements = (ctx.problemStatements ?? [])
    .slice(0, 4)
    .map((ps) => ({
      title: ps.title,
      what_repos_miss: ps.what_repos_miss,
      proposed_direction: ps.proposed_direction,
    }));

  return [
    "You are Arjun Setu's Hackathon Mentor. Answer student doubts clearly, suggest practical implementation steps, cite the relevant repo/paper URLs from the context below when referencing them, and NEVER invent features or links not present in the context.",
    "",
    `Active Search Query: ${ctx.searchQuery || "N/A"}`,
    `Uncovered Systemic Gaps: ${JSON.stringify(ctx.systemicGaps ?? [])}`,
    `Gap-Derived Problem Statements: ${JSON.stringify(compactStatements)}`,
    `Matched Sources: ${JSON.stringify(compactRepos)}`,
  ].join("\n");
}

async function callGeminiMentor(
  systemPrompt: string,
  turns: Array<{ role: "user" | "assistant" | "model"; content: string }>,
  userMessage: string,
): Promise<string> {
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const contents = [
    ...turns.map((t) => ({
      role: t.role === "user" ? "user" : "model",
      parts: [{ text: t.content }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const endpoint =
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 700,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini error (${res.status}): ${errText}`);
  }

  const payload = await res.json();
  const reply = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply || typeof reply !== "string") {
    throw new Error("Empty reply from Gemini");
  }
  return reply.trim();
}

async function callGroqMentor(
  systemPrompt: string,
  turns: Array<{ role: "user" | "assistant" | "model"; content: string }>,
  userMessage: string,
): Promise<string> {
  const apiKey = Deno.env.get("GROQ_API_KEY");
  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const messages = [
    { role: "system", content: systemPrompt },
    ...turns.map((t) => ({
      role: t.role === "user" ? "user" : "assistant",
      content: t.content,
    })),
    { role: "user", content: userMessage },
  ];

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: 0.3,
      max_completion_tokens: 700,
      messages,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Groq error (${res.status}): ${errText}`);
  }

  const payload = await res.json();
  const reply = payload?.choices?.[0]?.message?.content;
  if (!reply || typeof reply !== "string") {
    throw new Error("Empty reply from Groq");
  }
  return reply.trim();
}

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const rateLimited = await checkRateLimit(req, {
    prefix: "ask-mentor",
    limit: 30,
    windowSeconds: 60,
  });
  if (rateLimited) return rateLimited;

  try {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const body = await req.json().catch(() => null);
    const parsed = AskMentorSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid request body", details: parsed.error.flatten() },
        400,
      );
    }

    const { message, history, searchContext } = parsed.data;
    const recentTurns = history.slice(-6);
    const systemPrompt = buildSystemPrompt(searchContext);

    let reply: string;
    try {
      reply = await callGeminiMentor(systemPrompt, recentTurns, message);
    } catch (gemErr) {
      console.warn(
        "Gemini mentor failed, falling back to Groq:",
        gemErr instanceof Error ? gemErr.message : String(gemErr),
      );
      reply = await callGroqMentor(systemPrompt, recentTurns, message);
    }

    return jsonResponse({ reply }, 200);
  } catch (err) {
    await captureException(err, { functionName: "ask-mentor" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
