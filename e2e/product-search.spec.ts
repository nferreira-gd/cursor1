import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('product-grid')).toBeVisible({ timeout: 10000 });
  });

  test.describe('Search happy path', () => {
    test('search for a product and see results', async ({ page }) => {
      await page.getByTestId('navbar-search').fill('headphones');
      await page.getByTestId('navbar-search').press('Enter');

      await expect(page.getByTestId('products-heading')).toContainText('Search results for "headphones"');
      await expect(page.getByTestId('product-grid')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Premium Wireless Headphones' })).toBeVisible();
    });

    test('search by category name', async ({ page }) => {
      await page.getByTestId('navbar-search').fill('Electronics');
      await page.getByTestId('navbar-search').press('Enter');

      await expect(page.getByTestId('products-heading')).toContainText('Search results for "Electronics"');
      const productCards = page.locator('[data-testid="product-grid"] article');
      await expect(productCards).toHaveCount(6, { timeout: 5000 });
    });
  });

  test.describe('Search with no results', () => {
    test('search returns no results shows empty state', async ({ page }) => {
      await page.getByTestId('navbar-search').fill('xyznonexistent123');
      await page.getByTestId('navbar-search').press('Enter');

      await expect(page.getByTestId('no-results-message')).toBeVisible();
      await expect(page.getByTestId('no-results-message')).toContainText(
        'No products found. Try adjusting your filters or search term.'
      );
    });

    test('empty search clears results and shows all products', async ({ page }) => {
      await page.getByTestId('navbar-search').fill('headphones');
      await page.getByTestId('navbar-search').press('Enter');
      await expect(page.getByRole('heading', { name: 'Premium Wireless Headphones' })).toBeVisible();

      await page.getByTestId('navbar-search').clear();
      await page.getByTestId('navbar-search').press('Enter');

      await expect(page.getByTestId('products-heading')).toContainText('Featured Products');
      const productCards = page.locator('[data-testid="product-grid"] article');
      await expect(productCards.first()).toBeVisible();
    });

    test('invalid price range (min > max) shows no results', async ({ page }) => {
      await page.getByTestId('filter-price-min').fill('2000');
      await page.getByTestId('filter-price-max').fill('100');

      await expect(page.getByTestId('no-results-message')).toBeVisible();
    });
  });

  test.describe('Apply single filter', () => {
    test('filter by category shows only that category', async ({ page }) => {
      await page.getByTestId('filter-category').selectOption('Electronics');

      await expect(page.getByTestId('product-grid')).toBeVisible();
      const productCards = page.locator('[data-testid="product-grid"] article');
      await expect(productCards).toHaveCount(6);

      await expect(page.getByRole('heading', { name: 'Premium Wireless Headphones' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Mirrorless Camera' })).toBeVisible();
    });

    test('filter by price range', async ({ page }) => {
      await page.getByTestId('filter-price-min').fill('100');
      await page.getByTestId('filter-price-max').fill('200');

      const productCards = page.locator('[data-testid="product-grid"] article');
      await expect(productCards.first()).toBeVisible();

      const prices = await page.locator('[data-testid="product-grid"] article').evaluateAll((articles) =>
        articles.map((a) => {
          const priceEl = a.querySelector('span.text-3xl');
          return priceEl ? parseFloat(priceEl.textContent?.replace('$', '') || '0') : 0;
        })
      );

      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(100);
        expect(price).toBeLessThanOrEqual(200);
      }
    });
  });

  test.describe('Apply multiple filters', () => {
    test('category + price range + search combined', async ({ page }) => {
      await page.getByTestId('filter-category').selectOption('Electronics');
      await page.getByTestId('filter-price-max').fill('1500');

      const productCards = page.locator('[data-testid="product-grid"] article');
      await expect(productCards.first()).toBeVisible();

      await page.getByTestId('navbar-search').fill('camera');
      await page.getByTestId('navbar-search').press('Enter');

      await expect(page.getByRole('heading', { name: 'Mirrorless Camera' })).toBeVisible();
    });
  });

  test.describe('Clear all filters', () => {
    test('clear all filters resets to full product list', async ({ page }) => {
      await page.getByTestId('filter-category').selectOption('Footwear');
      await page.getByTestId('filter-price-min').fill('50');

      await expect(page.getByTestId('clear-filters')).toBeVisible();
      await page.getByTestId('clear-filters').click();

      await expect(page.getByTestId('filter-category')).toHaveValue('');
      await expect(page.getByTestId('filter-price-min')).toHaveValue('');
      await expect(page.getByTestId('filter-price-max')).toHaveValue('');

      const productCards = page.locator('[data-testid="product-grid"] article');
      await expect(productCards).toHaveCount(6);
    });
  });

  test.describe('Pagination navigation', () => {
    test('navigate to next page', async ({ page }) => {
      await expect(page.getByTestId('pagination')).toBeVisible();

      await page.getByTestId('pagination-next').click();

      await expect(page.getByTestId('product-grid')).toBeVisible();
      await expect(page.getByText('Showing 7 to 12 of 15 products')).toBeVisible();
    });

    test('navigate to previous page', async ({ page }) => {
      await page.getByTestId('pagination-next').click();
      await expect(page.getByText('Showing 7 to 12 of 15 products')).toBeVisible();

      await page.getByTestId('pagination-prev').click();
      await expect(page.getByText('Showing 1 to 6 of 15 products')).toBeVisible();
    });

    test('navigate by page number', async ({ page }) => {
      await page.getByRole('button', { name: '2' }).click();

      await expect(page.getByText('Showing 7 to 12 of 15 products')).toBeVisible();
    });
  });

  test.describe('Sort by different criteria', () => {
    test('sort by price low to high', async ({ page }) => {
      await page.getByTestId('sort-products').selectOption('price_asc');

      const firstProductPrice = await page
        .locator('[data-testid="product-grid"] article')
        .first()
        .locator('span.text-3xl')
        .textContent();
      const price = parseFloat(firstProductPrice?.replace('$', '') || '0');
      expect(price).toBeLessThanOrEqual(150);
    });

    test('sort by price high to low', async ({ page }) => {
      await page.getByTestId('sort-products').selectOption('price_desc');

      const firstProductPrice = await page
        .locator('[data-testid="product-grid"] article')
        .first()
        .locator('span.text-3xl')
        .textContent();
      const price = parseFloat(firstProductPrice?.replace('$', '') || '0');
      expect(price).toBeGreaterThanOrEqual(1000);
    });

    test('sort by name A to Z', async ({ page }) => {
      await page.getByTestId('sort-products').selectOption('name_asc');

      const firstProductTitle = await page
        .locator('[data-testid="product-grid"] article')
        .first()
        .locator('h2')
        .textContent();
      expect(firstProductTitle?.charAt(0)).toMatch(/[A-D]/);
    });

    test('sort by highest rated', async ({ page }) => {
      await page.getByTestId('sort-products').selectOption('rating_desc');

      await expect(page.getByTestId('product-grid')).toBeVisible();
      const firstProduct = page.locator('[data-testid="product-grid"] article').first();
      await expect(firstProduct).toContainText('4.');
    });
  });
});
