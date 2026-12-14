import type { Locator, Page } from '@playwright/test';

/**
 * Types an amount on the app's own number pad, the way a person does: "50" or "50,00" is
 * 5, 0, 0, 0 (numbers enter from the right, in cents).
 */
export async function typeAmount(scope: Page | Locator, amount: string) {
  const digits = amount.includes(',')
    ? amount.replace(/\D/g, '')
    : `${amount.replace(/\D/g, '')}00`;
  const pad = scope.getByRole('group', { name: /^Quanto você/ });
  for (const digit of digits) {
    await pad.getByRole('button', { name: digit, exact: true }).click();
  }
}
