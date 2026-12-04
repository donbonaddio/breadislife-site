# Switching on pre-orders

The website and the iPhone app both read `menu.json`. When pre-orders are open and an order
page is set, they show a **Pre-order for Saturday pickup** button, an **Order** button on each
bread, the pickup line, and "Pay online, then pick up at my door in Enfield. No shipping or
delivery services." Square hosts the checkout and takes the payment; the site and app only
link to it.

Until then, nothing changes: the site keeps the "license pending" note and the app keeps
"Pre-orders open soon."

## Before you start

- The cottage food license has arrived.
- The Square Online order page is published, with pickup only (no shipping or delivery),
  Saturday 9 to noon, and the Wednesday 8 p.m. cutoff. Place a test order yourself first.

## Switch it on

1. Copy the order page's address from Square Online (it starts with `https://`).
2. In `menu.json`, add it at the top level and turn pre-orders on:

   ```json
   "preordersOpen": true,
   "orderUrl": "https://your-bakery.square.site/",
   ```

3. Change `status` to say pre-orders are open, for example
   `"Order by Wednesday 8 p.m. for Saturday pickup."` The app shows it in its banner.
4. Push to `main`. The site updates in a minute or two; the app picks it up the next time
   it opens, or on pull to refresh.

## Optional: link one bread to its own page

Add `orderUrl` to that item with its Square product link. Breads without one use the main
`orderUrl`.

```json
{ "id": "ciabatta", "orderUrl": "https://your-bakery.square.site/product/ciabatta/1", ... }
```

Breads with `"pendingApproval": true` never get an Order button, even with ordering on.
Set it to `false` once the state approves that recipe (and add it in Square).

## Also update by hand

- `index.html`: the note from Don at the top still says nothing is for sale yet and the
  form asks what people would buy. The badge switches on its own; the note does not.
- `ingredientsNote` in `menu.json`: list full ingredients before taking orders.
- The iPhone app's bundled `BreadIsLife/Resources/menu.json` (offline copy) before the
  next app release.

## Switch it off

Set `"preordersOpen": false` and push. You can leave `orderUrl` in place.

Only `https://` addresses are used. A typo'd or missing `orderUrl` simply hides the buttons.
