import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { handleCors, jsonResponse } from "../_shared/cors.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";
import {
  AuthError,
  createAdminClient,
  getAuthenticatedUser,
} from "../_shared/supabase-client.ts";

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    if (req.method !== "GET") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const user = await getAuthenticatedUser(req);

    const rateLimited = await checkRateLimit(
      req,
      { prefix: "analytics", limit: 30, windowSeconds: 60 },
      user.id,
    );
    if (rateLimited) return rateLimited;
    const supabase = createAdminClient();

    // Verify role is organizer or judge
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      (profile.role !== "organizer" && profile.role !== "judge")
    ) {
      return jsonResponse(
        { error: "Forbidden: organizer or judge role required" },
        403,
      );
    }

    const url = new URL(req.url);
    const themeId = url.searchParams.get("theme_id");
    const yearParam = url.searchParams.get("year");
    const year = yearParam ? Number.parseInt(yearParam, 10) : null;

    if (yearParam && Number.isNaN(year)) {
      return jsonResponse({ error: "Invalid year query parameter" }, 400);
    }

    // 1. Fetch projects (filtered by theme_id and/or year)
    let projectsQuery = supabase
      .from("projects")
      .select("id, theme_id, submission_year");

    if (themeId) {
      projectsQuery = projectsQuery.eq("theme_id", themeId);
    }
    if (year !== null) {
      projectsQuery = projectsQuery.eq("submission_year", year);
    }

    const { data: projects, error: projectsError } = await projectsQuery;
    if (projectsError) {
      return jsonResponse({ error: projectsError.message }, 500);
    }

    const projectList = projects ?? [];
    const projectIds = projectList.map((p) => p.id);

    // Submission counts by year
    const submissionsByYear: Record<string, number> = {};
    for (const p of projectList) {
      const y = p.submission_year ? String(p.submission_year) : "unknown";
      submissionsByYear[y] = (submissionsByYear[y] ?? 0) + 1;
    }

    // 2. Aggregate option coverage percentages
    let themeOptionsQuery = supabase
      .from("theme_options")
      .select("id, option_name, theme_id");
    if (themeId) {
      themeOptionsQuery = themeOptionsQuery.eq("theme_id", themeId);
    }
    const { data: themeOptions, error: toError } = await themeOptionsQuery;
    if (toError) {
      return jsonResponse({ error: toError.message }, 500);
    }

    let projectOptions: Array<{
      project_id: string;
      option_id: string;
      status: string;
    }> = [];

    if (projectIds.length > 0) {
      const { data: poData, error: poError } = await supabase
        .from("project_options")
        .select("project_id, option_id, status")
        .in("project_id", projectIds);

      if (poError) {
        return jsonResponse({ error: poError.message }, 500);
      }
      projectOptions = poData ?? [];
    }

    const totalProjects = projectList.length;
    const optionCoverage = (themeOptions ?? []).map((opt) => {
      const matching = projectOptions.filter((po) => po.option_id === opt.id);
      const checkedCount = matching.filter((po) => po.status === "checked").length;
      const coveragePercentage =
        totalProjects > 0
          ? Math.round((checkedCount / totalProjects) * 10000) / 100
          : 0;

      return {
        option_id: opt.id,
        option_name: opt.option_name,
        checked_count: checkedCount,
        total_projects: totalProjects,
        coverage_percentage: coveragePercentage,
      };
    });

    // 3. Systemic gap frequencies from analytics_logs
    let logsQuery = supabase
      .from("analytics_logs")
      .select("detected_gaps");
    if (themeId) {
      logsQuery = logsQuery.eq("theme_id", themeId);
    }

    const { data: logs, error: logsError } = await logsQuery;
    if (logsError) {
      return jsonResponse({ error: logsError.message }, 500);
    }

    const gapFrequencies: Record<string, number> = {};
    for (const log of logs ?? []) {
      const gaps: string[] = Array.isArray(log.detected_gaps)
        ? log.detected_gaps
        : [];
      for (const gap of gaps) {
        gapFrequencies[gap] = (gapFrequencies[gap] ?? 0) + 1;
      }
    }

    return jsonResponse(
      {
        total_projects: totalProjects,
        option_coverage: optionCoverage,
        systemic_gap_frequencies: gapFrequencies,
        submissions_by_year: submissionsByYear,
      },
      200,
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    await captureException(err, { functionName: "analytics" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
