---
title: "Shopify"
---

Connect a Shopify store to import its customers and paid orders and to receive new orders.

## Connect

In **Settings → Connections**, open **Browse catalog** and choose **Connect** on the Shopify card.

| Field                | What to enter                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Shopify store domain | The address that ends with `.myshopify.com`, such as `example-store.myshopify.com`, without `https://`. A custom domain does not work here. |

Every store has a `myshopify.com` address, even with a domain of its own. Find it in the Shopify admin under [**Settings → Domains**](https://admin.shopify.com/settings/domains).

Choose **Continue to Shopify**, check the store and the permissions, and approve them. Sphericon asks to read customers and orders. Connect a different store separately.

If Sphericon says the Shopify app is not configured, ask the Instance operator to set it up.

### For the Instance operator

Register a Shopify app with `<SPHERICON_APP_URL>/oauth/provider` as its redirect URL. Set its client ID and secret in `SPHERICON_SHOPIFY_CLIENT_ID` and `SPHERICON_SHOPIFY_CLIENT_SECRET`.

## Import history

Grant customer read access for customers and order read access for purchases. Review the customer fields before starting. Use manual selection to keep a fixed list of fields. Importing a purchase does not grant marketing consent.

The order import reads paid orders. By default, [Shopify order access](https://shopify.dev/docs/api/admin-graphql/latest/objects/Order) covers the last 60 days. Older orders require additional access. Historical purchases are backfilled without starting live Automations.

## Recover an interrupted import

Check the authorization and permissions for the affected store. Resume the import on the same Connection to continue from its saved progress. Check the order history before retrying a failed delivery. If a purchase conflicts with an existing record, compare the source and financial details before retrying. Live purchase notifications are configured separately from historical imports.
