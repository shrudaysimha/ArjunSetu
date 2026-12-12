import { jsonResponse } from "./cors.ts";

export interface RateLimitConfig {
  prefix: string;
  limit: number;
  windowSeconds: number;
}

export async function checkRateLimit(
  req: Request,
  config: RateLimitConfig,
  identifier?: string,
): Promise<Response | null> {
  const rawRedisUrl = Deno.env.get("UPSTASH_REDIS_REST_URL");
  const redisToken = Deno.env.get("UPSTASH_REDIS_REST_TOKEN");

  // Fail open in local/dev environments where Upstash is not configured
  if (!rawRedisUrl || !redisToken) {
    return null;
  }

  const redisUrl = rawRedisUrl.replace(/\/+$/, "");

  const clientIp =
    identifier ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "anonymous";

  const key = `ratelimit:${config.prefix}:${clientIp}`;

  try {
    const pipelineRes = await fetch(`${redisUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, config.windowSeconds, "NX"],
      ]),
    });

    if (!pipelineRes.ok) {
      return null;
    }

    const results = await pipelineRes.json();
    const count = Number(results?.[0]?.result ?? 0);

    if (count > config.limit) {
      return jsonResponse(
        {
          error: "Too many requests. Please try again later.",
          retry_after_seconds: config.windowSeconds,
        },
        429,
      );
    }
  } catch {
    // Fail open if Redis is temporarily unreachable
    return null;
  }

  return null;
}
