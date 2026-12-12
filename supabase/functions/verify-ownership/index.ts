import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { z } from "npm:zod";
import { handleCors, jsonResponse } from "../_shared/cors.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";
import {
  AuthError,
  createAdminClient,
  getAuthenticatedUser,
} from "../_shared/supabase-client.ts";
import {
  buildGitHubHeaders,
  parseGitHubUrl,
} from "../_shared/github-client.ts";

const VerifySchema = z.object({
  project_id: z.string().uuid(),
});

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const user = await getAuthenticatedUser(req);

    const rateLimited = await checkRateLimit(
      req,
      { prefix: "verify-ownership", limit: 15, windowSeconds: 60 },
      user.id,
    );
    if (rateLimited) return rateLimited;

    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const body = await req.json().catch(() => null);
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid request body", details: parsed.error.flatten() },
        400,
      );
    }

    const { project_id } = parsed.data;
    const supabase = createAdminClient();

    // Fetch user's github_username from profiles
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("github_username")
      .eq("id", user.id)
      .single();

    if (profileError || !profile?.github_username) {
      return jsonResponse(
        { error: "User profile does not have a github_username set" },
        400,
      );
    }

    const githubUsername = profile.github_username.trim().toLowerCase();

    // Fetch project
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id, owner_id, github_url, is_verified_ownership")
      .eq("id", project_id)
      .single();

    if (projectError || !project) {
      return jsonResponse({ error: "Project not found" }, 404);
    }

    if (project.owner_id !== user.id) {
      return jsonResponse({ error: "Forbidden: not project owner" }, 403);
    }

    if (!project.github_url) {
      return jsonResponse(
        { error: "Project does not have a github_url" },
        400,
      );
    }

    const repoInfo = parseGitHubUrl(project.github_url);
    if (!repoInfo) {
      return jsonResponse({ error: "Invalid project github_url" }, 400);
    }

    let isMatch = repoInfo.owner.toLowerCase() === githubUsername;

    // If not direct repo owner, check recent commits for matching author login
    if (!isMatch) {
      const commitsRes = await fetch(
        `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}/commits?per_page=30`,
        { headers: buildGitHubHeaders() },
      );

      if (commitsRes.ok) {
        const commits = await commitsRes.json();
        if (Array.isArray(commits)) {
          isMatch = commits.some(
            (c) =>
              c?.author?.login?.toLowerCase() === githubUsername ||
              c?.committer?.login?.toLowerCase() === githubUsername,
          );
        }
      }
    }

    if (!isMatch) {
      return jsonResponse(
        {
          verified: false,
          message:
            "GitHub username does not match repository owner or recent committers",
        },
        200,
      );
    }

    const { error: updateError } = await supabase
      .from("projects")
      .update({ is_verified_ownership: true })
      .eq("id", project_id);

    if (updateError) {
      return jsonResponse({ error: updateError.message }, 500);
    }

    return jsonResponse({ verified: true, project_id }, 200);
  } catch (err) {
    if (err instanceof AuthError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    await captureException(err, { functionName: "verify-ownership" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
