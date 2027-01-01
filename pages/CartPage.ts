import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly emptyTitle = this.page.locator('.sf-empty__title');
  readonly emptyLead = this.page.locator('.sf-empty__lead');
  readonly startShopping = this.page.getByRole('link', { name: 'Kreni u shopping' });
  readonly viewDeals = this.page.getByRole('link', { name: 'Pogledaj akcije' });
  readonly body = this.page.locator('[data-cart-region="body"]');
}
