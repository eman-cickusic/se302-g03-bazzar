import { BasePage } from './BasePage';

/** The store header present on every page: search box and cart link. */
export class Header extends BasePage {
  readonly searchBox = this.page.getByRole('combobox', { name: 'Pretraži Bazzar' });
  readonly cartLink = this.page.locator('a.snav__cart');

  /** Types a query in the header search box and submits it with Enter. */
  async search(term: string) {
    await this.searchBox.fill(term);
    return this.navigateBy(() => this.searchBox.press('Enter'), `header search "${term}"`, '/s?');
  }
}
