import { supabase } from "./supabaseClient";

const FUNCTIONS_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = {
    "Content-Type": "application/json",
    apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  };

  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  } else {
    headers.Authorization = `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`;
  }

  return headers;
}

async function callEdgeFunction(name, payload, signal) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${FUNCTIONS_BASE}/${name}`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request to ${name} failed (${res.status})`);
  }
  return data;
}

export function searchProjects(params, signal) {
  return callEdgeFunction("search-projects", params, signal);
}

export async function searchProjectsStream(params, { signal, onStatus } = {}) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${FUNCTIONS_BASE}/search-projects`, {
    method: "POST",
    headers: {
      ...headers,
      Accept: "text/event-stream, application/json",
    },
    body: JSON.stringify({ ...params, stream: true }),
    signal,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(
      errBody.error || `Request to search-projects failed (${res.status})`,
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("text/event-stream") || !res.body) {
    return await res.json();
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";

    for (const frame of frames) {
      let eventName = "message";
      let dataLine = "";
      for (const line of frame.split("\n")) {
        if (line.startsWith("event:")) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith("data:")) {
          dataLine += line.slice(5).trim();
        }
      }
      if (!dataLine) continue;
      const parsed = JSON.parse(dataLine);
      if (eventName === "status" && parsed?.stage) {
        onStatus?.(parsed.stage);
      } else if (eventName === "result") {
        finalResult = parsed;
      } else if (eventName === "error") {
        throw new Error(parsed?.error || "Search stream failed");
      }
    }
  }

  if (!finalResult) {
    throw new Error("Search stream ended without a result payload");
  }
  return finalResult;
}

export function submitProject(payload) {
  return callEdgeFunction("submit-project", payload);
}

export function fetchGitHubMetadata(githubUrl) {
  return callEdgeFunction("fetch-github-metadata", { github_url: githubUrl });
}

export function analyzeGaps(themeOptions, projectsData) {
  return callEdgeFunction("analyze-gaps", { themeOptions, projectsData });
}

export function askMentor(payload) {
  return callEdgeFunction("ask-mentor", payload);
}

export function verifyProjectOwnership(projectId) {
  return callEdgeFunction("verify-ownership", { project_id: projectId });
}

export async function createCollaborationRequest({ project_id, message }) {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) {
    throw new Error("Please sign in to send a collaboration request.");
  }

  const { data, error } = await supabase
    .from("collaboration_requests")
    .insert({
      project_id,
      requester_id: session.user.id,
      message,
    })
    .select("id, project_id, requester_id, message, status, created_at")
    .single();

  if (error) throw error;
  return data;
}

export async function fetchProjectCollaborations(projectId) {
  const { data, error } = await supabase
    .from("collaboration_requests")
    .select("id, project_id, requester_id, message, status, created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

export async function updateCollaborationStatus(requestId, status) {
  const { data, error } = await supabase
    .from("collaboration_requests")
    .update({ status })
    .eq("id", requestId)
    .select("id, status")
    .single();

  if (error) throw error;
  return data;
}

export async function fetchThemes() {
  const { data, error } = await supabase
    .from("themes")
    .select("id, title, description")
    .order("title");

  if (error) throw error;
  return data || [];
}

export async function fetchProjectById(projectId) {
  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "id, theme_id, title, summary, github_url, submission_year, tech_stack, challenges_reported, is_verified_ownership, source_links, created_at, themes(title)",
    )
    .eq("id", projectId)
    .single();

  if (error) throw error;

  const { data: options, error: optError } = await supabase
    .from("project_options")
    .select("option_id, status, evidence_quote, theme_options(option_name)")
    .eq("project_id", projectId);

  if (optError) throw optError;

  return {
    ...project,
    options: (options || []).map((o) => ({
      option_id: o.option_id,
      option_name: o.theme_options?.option_name || "",
      status: o.status,
      evidence_quote: o.evidence_quote,
    })),
  };
}

export async function savePitchEvaluation(evaluation) {
  const { data, error } = await supabase
    .from("pitch_evaluations")
    .insert(evaluation)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function fetchPitchEvaluations(limit = 20) {
  const { data, error } = await supabase
    .from("pitch_evaluations")
    .select("*, themes(title)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}
