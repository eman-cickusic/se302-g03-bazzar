import { test, expect } from '../fixtures/test';
import { PAGED_QUERY } from '../data/store';

const { term } = PAGED_QUERY;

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
});
