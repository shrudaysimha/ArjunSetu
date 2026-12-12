import { useCallback, useState } from "react";
import { supabase } from "../services/supabaseClient";

export function useAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async ({ themeId, year } = {}) => {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Please sign in as an organizer or judge.");
      }

      const params = new URLSearchParams();
      if (themeId) params.set("theme_id", themeId);
      if (year) params.set("year", String(year));

      const qs = params.toString();
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analytics${qs ? `?${qs}` : ""}`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || `Analytics request failed (${res.status})`);
      }

      setData(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchAnalytics };
}
