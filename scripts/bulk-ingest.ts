import { createAdminClient } from "../supabase/functions/_shared/supabase-client.ts";
import { fetchGitHubRepoMetadata } from "../supabase/functions/_shared/github-client.ts";
import { labelReadmeWithGroq } from "../supabase/functions/_shared/groq-client.ts";
import { generateEmbedding } from "../supabase/functions/_shared/gemini-client.ts";

interface SeedProjectInput {
  title: string;
  theme_title: string;
  github_url: string;
  submission_year: number;
  manual_overview?: string;
}

const MAX_README_CHARS = 12000;

async function main() {
  const inputPath = Deno.args[0] ?? "scripts/sample-projects.json";
  const raw = await Deno.readTextFile(inputPath);
  const items: SeedProjectInput[] = JSON.parse(raw);

  const supabase = createAdminClient();
  let succeeded = 0;
  let failed = 0;

  for (const item of items) {
    console.log(`\nIngesting: ${item.title} (${item.github_url})`);
    try {
      const { data: theme, error: themeError } = await supabase
        .from("themes")
        .select("id")
        .eq("title", item.theme_title)
        .single();

      if (themeError || !theme) {
        throw new Error(`Theme not found: ${item.theme_title}`);
      }

      const { data: themeOptions, error: optionsError } = await supabase
        .from("theme_options")
        .select("id, option_name, description")
        .eq("theme_id", theme.id);

      if (optionsError) {
        throw new Error(optionsError.message);
      }

      const gh = await fetchGitHubRepoMetadata(item.github_url);
      const readmeText =
        gh.readme_markdown.trim().length > 0
          ? gh.readme_markdown
          : (item.manual_overview ?? gh.description ?? "");

      const truncatedReadme = readmeText.slice(0, MAX_README_CHARS);
      const labelled = await labelReadmeWithGroq(
        truncatedReadme,
        themeOptions ?? [],
      );

      const combinedText = [
        `Title: ${item.title}`,
        `Summary: ${labelled.summary}`,
        `Tech Stack: ${labelled.tech_stack.join(", ")}`,
        `Content: ${truncatedReadme.slice(0, 4000)}`,
      ].join("\n\n");

      const embedding = await generateEmbedding(
        combinedText,
        "RETRIEVAL_DOCUMENT",
      );

      const { data: project, error: projectError } = await supabase
        .from("projects")
        .insert({
          theme_id: theme.id,
          owner_id: null,
          title: item.title,
          summary: labelled.summary,
          github_url: gh.html_url,
          submission_year: item.submission_year,
          tech_stack: labelled.tech_stack,
          challenges_reported:
            labelled.challenges_reported.length > 0
              ? labelled.challenges_reported.join("; ")
              : null,
          source_links: [gh.html_url],
        })
        .select("id")
        .single();

      if (projectError || !project) {
        throw new Error(projectError?.message ?? "Failed to insert project");
      }

      const validOptionIds = new Set((themeOptions ?? []).map((o) => o.id));
      const optionRows = labelled.options
        .filter((opt) => validOptionIds.has(opt.option_id))
        .map((opt) => ({
          project_id: project.id,
          option_id: opt.option_id,
          status: opt.status,
          evidence_quote: opt.evidence_quote,
        }));

      if (optionRows.length > 0) {
        const { error: poError } = await supabase
          .from("project_options")
          .insert(optionRows);
        if (poError) throw new Error(poError.message);
      }

      const { error: embError } = await supabase
        .from("project_embeddings")
        .insert({
          project_id: project.id,
          content_chunk: combinedText,
          embedding,
        });
      if (embError) throw new Error(embError.message);

      console.log(`  PASS: inserted project ${project.id}`);
      succeeded++;
    } catch (err) {
      console.error(
        `  FAIL: ${err instanceof Error ? err.message : String(err)}`,
      );
      failed++;
    }
  }

  console.log(`\nBulk ingestion complete: ${succeeded} succeeded, ${failed} failed.`);
  if (failed > 0) Deno.exit(1);
}

main();
