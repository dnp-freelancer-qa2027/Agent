# SauceDemo End-User Test Plan

## Application

- **URL:** https://www.saucedemo.com
- **Purpose:** Validate the primary shopper journey through the Swag Labs demo store.
- **Coverage:** Sign in, browse and sort products, manage the cart, complete checkout, and sign out.
- **Browser:** Chromium (exploratory pass).

## Test data and preconditions

- Begin each independent test in a clean browser context at the application URL.
- Use the `standard_user` username and the shared password shown on the login page (`secret_sauce`).
- For checkout, use sample customer details: first name `Alex`, last name `Tester`, postal code `10001`.
- Reset the app/cart state between tests that change the cart.

## 1. Sign in

### SD-LOGIN-01 — Sign in with a standard demo account

1. Open the application.
   - **Expected:** The Swag Labs login form shows Username, Password, and Login controls; the page lists accepted demo usernames and the shared password.
2. Enter `standard_user` and `secret_sauce`, then select **Login**.
   - **Expected:** The user is taken to `/inventory.html`; the Products catalog and shopping cart control are visible.

## 2. Browse and sort products

### SD-CATALOG-01 — Browse the catalog and sort by ascending price

1. Sign in as `standard_user`.
   - **Expected:** The catalog shows six product cards and defaults to **Name (A to Z)**.
2. Select **Price (low to high)** in the product sort control.
   - **Expected:** Products are ordered from lowest to highest price:
     1. Sauce Labs Onesie — `$7.99`
     2. Sauce Labs Bike Light — `$9.99`
     3. Sauce Labs Bolt T-Shirt — `$15.99`
     4. Test.allTheThings() T-Shirt (Red) — `$15.99`
     5. Sauce Labs Backpack — `$29.99`
     6. Sauce Labs Fleece Jacket — `$49.99`
   - **Expected:** The selected sort option remains **Price (low to high)**.

## 3. Manage the cart

### SD-CART-01 — Add, review, and remove products

1. Sign in and add **Sauce Labs Backpack** and **Sauce Labs Onesie** from the catalog.
   - **Expected:** Each product’s control changes to **Remove** and the cart badge shows `2`.
2. Open the cart.
   - **Expected:** The cart lists the Backpack and Onesie, each with quantity `1`, its price, and a **Remove** control.
3. Remove the Backpack.
   - **Expected:** The Backpack is no longer listed, the Onesie remains, and the cart badge shows `1`.
4. Select **Continue Shopping**.
   - **Expected:** The Products catalog is displayed and the remaining cart item is retained.

## 4. Complete checkout

### SD-CHECKOUT-01 — Require checkout information

1. Sign in, add a product, open the cart, select **Checkout**, then select **Continue** without entering customer information.
   - **Expected:** Checkout remains on the information step and displays the validation message **Error: First Name is required**.

### SD-CHECKOUT-02 — Complete an order and verify confirmation

1. Sign in and add **Sauce Labs Backpack** (`$29.99`) and **Sauce Labs Onesie** (`$7.99`); open the cart and select **Checkout**.
   - **Expected:** The checkout information form requests First Name, Last Name, and Zip/Postal Code.
2. Enter `Alex`, `Tester`, and `10001`, then select **Continue**.
   - **Expected:** The order overview lists both products and shows item total `$37.98`, tax `$3.04`, and total `$41.02`.
3. Select **Finish**.
   - **Expected:** The completion page shows **Thank you for your order!** and the cart is empty.

## 5. Sign out

### SD-LOGOUT-01 — Sign out from the navigation menu

1. Sign in as `standard_user`, open the navigation menu, and select **Logout**.
   - **Expected:** The user returns to the login page, where the Username and Password fields and Login button are available.
