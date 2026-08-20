import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the correct title', async ({ page }) => {
    // Check that the page title is correct
    await expect(page).toHaveTitle('Tailspin Toys - Crowdfunding your new favorite game!');
  });

  test('should display the main heading', async ({ page }) => {
    // Check that the main page heading is present
    await expect(page.getByRole('heading', { name: 'Welcome to Tailspin Toys', exact: true })).toBeVisible();
  });

  test('should display the site branding in header', async ({ page }) => {
    // Check that the site branding is present in the header (no longer an h1)
    await expect(page.getByText('Tailspin Toys').first()).toBeVisible();
  });

  test('should display the welcome message', async ({ page }) => {
    // Check that the welcome message is present using more specific locator
    await expect(page.getByText('Find your next game! And maybe even back one! Explore our collection!')).toBeVisible();
  });

  test('should filter games by title', async ({ page }) => {
    await test.step('Search for a known title', async () => {
      await page.getByTestId('game-search-input').fill('Pipeline');
      await page.getByTestId('game-search-submit').click();
    });

    await test.step('Verify only matching games remain visible', async () => {
      await expect(page.getByTestId('game-title').filter({ hasText: 'Pipeline Conquest' })).toBeVisible();
      await expect(page.locator('[data-testid="game-card"]:not(.hidden)').filter({ hasText: 'DevOps Dominion' })).toHaveCount(0);
      await expect(page.getByTestId('search-results-status')).toContainText('Showing 1 game');
    });
  });

  test('should display the empty state when a search has no matches', async ({ page }) => {
    await test.step('Search for a term that should match nothing', async () => {
      await page.getByTestId('game-search-input').fill('zzz-no-match');
      await page.getByTestId('game-search-submit').click();
    });

    await test.step('Verify the empty state and status message are shown', async () => {
      await expect(page.getByTestId('no-results-state')).toBeVisible();
      await expect(page.getByTestId('no-results-state')).toContainText('No games match your search.');
      await expect(page.getByTestId('search-results-status')).toContainText('Showing 0 games matching “zzz-no-match”.');
    });
  });

  test('should keep the current search in the URL and restore it after reload', async ({ page }) => {
    await page.getByTestId('game-search-input').fill('Pipeline');
    await page.getByTestId('game-search-submit').click();

    await expect(page).toHaveURL(/\/\?query=Pipeline$/);
    await page.reload();

    await expect(page.getByTestId('game-search-input')).toHaveValue('Pipeline');
    await expect(page.getByTestId('search-results-status')).toContainText('Showing 1 game matching “Pipeline”.');
  });
});
