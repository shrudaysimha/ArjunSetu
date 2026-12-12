import { useCallback, useRef, useState } from "react";
import { searchProjectsStream } from "../services/apiService";

const DEFAULT_STAGES = [
  "Fetching GitHub & research papers...",
  "Auditing capabilities & blockers...",
  "Synthesizing gap problem statements...",
];

const SEARCH_TIMEOUT_MS = 30000;
const CLIENT_CACHE_TTL_MS = 15 * 60 * 1000;
const memoryCache = new Map();

function getCacheKey(params, requestedPage) {
  return JSON.stringify({
    q: (params?.query || "").trim().toLowerCase(),
    page: requestedPage,
    sources: [...(params?.source_types || ["all"])].sort(),
    theme: params?.theme_id || null,
    year: params?.year || null,
    tech: params?.tech || null,
  });
}

function readClientCache(key) {
  const mem = memoryCache.get(key);
  if (mem && mem.expiresAt > Date.now()) {
    return mem.data;
  }
  try {
    const raw = sessionStorage.getItem(`arjunsetu_search:${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expiresAt > Date.now() && parsed?.data) {
      memoryCache.set(key, parsed);
      return parsed.data;
    }
    sessionStorage.removeItem(`arjunsetu_search:${key}`);
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeClientCache(key, data) {
  if (!data || (data.ai_warnings && data.ai_warnings.length > 0)) return;
  const entry = { data, expiresAt: Date.now() + CLIENT_CACHE_TTL_MS };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(`arjunsetu_search:${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota errors
  }
}

export function useVectorSearch() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [currentStage, setCurrentStage] = useState(DEFAULT_STAGES[0]);
  const [completedStages, setCompletedStages] = useState([]);

  const abortControllerRef = useRef(null);
  const lastQueryRef = useRef("");
  const lastRequestKeyRef = useRef("");
  const lastParamsRef = useRef(null);

  const runSearch = useCallback(async (params, { force = false } = {}) => {
    const trimmed = params?.query?.trim() ?? "";
    if (!trimmed) {
      setResults(null);
      setError(null);
      setPage(1);
      lastQueryRef.current = "";
      lastRequestKeyRef.current = "";
      lastParamsRef.current = null;
      return;
    }

    const queryChanged = trimmed !== lastQueryRef.current;
    const requestedPage = queryChanged ? 1 : (params?.page ?? 1);
    const cacheKey = getCacheKey(params, requestedPage);

    if (!force && cacheKey === lastRequestKeyRef.current) {
      return;
    }

    lastQueryRef.current = trimmed;
    lastRequestKeyRef.current = cacheKey;
    lastParamsRef.current = { ...params, query: trimmed, page: requestedPage };
    setPage(requestedPage);

    // Check instant client cache first (unless force refresh/retry)
    if (!force) {
      const cached = readClientCache(cacheKey);
      if (cached) {
        setResults(cached);
        setError(null);
        setLoading(false);
        return;
      }
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    let timedOut = false;

    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, SEARCH_TIMEOUT_MS);

    setLoading(true);
    setError(null);
    setCurrentStage(DEFAULT_STAGES[0]);
    setCompletedStages([]);

    try {
      const data = await searchProjectsStream(
        { ...params, query: trimmed, page: requestedPage },
        {
          signal: controller.signal,
          onStatus: (stage) => {
            setCurrentStage((prev) => {
              if (prev && prev !== stage) {
                setCompletedStages((list) =>
                  list.includes(prev) ? list : [...list, prev],
                );
              }
              return stage;
            });
          },
        },
      );

      writeClientCache(cacheKey, data);
      setResults(data);
      if (typeof data?.page === "number") {
        setPage(data.page);
      }
    } catch (err) {
      lastRequestKeyRef.current = "";
      if (timedOut) {
        setError(
          "Search timed out after 30 seconds. External APIs took too long—please retry.",
        );
        setResults(null);
      } else if (err instanceof Error && err.name === "AbortError") {
        return;
      } else {
        setError(err instanceof Error ? err.message : "Search failed");
        setResults(null);
      }
    } finally {
      clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  const retry = useCallback(() => {
    if (lastParamsRef.current) {
      runSearch(lastParamsRef.current, { force: true });
    }
  }, [runSearch]);

  const isEmpty =
    !loading &&
    !error &&
    results !== null &&
    (results.projects?.length ?? 0) === 0;

  return {
    results,
    loading,
    error,
    isEmpty,
    page,
    defaultStages: DEFAULT_STAGES,
    currentStage,
    completedStages,
    runSearch,
    retry,
  };
}
