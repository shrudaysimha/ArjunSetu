export interface LogContext {
  functionName: string;
  userId?: string;
  extra?: Record<string, unknown>;
}

export function logInvocation(
  level: "info" | "warn" | "error",
  message: string,
  context: LogContext,
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };
  if (level === "error") {
    console.error(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

export async function captureException(
  err: unknown,
  context: LogContext,
): Promise<void> {
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;

  logInvocation("error", message, {
    ...context,
    extra: { ...context.extra, stack },
  });

  const dsn = Deno.env.get("SENTRY_DSN");
  if (!dsn) {
    return;
  }

  try {
    const parsed = new URL(dsn);
    const projectId = parsed.pathname.replace(/^\//, "");
    const publicKey = parsed.username;
    const storeUrl = `${parsed.protocol}//${parsed.host}/api/${projectId}/store/`;

    await fetch(storeUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sentry-Auth": `Sentry sentry_version=7, sentry_key=${publicKey}, sentry_client=arjun-setu-edge/1.0`,
      },
      body: JSON.stringify({
        platform: "javascript",
        level: "error",
        logger: context.functionName,
        message,
        extra: {
          userId: context.userId,
          ...context.extra,
          stack,
        },
      }),
    });
  } catch {
    // Never let monitoring failures mask the primary response
  }
}
