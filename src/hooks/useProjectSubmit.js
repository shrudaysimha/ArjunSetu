import { useCallback, useState } from "react";
import { fetchGitHubMetadata, submitProject } from "../services/apiService";

export function useProjectSubmit() {
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submittedResult, setSubmittedResult] = useState(null);

  const loadGitHubPreview = useCallback(async (githubUrl) => {
    setPreviewLoading(true);
    setError(null);
    try {
      const data = await fetchGitHubMetadata(githubUrl);
      setPreview(data);
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to fetch GitHub metadata";
      setError(msg);
      setPreview(null);
      return null;
    } finally {
      setPreviewLoading(false);
    }
  }, []);

  const submit = useCallback(async (payload) => {
    setSubmitting(true);
    setError(null);
    setSubmittedResult(null);
    try {
      const data = await submitProject(payload);
      setSubmittedResult(data);
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Submission failed";
      setError(msg);
      return null;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return {
    preview,
    previewLoading,
    submitting,
    error,
    submittedResult,
    loadGitHubPreview,
    submit,
  };
}
