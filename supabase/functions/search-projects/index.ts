import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { z } from "npm:zod";
import { corsHeaders, handleCors, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/supabase-client.ts";
import {
  buildGitHubHeaders,
  decodeBase64Utf8,
} from "../_shared/github-client.ts";
import {
  analyzeSearchCohortWithGroq,
  type ProblemHighlight,
  type ProblemStatement,
  type JudgeRubricInsights,
} from "../_shared/groq-client.ts";
import {
  analyzeSearchCohortWithGemini,
  generateEmbedding,
} from "../_shared/gemini-client.ts";
import {
  computeGapMatrix,
  type ProjectOptionEntry,
  type ProjectWithOptions,
  type ThemeOptionRecord,
} from "../_shared/gap-analysis.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";

const SourceTypeEnum = z.enum([
  "all",
  "github",
  "hackathon",
  "paper",
  "postmortem",
]);

const SearchRequestSchema = z.object({
  query: z.string().trim().min(1, "Search query is required"),
  theme_id: z.string().uuid().nullable().optional(),
  theme: z.string().nullable().optional(),
  year: z.number().int().nullable().optional(),
  tech: z.string().nullable().optional(),
  source_types: z.array(SourceTypeEnum).optional().default(["all"]),
  page: z.number().int().min(1).max(200).optional().default(1),
  limit: z.number().int().min(1).max(10).optional().default(5),
  stream: z.boolean().optional().default(false),
});

const FALLBACK_CHECKLIST: ThemeOptionRecord[] = [
  {
    id: "core-functionality",
    option_name: "Core functionality",
    description: "Implements the primary workflow described in the project",
  },
  {
    id: "authentication",
    option_name: "User authentication",
    description: "Supports user login, signup, or access control",
  },
  {
    id: "database-persistence",
    option_name: "Database persistence",
    description: "Persists data in a database instead of in-memory only",
  },
  {
    id: "automated-tests",
    option_name: "Automated tests",
    description: "Includes or documents unit, integration, or E2E tests",
  },
  {
    id: "deployment-guide",
    option_name: "Setup & deployment guide",
    description: "Provides clear instructions to install, run, or deploy",
  },
];

const FETCH_TIMEOUT_MS = 6000;
const CACHE_TTL_MS = 15 * 60 * 1000;

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  topics?: string[];
  html_url: string;
  homepage?: string | null;
  language: string | null;
  stargazers_count: number;
  created_at: string;
  owner: { login: string };
}

interface OpenAlexWork {
  id: string;
  title?: string;
  display_name?: string;
  publication_year?: number;
  doi?: string | null;
  primary_location?: { landing_page_url?: string | null } | null;
  abstract_inverted_index?: Record<string, number[]> | null;
  concepts?: Array<{ display_name?: string }>;
}

interface MatchedDbProject {
  project_id: string;
  title: string;
  summary: string | null;
  github_url: string | null;
  source_type: "github" | "hackathon" | "paper" | "postmortem";
  source_links: unknown;
  submission_year: number | null;
  tech_stack: string[];
  challenges_reported: string | null;
  similarity: number;
}

async function fetchReadmeSafe(owner: string, repo: string): Promise<string> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/readme`,
      {
        headers: buildGitHubHeaders(),
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      },
    );
    if (!res.ok) return "";
    const data = await res.json();
    if (typeof data?.content === "string") {
      return decodeBase64Utf8(data.content);
    }
    return "";
  } catch {
    return "";
  }
}

function reconstructOpenAlexAbstract(
  inv: Record<string, number[]> | null | undefined,
): string {
  if (!inv || typeof inv !== "object") return "";
  const words: Array<{ pos: number; word: string }> = [];
  for (const [word, positions] of Object.entries(inv)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words.push({ pos, word });
    }
  }
  words.sort((a, b) => a.pos - b.pos);
  return words.map((w) => w.word).join(" ");
}

function extractPrimaryUrl(
  githubUrl: string | null,
  sourceLinks: unknown,
): string | null {
  if (Array.isArray(sourceLinks) && sourceLinks.length > 0) {
    const first = sourceLinks[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "url" in first) {
      return String((first as { url: unknown }).url);
    }
  }
  return githubUrl;
}

function buildCacheKey(params: z.infer<typeof SearchRequestSchema>): string {
  const sources = [...params.source_types].sort().join(",");
  return [
    params.query.toLowerCase(),
    `p=${params.page}`,
    `s=${sources}`,
    `t=${params.theme_id || params.theme || ""}`,
    `y=${params.year || ""}`,
    `l=${params.tech || ""}`,
  ].join("|");
}

async function runSearchPipeline(
  params: z.infer<typeof SearchRequestSchema>,
  emitStatus: (stage: string) => void,
): Promise<Record<string, unknown>> {
  const { query, theme_id, theme, year, tech, source_types, page, limit } =
    params;
  const aiWarnings: string[] = [];
  const sourceWarnings: string[] = [];

  const wantsAll = source_types.includes("all");
  const wantsGithub = wantsAll || source_types.includes("github");
  const wantsPaper = wantsAll || source_types.includes("paper");
  const wantsHackathon = wantsAll || source_types.includes("hackathon");
  const wantsPostmortem = wantsAll || source_types.includes("postmortem");

  const dbSourceFilter = wantsAll
    ? null
    : source_types.filter((s) => s !== "all");

  const ghPerPage = wantsAll ? 3 : limit;
  const paperPerPage = wantsAll ? 3 : limit;

  const supabase = createAdminClient();
  const cacheKey = buildCacheKey(params);

  // 0. Check Supabase search_cache (15-min TTL)
  try {
    const { data: cachedRow } = await supabase
      .from("search_cache")
      .select("payload, expires_at")
      .eq("cache_key", cacheKey)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (cachedRow?.payload && typeof cachedRow.payload === "object") {
      emitStatus("Loaded cached analysis...");
      return {
        ...(cachedRow.payload as Record<string, unknown>),
        cached: true,
      };
    }
  } catch {
    // Cache read failure is non-fatal
  }

  emitStatus("Fetching GitHub & research papers...");

  // 1. Load preset checklist from DB ONLY if theme_id or theme was explicitly selected
  const loadPresetChecklist = async (): Promise<{
    presetOptions: ThemeOptionRecord[] | undefined;
    themeName: string;
  }> => {
    let presetOptions: ThemeOptionRecord[] | undefined = undefined;
    let themeName = theme || query;

    if (theme_id || theme) {
      try {
        let resolvedThemeId = theme_id || null;

        if (!resolvedThemeId && theme) {
          const { data: matchedTheme } = await supabase
            .from("themes")
            .select("id, title")
            .ilike("title", `%${theme}%`)
            .limit(1)
            .maybeSingle();
          if (matchedTheme) {
            resolvedThemeId = matchedTheme.id;
            themeName = matchedTheme.title;
          }
        }

        if (resolvedThemeId) {
          const { data: opts } = await supabase
            .from("theme_options")
            .select("id, option_name, description")
            .eq("theme_id", resolvedThemeId);
          if (opts && opts.length > 0) {
            presetOptions = opts;
          }
        }
      } catch {
        // Fall through
      }
    }

    return { presetOptions, themeName };
  };

  // 2A. Live GitHub Search (6s timeout, <256 chars query cap)
  let searchQ = query;
  if (tech) searchQ += ` language:${tech}`;
  if (year) searchQ += ` created:>=${year}-01-01`;
  searchQ = searchQ.slice(0, 250);
  const ghSearchUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(
    searchQ,
  )}&per_page=${ghPerPage}&page=${page}`;

  const fetchGitHub = async (): Promise<{
    totalCount: number;
    repos: GitHubRepo[];
  }> => {
    if (!wantsGithub) return { totalCount: 0, repos: [] };
    const ghRes = await fetch(ghSearchUrl, {
      headers: buildGitHubHeaders(),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!ghRes.ok) {
      const errText = await ghRes.text();
      throw new Error(`GitHub API (${ghRes.status}): ${errText.slice(0, 120)}`);
    }
    const ghData = await ghRes.json();
    return {
      totalCount:
        typeof ghData?.total_count === "number" ? ghData.total_count : 0,
      repos: Array.isArray(ghData?.items)
        ? ghData.items.slice(0, ghPerPage)
        : [],
    };
  };

  // 2B. Live Research Papers via OpenAlex + arXiv fallback (6s timeout each)
  const fetchArxivPapers = async (): Promise<OpenAlexWork[]> => {
    const start = (page - 1) * paperPerPage;
    const arxivUrl = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(
      query,
    )}&start=${start}&max_results=${paperPerPage}`;
    const res = await fetch(arxivUrl, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`arXiv API (${res.status})`);
    const xml = await res.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
    return entries.slice(0, paperPerPage).map((entry) => {
      const tag = (name: string) => {
        const m = entry.match(
          new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`),
        );
        return m ? m[1].replace(/\s+/g, " ").trim() : "";
      };
      const idUrl = tag("id");
      const title = tag("title") || "Research Paper";
      const summary = tag("summary");
      const published = tag("published");
      const yearNum = published
        ? Number.parseInt(published.slice(0, 4), 10)
        : undefined;
      const words = summary ? summary.split(/\s+/) : [];
      const inv: Record<string, number[]> = {};
      words.forEach((w, idx) => {
        if (!inv[w]) inv[w] = [];
        inv[w].push(idx);
      });
      return {
        id: idUrl || title,
        title,
        display_name: title,
        publication_year: Number.isNaN(yearNum) ? undefined : yearNum,
        doi: null,
        primary_location: { landing_page_url: idUrl || null },
        abstract_inverted_index: inv,
        concepts: [{ display_name: "arXiv Preprint" }],
      };
    });
  };

  const fetchOpenAlexPapers = async (): Promise<OpenAlexWork[]> => {
    if (!wantsPaper) return [];
    try {
      const openAlexUrl = `https://api.openalex.org/works?search=${encodeURIComponent(
        query,
      )}&per-page=${paperPerPage}&page=${page}`;
      const res = await fetch(openAlexUrl, {
        headers: {
          Accept: "application/json",
          "User-Agent": "ArjunSetu/1.0 (mailto:team@arjunsetu.dev)",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.ok) {
        const data = await res.json();
        const results = Array.isArray(data?.results)
          ? (data.results as OpenAlexWork[]).slice(0, paperPerPage)
          : [];
        if (results.length > 0) return results;
      }
    } catch {
      // Fall through to arXiv
    }
    return await fetchArxivPapers();
  };

  // 2C. Indexed Hackathons & Post-Mortems via pgvector (6s timeout)
  const fetchIndexedDb = async (): Promise<MatchedDbProject[]> => {
    if (!wantsHackathon && !wantsPostmortem && wantsGithub) {
      return [];
    }
    const queryEmbedding = await generateEmbedding(query, "RETRIEVAL_QUERY");
    const { data: matched, error: rpcError } = await supabase.rpc(
      "match_projects",
      {
        query_embedding: queryEmbedding,
        match_threshold: 0.35,
        match_count: 3,
        filter_theme_id: theme_id || null,
        filter_year: year || null,
        filter_tech: tech || null,
        filter_source_types: dbSourceFilter,
      },
    );
    if (rpcError) {
      throw new Error(`Vector search error: ${rpcError.message}`);
    }
    return (matched ?? []) as MatchedDbProject[];
  };

  // 2D. Live Hackathon Fallback via GitHub topic:hackathon (6s timeout)
  const fetchLiveHackathons = async (): Promise<GitHubRepo[]> => {
    if (!wantsHackathon) return [];
    const hackUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(
      `${query} topic:hackathon`,
    )}&per_page=2&page=${page}`;
    const res = await fetch(hackUrl, {
      headers: buildGitHubHeaders(),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Hackathon GitHub search (${res.status})`);
    const data = await res.json();
    return Array.isArray(data?.items)
      ? (data.items as GitHubRepo[]).slice(0, 2)
      : [];
  };

  const [
    checklistSettled,
    ghSettled,
    papersSettled,
    dbSettled,
    liveHackSettled,
  ] = await Promise.allSettled([
    loadPresetChecklist(),
    fetchGitHub(),
    fetchOpenAlexPapers(),
    fetchIndexedDb(),
    fetchLiveHackathons(),
  ]);

  const presetResult =
    checklistSettled.status === "fulfilled"
      ? checklistSettled.value
      : { presetOptions: undefined, themeName: theme || query };

  const ghResult =
    ghSettled.status === "fulfilled"
      ? ghSettled.value
      : { totalCount: 0, repos: [] };

  if (ghSettled.status === "rejected" && wantsGithub) {
    sourceWarnings.push(
      `GitHub source timed out or failed (${ghSettled.reason instanceof Error ? ghSettled.reason.message : "timeout"})`,
    );
  }
  if (papersSettled.status === "rejected" && wantsPaper) {
    sourceWarnings.push("Research paper source (OpenAlex/arXiv) timed out");
  }
  if (dbSettled.status === "rejected" && (wantsHackathon || wantsPostmortem)) {
    sourceWarnings.push("Indexed project database search skipped");
  }
  if (liveHackSettled.status === "rejected" && wantsHackathon) {
    sourceWarnings.push("Hackathon repository search timed out");
  }

  const papers =
    papersSettled.status === "fulfilled" ? papersSettled.value : [];
  const dbMatched = dbSettled.status === "fulfilled" ? dbSettled.value : [];
  const dbHackathons = dbMatched.filter((d) => d.source_type === "hackathon");
  const liveHackathons =
    dbHackathons.length === 0 && liveHackSettled.status === "fulfilled"
      ? liveHackSettled.value
      : [];

  let themeOptions: ThemeOptionRecord[] =
    presetResult.presetOptions ?? FALLBACK_CHECKLIST;
  const resolvedThemeName = presetResult.themeName;
  const repos = ghResult.repos;
  const totalCount =
    ghResult.totalCount +
    papers.length +
    dbMatched.length +
    liveHackathons.length;
  const hasMore =
    (wantsGithub && page * ghPerPage < Math.min(ghResult.totalCount, 1000)) ||
    (wantsPaper && papers.length === paperPerPage);

  if (
    repos.length === 0 &&
    papers.length === 0 &&
    dbMatched.length === 0 &&
    liveHackathons.length === 0
  ) {
    return {
      page,
      total_count: totalCount,
      has_more: false,
      source_counts: { github: 0, paper: 0, hackathon: 0, postmortem: 0 },
      projects: [],
      options_matrix: [],
      gap_analysis: {
        matrix: [],
        systemicGaps: [],
        totalEvaluatedOptions: themeOptions.length,
      },
      developer_challenges: [],
      problem_statements: [],
      detailed_report: {
        executive_analysis: `No repositories, research papers, hackathons, or post-mortems matched "${query}".`,
        coverage_breakdown: [],
        judge_rubric_insights: {
          novelty_gaps: [],
          technical_risk_areas: [],
          high_impact_opportunities: [],
        },
      },
      summary_report: {
        overview: `No sources matched "${query}" on batch ${page}.`,
        top_challenges: [],
      },
      source_warnings: sourceWarnings,
      ai_warnings: aiWarnings,
    };
  }

  emitStatus("Auditing capabilities & blockers...");

  // 3. Fetch READMEs in parallel
  const allReposToFetch = [...repos, ...liveHackathons];
  const readmes = await Promise.all(
    allReposToFetch.map((r) => fetchReadmeSafe(r.owner.login, r.name)),
  );
  const ghReadmes = readmes.slice(0, repos.length);
  const hackReadmes = readmes.slice(repos.length);

  const seenUrls = new Set<string>();
  for (const r of repos) seenUrls.add(r.html_url.toLowerCase());

  const dedupedHackathons = liveHackathons.filter((h) => {
    const lower = h.html_url.toLowerCase();
    if (seenUrls.has(lower)) return false;
    seenUrls.add(lower);
    return true;
  });

  const dedupedDb = dbMatched.filter((d) => {
    const url = extractPrimaryUrl(d.github_url, d.source_links);
    if (!url) return true;
    const lower = url.toLowerCase();
    if (seenUrls.has(lower)) return false;
    seenUrls.add(lower);
    return true;
  });

  const ghDocs = repos
    .map((repo, idx) => {
      const readmeText = ghReadmes[idx].trim();
      const metadataParts = [
        `Source Type: github`,
        repo.description ? `Description: ${repo.description}` : "",
        Array.isArray(repo.topics) && repo.topics.length > 0
          ? `Topics: ${repo.topics.join(", ")}`
          : "",
        repo.language ? `Primary Language: ${repo.language}` : "",
      ].filter(Boolean);

      const combinedDoc =
        readmeText.length > 0
          ? `${metadataParts.join("\n")}\n\nREADME:\n${readmeText}`
          : metadataParts.join("\n");

      return {
        project_id: String(repo.id),
        title: repo.name,
        readme_text: combinedDoc.slice(0, 900),
      };
    })
    .filter((r) => r.readme_text.length > 0);

  const paperDocs = papers.map((w) => {
    const abstractText = reconstructOpenAlexAbstract(w.abstract_inverted_index);
    const concepts = (w.concepts ?? [])
      .map((c) => c.display_name)
      .filter(Boolean)
      .slice(0, 5)
      .join(", ");
    const doc = [
      `Source Type: paper`,
      concepts ? `Fields: ${concepts}` : "",
      abstractText ? `Abstract:\n${abstractText}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return {
      project_id: w.id,
      title: w.display_name || w.title || "Research Paper",
      readme_text: doc.slice(0, 900),
      abstractText,
    };
  });

  const hackDocs = dedupedHackathons.map((h, idx) => {
    const readmeText = (hackReadmes[idx] || "").trim();
    const doc = [
      `Source Type: hackathon`,
      h.description ? `Description: ${h.description}` : "",
      h.language ? `Language: ${h.language}` : "",
      readmeText ? `README:\n${readmeText}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return {
      project_id: `hack-${h.id}`,
      title: h.name,
      readme_text: doc.slice(0, 900),
    };
  });

  const dbDocs = dedupedDb.map((d) => ({
    project_id: d.project_id,
    title: d.title,
    readme_text: [
      `Source Type: ${d.source_type}`,
      d.summary ? `Summary: ${d.summary}` : "",
      d.tech_stack?.length ? `Tech Stack: ${d.tech_stack.join(", ")}` : "",
      d.challenges_reported ? `Challenges: ${d.challenges_reported}` : "",
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 900),
  }));

  const allDocs = [
    ...ghDocs,
    ...paperDocs.map(({ project_id, title, readme_text }) => ({
      project_id,
      title,
      readme_text,
    })),
    ...hackDocs,
    ...dbDocs,
  ];

  const mappedPreset = presetResult.presetOptions?.map((o) => ({
    id: o.id,
    option_name: o.option_name,
    description: o.description ?? null,
  }));

  let batchMap = new Map<
    string,
    Awaited<ReturnType<typeof analyzeSearchCohortWithGemini>>["results"] extends Map<
      string,
      infer V
    >
      ? V
      : never
  >();
  let aiSummaryReport: { overview: string; top_challenges: string[] } | null =
    null;
  let aiProblemStatements: ProblemStatement[] = [];
  let aiDetailedReport: {
    executive_analysis: string;
    judge_rubric_insights: JudgeRubricInsights;
  } | null = null;

  const aiStartMs = Date.now();
  if (allDocs.length > 0) {
    try {
      const gemOut = await analyzeSearchCohortWithGemini(
        query,
        allDocs,
        mappedPreset,
      );
      if (gemOut.checklist.length > 0) {
        themeOptions = gemOut.checklist;
      }
      batchMap = gemOut.results;
      aiSummaryReport = gemOut.summary_report;
      aiProblemStatements = gemOut.problem_statements;
      aiDetailedReport = gemOut.detailed_report;

      await supabase.from("usage_logs").insert({
        function_name: "search-projects",
        model: gemOut.usage.model,
        prompt_tokens: gemOut.usage.prompt_tokens,
        completion_tokens: gemOut.usage.completion_tokens,
        latency_ms: Date.now() - aiStartMs,
        query,
      });
    } catch (gemErr) {
      const gemMsg = gemErr instanceof Error ? gemErr.message : String(gemErr);
      console.warn(
        "Gemini single-call cohort analysis failed, trying Groq fallback:",
        gemMsg,
      );
      try {
        const groqOut = await analyzeSearchCohortWithGroq(
          query,
          allDocs,
          mappedPreset,
        );
        if (groqOut.checklist.length > 0) {
          themeOptions = groqOut.checklist;
        }
        batchMap = groqOut.results;
        aiSummaryReport = groqOut.summary_report;
        aiProblemStatements = groqOut.problem_statements;
        aiDetailedReport = groqOut.detailed_report;

        await supabase.from("usage_logs").insert({
          function_name: "search-projects",
          model: "openai/gpt-oss-120b",
          prompt_tokens: null,
          completion_tokens: null,
          latency_ms: Date.now() - aiStartMs,
          query,
        });
      } catch (groqErr) {
        const groqMsg =
          groqErr instanceof Error ? groqErr.message : String(groqErr);
        console.error("Both Gemini and Groq cohort analysis failed:", groqMsg);
        aiWarnings.push(
          `AI labeling warning: Gemini (${gemMsg}); Groq (${groqMsg})`,
        );
      }
    }
  }

  emitStatus("Synthesizing gap problem statements...");

  const validOptionIds = new Set(themeOptions.map((o) => o.id));
  const optionNameById = new Map(
    themeOptions.map((o) => [o.id, o.option_name]),
  );

  const buildEvaluatedItem = (input: {
    projectId: string;
    numericOrUuidId: string | number;
    title: string;
    description: string | null;
    tagline: string;
    defaultSummary: string;
    defaultTech: string[];
    defaultChallenges: string | null;
    sourceType: "github" | "hackathon" | "paper" | "postmortem";
    primaryUrl: string | null;
    sourceLinks: Array<{ label: string; url: string; type: string }>;
    language: string | null;
    stargazersCount: number | null;
    submissionYear: number | null;
    similarity?: number;
  }) => {
    const labelled = batchMap.get(input.projectId);

    let summary = input.defaultSummary;
    let techStack = input.defaultTech;
    let challengesList: string[] = input.defaultChallenges
      ? input.defaultChallenges
          .split(";")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    let problemHighlights: ProblemHighlight[] = [];
    let needsDevelopment: string | null = null;
    let optionEntries: ProjectOptionEntry[] = themeOptions.map((opt) => ({
      option_id: opt.id,
      status: "not_stated",
      evidence_quote: "No explicit documentation available.",
    }));

    if (labelled) {
      summary = labelled.summary || summary;
      if (labelled.tech_stack.length > 0) {
        techStack = labelled.tech_stack;
      }
      if (labelled.challenges_reported.length > 0) {
        challengesList = labelled.challenges_reported.filter(
          (c) => c.trim().length > 0,
        );
      }
      problemHighlights = labelled.problem_highlights ?? [];
      needsDevelopment = labelled.needs_development;

      const labelledById = new Map(
        labelled.options
          .filter((o) => validOptionIds.has(o.option_id))
          .map((o) => [o.option_id, o]),
      );

      optionEntries = themeOptions.map((opt) => {
        const found = labelledById.get(opt.id);
        return {
          option_id: opt.id,
          status: found?.status ?? "not_stated",
          evidence_quote:
            found?.evidence_quote ?? "No explicit documentation available.",
        };
      });
    }

    const challengesText =
      challengesList.length > 0 ? challengesList.join("; ") : null;

    return {
      project: {
        id: input.numericOrUuidId,
        project_id: input.projectId,
        name: input.title,
        title: input.title,
        description: input.description,
        tagline: input.tagline,
        summary,
        theme: resolvedThemeName,
        source_type: input.sourceType,
        source_links: input.sourceLinks,
        html_url: input.primaryUrl,
        github_url: input.sourceType === "github" ? input.primaryUrl : null,
        source_url: input.primaryUrl,
        language: input.language,
        stargazers_count: input.stargazersCount,
        similarity: input.similarity,
        submission_year: input.submissionYear,
        tech_stack: techStack,
        detected_tech_stack: techStack,
        challenges_reported_list: challengesList,
        challenges_reported: challengesText,
        problem_highlights: problemHighlights,
        needs_development: needsDevelopment,
        what_it_built: summary,
        what_it_missed: challengesText || needsDevelopment,
        scalability_notes:
          input.stargazersCount !== null
            ? `${input.language || "Multi-stack"} · ★ ${input.stargazersCount}`
            : input.sourceType.toUpperCase(),
      },
      developerChallenge:
        challengesList.length > 0
          ? {
              project_id: input.projectId,
              project_title: input.title,
              source_type: input.sourceType,
              github_url: input.primaryUrl,
              challenges: challengesList,
            }
          : null,
      projectWithOptions: {
        id: input.projectId,
        options: optionEntries,
      } as ProjectWithOptions,
      optionsMatrixRows: optionEntries.map((o) => ({
        project_id: input.projectId,
        option_id: o.option_id,
        option_name: optionNameById.get(o.option_id) ?? "",
        status: o.status,
        evidence_quote: o.evidence_quote ?? null,
      })),
    };
  };

  const processedGh = repos.map((repo) =>
    buildEvaluatedItem({
      projectId: String(repo.id),
      numericOrUuidId: repo.id,
      title: repo.name,
      description: repo.description,
      tagline: repo.description || repo.full_name,
      defaultSummary: repo.description ?? "No description provided.",
      defaultTech: repo.language ? [repo.language] : [],
      defaultChallenges: null,
      sourceType: "github",
      primaryUrl: repo.html_url,
      sourceLinks: [
        { label: "GitHub Repository", url: repo.html_url, type: "github" },
      ],
      language: repo.language,
      stargazersCount: repo.stargazers_count,
      submissionYear: repo.created_at
        ? new Date(repo.created_at).getFullYear()
        : null,
    }),
  );

  const processedPapers = papers.map((w, idx) => {
    const paperUrl = w.doi || w.primary_location?.landing_page_url || w.id;
    const abstractText = paperDocs[idx]?.abstractText || "";
    const concepts = (w.concepts ?? [])
      .map((c) => c.display_name)
      .filter((n): n is string => Boolean(n))
      .slice(0, 4);

    return buildEvaluatedItem({
      projectId: w.id,
      numericOrUuidId: w.id,
      title: w.display_name || w.title || "Research Paper",
      description: abstractText.slice(0, 260) || null,
      tagline: `Research Paper · ${w.publication_year ?? ""}`,
      defaultSummary:
        abstractText.slice(0, 320) || "OpenAlex indexed research publication.",
      defaultTech: concepts,
      defaultChallenges: null,
      sourceType: "paper",
      primaryUrl: paperUrl,
      sourceLinks: [{ label: "Research Paper", url: paperUrl, type: "paper" }],
      language: "Research",
      stargazersCount: null,
      submissionYear: w.publication_year ?? null,
    });
  });

  const processedHackathons = dedupedHackathons.map((h) => {
    const devpostOrHackUrl =
      h.homepage && h.homepage.startsWith("http") ? h.homepage : h.html_url;
    return buildEvaluatedItem({
      projectId: `hack-${h.id}`,
      numericOrUuidId: `hack-${h.id}`,
      title: h.name,
      description: h.description,
      tagline: `Hackathon Project · ${h.full_name}`,
      defaultSummary: h.description ?? "Public hackathon repository.",
      defaultTech: h.language ? [h.language] : [],
      defaultChallenges: null,
      sourceType: "hackathon",
      primaryUrl: devpostOrHackUrl,
      sourceLinks: [
        { label: "Hackathon Project", url: devpostOrHackUrl, type: "hackathon" },
        ...(devpostOrHackUrl !== h.html_url
          ? [{ label: "GitHub Repo", url: h.html_url, type: "github" }]
          : []),
      ],
      language: h.language,
      stargazersCount: h.stargazers_count,
      submissionYear: h.created_at
        ? new Date(h.created_at).getFullYear()
        : null,
    });
  });

  const processedDb = dedupedDb.map((d) => {
    const primaryUrl = extractPrimaryUrl(d.github_url, d.source_links);
    const normalizedLinks = Array.isArray(d.source_links)
      ? (d.source_links as Array<{ label: string; url: string; type: string }>)
      : primaryUrl
        ? [{ label: d.source_type, url: primaryUrl, type: d.source_type }]
        : [];

    return buildEvaluatedItem({
      projectId: d.project_id,
      numericOrUuidId: d.project_id,
      title: d.title,
      description: d.summary,
      tagline: `${d.source_type} · ${d.submission_year ?? ""}`,
      defaultSummary: d.summary ?? "Indexed project entry.",
      defaultTech: d.tech_stack ?? [],
      defaultChallenges: d.challenges_reported,
      sourceType: d.source_type || "hackathon",
      primaryUrl,
      sourceLinks: normalizedLinks,
      language: d.tech_stack?.[0] ?? null,
      stargazersCount: null,
      submissionYear: d.submission_year,
      similarity: d.similarity,
    });
  });

  const processed = [
    ...processedGh,
    ...processedPapers,
    ...processedHackathons,
    ...processedDb,
  ];

  const projects = processed.map((p) => p.project);
  const optionsMatrix = processed.flatMap((p) => p.optionsMatrixRows);
  const projectsData = processed.map((p) => p.projectWithOptions);
  const developerChallenges = processed
    .map((p) => p.developerChallenge)
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const sourceCounts = {
    github: projects.filter((p) => p.source_type === "github").length,
    paper: projects.filter((p) => p.source_type === "paper").length,
    hackathon: projects.filter((p) => p.source_type === "hackathon").length,
    postmortem: projects.filter((p) => p.source_type === "postmortem").length,
  };

  // 4. Compute deterministic gap matrix
  const gapAnalysis = computeGapMatrix(themeOptions, projectsData);

  const summaryReport =
    aiSummaryReport && aiSummaryReport.overview.trim().length > 0
      ? aiSummaryReport
      : {
          overview: `Evaluated ${projects.length} multi-source results (${sourceCounts.github} GitHub, ${sourceCounts.paper} Research Papers, ${sourceCounts.hackathon} Hackathons, ${sourceCounts.postmortem} Post-Mortems) for "${query}". ${
            gapAnalysis.systemicGaps.length > 0
              ? `Key uncovered gaps include ${gapAnalysis.systemicGaps.join(", ")}.`
              : "Inspect the capability matrix below for coverage and implementation details."
          }`,
          top_challenges: developerChallenges
            .flatMap((d) => d.challenges)
            .slice(0, 5),
        };

  const coverageBreakdown = gapAnalysis.matrix.map((row) => ({
    option_id: row.option_id,
    option_name: row.option_name,
    checked: row.checkedCount,
    unchecked: row.uncheckedCount,
    not_stated: row.notStatedCount,
    is_systemic_gap: row.isSystemicGap,
  }));

  const problemStatements =
    aiProblemStatements.length > 0
      ? aiProblemStatements
      : gapAnalysis.systemicGaps.slice(0, 3).map((gap) => ({
          title: `Bridge "${gap}" for ${query}`,
          what_repos_miss: `0 of ${projects.length} matched sources implement ${gap}.`,
          proposed_direction: `Build a dedicated ${gap} module integrated with the core ${query} workflow.`,
          target_users: `Users and developers building ${query} solutions`,
          difficulty: "Intermediate" as const,
        }));

  const detailedReport =
    aiDetailedReport && aiDetailedReport.executive_analysis.trim().length > 0
      ? {
          executive_analysis: aiDetailedReport.executive_analysis,
          coverage_breakdown: coverageBreakdown,
          judge_rubric_insights: aiDetailedReport.judge_rubric_insights,
        }
      : {
          executive_analysis: summaryReport.overview,
          coverage_breakdown: coverageBreakdown,
          judge_rubric_insights: {
            novelty_gaps: gapAnalysis.systemicGaps,
            technical_risk_areas: developerChallenges
              .flatMap((d) => d.challenges)
              .slice(0, 4),
            high_impact_opportunities: problemStatements.map((ps) => ps.title),
          },
        };

  const finalPayload = {
    page,
    total_count: totalCount,
    has_more: hasMore,
    cached: false,
    source_counts: sourceCounts,
    projects,
    options_matrix: optionsMatrix,
    gap_analysis: gapAnalysis,
    developer_challenges: developerChallenges,
    summary_report: summaryReport,
    problem_statements: problemStatements,
    detailed_report: detailedReport,
    source_warnings: sourceWarnings,
    ai_warnings: aiWarnings,
  };

  // Persist to search_cache when AI succeeded cleanly
  if (projects.length > 0 && aiWarnings.length === 0) {
    try {
      await supabase.from("search_cache").upsert({
        cache_key: cacheKey,
        payload: finalPayload,
        expires_at: new Date(Date.now() + CACHE_TTL_MS).toISOString(),
      });
    } catch {
      // Non-fatal
    }
  }

  return finalPayload;
}

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const rateLimited = await checkRateLimit(req, {
    prefix: "search-projects",
    limit: 30,
    windowSeconds: 60,
  });
  if (rateLimited) return rateLimited;

  try {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    if (!Deno.env.get("GEMINI_API_KEY") && !Deno.env.get("GROQ_API_KEY")) {
      return jsonResponse(
        {
          error:
            "Neither GEMINI_API_KEY nor GROQ_API_KEY is configured in Supabase secrets.",
        },
        500,
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = SearchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        {
          error: "Missing or invalid query parameter",
          details: parsed.error.flatten(),
        },
        400,
      );
    }

    const wantsStream =
      parsed.data.stream ||
      (req.headers.get("accept") ?? "").includes("text/event-stream");

    if (!wantsStream) {
      const result = await runSearchPipeline(parsed.data, () => {});
      return jsonResponse(result, 200);
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: string, data: unknown) => {
          controller.enqueue(
            encoder.encode(
              `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
            ),
          );
        };

        try {
          const result = await runSearchPipeline(parsed.data, (stage) => {
            sendEvent("status", { stage });
          });
          sendEvent("result", result);
        } catch (err) {
          await captureException(err, { functionName: "search-projects" });
          sendEvent("error", {
            error: err instanceof Error ? err.message : "Internal server error",
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    await captureException(err, { functionName: "search-projects" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
