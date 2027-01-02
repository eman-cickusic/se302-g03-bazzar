import { test as base, expect } from '@playwright/test';
import { Header } from '../pages/Header';
import { ListingPage } from '../pages/ListingPage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { PRODUCTS } from '../data/store';

type Fixtures = {
  header: Header;
  listing: ListingPage;
  product: ProductPage;
  cart: CartPage;
  /** Product page of an item that has size variants, already open. */
  variantProduct: ProductPage;
  /** Auto: records the browser build and every Cloudflare 403 seen during the test. */
  evidence: void;
};

export const test = base.extend<Fixtures>({
  header: async ({ page }, use) => use(new Header(page)),
  listing: async ({ page }, use) => use(new ListingPage(page)),
  product: async ({ page }, use) => use(new ProductPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),

  variantProduct: async ({ product }, use) => {
    await product.open(PRODUCTS.withVariants.path);
    await use(product);
  },

  evidence: [
    async ({ page, browser, browserName }, use, testInfo) => {
      testInfo.annotations.push({ type: 'browser', description: `${browserName} ${browser.version()}` });
      const blocked: string[] = [];
      page.on('response', (r) => {
        if (r.status() === 403 && r.url().startsWith('https://bazzar.ba/')) {
          blocked.push(`${r.request().method()} ${new URL(r.url()).pathname} (Ray ${r.headers()['cf-ray'] ?? 'n/a'})`);
        }
      });
      await use();
      if (blocked.length) testInfo.annotations.push({ type: 'http-403', description: blocked.join('; ') });
    },
    { auto: true },
  ],
});

export { expect };
