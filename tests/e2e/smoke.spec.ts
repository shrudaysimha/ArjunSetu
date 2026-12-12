import { expect, test } from "@playwright/test";

const MOCK_SEARCH_RESPONSE = {
  query: "medicine reminder",
  page: 1,
  total_count: 2,
  has_more: false,
  projects: [
    {
      id: "gh-1",
      title: "PillPal-App",
      summary: "Mobile pill tracker with local push alarms.",
      html_url: "https://github.com/example/pillpal",
      source_type: "github",
      similarity: 0.91,
      detected_tech_stack: ["React Native", "SQLite"],
      problem_highlights: [
        {
          area: "Voice Call Reminders",
          issue: "IVR voice calls not implemented for feature phones.",
          severity: "blocker",
          evidence_quote: "TODO: Add Twilio voice fallback for elderly users.",
        },
      ],
      options: [
        {
          option_id: "opt-push",
          option_name: "Push Alarms",
          status: "checked",
          evidence_quote: "Uses local push notifications.",
        },
        {
          option_id: "opt-voice",
          option_name: "Voice Call Reminders",
          status: "unchecked",
          evidence_quote: "TODO: Add Twilio voice fallback for elderly users.",
        },
      ],
    },
    {
      id: "paper-1",
      title: "AdherenceCare Study",
      summary: "Clinical evaluation of SMS medication adherence.",
      html_url: "https://openalex.org/W123456789",
      source_type: "paper",
      similarity: 0.85,
      detected_tech_stack: ["SMS Gateway"],
      problem_highlights: [],
      options: [
        {
          option_id: "opt-push",
          option_name: "Push Alarms",
          status: "not_stated",
          evidence_quote: null,
        },
        {
          option_id: "opt-voice",
          option_name: "Voice Call Reminders",
          status: "unchecked",
          evidence_quote: "Voice-only reminders were excluded from the trial.",
        },
      ],
    },
  ],
  options_matrix: [
    {
      option_id: "opt-push",
      option_name: "Push Alarms",
      checkedCount: 1,
      uncheckedCount: 0,
      notStatedCount: 1,
      isSystemicGap: false,
      projectBreakdown: {
        "gh-1": { status: "checked", evidence: "Uses local push notifications." },
        "paper-1": { status: "not_stated", evidence: "No explicit documentation available." },
      },
    },
    {
      option_id: "opt-voice",
      option_name: "Voice Call Reminders",
      checkedCount: 0,
      uncheckedCount: 2,
      notStatedCount: 0,
      isSystemicGap: true,
      projectBreakdown: {
        "gh-1": {
          status: "unchecked",
          evidence: "TODO: Add Twilio voice fallback for elderly users.",
        },
        "paper-1": {
          status: "unchecked",
          evidence: "Voice-only reminders were excluded from the trial.",
        },
      },
    },
  ],
  gap_analysis: {
    matrix: [
      {
        option_id: "opt-push",
        option_name: "Push Alarms",
        checkedCount: 1,
        uncheckedCount: 0,
        notStatedCount: 1,
        isSystemicGap: false,
      },
      {
        option_id: "opt-voice",
        option_name: "Voice Call Reminders",
        checkedCount: 0,
        uncheckedCount: 2,
        notStatedCount: 0,
        isSystemicGap: true,
      },
    ],
    systemicGaps: ["Voice Call Reminders"],
    totalEvaluatedOptions: 2,
  },
  problem_statements: [
    {
      title: "Automated Voice Call Fallback for Non-Smartphone Seniors",
      what_repos_miss: "Existing apps rely only on smartphone push notifications.",
      proposed_direction: "Build a Twilio/IVR voice reminder bridge with DTMF confirmation.",
      target_users: "Elderly patients without smartphones",
      difficulty: "Intermediate",
    },
  ],
  developer_challenges: [
    {
      project_title: "PillPal-App",
      html_url: "https://github.com/example/pillpal",
      challenges: ["IVR voice calls not implemented for feature phones."],
    },
  ],
  detailed_report: {
    executive_analysis: "Push reminders are common, while voice-call fallbacks remain an open gap.",
  },
};

test("Search -> Comparison Matrix -> Judge View smoke flow", async ({ page }) => {
  await page.route("**/functions/v1/search-projects", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_SEARCH_RESPONSE),
    });
  });

  await page.goto("/");

  const searchInput = page.getByPlaceholder(/Enter an idea or domain/i);
  await searchInput.fill("medicine reminder");
  await page.getByRole("button", { name: /Analyze/i }).click();

  await expect(page).toHaveURL(/\/search/);
  await expect(page.getByText("PillPal-App").first()).toBeVisible();
  await expect(page.getByText("Voice Call Reminders").first()).toBeVisible();

  await page.getByRole("button", { name: /Judge & Ideation View/i }).click();
  await expect(page.getByText(/Untouched \/ Systemic Gaps/i)).toBeVisible();
  await expect(
    page.getByText("Automated Voice Call Fallback for Non-Smartphone Seniors")
  ).toBeVisible();
});
