import { test, type Page, type Response } from '@playwright/test';

/** "1.234,56 KM" -> 1234.56 (Bosnian number format). */
export function toNumber(text: string): number {
  return Number(text.replace(/[^\d,]/g, '').replace(',', '.'));
}

/** A price as the store prints it: "104,90 KM", "1.268,90 KM". */
export const PRICE_FORMAT = /^\d{1,3}(\.\d{3})*,\d{2} KM$/;

/**
 * bazzar.ba's Cloudflare bot protection lets the first page of a browser session through,
 * then answers further requests from an automated browser with 403 "Sorry, you have been blocked".
 * That is an access blocker, not a product defect, so the test is reported as skipped with a
 * BLOCKED reason, the Ray ID and a screenshot, instead of as a failure. Any other 403 stays a failure.
 */
export async function skipIfBlocked(page: Page, response: Response | null, action: string): Promise<void> {
  if (!response || response.status() !== 403) return;
  const body = await response.text().catch(() => '');
  if (!/Cloudflare Ray ID|Attention Required/i.test(body)) return;
  const ray = response.headers()['cf-ray'] ?? 'n/a';
  const info = test.info();
  await info.attach('cloudflare-403-block', { body: await page.screenshot(), contentType: 'image/png' }).catch(() => {});
  info.annotations.push({ type: 'blocked', description: `${action}: Cloudflare 403 (Ray ${ray})` });
  info.skip(true, `BLOCKED by Cloudflare bot protection: ${action} returned HTTP 403 (Ray ${ray}). Environment blocker, not a product defect.`);
}

export class BasePage {
  constructor(readonly page: Page) {}

  /** Opens a store path; a Cloudflare block marks the test Blocked. Returns the final response. */
  async open(path: string): Promise<Response | null> {
    const response = await this.page.goto(path);
    await skipIfBlocked(this.page, response, `GET ${path}`);
    return response;
  }

  /**
   * Runs an action that loads another page (form submit, filter click) and applies the same block check.
   * The store loads pages with fetch (Rails Turbo), so the page response is a fetch, not a browser navigation.
   */
  protected async navigateBy(action: () => Promise<void>, label: string, urlPart: string): Promise<Response | null> {
    const navigation = this.page.waitForResponse(
      (r) => r.url().includes(urlPart) && ['document', 'fetch', 'xhr'].includes(r.request().resourceType()) && (r.status() < 300 || r.status() >= 400),
    );
    await action();
    const response = await navigation;
    await skipIfBlocked(this.page, response, label);
    return response;
  }
}
