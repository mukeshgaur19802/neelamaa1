# Neelamaa E-Commerce Prototype

Mobile-first local prototype for decorative products, cash orders, customer profiles, and admin management.

## Open the app

Open `index.html` in a browser.

## Customer flow

- Login with name, 10 digit mobile number, and delivery address.
- Browse products, search/filter, add items to cart.
- Place a cash order.
- The app generates an order reference like `NEL-2026-123456`.
- Customers can view their own orders and profile.

## Admin flow

- Choose Admin on the login screen.
- PIN: `2468`
- Add/edit products, price, stock, description, and photo URL.
- View orders and change status to Pending, Delivered, or Cancelled.
- View customer mobile numbers, addresses, order count, and total order value.

## Notes

This prototype stores data in the browser using `localStorage`. It does not use a payment gateway or server database yet.
