export interface ParsedGitHubRepo {
  owner: string;
  repo: string;
}

export interface GitHubMetadataResult {
  owner: string;
  repo: string;
  description: string | null;
  license: string | null;
  topics: string[];
  language: string | null;
  html_url: string;
  readme_markdown: string;
}

export function parseGitHubUrl(rawUrl: string): ParsedGitHubRepo | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (
    url.protocol !== "https:" ||
    (url.hostname !== "github.com" && url.hostname !== "www.github.com")
  ) {
    return null;
  }

  const parts = url.pathname
    .replace(/\.git$/i, "")
    .split("/")
    .filter(Boolean);

  if (parts.length < 2) {
    return null;
  }

  const [owner, repo] = parts;
  if (!owner || !repo) {
    return null;
  }

  return { owner, repo };
}

export function buildGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2026-03-10",
    "User-Agent": "ArjunSetu-EdgeFunction",
  };

  const pat = Deno.env.get("GITHUB_PAT");
  if (pat) {
    headers["Authorization"] = `Bearer ${pat}`;
  }

  return headers;
}

export function decodeBase64Utf8(base64Content: string): string {
  const cleaned = base64Content.replace(/\s+/g, "");
  const binaryString = atob(cleaned);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

export async function fetchGitHubRepoMetadata(
  githubUrl: string,
): Promise<GitHubMetadataResult> {
  const parsed = parseGitHubUrl(githubUrl);
  if (!parsed) {
    throw new Error("Invalid GitHub repository URL");
  }

  const { owner, repo } = parsed;
  const headers = buildGitHubHeaders();

  const [repoRes, readmeRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers }),
    fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers }),
  ]);

  if (!repoRes.ok) {
    const errText = await repoRes.text();
    throw new Error(`GitHub repo fetch failed (${repoRes.status}): ${errText}`);
  }

  const repoData = await repoRes.json();

  let readmeMarkdown = "";
  if (readmeRes.ok) {
    const readmeData = await readmeRes.json();
    if (typeof readmeData?.content === "string") {
      readmeMarkdown = decodeBase64Utf8(readmeData.content);
    }
  }

  return {
    owner,
    repo,
    description: repoData?.description ?? null,
    license: repoData?.license?.spdx_id ?? repoData?.license?.name ?? null,
    topics: Array.isArray(repoData?.topics) ? repoData.topics : [],
    language: repoData?.language ?? null,
    html_url: repoData?.html_url ?? `https://github.com/${owner}/${repo}`,
    readme_markdown: readmeMarkdown,
  };
}
