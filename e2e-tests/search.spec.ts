import { test, expect } from '@playwright/test';

test.describe('Game Title Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display the search input on the home page', async ({ page }) => {
    const searchInput = page.getByTestId('search-input');
    await expect(searchInput).toBeVisible();
    await expect(page.getByRole('search', { name: 'Search games' })).toBeVisible();
  });

  test('should filter game cards as the user types', async ({ page }) => {
    const gamesGrid = page.getByTestId('games-grid');
    await expect(gamesGrid).toBeVisible();

    const allCards = gamesGrid.getByTestId('game-card');
    const totalCount = await allCards.count();
    expect(totalCount).toBeGreaterThan(0);

    const firstTitle = await allCards.first().getAttribute('data-game-title');
    expect(firstTitle).not.toBeNull();

    const searchInput = page.getByTestId('search-input');
    await searchInput.fill(firstTitle!);

    await expect(gamesGrid.getByTestId('game-card').first()).toBeVisible();
    const filteredCount = await gamesGrid.getByTestId('game-card').filter({ hasText: firstTitle! }).count();
    expect(filteredCount).toBeGreaterThanOrEqual(1);
  });

  test('should show live status message when search returns results', async ({ page }) => {
    const searchInput = page.getByTestId('search-input');
    const firstCard = page.getByTestId('games-grid').getByTestId('game-card').first();
    await expect(firstCard).toBeVisible();
    const firstTitle = await firstCard.getAttribute('data-game-title');

    await searchInput.fill(firstTitle!);

    const status = page.locator('#search-status');
    await expect(status).toContainText('found');
  });

  test('should show no-results status when search matches nothing', async ({ page }) => {
    const searchInput = page.getByTestId('search-input');
    await searchInput.fill('zzz-this-will-never-match-anything');

    const status = page.locator('#search-status');
    await expect(status).toContainText('No games match your search.');
  });

  test('should restore all games when search is cleared', async ({ page }) => {
    const gamesGrid = page.getByTestId('games-grid');
    const allCards = gamesGrid.getByTestId('game-card');
    const totalCount = await allCards.count();

    const searchInput = page.getByTestId('search-input');
    await searchInput.fill('zzz-no-match');
    await searchInput.fill('');

    await expect(allCards).toHaveCount(totalCount);
  });
});
