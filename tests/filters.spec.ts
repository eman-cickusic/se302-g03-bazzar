import { test, expect } from '../fixtures/test';
import { PAGE_SIZE } from '../pages/ListingPage';
import { BAD_PAGE_ROWS } from '../data/search';
import { PAGED_QUERY } from '../data/store';

const { term, lastPage } = PAGED_QUERY;

test.describe('F3 Filters, sorting and pagination', () => {
  test('TC-10 brand filter keeps only products of that brand', async ({ listing }) => {
    await listing.search(term, '&brands[]=LEGO');

    await expect(listing.brandFilter('LEGO')).toBeChecked();
    expect(await listing.productCount()).toBeGreaterThan(0);
    for (const card of await listing.cardData()) expect(card.brand.toUpperCase(), card.title).toBe('LEGO');
  });

  test('TC-11 "Akcije i popusti" filter shows only discounted products', async ({ listing }) => {
    await listing.search(term, '&discounts=true');

    await expect(listing.discountsFilter).toBeChecked();
    expect(await listing.productCount()).toBeGreaterThan(0);
    for (const card of await listing.cardData()) {
      const discounted = card.badge !== null || card.was !== null || card.coupon;
      expect(discounted, `"${card.title}" shows a sale price, badge or coupon price`).toBe(true);
    }
  });

  test('TC-12 "Najniža cijena" sorts by price, lowest first', async ({ listing }) => {
    await listing.search(term, '&sort=2');

    await expect(listing.sortChip('Najniža cijena')).toHaveAttribute('aria-current', 'page');
    const prices = (await listing.cardData()).map((c) => c.base);
    expect(prices.length).toBeGreaterThan(1);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('TC-13 first page: full page of products and page count = ceil(total / 48)', async ({ listing }) => {
    await listing.search(term);

    const total = await listing.productCount();
    await expect(listing.currentPage).toHaveText('1');
    await expect(listing.cards).toHaveCount(Math.min(total, PAGE_SIZE));
    expect(await listing.lastPageNumber()).toBe(Math.ceil(total / PAGE_SIZE));
  });

  test('TC-14 last page holds the remaining total - (pages - 1) x 48 products', async ({ listing }) => {
    await listing.search(term, `&page=${lastPage}`);

    const total = await listing.productCount();
    expect(Math.ceil(total / PAGE_SIZE), `test data: "${term}" must still span ${lastPage} pages (update data/store.ts if the catalogue changed)`).toBe(lastPage);
    await expect(listing.currentPage).toHaveText(String(lastPage));
    await expect(listing.cards).toHaveCount(total - (lastPage - 1) * PAGE_SIZE);
  });

  test('TC-15 a page number past the last page returns to page 1 of the same search', async ({ listing, page }) => {
    await listing.search(term, '&page=9999');

    await expect(page).toHaveURL(new RegExp(`/s\\?q=${term}$`));
    await expect(listing.title).toHaveText(`Rezultati za „${term}”`);
    await expect(listing.currentPage).toHaveText('1');
    await expect(listing.cards).toHaveCount(PAGE_SIZE);
  });

  for (const row of BAD_PAGE_ROWS) {
    test(`TC-16 page=${row.value} (${row.why}) shows page 1`, async ({ listing }) => {
      const response = await listing.search(term, `&page=${row.value}`);

      expect(response?.status()).toBe(200);
      await expect(listing.currentPage).toHaveText('1');
      await expect(listing.cards).toHaveCount(PAGE_SIZE);
    });
  }

  test('TC-17 clicking the "Akcije i popusti" checkbox applies the filter', async ({ listing, page }) => {
    await listing.search(term);
    await expect(listing.discountsFilter).not.toBeChecked();

    await listing.applyFilter('Akcije i popusti');

    await expect(page).toHaveURL(/discounts=true/);
    await expect(listing.discountsFilter).toBeChecked();
  });
});
