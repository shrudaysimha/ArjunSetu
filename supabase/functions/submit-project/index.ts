import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { z } from "npm:zod";
import { handleCors, jsonResponse } from "../_shared/cors.ts";
import {
  AuthError,
  createAdminClient,
  getAuthenticatedUser,
} from "../_shared/supabase-client.ts";
import {
  fetchGitHubRepoMetadata,
  parseGitHubUrl,
} from "../_shared/github-client.ts";
import { labelReadmeWithGroq } from "../_shared/groq-client.ts";
import {
  extractSingleProjectWithGemini,
  generateEmbedding,
} from "../_shared/gemini-client.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";

const SOURCE_LABELS: Record<string, string> = {
  github: "GitHub Repository",
  hackathon: "Hackathon / Devpost",
  paper: "Research Paper",
  postmortem: "Team Post-Mortem",
};

const SubmitProjectSchema = z.object({
  title: z.string().min(1).max(200),
  theme_id: z.string().uuid(),
  source_type: z
    .enum(["github", "hackathon", "paper", "postmortem"])
    .optional()
    .default("github"),
  source_url: z.string().url().optional(),
  github_url: z.string().url().optional(),
  submission_year: z.number().int().min(2000).max(2100),
  manual_overview: z.string().optional(),
  challenges_reported: z.string().optional(),
});

const MAX_DOC_CHARS = 12000;

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const user = await getAuthenticatedUser(req);

    const rateLimited = await checkRateLimit(
      req,
      { prefix: "submit-project", limit: 10, windowSeconds: 60 },
      user.id,
    );
    if (rateLimited) return rateLimited;

    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const body = await req.json().catch(() => null);
    const parsed = SubmitProjectSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid request body", details: parsed.error.flatten() },
        400,
      );
    }

    const {
      title,
      theme_id,
      source_type,
      source_url,
      github_url,
      submission_year,
      manual_overview,
      challenges_reported,
    } = parsed.data;

    const effectiveGithubUrl =
      source_type === "github" ? (github_url ?? source_url) : github_url;

    if (source_type === "github" && effectiveGithubUrl && !parseGitHubUrl(effectiveGithubUrl)) {
      return jsonResponse(
        { error: "github_url must be a valid https://github.com/<owner>/<repo> URL" },
        400,
      );
    }

    const primaryUrl = effectiveGithubUrl ?? source_url ?? null;

    if (!primaryUrl && !manual_overview) {
      return jsonResponse(
        { error: "Either a source URL or write-up / abstract must be provided" },
        400,
      );
    }

    const supabase = createAdminClient();

    // 1. Fetch theme_options for theme_id
    const { data: themeOptions, error: optionsError } = await supabase
      .from("theme_options")
      .select("id, option_name, description")
      .eq("theme_id", theme_id);

    if (optionsError) {
      return jsonResponse({ error: optionsError.message }, 500);
    }

    // 2. Fetch README (for GitHub) or assemble multi-source document text
    let docText = [
      manual_overview ? `Overview / Abstract:\n${manual_overview}` : "",
      challenges_reported ? `Challenges / Post-Mortem:\n${challenges_reported}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const sourceLinks: Array<{ label: string; url: string; type: string }> = [];

    if (source_type === "github" && effectiveGithubUrl) {
      try {
        const gh = await fetchGitHubRepoMetadata(effectiveGithubUrl);
        sourceLinks.push({
          label: SOURCE_LABELS.github,
          url: gh.html_url,
          type: "github",
        });
        if (gh.readme_markdown.trim().length > 0) {
          docText = gh.readme_markdown;
        }
      } catch (ghErr) {
        if (!manual_overview) {
          throw ghErr;
        }
        sourceLinks.push({
          label: SOURCE_LABELS.github,
          url: effectiveGithubUrl,
          type: "github",
        });
      }
    } else if (primaryUrl) {
      sourceLinks.push({
        label: SOURCE_LABELS[source_type] ?? "Source",
        url: primaryUrl,
        type: source_type,
      });
    }

    const truncatedDoc = docText.slice(0, MAX_DOC_CHARS);

    // 3. Extract structured options & metadata (gemini-3.5-flash-lite primary, Groq fallback)
    let extracted: {
      summary: string;
      tech_stack: string[];
      challenges_reported: string[];
      options: Array<{
        option_id: string;
        status: "checked" | "unchecked" | "not_stated";
        evidence_quote: string | null;
      }>;
    };

    const aiStartMs = Date.now();
    try {
      const gemResult = await extractSingleProjectWithGemini(
        truncatedDoc,
        themeOptions ?? [],
      );
      extracted = gemResult;
      await supabase.from("usage_logs").insert({
        function_name: "submit-project",
        model: gemResult.usage.model,
        prompt_tokens: gemResult.usage.prompt_tokens,
        completion_tokens: gemResult.usage.completion_tokens,
        latency_ms: Date.now() - aiStartMs,
        query: title,
      });
    } catch {
      extracted = await labelReadmeWithGroq(truncatedDoc, themeOptions ?? []);
      await supabase.from("usage_logs").insert({
        function_name: "submit-project",
        model: "openai/gpt-oss-120b",
        prompt_tokens: null,
        completion_tokens: null,
        latency_ms: Date.now() - aiStartMs,
        query: title,
      });
    }

    const combinedChallenges = [
      challenges_reported?.trim() || "",
      ...extracted.challenges_reported,
    ]
      .filter(Boolean)
      .join("; ");

    // 4. Generate 768-dimensional embedding via gemini-embedding-001
    const combinedText = [
      `Title: ${title}`,
      `Source Type: ${source_type}`,
      `Summary: ${extracted.summary}`,
      `Tech Stack: ${extracted.tech_stack.join(", ")}`,
      combinedChallenges ? `Challenges: ${combinedChallenges}` : "",
      `Content: ${truncatedDoc.slice(0, 4000)}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const embedding = await generateEmbedding(
      combinedText,
      "RETRIEVAL_DOCUMENT",
    );

    // 5. Insert into projects
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        theme_id,
        owner_id: user.id,
        title,
        summary: extracted.summary || manual_overview || title,
        github_url: effectiveGithubUrl ?? null,
        source_type,
        source_links: sourceLinks,
        submission_year,
        tech_stack: extracted.tech_stack,
        challenges_reported: combinedChallenges || null,
      })
      .select("id")
      .single();

    if (projectError || !project) {
      return jsonResponse(
        { error: projectError?.message ?? "Failed to insert project" },
        500,
      );
    }

    // 6. Insert into project_options
    const validOptionIds = new Set((themeOptions ?? []).map((o) => o.id));
    const optionRows = extracted.options
      .filter((opt) => validOptionIds.has(opt.option_id))
      .map((opt) => ({
        project_id: project.id,
        option_id: opt.option_id,
        status: opt.status,
        evidence_quote: opt.evidence_quote,
      }));

    if (optionRows.length > 0) {
      const { error: poError } = await supabase
        .from("project_options")
        .insert(optionRows);

      if (poError) {
        return jsonResponse({ error: poError.message }, 500);
      }
    }

    // 7. Insert into project_embeddings
    const { error: embError } = await supabase
      .from("project_embeddings")
      .insert({
        project_id: project.id,
        content_chunk: combinedText,
        embedding,
      });

    if (embError) {
      return jsonResponse({ error: embError.message }, 500);
    }

    return jsonResponse(
      {
        project_id: project.id,
        source_type,
        labelling_status: "completed",
        embedding_created: true,
        options: optionRows,
      },
      201,
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    await captureException(err, { functionName: "submit-project" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
