import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { z } from "npm:zod";
import { handleCors, jsonResponse } from "../_shared/cors.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { captureException } from "../_shared/monitoring.ts";
import { computeGapMatrix } from "../_shared/gap-analysis.ts";

const AnalyzeGapsSchema = z.object({
  themeOptions: z.array(
    z.object({
      id: z.string(),
      option_name: z.string(),
      description: z.string().nullable().optional(),
    }),
  ),
  projectsData: z.array(
    z.object({
      id: z.string(),
      options: z.array(
        z.object({
          option_id: z.string(),
          status: z.enum(["checked", "unchecked", "not_stated"]),
          evidence_quote: z.string().nullable().optional(),
        }),
      ),
    }),
  ),
});

serve(async (req: Request) => {
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  const rateLimited = await checkRateLimit(req, {
    prefix: "analyze-gaps",
    limit: 60,
    windowSeconds: 60,
  });
  if (rateLimited) return rateLimited;

  try {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const body = await req.json().catch(() => null);
    const parsed = AnalyzeGapsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonResponse(
        { error: "Invalid request body", details: parsed.error.flatten() },
        400,
      );
    }

    const result = computeGapMatrix(
      parsed.data.themeOptions,
      parsed.data.projectsData,
    );

    return jsonResponse(result, 200);
  } catch (err) {
    await captureException(err, { functionName: "analyze-gaps" });
    const message = err instanceof Error ? err.message : "Internal server error";
    return jsonResponse({ error: message }, 500);
  }
});
