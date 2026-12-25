---
title: "Shopify"
---

Connect a Shopify store to import its customers and paid orders and to receive new orders and their later changes.

## Connect

Open **Settings → Data sources → Add source → Shopify**. Choose **Add store connection**, give the store a name and enter its domain.

| Field                | What to enter                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Shopify store domain | The address that ends with `.myshopify.com`, such as `example-store.myshopify.com`, without `https://`. A custom domain does not work here. |

Every store has a `myshopify.com` address, even with a domain of its own. Find it in the Shopify admin under [**Settings → Domains**](https://admin.shopify.com/settings/domains).

Continue to Shopify, check the store and the permissions, and approve them. Sphericon asks to read customers and orders. To connect another store, open **Shopify** in **Data sources** and choose **Add store connection** again. Each row opens the settings and history of one store.

If Sphericon says the Shopify app is not configured, ask the Instance operator to set it up.

### For the Instance operator

Register a Shopify app with `<SPHERICON_APP_URL>/oauth/provider` as its redirect URL. Add a `shopify` entry to the JSON object in `SPHERICON_PROVIDER_OAUTH_SECRETS`. Replace the placeholders below with the app credentials and keep any entries for other providers.

```json
{
  "shopify": {
    "clientId": "<client ID>",
    "clientSecret": "<client secret>"
  }
}
```

## Import history

Grant customer read access for customers and order read access for purchases. Review the customer fields before starting. Use manual selection to keep a fixed list of fields. Importing a purchase does not grant marketing consent.

Import customers first: a past order of someone who is not among your Contacts is not recorded. Historical purchases are backfilled without starting live Automations. The import shows how many records it skipped, such as a paid order Sphericon cannot record, and why the last one was.

By default, [Shopify gives an app the orders of the last 60 days](https://shopify.dev/docs/api/admin-graphql/latest/objects/Order), and Sphericon does not ask for access to older ones. A later refund or cancellation of an older order is not recorded.

## Orders as they happen

Open the store and, under **Subscriptions**, choose **Subscribe** for **Orders**. New paid orders, later changes, refunds and cancellations arrive as they happen. Sphericon also reads changed orders again every 5 minutes, and applies the subscription again every six hours, so one that Shopify removed comes back.

## How an order is recorded

A paid order is recorded as `Order Completed`. What happens to it later is recorded as `Order Updated`, `Order Refunded` for each refund and `Order Cancelled`. An order that was never paid is left out.

- **Total**: the money received for the order, before refunds. Editing an order changes it only when more money is received; money returned is a refund.
- **Lines**: the units on the order now. An item removed by editing the order is gone. A refunded item stays, and its money is the refund.
- **Refund**: the money Shopify returned, in the store's currency. It is recorded once all its payments back have gone through. A refund that only restocks returns no money and is not recorded.
- **Partly paid**: an order such as a deposit is recorded when it is fully paid, or once money of it is refunded or it is cancelled.

## Recover an interrupted import

Check the authorization and permissions for the affected store. Resume the import on the same Connection to continue from its saved progress. Check the order history before retrying a failed delivery. If a purchase conflicts with an existing record, compare the source and financial details before retrying.
