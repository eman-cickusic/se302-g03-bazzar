import type { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/** The store header present on every page: search box, "Sve kategorije" mega-menu, cart link. */
export class Header extends BasePage {
  readonly searchBox = this.page.getByRole('combobox', { name: 'Pretraži Bazzar' });
  readonly megaToggle = this.page.locator('a.snav__mega-toggle');
  readonly megaMenu = this.page.locator('#snav-menu');
  readonly cartLink = this.page.locator('a.snav__cart');

  megaRoot(category: string): Locator {
    return this.megaMenu.locator('a.snav-mega__root', { hasText: category });
  }

  /** The sub-menu panel a root category controls (its aria-controls id). */
  async panelOf(root: Locator): Promise<Locator> {
    return this.page.locator(`#${await root.getAttribute('aria-controls')}`);
  }

  /** Types a query in the header search box and submits it with Enter. */
  async search(term: string) {
    await this.searchBox.fill(term);
    return this.navigateBy(() => this.searchBox.press('Enter'), `header search "${term}"`, '/s?');
  }
}
