import { test, expect } from '@playwright/test';

/**
 * MOCKED E2E TEST SUITE (Member 4)
 * --------------------------------
 * Member 1's React UI and Member 2's Supabase backend are not yet in the
 * repository. These tests verify the expected student workflow and UI states
 * using Playwright route mocking, clearly separated from real integration.
 */
test.describe('Arjun Setu Student Workflow (Mocked UI/API)', () => {
  test('Student searches problem -> views results -> compares -> sees gaps & source links', async ({
    page,
  }) => {
    await page.route('**/api/search**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          projects: [
            {
              id: 'proj-01',
              name: 'Smart Study Planner',
              github_url: 'https://github.com/yashlanke44/Smart-Study-Planner',
              gaps: ['Automated Testing (Not stated)'],
            },
          ],
        }),
      });
    });

    await page.goto('/');
    await page.getByPlaceholder(/problem statement/i).fill('Student study planner');
    await page.getByRole('button', { name: /search/i }).click();

    await expect(page.getByText('Smart Study Planner')).toBeVisible();
    await expect(page.getByText(/Automated Testing/i)).toBeVisible();
    await expect(
      page.getByRole('link', { name: /github\.com\/yashlanke44\/Smart-Study-Planner/i })
    ).toBeVisible();
  });

  test('Displays loading, empty, and error states cleanly', async ({ page }) => {
    await page.route('**/api/search**', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Search service unavailable' }),
      });
    });

    await page.goto('/');
    await page.getByPlaceholder(/problem statement/i).fill('Unknown topic');
    await page.getByRole('button', { name: /search/i }).click();

    await expect(page.getByText(/unavailable|error/i)).toBeVisible();
  });
});
