import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { z } from "npm:zod";
import { handleCors, jsonResponse } from "../_shared/cors.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";
import { AuthError, getAuthenticatedUser } from "../_shared/supabase-client.ts";
import {
  fetchGitHubRepoMetadata,
  parseGitHubUrl,
} from "../_shared/github-client.ts";

const RequestSchema = z.object({
  github_url: z.string().url(),
});

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const user = await getAuthenticatedUser(req);

    const rateLimited = await checkRateLimit(
      req,
      { prefix: "fetch-github-metadata", limit: 20, windowSeconds: 60 },
      user.id,
    );
    if (rateLimited) return rateLimited;

    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const body = await req.json().catch(() => null);
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid request body", details: parsed.error.flatten() },
        400,
      );
    }

    if (!parseGitHubUrl(parsed.data.github_url)) {
      return jsonResponse(
        { error: "URL must be a valid https://github.com/<owner>/<repo> URL" },
        400,
      );
    }

    const metadata = await fetchGitHubRepoMetadata(parsed.data.github_url);
    return jsonResponse(metadata, 200);
  } catch (err) {
    if (err instanceof AuthError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    await captureException(err, { functionName: "fetch-github-metadata" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
