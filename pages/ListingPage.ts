import type { Locator } from '@playwright/test';
import { BasePage, toNumber } from './BasePage';

export const PAGE_SIZE = 48; // products per listing page

export interface Card {
  brand: string;
  title: string;
  href: string;
  now: number; // the highlighted price
  coupon: boolean; // highlighted price is a coupon price ("Cijena s kuponom: SMART")
  was: number | null; // struck-through price of a sale item
  regular: number | null; // regular price printed under a coupon price
  badge: number | null; // the "-X%" discount badge
  base: number; // price payable without a coupon: regular for coupon items, otherwise now
}

/** Search results and leaf-category listings share this layout. */
export class ListingPage extends BasePage {
  readonly title = this.page.locator('h1.sf-listing__title');
  // "774 proizvoda" on search results, "21 proizvoda u kategoriji ..." on a category
  readonly total = this.page.locator('p.sf-listing__lead, h2.sf-listing__subtitle').first();
  readonly cards = this.page.locator('.sf-listing__main .sf-card-grid article.sf-card');
  readonly noResults = this.page.locator('.sf-empty__title');
  readonly sortChips = this.page.locator('a.sf-chip--quiet');
  readonly pagination = this.page.getByRole('navigation', { name: 'Stranice' }).first(); // also repeated above the grid on later pages
  readonly currentPage = this.pagination.locator('[aria-current="page"]');
  readonly breadcrumbCurrent = this.page.locator('.sf-crumbs__current');
  readonly discountsFilter = this.page.locator('#input_discounts');

  search(term: string, extraParams = '') {
    return this.open(`/s?q=${encodeURIComponent(term)}${extraParams}`);
  }

  sortChip(label: string): Locator {
    return this.sortChips.filter({ hasText: label });
  }

  brandFilter(brand: string): Locator {
    return this.page.locator(`input[name="brands[]"][value="${brand}"]`);
  }

  /** The "N proizvoda" total printed above the grid. */
  async productCount(): Promise<number> {
    return toNumber((await this.total.innerText()).match(/^[\d.]+/)?.[0] ?? '');
  }

  /** Highest page number offered by the pagination (1 when there is no pagination). */
  async lastPageNumber(): Promise<number> {
    const numbers = (await this.pagination.locator('.sf-pagination__link').allInnerTexts()).map(Number).filter(Boolean);
    return numbers.length ? Math.max(...numbers) : 1;
  }

  /** Clicks a filter label in the sidebar; the store reloads the listing with the filter applied. */
  async applyFilter(label: string) {
    return this.navigateBy(() => this.page.locator('label.custom-control-label', { hasText: label }).click(), `filter "${label}"`, '/s?');
  }

  async cardData(): Promise<Card[]> {
    const raw = await this.cards.evaluateAll((cards) =>
      cards.map((c) => {
        const text = (s: string) => c.querySelector(s)?.textContent?.trim() ?? '';
        return {
          brand: text('.sf-card__brand'),
          title: text('.sf-card__title'),
          href: c.querySelector('.sf-card__title')?.getAttribute('href') ?? '',
          now: text('.sf-price__now'),
          coupon: !!c.querySelector('.sf-price__now--coupon'),
          was: text('del.sf-price__was'),
          regular: text('.sf-price__was--price'),
          badge: text('.sf-badge--discount'),
        };
      }),
    );
    return raw.map((r) => {
      const now = toNumber(r.now);
      const regular = r.regular ? toNumber(r.regular) : null;
      return {
        ...r,
        now,
        was: r.was ? toNumber(r.was) : null,
        regular,
        badge: r.badge ? toNumber(r.badge) : null,
        base: r.coupon && regular ? regular : now,
      };
    });
  }
}
