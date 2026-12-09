import { expect, test, type Page } from '@playwright/test';

const baseUrl = 'https://www.saucedemo.com';
const username = 'standard_user';
const password = 'secret_sauce';

async function signIn(page: Page) {
  await page.goto(baseUrl);
  await page.getByRole('textbox', { name: 'Username' }).fill(username);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/inventory\.html$/);
}

test('SD-LOGIN-01: sign in with a standard demo account', async ({ page }) => {
  await page.goto(baseUrl);

  await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  await expect(page.getByText('standard_user', { exact: false })).toBeVisible();

  await page.getByRole('textbox', { name: 'Username' }).fill(username);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(page.getByText('Products', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Cart/ })).toBeVisible();
});

test('SD-CATALOG-01: browse the catalog and sort by ascending price', async ({ page }) => {
  await signIn(page);

  const sortControl = page.getByRole('combobox', { name: 'Sort products' });
  await expect(sortControl).toHaveValue('az');
  await expect(page.locator('.inventory_item')).toHaveCount(6);

  await sortControl.selectOption('lohi');

  await expect(sortControl).toHaveValue('lohi');
  await expect(page.locator('.inventory_item_name')).toHaveText([
    'Sauce Labs Onesie',
    'Sauce Labs Bike Light',
    'Sauce Labs Bolt T-Shirt',
    'Test.allTheThings() T-Shirt (Red)',
    'Sauce Labs Backpack',
    'Sauce Labs Fleece Jacket',
  ]);
  await expect(page.locator('.inventory_item_price')).toHaveText([
    '$7.99',
    '$9.99',
    '$15.99',
    '$15.99',
    '$29.99',
    '$49.99',
  ]);
});

test('SD-CART-01: add, review, and remove products', async ({ page }) => {
  await signIn(page);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
  await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();
  await expect(page.locator('[data-test="remove-sauce-labs-onesie"]')).toBeVisible();

  await page.locator('[data-test="shopping-cart-link"]').click();

  const backpack = page.locator('.cart_item').filter({
    has: page.getByText('Sauce Labs Backpack', { exact: true }),
  });
  const onesie = page.locator('.cart_item').filter({
    has: page.getByText('Sauce Labs Onesie', { exact: true }),
  });

  await expect(backpack).toContainText('1');
  await expect(backpack).toContainText('$29.99');
  await expect(backpack.getByRole('button', { name: 'Remove' })).toBeVisible();
  await expect(onesie).toContainText('1');
  await expect(onesie).toContainText('$7.99');
  await expect(onesie.getByRole('button', { name: 'Remove' })).toBeVisible();

  await backpack.getByRole('button', { name: 'Remove' }).click();

  await expect(page.locator('.cart_item')).toHaveCount(1);
  await expect(page.locator('.cart_item')).toContainText('Sauce Labs Onesie');
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  await page.getByRole('button', { name: 'Continue Shopping' }).click();

  await expect(page).toHaveURL(/\/inventory\.html$/);
  await expect(page.locator('[data-test="remove-sauce-labs-onesie"]')).toBeVisible();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
});

test('SD-CHECKOUT-01: require checkout information', async ({ page }) => {
  await signIn(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.locator('[data-test="checkout"]').click();
  await page.locator('[data-test="continue"]').click();

  await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  await expect(page.getByText('Error: First Name is required')).toBeVisible();
});

test('SD-CHECKOUT-02: complete an order and verify confirmation', async ({ page }) => {
  await signIn(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.locator('[data-test="checkout"]').click();

  await expect(page.getByRole('textbox', { name: 'First Name' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Last Name' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Zip/Postal Code' })).toBeVisible();

  await page.getByRole('textbox', { name: 'First Name' }).fill('Alex');
  await page.getByRole('textbox', { name: 'Last Name' }).fill('Tester');
  await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('10001');
  await page.locator('[data-test="continue"]').click();

  await expect(page.getByText('Item total: $37.98')).toBeVisible();
  await expect(page.getByText('Tax: $3.04')).toBeVisible();
  await expect(page.getByText('Total: $41.02')).toBeVisible();

  await page.locator('[data-test="finish"]').click();

  await expect(page).toHaveURL(/\/checkout-complete\.html$/);
  await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
});

test('SD-LOGOUT-01: sign out from the navigation menu', async ({ page }) => {
  await signIn(page);
  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByText('Logout', { exact: true }).click();

  await expect(page).toHaveURL(baseUrl + '/');
  await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Password' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});
