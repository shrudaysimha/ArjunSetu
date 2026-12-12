/**
 * Bulk GitHub ingestion script for Arjun Setu.
 *
 * Usage:
 *   SUPABASE_URL=https://<ref>.supabase.co \
 *   SUPABASE_ACCESS_TOKEN=<user-jwt> \
 *   THEME_ID=<theme-uuid> \
 *   SEARCH_QUERY="medicine reminder" \
 *   GITHUB_PAT=<optional-pat> \
 *   node --experimental-strip-types scripts/seed-github-projects.ts
 */

interface GitHubRepoItem {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  created_at: string;
  owner: { login: string };
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ACCESS_TOKEN = process.env.SUPABASE_ACCESS_TOKEN;
const THEME_ID = process.env.THEME_ID;
const SEARCH_QUERY = process.env.SEARCH_QUERY ?? "medicine reminder";
const LIMIT = Number.parseInt(process.env.SEED_LIMIT ?? "12", 10);
const GITHUB_PAT = process.env.GITHUB_PAT;

if (!SUPABASE_URL || !SUPABASE_ACCESS_TOKEN || !THEME_ID) {
  console.error(
    "Missing required env vars: SUPABASE_URL, SUPABASE_ACCESS_TOKEN, THEME_ID",
  );
  process.exit(1);
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "ArjunSetu-Seeder",
  };
  if (GITHUB_PAT) {
    headers.Authorization = `Bearer ${GITHUB_PAT}`;
  }
  return headers;
}

async function hasReadme(owner: string, repo: string): Promise<boolean> {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/readme`,
    { headers: githubHeaders() },
  );
  return res.ok;
}

async function main() {
  const searchUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(
    SEARCH_QUERY,
  )}&sort=stars&order=desc&per_page=${Math.min(LIMIT + 5, 30)}`;

  console.log(`Searching GitHub for "${SEARCH_QUERY}"...`);
  const searchRes = await fetch(searchUrl, { headers: githubHeaders() });
  if (!searchRes.ok) {
    throw new Error(
      `GitHub search failed (${searchRes.status}): ${await searchRes.text()}`,
    );
  }

  const searchData = (await searchRes.json()) as { items?: GitHubRepoItem[] };
  const candidates = searchData.items ?? [];

  let ingested = 0;
  let skipped = 0;

  for (const repo of candidates) {
    if (ingested >= LIMIT) break;

    const readmeExists = await hasReadme(repo.owner.login, repo.name);
    if (!readmeExists) {
      console.log(`SKIP (no README): ${repo.full_name}`);
      skipped++;
      continue;
    }

    const submissionYear = new Date(repo.created_at).getFullYear() || 2025;
    console.log(`Submitting ${repo.full_name} (${submissionYear})...`);

    const submitRes = await fetch(
      `${SUPABASE_URL}/functions/v1/submit-project`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SUPABASE_ACCESS_TOKEN}`,
        },
        body: JSON.stringify({
          title: repo.name,
          theme_id: THEME_ID,
          github_url: repo.html_url,
          submission_year: submissionYear,
          manual_overview: repo.description ?? undefined,
        }),
      },
    );

    const submitBody = await submitRes.json().catch(() => ({}));
    if (!submitRes.ok) {
      console.error(
        `  FAIL (${submitRes.status}): ${submitBody.error ?? JSON.stringify(submitBody)}`,
      );
      skipped++;
      continue;
    }

    console.log(`  PASS: project_id=${submitBody.project_id}`);
    ingested++;
  }

  console.log(
    `\nSeeding complete: ${ingested} ingested, ${skipped} skipped.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
