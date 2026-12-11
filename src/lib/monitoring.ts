/**
 * Sentry Error Monitoring Helper (Member 4)
 * ----------------------------------------
 * Ready for Member 1 to import in `src/main.tsx` once `@sentry/react` is installed:
 *   import { initMonitoring } from './lib/monitoring';
 *   initMonitoring();
 *
 * Gracefully does nothing if `VITE_SENTRY_DSN` is not configured.
 */

export type ErrorContext = Record<string, string | undefined>;

export function getUserFriendlyErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return 'Something went wrong while processing your request. Please try again.';
  }
  return 'An unexpected error occurred. Please refresh and try again.';
}

function getEnv(key: string): string | undefined {
  const meta = import.meta as { env?: Record<string, string | undefined> };
  return meta.env?.[key];
}

export async function initMonitoring(): Promise<void> {
  const dsn = getEnv('VITE_SENTRY_DSN');
  if (!dsn) {
    return;
  }

  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn,
      environment: getEnv('VITE_APP_ENV') || 'development',
    });
  } catch {
    // @sentry/react not installed yet; fail safely without breaking the app
  }
}

export async function reportError(error: unknown, context?: ErrorContext): Promise<void> {
  const dsn = getEnv('VITE_SENTRY_DSN');
  if (!dsn) {
    return;
  }

  try {
    const Sentry = await import('@sentry/react');
    Sentry.captureException(error, {
      tags: context,
    });
  } catch {
    // Safe fallback
  }
}
