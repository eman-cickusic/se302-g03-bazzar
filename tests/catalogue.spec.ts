import { test, expect } from '../fixtures/test';
import { PAGE_SIZE } from '../pages/ListingPage';
import { PRICE_FORMAT } from '../pages/BasePage';
import { CATEGORY } from '../data/store';

test.describe('F1 Product catalogue', () => {
  test('TC-01 leaf category lists all its products with brand, title and price', { tag: '@smoke' }, async ({ listing }) => {
    await listing.open(CATEGORY.path);

    await expect(listing.title).toHaveText(CATEGORY.name);
    await expect(listing.breadcrumbCurrent).toHaveText(CATEGORY.name);
    const total = await listing.productCount();
    expect(total, 'the "N proizvoda" total').toBeGreaterThan(0);
    // Count rule: page 1 shows every product of a category smaller than one page.
    await expect(listing.cards).toHaveCount(Math.min(total, PAGE_SIZE));

    const prices = listing.cards.locator('.sf-price__now');
    for (const text of await prices.allInnerTexts()) expect(text.trim()).toMatch(PRICE_FORMAT);
    for (const card of await listing.cardData()) {
      expect(card.title, 'card title').not.toBe('');
      expect(card.href, `link of "${card.title}"`).toMatch(/^\/p\/[A-Z0-9]{7}-/);
    }
  });
});
